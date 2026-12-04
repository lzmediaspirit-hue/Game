"""Write a look (look.json) into a glTF: material finishes and scene settings.

The finishes become standard glTF so every glTF reader sees them, not just
our viewer:

  roughness, metalness     pbrMetallicRoughness.roughnessFactor / metallicFactor
  color, opacity           pbrMetallicRoughness.baseColorFactor (+ alphaMode)
  clearcoat                KHR_materials_clearcoat
  transmission (glass)     KHR_materials_transmission, KHR_materials_ior, KHR_materials_volume

Textures are never touched: they stay embedded byte for byte at the
resolution SketchUp stored them, and the texture's real-world size stays in
the UVs. The scene settings (tone mapping, lights, environment) go into the
scene's extras as "look"; look.js applies them in three.js.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_LOOK = os.path.join(HERE, 'look.json')


def load_look(path=None):
    with open(path or DEFAULT_LOOK, encoding='utf-8') as f:
        look = json.load(f)
    for r in look.get('materials', []):
        r['_re'] = re.compile(r['match'], re.I)
    return look


def srgb_to_linear(x):
    """sRGB channel in 0..1 -> linear, as glTF colour factors are linear."""
    return x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4


def srgb_hex_to_linear(h):
    h = h.lstrip('#')
    return [srgb_to_linear(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]


def rule_for(look, name):
    for r in look.get('materials', []):
        if r['_re'].search(name or ''):
            return r
    return None


def apply_look(gltf, look):
    """Apply the look to a glTF JSON dict in place. Returns {material name: rule match}."""
    used = set(gltf.get('extensionsUsed', []))
    report = {}
    for m in gltf.get('materials', []):
        name = m.get('name', '')
        if 'KHR_materials_unlit' in m.get('extensions', {}):
            continue                                   # edge lines stay flat
        pbr = m.setdefault('pbrMetallicRoughness', {})
        base = pbr.setdefault('baseColorFactor', [1, 1, 1, 1])
        if name == 'Default' and look.get('unpainted'):
            base[:3] = srgb_hex_to_linear(look['unpainted'])
        r = rule_for(look, name)
        if r is None:
            continue
        report[name] = r['match']
        if 'color' in r:
            base[:3] = srgb_hex_to_linear(r['color'])
        if 'opacity' in r:
            base[3] = r['opacity']
        if 'roughness' in r:
            pbr['roughnessFactor'] = r['roughness']
        if 'metalness' in r:
            pbr['metallicFactor'] = r['metalness']
        ext = m.setdefault('extensions', {})
        if r.get('clearcoat'):
            ext['KHR_materials_clearcoat'] = {'clearcoatFactor': r['clearcoat'],
                                              'clearcoatRoughnessFactor': r.get('clearcoatRoughness', 0.1)}
            used.add('KHR_materials_clearcoat')
        if r.get('transmission'):
            ext['KHR_materials_transmission'] = {'transmissionFactor': r['transmission']}
            ext['KHR_materials_ior'] = {'ior': r.get('ior', 1.5)}
            ext['KHR_materials_volume'] = {'thicknessFactor': r.get('thickness', 0.005)}
            used.update(['KHR_materials_transmission', 'KHR_materials_ior', 'KHR_materials_volume'])
            # transmission replaces alpha blending; tint stays, lightened so glass reads clear
            base[:3] = [c + (1 - c) * 0.6 for c in base[:3]]
            base[3] = 1.0
        if not ext:
            del m['extensions']
        if base[3] >= 0.999:
            m.pop('alphaMode', None)
        else:
            m['alphaMode'] = 'BLEND'
        m.setdefault('extras', {})['look'] = r['match']
    if used:
        gltf['extensionsUsed'] = sorted(used)
    scene = dict(look.get('scene', {}))
    for s in gltf.get('scenes', []):
        s.setdefault('extras', {})['look'] = scene
    return report
