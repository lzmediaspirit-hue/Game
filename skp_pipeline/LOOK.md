# Keeping the look

This explains how a converted model keeps its textures, finishes and lighting, so it looks the same wherever the `.glb` is opened: in this viewer, in your own three.js app, or in another 3D tool.

The look has four parts, and each one lives in a definite place:

| Part | Where it lives | Who applies it |
|---|---|---|
| 1. **Textures and colours** | Inside the `.glb`: the original image files and real-world texture sizes from the `.skp` | Any glTF reader |
| 2. **Finishes** (gloss, metal, glass) | Inside the `.glb` as standard glTF PBR values and extensions, from `look.json` | Any glTF reader that supports the extensions |
| 3. **Scene look** (tone mapping, exposure, environment, lights) | Inside the `.glb` as `scene.extras.look`, from `look.json` | `look.js` in three.js; set by hand elsewhere |
| 4. **Room dressing** (plank floor, ceiling, downlights) | The viewer only | `addRoom` in `look.js` |

```
model.skp ──skp_reader──▶ Model ──to_gltf──▶ glTF ──look.py + look.json──▶ model.glb
                                                                             │
                              ┌──────────────────────────────────────────────┤
                              ▼                                              ▼
                 three.js: GLTFLoader + look.js                 Blender / Unity / Unreal / model-viewer
                 (viewer.html, examples/minimal_three.html)     (read the materials; set lights by hand)
```

---

## 1. Textures and colours: carried over exactly

- **Images are copied, never re-encoded.** Each SketchUp texture image is embedded in the `.glb` byte for byte, so it keeps its full resolution and its original JPEG or PNG data.
- **Real-world size is kept.** SketchUp sizes a texture in inches, for example a 1220 × 2440 mm stone slab. The UVs are computed with that size, the same way SketchUp projects unpositioned textures. The size is also stored in each material's `extras.tex_size`.
- **Sampling:** textures repeat in both directions with mipmapping (`REPEAT`, `LINEAR_MIPMAP_LINEAR`). `look.js` adds maximum anisotropic filtering, so worktops seen at a low angle stay sharp.
- **Colour space:**
  - SketchUp colours are sRGB, and glTF stores them linear, so the converter converts them.
  - Texture images stay sRGB, as glTF expects.
  - The renderer outputs sRGB.
- **Checking it:** `verify.py` compares every embedded image with the one in the `.skp` and checks its stored size. On the sample file, all 10 textures match:

  ```
  textures: 10 embedded byte-identical at full resolution
     2091-סטון-v      658x898 px, 1220 x 2440 mm
     7180-v           658x898 px,  658 x  898 mm
     ...
  ```

> Note on the sample file: `2091-סטון-h`, the rotated stone, is a landscape image, but the file gives it the same portrait size (1220 × 2440 mm) as the upright version. SketchUp shows it stretched exactly the same way, so the conversion matches SketchUp. To fix it, swap the texture size in SketchUp.

## 2. Finishes: written into the `.glb`

SketchUp materials have only a colour, a texture and an opacity; they don't say whether a surface is matt, glossy or metal. `look.json` adds that, with rules matched against material names (case-insensitive regular expressions, first match wins):

```json
{"match": "stone|marble|quartz|סטון|שיש", "roughness": 0.22, "clearcoat": 0.35, "clearcoatRoughness": 0.15}
```

`look.py` writes each matched rule into the material as **standard glTF**, so it isn't tied to this viewer:

| Rule key | glTF |
|---|---|
| `roughness`, `metalness` | `pbrMetallicRoughness.roughnessFactor`, `metallicFactor` |
| `color`, `opacity` | `baseColorFactor` (sRGB hex is converted to linear) and `alphaMode` |
| `clearcoat`, `clearcoatRoughness` | `KHR_materials_clearcoat` |
| `transmission`, `ior`, `thickness` | `KHR_materials_transmission`, `KHR_materials_ior`, `KHR_materials_volume` |

The extensions are listed under `extensionsUsed`, not `extensionsRequired`. A reader that doesn't know an extension still opens the file and uses the plain roughness and metalness values.

Built-in rules:

