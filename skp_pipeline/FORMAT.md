# SketchUp 2021+ `.skp` format notes

Worked out by inspecting a SketchUp 26.2 file. Nothing here comes from the SketchUp SDK.

## Container

| Bytes | Content |
|---|---|
| `FF FE FF` + len + UTF-16 | `SketchUp Model` |
| `FF FE FF` + len + UTF-16 | `{26.2.243}`: the version |
| a few bytes | preamble (`VFF…`) |
| `PK 03 04` … | a ZIP archive, to the end of the file |

The ZIP holds:

- `model.dat`: all geometry and the entity database (see below)
- `materials/<name>/material.xml`: colour, transparency and texture size, plus the texture image
- `meta/meta.dat`, `meta/*thumbnail.png`
- `styles/`, `thumbnails/`, `scene_thumbnails/`

Member names are UTF-8 but the ZIP UTF-8 flag isn't set, so a standard reader decodes them as CP437. The reader re-decodes them.

Files from SketchUp 2020 and earlier have no ZIP: they use the older MFC/CArchive layout, which this reader doesn't support.

## `model.dat`: tag/length/value records

Each record is `uint16 tag, uint32 length, payload`, little endian. Container payloads are sequences of records. Integers and references are little-endian, with as many bytes as the length says, usually 3. Entity ids are unique across the file.

```
0x01f4 document
  0x01f6/0x1388           root entities of the model
  0x01f7/0x30d4/0x30d5    materials
      0x32c8 material: 0x5dc/0x5de id, 0x32cc name, 0x32ce/0x2134 thumbnail path
  0x01f8/0x3a98/0x3a99    layers (tags)
      0x3c8c layer: 0x5dc/0x5de id, 0x3c8d name, 0x3c8e hidden (1 = hidden)
  0x01f9/0x1770/0x1771    component definitions
      0x157c definition: 0x157d guid, 0x157e name, 0x157f description,
                         0x1388 entities, 0x1b58 behaviour, 0x1585 insertion data
  0x01fa/0x34bc           current camera
  0x0207/0x6d60/0x6d61    scenes (pages)
      0x7148 scene: 0x6f54/0x6f55 name, 0x714a/0x34bc camera,
                    0x7150 hidden layers (each id prefixed by its byte length),
                    0x714b hidden entities
```

### Entities (`0x1388`)

```
0x7d0/0x5dc/0x5de    id of this entity list; instances refer to a definition by it
0x1389/0x9c4         vertex      0x9c5 = x, y, z float64 (inches)
0x138a/0xbb8         edge        0xbb9 start vertex id, 0xbba end vertex id, 0xbbb curve
0x138b/0xdac         face        0xdad plane a, b, c, d (float64),
                                 0xdaf back material,
                                 0xdae/0x1194 loop (first is outer, the rest are holes)
                                   /0x1195/0xfa0 edge use: 0xfa1 edge id, 0xfa2 reversed
0x138c/0x1964        component instance
                                 0x1965 name, 0x1966 transform, 0x1967 definition ref,
                                 0x1968 guid
0x138d/0x1d4c/0x1964 group (same layout as an instance)
0x1396, 0x1397       curves and arcs
0x1399               dimensions
0x13a0               bounding box (6 x float64)
```

Every drawable entity starts with a common header, `0x7d0`:

```
0x5dc/0x5de   id
0x5dc/0x5dd   attribute dictionaries (here, Cabinet Sense data)
0x7d1         material id (front material for faces)
0x7d2         layer id (absent = Layer0)
0x7d3         flags: bit 0 hidden, bit 3 soft, bit 4 smooth (6 is a plain edge)
```

**Transform (`0x1966`):** 13 float64 values. The first 9 are the 3×3 rotation and scale matrix R, stored row by row, so world = R · local. Then come the translation (3 values) and w (1.0 here). Reading the 9 values as axis vectors (column by column) looks right for identity and 180° rotations, but it is wrong: it turns every other rotation backwards. The stored bounding boxes confirm the row order (see `verify.py`).

**Face loops:** a loop's points are the start vertex of each edge use, or the end vertex when the use is reversed.

**Textures:** faces carry no UVs for textures that haven't been positioned. SketchUp projects them from the face plane. The x axis is Y×n when |nx| and |ny| are below 1/64, otherwise Z×n, and the y axis is n×x. The result is divided by the texture's `xScale`/`yScale` (inches) from `material.xml`.

**Stored bounding boxes (`0x13a0`):** min and max xyz. SketchUp computes each one from the definition's own vertices and edges, plus each child's stored box, corners transformed. That makes them a full check on parsing and transforms.

**Attribute dictionaries (`0x5dc/0x5dd`):** `0x36b1/0x36b2/0x36b3`, holding the dictionary name `0x36b4` and its entries `0x36b5`. The entries are pairs: key `0x36b6`, then value `0x38a4`, which holds a string `0x38ad`, a double `0x38a9`, a bool `0x38aa` or an int `0x38a7`. Dynamic Components keep `lenx`, `leny`, `lenz` and `material` here.

**Transparency:** opacity = `1 - trans` when `useTrans="1"`.
