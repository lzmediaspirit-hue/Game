"""Reader for SketchUp 2021+ (.skp) files, written from the file format as
observed; it does not use the SketchUp SDK.

File layout
-----------
  UTF-16 header   "SketchUp Model" + "{version}" + a short binary preamble
  ZIP archive     model.dat            tag/length/value geometry stream
                  materials/<name>/    material.xml + texture image
                  meta/, styles/, thumbnails/ ...

model.dat tags used here (see FORMAT.md for the full map)
  0x01f4 document
    0x01f7/0x30d4/0x30d5/0x32c8   materials  (0x5dc/0x5de id, 0x32cc name, 0x32ce/0x2134 thumbnail path)
    0x01f8/0x3a98/0x3a99/0x3c8c   layers     (0x3c8d name, 0x3c8e hidden)
    0x01f9/0x1770/0x1771/0x157c   component definitions (0x157e name, 0x1388 entities)
    0x01f6/0x1388                 model root entities
  entities (0x1388)
    0x7d0/0x5dc/0x5de             id of the entity list (referenced by instances)
    0x1389/0x9c4                  vertex: 0x9c5 = 3 x float64 (inches)
    0x138a/0xbb8                  edge:   0xbb9 start vertex id, 0xbba end vertex id
    0x138b/0xdac                  face:   0xdad plane (a,b,c,d), 0xdaf back material,
                                          0xdae/0x1194/0x1195/0xfa0 edge uses
                                          (0xfa1 edge id, 0xfa2 reversed)
    0x138c/0x1964                 component instance: 0x1965 name,
                                  0x1966 13 x float64 transform, 0x1967 definition ref
    0x138d/0x1d4c/0x1964          group (same layout as an instance)
  common entity header 0x7d0: 0x5dc/0x5de id, 0x7d1 material, 0x7d2 layer,
                              0x7d3 flags (bit0 hidden, bit3 soft, bit4 smooth)
"""
import io
import os
import struct
import xml.etree.ElementTree as ET
import zipfile
from dataclasses import dataclass, field

from tlv import root as tlv_root

FLAG_HIDDEN = 1
FLAG_SOFT = 8
FLAG_SMOOTH = 16


@dataclass
class Material:
    id: int
    name: str
    color: tuple = (255, 255, 255)
    alpha: float = 1.0
    texture: bytes = None
    texture_name: str = None
    tex_size: tuple = (1.0, 1.0)  # inches covered by one texture tile


@dataclass
class Layer:
    id: int
    name: str
    hidden: bool = False


@dataclass
class Face:
    loops: list          # [outer, hole, hole...] each a list of (x, y, z)
    normal: tuple
    material: int = None
    back_material: int = None
    layer: int = None
    flags: int = 0
    edge_ids: list = field(default_factory=list)  # per loop, parallel to loops
    vertex_ids: list = field(default_factory=list)  # per loop, parallel to loops


@dataclass
class Edge:
    a: tuple
    b: tuple
    layer: int = None
    flags: int = 0
    id: int = None


@dataclass
class Instance:
    definition: int      # entity-list id of the definition
    matrix: tuple        # 16 floats, column major
    name: str = ''
    material: int = None
    layer: int = None
    flags: int = 0
    is_group: bool = False


@dataclass
class Entities:
    id: int = None
    faces: list = field(default_factory=list)
    edges: list = field(default_factory=list)
    instances: list = field(default_factory=list)
    edge_flags: dict = field(default_factory=dict)   # edge id -> flags


@dataclass
class Definition:
    name: str
    guid: str
    entities: Entities
    bbox: tuple = None   # bounding box SketchUp stored: min xyz, max xyz (inches)


@dataclass
class Scene:
    name: str
    hidden_layers: list          # layer ids hidden in this scene
    eye: tuple = None            # camera, inches, SketchUp axes
    target: tuple = None
    up: tuple = None
    fov: float = None            # vertical field of view, degrees
    perspective: bool = True


@dataclass
class Model:
    version: str
    units: str
    materials: dict
    layers: dict
    definitions: dict    # entity-list id -> Definition
    root: Entities
    scenes: list = field(default_factory=list)
    thumbnail: bytes = None


def _opt_int(node):
    return node.int() if node is not None else None


class _Zip(zipfile.ZipFile):
    """SketchUp writes UTF-8 member names without the ZIP UTF-8 flag."""

    def __init__(self, f):
        super().__init__(f)
        for info in self.infolist():
            if not info.flag_bits & 0x800:
                try:
                    fixed = info.filename.encode('cp437').decode('utf-8')
                except (UnicodeEncodeError, UnicodeDecodeError):
                    continue
                del self.NameToInfo[info.filename]
                info.filename = fixed
                self.NameToInfo[fixed] = info