| Rule | Finish | Matches in the sample file |
|---|---|---|
| `csWallBack` | Plaster, opaque. Cabinet Sense paints the outside of walls a translucent blue as a drafting aid. | csWallBack |
| `csWall…` | Matt plaster, neutral off-white (Cabinet Sense paints the inner face peach, csWallFront) | csWallFront, csWallMoulding |
| glass / mirror | Clear glass with transmission, IOR 1.5 | Glass_Basic_01 |
| steel / metal / handle | Brushed metal | csHandleDefaultDefault |
| stone / marble / quartz | Polished stone with a light clearcoat | 2091-סטון |
| gloss / lacquer | High-gloss lacquer | — |
| white / matt / paint | Satin lacquer | לבן_טאפ_1311 |
| formica / laminate | Satin laminate | פורמייקה-בירמן-2023-יער-1 |
| oak / walnut / wood / veneer / 4-digit code | Satin wood | D548918_אגוז, 7180 |
| anything else | Neutral satin | — |

Faces with no SketchUp material (`Default`) get the `unpainted` colour, a warm plaster.

**Changing the look:** copy `look.json`, edit or add rules, then run `python3 skp2glb.py model.skp --look my_look.json`. Put specific rules above general ones, because the first match wins. `--no-look` exports the plain SketchUp materials.

## 3. Scene look: tone mapping, environment, lights

glTF can't store lighting or camera settings, so the `scene` section of `look.json` is written to the glTF scene's extras. three.js's `GLTFLoader` puts it in `gltf.scene.userData.look`.

