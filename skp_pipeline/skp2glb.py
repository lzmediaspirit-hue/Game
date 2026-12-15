#!/usr/bin/env python3
"""Command line: convert a SketchUp .skp file to .glb (and optionally a viewer page).

    python3 skp2glb.py model.skp                  -> model.glb
    python3 skp2glb.py model.skp -o out.glb --html out.html
    python3 skp2glb.py model.skp --look my_look.json   # custom finishes and lighting

The look (material finishes, lighting) comes from look.json unless --look or
--no-look is given. See LOOK.md.
"""
import argparse
import base64
import html
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import skp_reader  # noqa: E402
from to_gltf import to_glb  # noqa: E402
from look import load_look  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))


def inline_module(name):
    """look.js as inline code for the single-file page. Pages with a strict
    content security policy (hosted artifacts, many intranets) refuse to
    import a module from a data: or blob: URL, but always run inline code."""
    src = open(os.path.join(HERE, name), encoding='utf-8').read()
    names = re.findall(r'^export\s+(?:const|function)\s+(\w+)', src, re.M)
    body = re.sub(r'^export\s+', '', src, flags=re.M)
    return 'LOOK = (() => {\n%s\nreturn {%s};\n})();' % (body, ', '.join(names))


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('skp')
    ap.add_argument('-o', '--output', help='output .glb (default: next to input)')
    ap.add_argument('--html', help='also write a self-contained 3D viewer page')
    ap.add_argument('--page', choices=['viewer', 'perspective'], default='viewer',
                    help='page for --html: the full viewer (walk, overview, tags, scenes), or only the '
                         'saved Perspective view with a doors switch')
    ap.add_argument('--lang', choices=['en', 'he'], default='en', help='language of the perspective page (he: Hebrew, right to left)')
    ap.add_argument('--title', help='page title (default: the .skp file name)')
    ap.add_argument('--no-edges', action='store_true', help='leave out edge lines')
    ap.add_argument('--look', help='look file: material finishes and lighting (default look.json)')
    ap.add_argument('--no-look', action='store_true', help='plain SketchUp materials, no finishes or lighting settings')
    a = ap.parse_args()

    model = skp_reader.load(a.skp)
    look = None if a.no_look else load_look(a.look)
    glb, stats = to_glb(model, include_edges=not a.no_edges, look=look)
    out = a.output or os.path.splitext(a.skp)[0] + '.glb'
    with open(out, 'wb') as f:
        f.write(glb)
    print('SketchUp %s: %d definitions, %d materials, %d tags' % (
        model.version, len(model.definitions), len(model.materials), len(model.layers)))
    print('wrote %s (%.1f MB, %d unique / %d placed triangles, %d placed instances)' % (
        out, len(glb) / 1e6, stats['triangles'], stats['placed_triangles'], stats['instances']))

    if look is not None:
        print('look: %d materials given finishes' % len(stats.get('look', {})))

    if a.html:
        tpl = open(os.path.join(HERE, a.page + '.html'), encoding='utf-8').read()
        title = a.title or os.path.splitext(os.path.basename(a.skp))[0]
        if a.lang == 'he':
            tpl = tpl.replace('<html lang="en">', '<html lang="he" dir="rtl">', 1)
        tpl = tpl.replace("LOOK = await import('./look.js');", inline_module('look.js'))
        bundle = os.path.join(HERE, 'vendor', 'three-bundle.min.js')
        if 'window.VENDOR' in tpl and os.path.exists(bundle):
            # three.js inside the page: it opens offline, from a file, behind any firewall
            js = open(bundle, encoding='utf-8').read()
            tpl = re.sub(r'<script type="importmap">.*?</script>', lambda _: '<script>\n%s\n</script>' % js, tpl, count=1, flags=re.S)
        page = tpl.replace('/*GLB_BASE64*/""', '"%s"' % base64.b64encode(glb).decode()) \
                  .replace('<title>SketchUp viewer</title>', '<title>%s</title>' % html.escape(title))
        with open(a.html, 'w', encoding='utf-8') as f:
            f.write(page)
        print('wrote %s' % a.html)


if __name__ == '__main__':
    main()
