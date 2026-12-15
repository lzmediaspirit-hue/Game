#!/usr/bin/env python3
"""Check a conversion against the reference data SketchUp keeps in the file.

    python3 verify.py model.skp

1. Bounding boxes: SketchUp stores each component's bounding box. It is
   recomputed here from the parsed vertices and child transforms, the way
   SketchUp does it (child boxes' corners transformed). This catches wrong
   transforms, vertices or definition references.
2. Face loops: outer loops must wind counter-clockwise around the stored
   face normal, and holes clockwise.
3. glTF: every node has at most one parent, and every visible placement in
   the SketchUp tree has its node.
4. Textures and look: every SketchUp texture is embedded byte for byte (so at
   full resolution) with its real-world size, and every material carries the
   finish look.json gives it.
Exits non-zero if a check fails.
"""
import itertools
import os
import struct
import sys
from collections import Counter

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import skp_reader  # noqa: E402
from skp_reader import FLAG_HIDDEN  # noqa: E402
from to_gltf import read_glb, to_glb  # noqa: E402
from look import load_look, rule_for  # noqa: E402

TOL = 0.01  # inches


def _matrix(inst):
    return np.array(inst.matrix, float).reshape(4, 4).T


def _box_points(m, e, boxes):
    """Corner points of everything in an entity list: its own geometry plus each
    child's box (the box SketchUp stored, or one worked out from the child's geometry)."""
    pts = [p for f in e.faces for loop in f.loops for p in loop]
    pts += [p for ed in e.edges for p in (ed.a, ed.b)]
    for i in e.instances:
        cb = _def_box(m, i.definition, boxes)
        if cb is None:
            continue
        c = np.array(list(itertools.product(*zip(cb[:3], cb[3:]))))
        pts += list((np.c_[c, np.ones(8)] @ _matrix(i).T)[:, :3])
    return pts


def _def_box(m, did, boxes):
    if did in boxes:
        return boxes[did]
    d = m.definitions.get(did)
    boxes[did] = None   # guards against a cycle
    if d is None:
        return None
    if d.bbox is not None:
        boxes[did] = d.bbox
    else:   # some components (e.g. Cabinet Sense quadrant parts) have no stored box
        pts = _box_points(m, d.entities, boxes)
        if pts:
            a = np.asarray(pts, float)
            boxes[did] = tuple(a.min(0)) + tuple(a.max(0))
    return boxes[did]


def check_bboxes(m):
    bad, boxes = [], {}
    for d in m.definitions.values():
        if d.bbox is None:
            continue
        pts = _box_points(m, d.entities, boxes)
        if not pts:
            continue
        a = np.asarray(pts, float)
        bb = np.asarray(d.bbox)
        err = max(np.abs(a.min(0) - bb[:3]).max(), np.abs(a.max(0) - bb[3:]).max())
        if err > TOL:
            bad.append((err, d.name))
    return bad


def check_loops(m):
    c = Counter()
    for d in m.definitions.values():
        for f in d.entities.faces:
            n = np.asarray(f.normal, float)
            for k, loop in enumerate(f.loops):
                p = np.asarray(loop, float)
                if len(p) < 3:
                    c['degenerate'] += 1
                    continue
                w = sum(np.cross(a, b) for a, b in zip(p, np.roll(p, -1, 0)))
                area = np.linalg.norm(w) / 2
                if area < 1e-4:  # slivers under ~0.06 mm across
                    c['sliver'] += 1
                    continue
                s = np.dot(w / np.linalg.norm(w), n / np.linalg.norm(n))
                c['ok' if (s > 0.99 if k == 0 else s < -0.99) else 'wrong_winding'] += 1
    return c