| Setting | Value | Why |
|---|---|---|
| `toneMapping` | Neutral (Khronos PBR Neutral) | Keeps texture colours as in the swatch; ACES lightened and greyed wood and laminate by about 40% |
| `exposure` | 0.85 | A lit wood front renders close to its swatch instead of 1.4x brighter |
| `environment` | `room`: three.js's RoomEnvironment, a neutral studio | Gives every surface soft, even reflections, which is what makes the stone and lacquer read as glossy |
| `environmentIntensity` | 0.6 | |
| `hemi` | Near-white sky (#fffdf9) over a neutral floor bounce (#8a867f), 0.55 | Fill light so shaded sides aren't black |
| `sun` | Near-white (#fff8f0), 2.6, 4096 px soft shadow map | Key light with soft shadows, from above the front-right |
| `downlights` | Soft warm white (#fff6ee), 2.2, one every 1.4 m, at most 9 real lights | Recessed ceiling lights for interior views |
| `hideTags` | `_csSwing` | Door-swing marks aren't part of the finished room |

**In three.js,** `look.js` applies all of this:

```js
import {setupRenderer, setupScene, prepareModel, mergeModel, visibleBox, fitLights} from './look.js';
const gltf = await new GLTFLoader().loadAsync('model.glb');
const look = gltf.scene.userData.look;
setupRenderer(THREE, renderer, look);                           // sRGB output, Neutral tone mapping, soft shadows
const lights = setupScene(THREE, renderer, scene, look, {RoomEnvironment});
prepareModel(THREE, gltf.scene, renderer, look);                // anisotropy, shadows, hidden tags
scene.add(mergeModel(THREE, gltf.scene));                       // same picture in far fewer draw calls
fitLights(THREE, lights, visibleBox(THREE, gltf.scene));        // key light and shadow sized to the model
```

`examples/minimal_three.html` is a complete page that does this in about 40 lines.

`mergeModel` is optional; it doesn't change the picture. It joins the thousands of SketchUp parts into one mesh per material and tag, which is what keeps large designs smooth. For a viewer that should stay light on phones, `prepareModel(..., {fastGlass: true})` draws glass without transmission, and `addRoom` adds the walk-through floor, ceiling and downlights. `viewer.html` uses the same module; `skp2glb.py --html` inlines it so the page is a single file.

**In other tools,** the materials load by themselves. Recreate the scene settings from the table above:
- **Blender:** File → Import → glTF 2.0 maps the clearcoat, transmission, IOR and volume extensions to the Principled BSDF. For lighting:
  - set Color Management → View Transform to *Filmic* or *AgX*;
  - add a Sun light, strength about 3, angle about 2° for soft shadows;
  - add a neutral studio HDRI at about 0.6 strength.
  - Cycles gives the most realistic result.
- **`<model-viewer>`, Babylon.js, Unity (glTFast), Unreal (glTF importer):** all read glTF PBR values. Support for the clearcoat and transmission extensions varies by version; where they aren't supported, surfaces fall back to the base roughness and metalness. Use a neutral environment with filmic or ACES tone mapping.

## 4. Room dressing (viewer only)

The `.skp` contains the cabinets and walls, but no floor finish, ceiling or light fittings. The viewer adds these for the walk-through:
- a procedural oak-plank floor (a 1024 px canvas texture, planks about 1.6 m long);
- a ceiling at wall height;
- downlights on a 1.4 m grid: each gets a glowing disc, and at most 9 real lights (`downlights.maxLights`) light the room. They are spotlights recessed in the ceiling, shining down in a soft cone, so walls and cabinet fronts get the gentle pools of light a real downlight gives. The ceiling has a little light of its own, standing in for the light bounced up from the floor;
- an oiled-oak floor: planks of slightly different tones, grain, knots, and seams in a bump map so they catch the light;

They aren't written into the `.glb`, so the file holds only what the designer drew. `addRoom` in `look.js` gives other three.js apps the same room.

Both pages also add, when the model is opened (again not written into the `.glb`):
- **Wall plaster** (`walls`, default `#d9d5cd`): each wall's own faces get one plaster colour, a shade darker and greyer than the white cabinet panels, so walls and cabinets read as different things. Windows and anything else set into a wall keep their materials. `paintWalls` in `look.js`.
- **Backsplash** (`backsplash.height`, default 0.6 m; 0 turns it off): a panel on the wall above every countertop edge that meets a wall. It has the countertop's material, texture scale and thickness, and stands on it. Cabinet Sense countertops are user-drawn panels (tag `_csUserDrawn`): flat slabs between 0.7 and 1.1 m high. Under a window or a wall cabinet the panel is lowered to fit. Tall units, appliances and panels already standing on the counter cut it off. At a corner the second panel stops at the first. Each panel carries its wall's tag, so it hides with that wall. `findCountertops` and `addBacksplash` in `look.js`.
- **End panels**: a hand-drawn side panel (tag `_csUserDrawn`) that is shallower than the cabinets it closes is stretched to their full depth, doors included, at most 30 cm a side. Only its outer edges move, so a notch still runs across an open niche and nowhere else. `fitEndPanels` in `look.js`.
- **Windows**: a window drawn only as a flat, unpainted face on a wall becomes a slim white frame with a mullion and a sill, and glass that shows soft daylight. `dressWindows` in `look.js`.
- **Outlines** (`edges`, default `#34322f` at 45 %): thin graphite lines. Faces are pushed a hair back in depth (polygon offset), so the lines lie cleanly on them instead of breaking up.

On the perspective page the countertops stay on screen when the invisibility switch cuts away their wall (`keepCountertops`).

## Checklist for using the pipeline somewhere else

1. Convert with the look: `python3 skp2glb.py model.skp -o model.glb` (it uses `look.json` by default).
2. Check: `python3 verify.py model.skp`. This should print `PASS` with every texture byte-identical.
3. Load `model.glb` with any glTF 2.0 loader. Don't re-export it through a tool that recompresses or resizes textures, or you lose the full resolution.
4. Apply the scene look, with `look.js` in three.js or by hand elsewhere. Use sRGB output, filmic/ACES tone mapping, a neutral environment and a soft key light.
5. For more detail at a low angle, raise the device pixel ratio or use supersampling. The textures are as sharp as the source images allow (620–900 px across each material swatch in this file); a sharper result needs higher-resolution images in SketchUp.


## 5. Ambient occlusion (perspective page)

Once the view is still, the perspective page draws one more frame with ground-truth ambient occlusion (three.js `GTAOPass`). This is the soft shadow where cabinets meet the floor, the walls and each other. While you turn or walk, the faster picture without it is shown. On a computer every frame goes through the same passes; on a phone see section 6 (the background is matched so the switch does not show).

The single-file page carries three.js itself (`vendor/three-bundle.min.js`, built by `vendor/build_vendor.sh`). It opens offline, straight from a file, with no CDN; only the web fonts need a connection, and system fonts stand in without one.

## 6. Phone speed

On every device (phones and computers alike, since laptops with built-in graphics lag too) the perspective page keeps the expensive work for still pictures; phones get the extra savings marked below:

- While the camera moves, the scene is drawn straight to the screen, without the ambient-occlusion composer.
- The resolution while moving adapts: if frames take longer than about 1/45 s it steps down (to 0.7× at the lowest), and climbs back when frames are fast.
- Once the view has been still for 450 ms, one full-resolution frame with ambient occlusion is drawn.
- `prepareModel(..., {lite: true})` drops clear coat and sheen; at most 3 downlights cast light.
- On a phone held upright, the start view fits the kitchen across the screen's width.
