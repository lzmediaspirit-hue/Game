# Architecture

This pipeline opens SketchUp 2021+ `.skp` files without SketchUp, then converts them to glTF and shows them in the browser as a room you can walk through.

```
            ┌──────────────── Python (offline) ─────────────────┐       ┌──── Browser ─────┐
 model.skp ─▶ skp_reader.py ──▶ Model ──▶ to_gltf.py ──▶ model.glb ──────▶ viewer.html     │
            │   ▲ tlv.py               │                      │       │  walk / overview │
            │   └─ container + ZIP     └──▶ verify.py (checks) │       └──────────────────┘
            └─────────── skp2glb.py: command line, --html embeds the .glb in the viewer ──┘
```

| File | Role | Size |
|---|---|---|
| `tlv.py` | Reads the tag/length/value records in `model.dat` (a lazy `Node` tree) | ~70 lines |
| `skp_reader.py` | Turns a `.skp` file into a `Model`: geometry, components, materials, tags, scenes | ~330 lines |
| `to_gltf.py` | Turns a `Model` into a binary glTF | ~350 lines |
| `look.json` | The look: material finish rules and scene settings (lights, tone mapping) | |
| `look.py` | Writes the look into the glTF as standard PBR values and extensions | ~100 lines |
| `look.js` | Applies the look in any three.js app: lights, environment, room, geometry merging | ~270 lines |
| `skp2glb.py` | Command line: `.skp` to `.glb`, plus a self-contained `.html` | ~60 lines |
| `verify.py` | Checks a conversion against the reference data SketchUp keeps in the file | ~140 lines |
| `viewer.html` | three.js viewer with walk-inside and overview modes | ~750 lines |
| `FORMAT.md` | The `.skp` file format as worked out from the data | |
| `LOOK.md` | How textures, finishes and lighting are kept, and how to reuse them elsewhere | |
| `examples/minimal_three.html` | The smallest three.js page that shows a model with its look | |

The only dependencies are `numpy` and `mapbox_earcut`. The viewer loads three.js 0.170 from jsDelivr.

---

## 1. Reading the file: `tlv.py` and `skp_reader.py`

### Container
A `.skp` file is a UTF-16 header (`SketchUp Model`, then `{26.2.243}`), followed by a **ZIP archive**:
- `model.dat`: geometry and the entity database;
- `materials/*/material.xml` with their texture images;
- `meta/`, `thumbnails/`, `styles/`.

`_header()` reads the version and finds the start of the ZIP. `_Zip` re-decodes member names, because SketchUp writes them in UTF-8 without setting the ZIP flag that says so; this matters for the Hebrew material names. Files from before 2021 have no ZIP, and the reader refuses them with a clear message.

### `model.dat`
`model.dat` is nested records of the form `uint16 tag, uint32 length, payload`. `tlv.Node` reads them lazily, so the 37 MB stream is never copied, and decodes payloads as `int()`, `str()` and `doubles()`. Entity ids are little-endian integers of whatever length the record gives, usually 3 bytes.

### The `Model` (dataclasses)
```
Model
 ├─ version, units, thumbnail
 ├─ materials  {id → Material(name, color, alpha, texture bytes, tex_size)}
 ├─ layers     {id → Layer(name, hidden)}
 ├─ scenes     [Scene(name, hidden_layers, eye, target, up, fov, perspective)]
 ├─ definitions{entities-id → Definition(name, guid, entities, bbox)}
 └─ root       Entities
Entities
 ├─ faces      [Face(loops[[xyz…]…], normal, material, back_material, layer, flags, edge_ids, vertex_ids)]
 ├─ edges      [Edge(a, b, layer, flags, id)]
 ├─ instances  [Instance(definition, matrix 4×4 column-major, name, material, layer, flags, is_group)]
 └─ edge_flags {edge id → flags}
```

### How the parts are rebuilt
- **Vertices** (`0x9c4`) are 3 float64 values in inches.
- **Edges** (`0xbb8`) are pairs of vertex ids.
- **Faces** (`0xdac`) have loops of *edge uses*. Each use names an edge and a "reversed" flag, and its point is the edge's start vertex, or the end vertex when reversed. The first loop is the outline and the rest are holes.
- **Instances and groups** (`0x1964`) carry a 13-double transform: a row-major 3×3 matrix, then the translation, then w.
  - This is turned into a column-major 4×4 matrix for glTF.
  - Reading the 3×3 the other way round was bug #1. It was found because the stored bounding boxes didn't match.
- **Materials:** the material records in `model.dat` give the id and name. The colour, transparency and texture size come from `materials/<folder>/material.xml`, matched by its `name` attribute.
- **Tags** (`0x3c8c`) give a name and a hidden flag.
- **Scenes** (`0x7148`) give a name, a camera, and their hidden tags as a list of ids, each with its byte length in front.
- **Flags** (`0x7d3`): bit 0 hidden, bit 3 soft, bit 4 smooth.

The full tag map is in `FORMAT.md`.

---

## 2. Converting to glTF: `to_gltf.py`

`_Builder` walks the model from the root down.