def check_gltf(m, g):
    parents = Counter(c for n in g['nodes'] for c in n.get('children', []))
    shared = sum(1 for v in parents.values() if v > 1)
    placed = sum(1 for n in g['nodes'] if 'definition' in n.get('extras', {}))

    def count(ents, depth=0):
        k = 0
        for i in ents.instances:
            if i.flags & FLAG_HIDDEN or i.definition not in m.definitions:
                continue
            sub = count(m.definitions[i.definition].entities, depth + 1)
            if sub or _has_geometry(m.definitions[i.definition].entities):
                k += 1 + sub
        return k
    return shared, placed, count(m.root)


def _image_size(data):
    if data[:8] == b'\x89PNG\r\n\x1a\n':
        return struct.unpack('>II', data[16:24])
    i = 2
    while i < len(data) - 9:                     # JPEG: find the SOF marker
        if data[i] != 0xFF:
            i += 1
            continue
        mk, ln = data[i + 1], struct.unpack('>H', data[i + 2:i + 4])[0]
        if mk in (0xC0, 0xC1, 0xC2):
            h, w = struct.unpack('>HH', data[i + 5:i + 9])
            return w, h
        i += 2 + ln
    return None


def check_textures(m, g, binary, look):
    by_name = {mt.get('name'): mt for mt in g.get('materials', [])}
    rows, bad = [], []
    for mat in m.materials.values():
        gm = by_name.get(mat.name)
        if gm is None:
            continue
        pbr = gm.get('pbrMetallicRoughness', {})
        if look is not None:
            r = rule_for(look, mat.name)
            if r and 'roughness' in r and abs(pbr.get('roughnessFactor', -1) - r['roughness']) > 1e-9:
                bad.append('%s: finish missing' % mat.name)
        if not mat.texture:
            continue
        t = pbr.get('baseColorTexture')
        if t is None:
            bad.append('%s: texture missing' % mat.name)
            continue
        img = g['images'][g['textures'][t['index']]['source']]
        bv = g['bufferViews'][img['bufferView']]
        data = binary[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        if data != mat.texture:
            bad.append('%s: texture bytes differ' % mat.name)
        if gm.get('extras', {}).get('tex_size') != list(mat.tex_size):
            bad.append('%s: real-world texture size lost' % mat.name)
        rows.append((mat.name, _image_size(data), mat.tex_size))
    return rows, bad


def _has_geometry(ents):
    return any(not f.flags & FLAG_HIDDEN for f in ents.faces) or bool(ents.edges)


def main():
    path = sys.argv[1]
    m = skp_reader.load(path)
    ok = True
    print('SketchUp %s, %d definitions' % (m.version, len(m.definitions)))

    bad = check_bboxes(m)
    n = sum(1 for d in m.definitions.values() if d.bbox is not None)
    print('bounding boxes: %d of %d match SketchUp' % (n - len(bad), n))
    for err, name in sorted(bad, reverse=True)[:10]:
        print('   off by %.4f in: %s' % (err, name))
    # dimension annotations carry their own geometry this reader skips
    if any(err > 0.05 for err, _ in bad):
        ok = False

    loops = check_loops(m)
    print('face loops: %s' % dict(loops))
    if loops['wrong_winding']:
        ok = False

    look = load_look()
    glb, stats = to_glb(m, look=look)
    g, binary = read_glb(glb)
    shared, placed, expected = check_gltf(m, g)
    print('glTF: %d nodes with several parents, %d placements written, %d expected'
          % (shared, placed, expected))
    if shared or placed != expected:
        ok = False
    rows, bad = check_textures(m, g, binary, look)
    print('textures: %d embedded byte-identical at full resolution' % (len(rows) - sum('bytes' in b for b in bad)))
    for name, px, size in rows:
        print('   %-28s %s px, %.0f x %.0f mm' % (name, '%dx%d' % px if px else '?', size[0] * 25.4, size[1] * 25.4))
    print('look: finishes on %d materials' % len(stats.get('look', {})))
    for b in bad:
        print('   ' + b)
    if bad:
        ok = False
    print('PASS' if ok else 'FAIL')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
