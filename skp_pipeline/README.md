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
python3 skp2glb.py model.skp --html persp.html --page perspective   # --lang he for a Hebrew page, --title "..." for its title. Only the saved Perspective view: doors (and drawer fronts), invisibility, walk (joystick on phones) and landscape switches, and a choice of kitchen when the file holds several side by side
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
- **The look:** material finishes (glossy stone, satin wood, lacquer, metal, glass) and the lighting settings, from `look.json`. Textures stay byte-identical to the SketchUp file. See [LOOK.md](LOOK.md).

To use the model in your own three.js app with the same look, see `look.js` and `examples/minimal_three.html`.

## Checking a conversion

```bash
python3 verify.py model.skp
```

This compares the parsed model with the data SketchUp stores in the file:
- every component's bounding box, which catches wrong transforms, vertices or references;
- face loop winding against the stored normals;
- the glTF node tree, where every placement must have its own node;
- textures, which must be embedded byte for byte with their real-world sizes, and the finish each material gets from `look.json`.

On the sample file all 1,430 bounding boxes match.

## The viewer

**Walk inside (default).** You start standing in the room at 1.6 m eye height, with a floor, a ceiling with downlights, and shadows.
- Drag to look around.
- W A S D or the arrow keys walk, and Shift walks faster. Phones get an on-screen joystick.
- Click or tap the floor to walk there.
- Walls and cabinets block you, using a floor plan built from the model.
- A plan view in the corner shows where you stand and which way you face. Click it to go there.
- Scroll to widen or narrow your view.
- Door-swing marks and edge lines are hidden in this mode so the room looks finished.

It stays smooth on large designs: the parts are merged into a few dozen meshes, nothing is redrawn while the view is still, and the resolution adapts while you move.

**Overview.**

- Orbit around the whole room, pan and zoom, with 3D, Front, Top and Side views and Fit.
- Edges on/off and an X-ray mode.
- Buttons for the scenes saved in the file. These frame the model from each scene's viewing direction, because saved cameras can be stale after a design moves.
- Tag toggles, grouped into cabinet parts, walls and other tags.
- Click a part to see its name, component, tag and material.
- Drop another `.glb` onto the page to open it.

## Limits

- **Older files:** SketchUp 2020 and earlier use a different binary layout, and the reader reports that clearly.
- **Positioned textures:** textures the user positioned by hand use the default projection.
- **Not yet converted:** dimensions, text and section planes.

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the pipeline is built and checked.