def _id_list(data):
    """Packed list of ids, each prefixed by its byte length."""
    out, p = [], 0
    while p < len(data):
        n = data[p]
        out.append(int.from_bytes(data[p + 1:p + 1 + n], 'little'))
        p += 1 + n
    return out


def _parse_scenes(doc):
    pages = doc.get(0x207, 0x6d60, 0x6d61)
    out = []
    for sc in (pages.iter(0x7148) if pages is not None else []):
        name = sc.get(0x6f54, 0x6f55)
        hidden = sc.get(0x7150)
        scene = Scene(name.str() if name is not None else 'Scene',
                      _id_list(hidden.data) if hidden is not None else [])
        cam = sc.get(0x714a, 0x34bc)
        if cam is not None:
            scene.eye = cam.get(0x34bd).doubles()
            scene.target = cam.get(0x34be).doubles()
            scene.up = cam.get(0x34bf).doubles()
            fov = cam.get(0x34c4)
            scene.fov = fov.doubles()[0] if fov is not None else None
            persp = cam.get(0x34c2)
            scene.perspective = bool(persp.int()) if persp is not None else True
        out.append(scene)
    return out


def _header(raw):
    """Return (version, zip offset)."""
    if raw[:3] != b'\xff\xfe\xff':
        raise ValueError('not a SketchUp file')
    n = raw[3]
    title = raw[4:4 + 2 * n].decode('utf-16-le')
    if 'SketchUp' not in title:
        raise ValueError('not a SketchUp file')
    p = 4 + 2 * n
    version = ''
    if raw[p:p + 3] == b'\xff\xfe\xff':
        n = raw[p + 3]
        version = raw[p + 4:p + 4 + 2 * n].decode('utf-16-le').strip('{}')
    z = raw.find(b'PK\x03\x04')
    if z < 0:
        raise ValueError('SketchUp %s file uses the pre-2021 binary layout, '
                         'which this reader does not support' % version)
    return version, z


def _parse_entities(ents):
    out = Entities()
    if ents is None:
        return out
    out.id = _opt_int(ents.get(0x7d0, 0x5dc, 0x5de))

    verts = {}
    vs = ents.get(0x1389)
    if vs is not None:
        for v in vs.iter(0x9c4):
            verts[v.get(0x5dc, 0x5de).int()] = v.get(0x9c5).doubles()

    edges = {}
    es = ents.get(0x138a)
    if es is not None:
        for e in es.iter(0xbb8):
            base = e.get(0x7d0)
            eid = base.get(0x5dc, 0x5de).int()
            a, b = e.get(0xbb9).int(), e.get(0xbba).int()
            edges[eid] = (a, b)
            flags = _opt_int(base.get(0x7d3)) or 0
            out.edge_flags[eid] = flags
            out.edges.append(Edge(verts[a], verts[b], _opt_int(base.get(0x7d2)), flags, eid))

    fs = ents.get(0x138b)
    if fs is not None:
        for f in fs.iter(0xdac):
            base = f.get(0x7d0)
            plane = f.get(0xdad).doubles()
            loops, eids, vids = [], [], []
            for lp in f.get(0xdae).iter(0x1194):
                pts, le, lv = [], [], []
                for use in lp.get(0x1195).iter(0xfa0):
                    eid = use.get(0xfa1).int()
                    a, b = edges[eid]
                    v = b if use.get(0xfa2).int() else a
                    pts.append(verts[v])
                    le.append(eid)
                    lv.append(v)
                loops.append(pts)
                eids.append(le)
                vids.append(lv)
            out.faces.append(Face(loops, plane[:3],
                                  _opt_int(base.get(0x7d1)),
                                  _opt_int(f.get(0xdaf)),
                                  _opt_int(base.get(0x7d2)),
                                  _opt_int(base.get(0x7d3)) or 0, eids, vids))

    def instance(node, is_group):
        base = node.get(0x7d0)
        m = node.get(0x1966).doubles()
        w = m[12] if len(m) > 12 and m[12] else 1.0
        # The 3x3 part is stored row by row (world = R @ local); verified
        # against the stored bounding box of every definition. Output is
        # column major, as glTF expects.
        matrix = (m[0], m[3], m[6], 0.0,
                  m[1], m[4], m[7], 0.0,
                  m[2], m[5], m[8], 0.0,
                  m[9] / w, m[10] / w, m[11] / w, 1.0)
        name = node.get(0x1965)
        return Instance(node.get(0x1967).int(), matrix,
                        name.str() if name is not None else '',
                        _opt_int(base.get(0x7d1)), _opt_int(base.get(0x7d2)),
                        _opt_int(base.get(0x7d3)) or 0, is_group)

    cs = ents.get(0x138c)
    if cs is not None:
        for i in cs.iter(0x1964):
            out.instances.append(instance(i, False))
    gs = ents.get(0x138d)
    if gs is not None:
        for g in gs.iter(0x1d4c):
            out.instances.append(instance(g.get(0x1964), True))
    return out