| Concern | How it is handled |
|---|---|
| **Instancing** | Each component definition becomes one mesh, cached by (definition, inherited material). Each time a component is placed it gets **new nodes** pointing at the shared mesh. glTF forbids a node from having two parents, and breaking that rule was bug #2. |
| **Material inheritance** | A face with no material takes the nearest painted parent's material, as in SketchUp. A face with only a back material uses that. Fully transparent materials (`csClear`) are left out. |
| **Triangulation** | Each face is projected onto its plane and triangulated with **earcut**, holes included. Triangles are flipped where needed to face the stored normal. |
| **Normals** | Faces joined by *smooth* edges are grouped (union-find), and each vertex gets the area-weighted average normal of its group. Corners sharper than about 78° keep a hard edge. |
| **UVs** | Unpositioned SketchUp textures have no stored UVs. They are projected with SketchUp's rule for choosing a face's texture axes, then divided by the texture's real-world size from `material.xml`. |
| **Colour** | Material colours are converted from sRGB to linear, which is what glTF expects. Getting this wrong was bug #3. |
| **Edges** | Edges that are not hidden, soft or smooth are written as `LINES` primitives with an unlit material. |
| **Tags** | Geometry is split per tag. Every node gets `extras.layer`, `extras.kind` (`faces` or `edges`) and `extras.definition`. |
| **Units and axes** | The root node scales inches to metres (×0.0254) and rotates SketchUp's Z-up to glTF's Y-up. |
| **Scene extras** | The source version, the units, all tags with their hidden flags, and the scenes (hidden tags and camera in glTF coordinates). |

**Look stage (`look.py`).** After the glTF is built, each material is matched against the rules in `look.json`. The matched finish is written as roughness, metalness, `KHR_materials_clearcoat` or transmission/IOR/volume, and the scene settings go into `scene.extras.look`. Textures pass through untouched. See `LOOK.md`.

The output is a single GLB with images embedded. Indices are 16-bit wherever a mesh has fewer than 65,536 vertices, which is almost always. The sample file comes to 5.9 MB, with 65k unique and 199k placed triangles.

---

## 3. Verification: `verify.py`

The file carries its own reference data, so SketchUp isn't needed to check a conversion.

1. **Bounding boxes.**
   - SketchUp stores each component's bounding box (`0x13a0`).
   - `verify.py` recomputes every box the way SketchUp does: from the component's own vertices and edges, plus the transformed corners of each child's stored box.
   - Any error in parsing, transforms or references shows up here.
   - Result on the sample file: 1,430 of 1,430 match. With bug #1 put back, 31 fail, some by up to 81 inches.
2. **Face loops.** Outlines must run counter-clockwise around the stored normal, and holes clockwise. All 31,124 loops large enough to test pass; slivers under 0.06 mm are skipped.
3. **glTF node tree.** No node may have two parents, and every visible placement must produce a node. Result: 861 placements written, 861 expected.
4. **Textures and look.** Every SketchUp texture must be embedded byte for byte, which guarantees full resolution, with its real-world size, and every material must carry the finish `look.json` gives it. Result: 10 of 10 textures identical, 22 materials finished.

The script exits non-zero on failure, so it can run in CI.

These cross-checks were done by hand while building the pipeline and aren't in `verify.py`:
- **SketchUp's thumbnails** (`thumbnails/*.png`): shapes and orientations matched. The finishes in them are out of date.
- **Cabinet Sense attributes:** each part's `material` attribute agreed with the material assigned to it.

---

## 4. Viewer: `viewer.html`

This is one HTML file. three.js loads as an ES module through an import map. The model comes from an embedded base64 GLB (`skp2glb.py --html`) or from `model.glb` next to the page, and a `.glb` dropped on the page replaces it.

```
open(glb) ─▶ tags / scenes / stats ─▶ roomBox (from wall components) ─▶ buildRoom() ─▶ rebuildGrid()
                                                                            │              │
                                                          floor, ceiling, lights   occupancy + distance field
                                                                                           │
render loop ── walk: stepWalk() + drawMap()          overview: OrbitControls ◀── setMode()
```

### Rendering
The viewer reads the look stored in the `.glb` and applies it through `look.js`, the same module other apps use:
- ACES tone mapping and sRGB output.
- Environment lighting from three.js's `RoomEnvironment`, plus a hemisphere light.
- One directional "sun" light that casts PCF soft shadows.
- In walk mode, a grid of ceiling downlights (point lights) is added.
- Faces with no SketchUp material are shown as warm plaster.

### Performance
A SketchUp file is thousands of small parts. Drawn as loaded, the shop fit-out took about 4,900 draw calls a frame and redrew its 4096 px shadow map every frame. The viewer now:

| Technique | Effect |
|---|---|
| **Merged geometry** (`LOOK.mergeModel`) | One mesh per material and tag path, baked to world space. The shop draws in 95 calls instead of 4,877; the kitchen in 70. The loaded tree is kept, undrawn, for picking, tags and the floor plan. |
| **Render on demand** | A frame is drawn only when the camera moves or something changes. A still view costs nothing. |
| **Static shadows** | The shadow map is drawn once and redrawn only when the visible geometry changes. |
| **Adaptive resolution** | While moving, the pixel ratio drops if frames are slow and climbs back when they are fast. When the view settles, one frame is drawn at full resolution. |
| **Capped lights** | Every downlight keeps its glowing disc (one instanced draw), but at most 9 real point lights are placed, brighter and wider, so the room gets the same light. Hiding the ceiling dims them instead of removing them, so no shader is recompiled. |
| **Cheap glass** | Glass is drawn as a reflective see-through sheet instead of with transmission, which re-renders the scene behind it. The `.glb` keeps real transmission for other tools. |
| **Phone settings** | On touch screens: resolution capped at 1.5×, cheaper shadow filtering, at most 4 real lights, texture filtering capped at 4×. The resolution isn't switched up when you stop, because each switch costs a hitch. |
| **Shaders compiled while loading** | Every material is compiled behind the loading screen, so the first steps don't freeze. |
| **Picking overlay** | The picked part is highlighted with an overlay mesh instead of a cloned material. |

On the test machine's software renderer, a walking frame of the shop went from 3.3 s to 0.73 s and the kitchen from 1.07 s to 0.42 s; on a real GPU both run at the display rate.

### Room
- The room's box comes from the wall components (definitions named `wall…`); if there are none, the whole model's box is used.
- `LOOK.addRoom` adds a procedural oak-plank floor, a ceiling at wall height, and downlights; the ceiling and downlights show only in walk mode.

### Walking
- **Floor plan:** the real triangles of every visible part are cut to the band between 0.12 m and 1.85 m above the floor and marked on a 5 cm grid: edges for upright faces, the whole area for flat ones such as worktops and shelves. Using triangles rather than each part's bounding box matters: an angled wall's box covers a large triangle of open floor. Each part's footprint is worked out once (about 70 ms for the shop) and reused when tags change. Walls are marked separately so the mini-map can draw them darker.
- **Clearance:** a two-pass distance transform gives each cell its distance to the nearest obstacle.
- **Collision:** you can move to a point if it has more than 0.22 m of clearance. Clearance is blended between grid cells, so it changes smoothly instead of in 5 cm steps. When a step is blocked, the part of it pointing into the obstacle is dropped (using the clearance gradient), so you slide along walls at any angle.
- **Easing:** speed eases in and out over about 0.1 s, and click-to-walk slows down as it arrives.
- **Start position:** the cell with the most clearance inside the room, facing the middle of the furniture.
- **Controls:**
  - drag to look, with yaw and pitch clamped to ±77°;
  - W A S D or the arrow keys to walk, Q and E or ←/→ to turn, Shift to hurry;
  - an on-screen joystick on touch screens;
  - the scroll wheel changes the field of view.
- **Click to walk:** a click that isn't a drag is raycast. A hit on the floor walks you there, first moving the target to the nearest free spot. A hit on a part shows its name, component, tag, material and size.
- **Mini-map:** a cached image of the floor plan, with your position and view cone drawn each frame. Clicking it walks you there.

### Overview
- Orbit controls with 3D, Front, Top and Side views, and Fit.
- Edge lines and X-ray modes.
- Tag toggles in three groups: cabinet parts, walls and other tags.
- **Scenes:** each scene applies its hidden tags, then frames the model from the scene camera's *direction*. In this file the saved cameras point at where the model used to be.

### Mode-specific defaults
Walk mode hides edge lines and the `_csSwing` door-swing marks, so the room looks finished. Overview shows them.

---

## 5. Bugs found during review (fixed)

| # | Bug | How it was found | Effect |
|---|---|---|---|
| 1 | Transform 3×3 read column by column instead of row by row | 52 of 1,430 stored bounding boxes didn't match | Parts rotated the wrong way; panels and doors sticking out about 4 m |
| 2 | Geometry nodes shared between parents | Checking which glTF nodes had several parents | 363 repeated parts (handles, legs, hinges) missing |
| 3 | sRGB colours written as linear | Code review | Plain colours washed out |
| 4 | Start position compared clearance in grid cells with a distance in metres | The shop design started 5 cm from a wall, where you could not move | Stuck at the start |
| 5 | Showing or hiding the ceiling overwrote the look's fill-light strength | Code review | Lighting differed from `look.json` |
| 6 | Opening another model kept the old one's geometry, materials and textures in GPU memory, and each click cloned a material | Code review | Memory grew with every file and click |
| 7 | The floor plan marked each part's whole bounding box | The shop's angled walls blocked a large area of open floor | Invisible walls in empty space |

## 6. Known limits
- **Older files:** SketchUp files from 2020 and earlier aren't supported.
- **Textures:** textures a user positioned by hand get the default projection, because none were found in this file.
- **Not converted:** dimensions, text, section planes and construction geometry.
- **Back faces:** a face's back material is shown only when its front has none.
- **Walk-through extras:** the floor, ceiling and lights are added by the viewer; they aren't in the SketchUp file.

## 7. Running it
```bash
pip install -r requirements.txt
python3 skp2glb.py model.skp -o model.glb --html model.html   # convert
python3 verify.py model.skp                                   # check
# open model.html in a browser (it needs internet access for three.js)
```
