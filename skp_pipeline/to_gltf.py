"""Convert a parsed SketchUp model (skp_reader.Model) to a binary glTF (.glb).

* Component definitions become shared meshes; instances and groups become
  nodes with their transform, so the hierarchy and instancing are kept.
* Faces with no material take the material of the nearest painted parent
  instance, as in SketchUp, so a definition gets one mesh per inherited
  material it is drawn with.
* Geometry is split per tag (layer); every node carries `extras.layer`, and
  the scene's extras list the tags and which are hidden in the file, so a
  viewer can toggle them.
* SketchUp stores no UVs for unpositioned textures: they are projected from
  the face plane (arbitrary-axis rule) and scaled by the texture's size.
* Units: SketchUp works in inches, Z up. The root node scales to metres and
  rotates to glTF's Y up.
"""
import json
import struct

import numpy as np

try:
    import mapbox_earcut as earcut
except ImportError:  # fan triangulation fallback (no holes)
    earcut = None

from look import apply_look, srgb_to_linear
from skp_reader import FLAG_HIDDEN, FLAG_SOFT, FLAG_SMOOTH

INCH = 0.0254
DEFAULT_COLOR = (230, 230, 230)


def _axes(n):
    n = np.asarray(n, float)
    n = n / (np.linalg.norm(n) or 1.0)
    if abs(n[0]) < 1 / 64 and abs(n[1]) < 1 / 64:
        x = np.cross((0, 1, 0), n)
    else:
        x = np.cross((0, 0, 1), n)
    x /= np.linalg.norm(x) or 1.0
    return n, x, np.cross(n, x)


def _triangulate(face):
    n, ax, ay = _axes(face.normal)
    pts = [p for loop in face.loops for p in loop]
    if len(pts) < 3:
        return None, None
    P = np.asarray(pts, float)
    uv2 = np.stack([P @ ax, P @ ay], axis=1)
    if earcut is not None:
        ends = np.cumsum([len(l) for l in face.loops]).astype(np.uint32)
        idx = earcut.triangulate_float64(uv2, ends).reshape(-1, 3)
    else:
        k = len(face.loops[0])
        idx = np.array([(0, i, i + 1) for i in range(1, k - 1)], np.uint32)
    if not len(idx):
        return None, None
    # orient triangles to the face normal
    a, b, c = P[idx[:, 0]], P[idx[:, 1]], P[idx[:, 2]]
    flip = np.einsum('ij,j->i', np.cross(b - a, c - a), n) < 0
    idx[flip] = idx[flip][:, [0, 2, 1]]
    return P, idx