_NS = '{http://sketchup.google.com/schemas/sketchup/1.0/material}'


def _material_folders(zf, names):
    """Map material name (as written in material.xml) -> (folder, xml element)."""
    out = {}
    for n in names:
        if n.startswith('materials/') and n.endswith('/material.xml'):
            try:
                m = ET.fromstring(zf.read(n)).find(_NS + 'material')
            except ET.ParseError:
                continue
            if m is not None:
                out[m.get('name')] = (n[:-len('/material.xml')], m)
    return out


def _load_material(zf, names, folders, mid, name, thumb_path):
    mat = Material(mid, name)
    folder, m = folders.get(name, (None, None))
    for guess in ([os.path.dirname(thumb_path)] if thumb_path else []) + ['materials/' + name]:
        if m is not None:
            break
        folder = guess
        if folder + '/material.xml' in names:
            m = ET.fromstring(zf.read(folder + '/material.xml')).find(_NS + 'material')
    if m is None:
        return mat
    ns = _NS
    a = m.attrib
    mat.color = (int(a.get('colorRed', 255)), int(a.get('colorGreen', 255)),
                 int(a.get('colorBlue', 255)))
    if a.get('useTrans') == '1':
        mat.alpha = max(0.0, min(1.0, 1.0 - float(a.get('trans', 0))))
    tex = m.find(ns + 'texture')
    if a.get('hasTexture') == '1' and tex is not None:
        mat.tex_size = (float(tex.get('xScale', 1)) or 1.0,
                        float(tex.get('yScale', 1)) or 1.0)
        img = tex.find(ns + 'images/' + ns + 'image')
        cand = []
        if img is not None and img.get('path'):
            cand.append(folder + '/' + img.get('path').lstrip('./'))
        cand += [n for n in names if n.startswith(folder + '/') and
                 n.rsplit('/', 1)[1] not in ('material.xml', 'thumbnail.jpg')]
        for c in cand:
            if c in names:
                mat.texture = zf.read(c)
                mat.texture_name = c.rsplit('/', 1)[1]
                break
    return mat


def load(path):
    raw = open(path, 'rb').read()
    version, zoff = _header(raw)
    zf = _Zip(io.BytesIO(raw[zoff:]))
    names = set(zf.namelist())
    doc = tlv_root(zf.read('model.dat'))

    materials = {}
    folders = _material_folders(zf, names)
    mats = doc.get(0x1f7, 0x30d4, 0x30d5)
    for m in (mats.iter(0x32c8) if mats is not None else []):
        mid = m.get(0x5dc, 0x5de).int()
        thumb = m.get(0x32ce, 0x2134)
        materials[mid] = _load_material(zf, names, folders, mid, m.get(0x32cc).str(),
                                        thumb.str() if thumb is not None else None)

    layers = {}
    lys = doc.get(0x1f8, 0x3a98, 0x3a99)
    for l in (lys.iter(0x3c8c) if lys is not None else []):
        lid = l.get(0x5dc, 0x5de).int()
        layers[lid] = Layer(lid, l.get(0x3c8d).str(), bool(_opt_int(l.get(0x3c8e))))

    definitions = {}
    defs = doc.get(0x1f9, 0x1770, 0x1771)
    for d in (defs.iter(0x157c) if defs is not None else []):
        ents = _parse_entities(d.get(0x1388))
        name = d.get(0x157e)
        guid = d.get(0x157d)
        bb = d.get(0x1388, 0x13a0)
        definitions[ents.id] = Definition(name.str() if name is not None else '',
                                          guid.data.hex() if guid is not None else '',
                                          ents, bb.doubles() if bb is not None else None)

    rootents = _parse_entities(doc.get(0x1f6, 0x1388))
    units = 'Millimeter' if b'Millimeter' in zf.read('meta/meta.dat') else 'Inches' \
        if 'meta/meta.dat' in names else 'Inches'
    thumb = zf.read('meta/model_thumbnail.png') if 'meta/model_thumbnail.png' in names else None
    return Model(version, units, materials, layers, definitions, rootents,
                 _parse_scenes(doc), thumb)
