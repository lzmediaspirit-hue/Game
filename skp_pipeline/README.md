# skp_pipeline: open SketchUp files without SketchUp

This pipeline converts a SketchUp 2021+ `.skp` file into a standard binary glTF (`.glb`) and shows it in a browser 3D viewer. It reads the `.skp` file directly; it doesn't need SketchUp or its SDK. The format notes are in [FORMAT.md](FORMAT.md).

```
.skp ──skp_reader.py──▶ Model (faces, edges, components, materials, tags, scenes)
                         │
                         └──to_gltf.py──▶ .glb ──viewer.html──▶ interactive 3D in the browser
```

## Use

```bash
pip install -r requirements.txt
python3 skp2glb.py model.skp                       # writes model.glb
python3 skp2glb.py model.skp --html model.html     # plus a single-file viewer page
```

- Open `model.html` in any browser. It holds the model, so it can be emailed or shared as one file.
- Or put `viewer.html` (renamed `index.html`) next to `model.glb` on any web server.
- Any glTF tool, such as Blender, three.js or Windows 3D Viewer, also opens the `.glb`.

## What is converted

- **Geometry:** faces, including holes, triangulated with earcut, and edges drawn as lines (soft and smooth edges are left out).
- **Components and groups:** kept as a node tree with their transforms. Each definition's mesh is stored once and reused by every instance.
- **Materials:** colours, transparency and textures. Texture coordinates are projected the way SketchUp does for unpositioned textures. Faces with no material take the material painted on their parent, as in SketchUp.
- **Tags (layers):** each node records its tag, and tags hidden in the file start hidden in the viewer.
- **Scenes:** each scene's hidden tags and camera direction.
- **Units:** SketchUp's inches with Z up become metres with Y up.

## The viewer

- Orbit, pan and zoom, with 3D, Front, Top and Side views and Fit.
- Edges on/off and an X-ray mode.
- Buttons for the scenes saved in the file. These frame the model from each scene's viewing direction, because saved cameras can be stale after a design moves.
- Tag toggles, grouped into cabinet parts, walls and other tags.
- Click a part to see its name, component, tag and material.
- Drop another `.glb` onto the page to open it.

## Limits

- **Older files:** SketchUp 2020 and earlier use a different binary layout, and the reader reports that clearly.
- **Positioned textures:** textures the user positioned by hand use the default projection.
- **Not yet converted:** dimensions, text, section planes and curved-surface smoothing (faces are flat shaded).