class _Builder:
    def __init__(self, model, include_edges=True):
        self.m = model
        self.include_edges = include_edges
        self.bin = bytearray()
        self.g = {'asset': {'version': '2.0', 'generator': 'skp_pipeline'},
                  'buffers': [], 'bufferViews': [], 'accessors': [],
                  'materials': [], 'meshes': [], 'nodes': [], 'scenes': [],
                  'images': [], 'textures': [], 'samplers': []}
        self.mat_index = {}
        self.mesh_cache = {}
        self.normal_cache = {}
        self.mesh_tris = {}
        self.tri_cache = {}
        self.stats = {'triangles': 0, 'placed_triangles': 0, 'instances': 0}

    # -- buffers ---------------------------------------------------------
    def _view(self, data, target=None):
        while len(self.bin) % 4:
            self.bin.append(0)
        v = {'buffer': 0, 'byteOffset': len(self.bin), 'byteLength': len(data)}
        if target:
            v['target'] = target
        self.bin += data
        self.g['bufferViews'].append(v)
        return len(self.g['bufferViews']) - 1

    def _accessor(self, arr, kind, target=None, minmax=False):
        ctype = {np.float32: 5126, np.uint16: 5123, np.uint32: 5125}[arr.dtype.type]
        acc = {'bufferView': self._view(arr.tobytes(), target),
               'componentType': ctype, 'count': int(arr.shape[0]), 'type': kind}
        if minmax:
            acc['min'] = arr.min(axis=0).tolist()
            acc['max'] = arr.max(axis=0).tolist()
        self.g['accessors'].append(acc)
        return len(self.g['accessors']) - 1

    # -- materials -------------------------------------------------------
    def material(self, mid):
        key = mid if mid in self.m.materials else None
        if key in self.mat_index:
            return self.mat_index[key]
        mat = self.m.materials.get(key)
        color = mat.color if mat else DEFAULT_COLOR
        alpha = mat.alpha if mat else 1.0
        pbr = {'metallicFactor': 0.0, 'roughnessFactor': 0.8}
        g = {'name': mat.name if mat else 'Default', 'doubleSided': True,
             'pbrMetallicRoughness': pbr}
        if mat and mat.texture:
            mime = 'image/png' if mat.texture[:4] == b'\x89PNG' else 'image/jpeg'
            img = {'bufferView': self._view(mat.texture), 'mimeType': mime,
                   'name': mat.texture_name}
            self.g['images'].append(img)
            if not self.g['samplers']:
                self.g['samplers'].append({'wrapS': 10497, 'wrapT': 10497,
                                           'minFilter': 9987, 'magFilter': 9729})
            self.g['textures'].append({'source': len(self.g['images']) - 1, 'sampler': 0})
            pbr['baseColorTexture'] = {'index': len(self.g['textures']) - 1}
            pbr['baseColorFactor'] = [1, 1, 1, alpha]
        else:
            pbr['baseColorFactor'] = [srgb_to_linear(c / 255) for c in color] + [alpha]
        if alpha < 0.999:
            g['alphaMode'] = 'BLEND'
        g['extras'] = {'skp_id': key, 'tex_size': list(mat.tex_size) if mat else None}
        self.g['materials'].append(g)
        self.mat_index[key] = len(self.g['materials']) - 1
        return self.mat_index[key]

    def _edge_material(self):
        if 'edges' not in self.mat_index:
            self.g['materials'].append({'name': 'Edges', 'pbrMetallicRoughness': {
                'baseColorFactor': [0.1, 0.1, 0.1, 1], 'metallicFactor': 0},
                'extensions': {'KHR_materials_unlit': {}}})
            self.g.setdefault('extensionsUsed', []).append('KHR_materials_unlit')
            self.mat_index['edges'] = len(self.g['materials']) - 1
        return self.mat_index['edges']

    # -- geometry --------------------------------------------------------
    def _face_tris(self, face):
        k = id(face)
        if k not in self.tri_cache:
            self.tri_cache[k] = _triangulate(face)
        return self.tri_cache[k]

    def _mesh(self, positions, normals, uvs, indices, mat, name):
        prim = {'attributes': {
            'POSITION': self._accessor(positions, 'VEC3', 34962, True),
            'NORMAL': self._accessor(normals, 'VEC3', 34962)},
            'indices': self._accessor(indices, 'SCALAR', 34963),
            'material': mat}
        if uvs is not None:
            prim['attributes']['TEXCOORD_0'] = self._accessor(uvs, 'VEC2', 34962)
        self.g['meshes'].append({'name': name, 'primitives': [prim]})
        return len(self.g['meshes']) - 1

    def _smooth_normals(self, ents):
        """Per-face vertex normals: faces joined by smooth edges share
        area-weighted normals, as SketchUp shades them."""
        key = ents.id
        if key in self.normal_cache:
            return self.normal_cache[key]
        faces = [f for f in ents.faces if f.vertex_ids]
        by_edge = {}
        for i, f in enumerate(faces):
            for loop in f.edge_ids:
                for e in loop:
                    if ents.edge_flags.get(e, 0) & FLAG_SMOOTH:
                        by_edge.setdefault(e, []).append(i)
        parent = list(range(len(faces)))

        def find(i):
            while parent[i] != i:
                parent[i] = parent[parent[i]]
                i = parent[i]
            return i
        for fs in by_edge.values():
            for j in fs[1:]:
                parent[find(j)] = find(fs[0])
        acc = {}
        for i, f in enumerate(faces):
            n = np.asarray(_axes(f.normal)[0])
            pts = np.asarray(f.loops[0], float)
            area = 0.5 * np.linalg.norm(sum(np.cross(a, b) for a, b in zip(pts, np.roll(pts, -1, 0)))) \
                if len(pts) > 2 else 0.0
            g = find(i)
            for loop in f.vertex_ids:
                for v in loop:
                    acc[(g, v)] = acc.get((g, v), 0) + n * max(area, 1e-9)
        out = {}
        for i, f in enumerate(faces):
            g = find(i)
            n0 = np.asarray(_axes(f.normal)[0])
            ns = []
            for loop in f.vertex_ids:
                for v in loop:
                    vn = acc[(g, v)]
                    ln = np.linalg.norm(vn)
                    vn = vn / ln if ln > 1e-12 else n0
                    ns.append(vn if np.dot(vn, n0) > 0.2 else n0)  # keep hard creases
            out[id(f)] = np.asarray(ns)
        self.normal_cache[key] = out
        return out

    def _geometry_meshes(self, ents, inherited, name):
        """Meshes (layer, mesh index, kind) for the loose geometry of an entity
        list, built once per (definition, inherited material)."""
        key = (ents.id, inherited)
        if key in self.mesh_cache:
            return self.mesh_cache[key]
        groups = {}  # (layer, material) -> faces
        for f in ents.faces:
            if f.flags & FLAG_HIDDEN:
                continue
            mid = f.material if f.material in self.m.materials else inherited
            if mid is None and f.back_material in self.m.materials:
                mid = f.back_material
            mat = self.m.materials.get(mid)
            if mat is not None and mat.alpha <= 0.001:
                continue
            groups.setdefault((f.layer, mid), []).append(f)

        normals = self._smooth_normals(ents)
        out = []
        for (layer, mid), faces in groups.items():
            mat = self.m.materials.get(mid)
            textured = bool(mat and mat.texture)
            P, N, UV, I = [], [], [], []
            base = 0
            for f in faces:
                pts, idx = self._face_tris(f)
                if pts is None:
                    continue
                n, ax, ay = _axes(f.normal)
                P.append(pts)
                vn = normals.get(id(f))
                N.append(vn if vn is not None and len(vn) == len(pts)
                         else np.repeat(n[None], len(pts), 0))
                if textured:
                    sx, sy = mat.tex_size
                    UV.append(np.stack([pts @ ax / sx, -(pts @ ay) / sy], 1))
                I.append(idx + base)
                base += len(pts)
            if not P:
                continue
            I = np.concatenate(I).reshape(-1)
            I = I.astype(np.uint16 if base <= 0xFFFF else np.uint32)   # 16-bit indices halve the index data
            mesh = self._mesh(np.concatenate(P).astype(np.float32),
                              np.concatenate(N).astype(np.float32),
                              np.concatenate(UV).astype(np.float32) if textured else None,
                              I, self.material(mid), name)
            self.mesh_tris[mesh] = len(I) // 3
            self.stats['triangles'] += len(I) // 3
            out.append((layer, mesh, 'faces'))

        if self.include_edges:
            segs = {}
            for e in ents.edges:
                if e.flags & (FLAG_HIDDEN | FLAG_SOFT | FLAG_SMOOTH):
                    continue
                segs.setdefault(e.layer, []).extend((e.a, e.b))
            for layer, pts in segs.items():
                pos = np.asarray(pts, np.float32)
                prim = {'attributes': {'POSITION': self._accessor(pos, 'VEC3', 34962, True)},
                        'mode': 1, 'material': self._edge_material()}
                self.g['meshes'].append({'name': name + ' edges', 'primitives': [prim]})
                out.append((layer, len(self.g['meshes']) - 1, 'edges'))
        self.mesh_cache[key] = out
        return out

    def geometry_nodes(self, ents, inherited, name):
        """Fresh nodes for one placement; the meshes they point at are shared
        (a glTF node may have only one parent)."""
        nodes = []
        for layer, mesh, kind in self._geometry_meshes(ents, inherited, name):
            self.g['nodes'].append({'mesh': mesh, 'extras': {
                'layer': self._layer_name(layer), 'kind': kind}})
            nodes.append(len(self.g['nodes']) - 1)
            self.stats['placed_triangles'] += self.mesh_tris.get(mesh, 0)
        return nodes

    def _layer_name(self, lid):
        layer = self.m.layers.get(lid)
        return layer.name if layer else 'Layer0'

    def entities_node(self, ents, inherited, depth=0):
        """Children node indices for an entity list."""
        children = list(self.geometry_nodes(ents, inherited, 'geometry'))
        for inst in ents.instances:
            if inst.flags & FLAG_HIDDEN:
                continue
            d = self.m.definitions.get(inst.definition)
            if d is None or depth > 64:
                continue
            mid = inst.material if inst.material in self.m.materials else inherited
            kids = self.entities_node(d.entities, mid, depth + 1)
            if not kids:
                continue
            self.stats['instances'] += 1
            node = {'name': inst.name or d.name, 'children': kids,
                    'extras': {'layer': self._layer_name(inst.layer),
                               'definition': d.name, 'group': inst.is_group}}
            m = list(inst.matrix)
            if m != [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]:
                node['matrix'] = m
            self.g['nodes'].append(node)
            children.append(len(self.g['nodes']) - 1)
        return children

    def _scene(self, sc):
        def pt(v, scale=INCH):  # SketchUp Z-up inches -> glTF Y-up metres
            return [v[0] * scale, v[2] * scale, -v[1] * scale] if v else None
        return {'name': sc.name,
                'hidden': [self._layer_name(i) for i in sc.hidden_layers if i in self.m.layers],
                'eye': pt(sc.eye), 'target': pt(sc.target), 'up': pt(sc.up, 1.0),
                'fov': sc.fov, 'perspective': sc.perspective}

    def build(self, root=None):
        ents = self.m.definitions[root].entities if root is not None else self.m.root
        kids = self.entities_node(ents, None)
        s = INCH
        self.g['nodes'].append({'name': 'SketchUp model', 'children': kids,
                                'matrix': [s, 0, 0, 0, 0, 0, -s, 0, 0, s, 0, 0, 0, 0, 0, 1]})
        self.g['scenes'].append({'nodes': [len(self.g['nodes']) - 1], 'extras': {
            'source': 'SketchUp %s' % self.m.version,
            'units': self.m.units,
            'layers': [{'name': l.name, 'hidden': l.hidden} for l in self.m.layers.values()],
            'scenes': [self._scene(sc) for sc in self.m.scenes],
        }})
        self.g['scene'] = 0
        for k in ('images', 'textures', 'samplers'):
            if not self.g[k]:
                del self.g[k]
        while len(self.bin) % 4:
            self.bin.append(0)
        self.g['buffers'].append({'byteLength': len(self.bin)})
        return self.g, bytes(self.bin)


def to_glb(model, include_edges=True, root=None, look=None):
    """root: optional definition id to export on its own (used for checks).
    look: a look from look.load_look(); writes material finishes and scene settings."""
    b = _Builder(model, include_edges)
    gltf, binary = b.build(root)
    if look is not None:
        b.stats['look'] = apply_look(gltf, look)
    js = json.dumps(gltf, separators=(',', ':'), ensure_ascii=False).encode('utf-8')
    js += b' ' * (-len(js) % 4)
    out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(binary))
    out += struct.pack('<II', len(js), 0x4E4F534A) + js
    out += struct.pack('<II', len(binary), 0x004E4942) + binary
    return out, b.stats


def read_glb(glb):
    """Split a .glb into its JSON dict and binary chunk."""
    jl = struct.unpack_from('<I', glb, 12)[0]
    return json.loads(glb[20:20 + jl]), glb[20 + jl + 8:]
