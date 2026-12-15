// look.js: show a model converted by skp2glb.py the way it was designed to look,
// in any three.js app (r155 or newer).
//
//   import * as THREE from 'three';
//   import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
//   import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
//   import * as LOOK from './look.js';
//
//   const renderer = new THREE.WebGLRenderer({antialias: true});
//   const gltf = await new GLTFLoader().loadAsync('model.glb');
//   const look = gltf.scene.userData.look;          // written by skp2glb.py from look.json
//   LOOK.setupRenderer(THREE, renderer, look);
//   const lights = LOOK.setupScene(THREE, renderer, scene, look, {RoomEnvironment});
//   LOOK.prepareModel(THREE, gltf.scene, renderer, look);
//   scene.add(LOOK.mergeModel(THREE, gltf.scene));  // or scene.add(gltf.scene): same picture, more draw calls
//   LOOK.fitLights(THREE, lights, LOOK.visibleBox(THREE, gltf.scene));
//
// The material finishes (roughness, clearcoat, glass) are already inside the
// .glb as standard glTF, so GLTFLoader reads them by itself. This module adds
// what glTF cannot hold: colour management, tone mapping, the environment,
// the light rig and the walk-through room. It takes THREE as an argument so
// it has no imports of its own.

export const DEFAULT_LOOK = {
  toneMapping: 'Neutral', exposure: 0.76,
  environment: 'room', environmentIntensity: 0.8,
  background: '#e9e4dc',
  hemi: {sky: '#fdfdfb', ground: '#8c8b88', intensity: 0.65},
  sun: {color: '#fffdf9', intensity: 2.6, shadowMapSize: 4096, shadowRadius: 3},
  downlights: {color: '#fffbf6', intensity: 2.2, spacing: 1.4, maxLights: 9},
  hideTags: ['_csSwing'],
  walls: {color: '#d9d5cd', roughness: 0.92},          // plaster, a shade apart from white cabinet panels
  edges: {color: '#34322f', opacity: 0.45},             // outlines: thin graphite, not black
  backsplash: {height: 0.6},                            // marble panel on the wall above each countertop (0: none)
};

// The look with every missing setting filled in from DEFAULT_LOOK.
export function resolveLook(look) {
  if (look?._resolved) return look;
  const l = {...DEFAULT_LOOK, ...look, _resolved: true};
  for (const k of ['hemi', 'sun', 'downlights', 'walls', 'edges', 'backsplash']) l[k] = {...DEFAULT_LOOK[k], ...look?.[k]};
  return l;
}
const srgb = (THREE, hex) => new THREE.Color().setStyle(hex, THREE.SRGBColorSpace);

// Colour management and tone mapping. Textures are sRGB, lighting is linear, output is sRGB.
export function setupRenderer(THREE, renderer, look) {
  const l = resolveLook(look);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = {ACES: THREE.ACESFilmicToneMapping, AgX: THREE.AgXToneMapping,
    Neutral: THREE.NeutralToneMapping, None: THREE.NoToneMapping}[l.toneMapping] ?? THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = l.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}

// Background, image-based lighting, sky/ground fill and a shadow-casting key light.
// opts.RoomEnvironment: three's RoomEnvironment class (for environment "room");
// opts.envMap: an equirectangular texture to use instead (for example an HDRI).
// An environment already on the scene is kept, so calling this again is cheap.
// opts.maxShadowMapSize caps the key light's shadow map (for phones).
export function setupScene(THREE, renderer, scene, look, opts = {}) {
  const l = resolveLook(look);
  if (l.background) scene.background = srgb(THREE, l.background);
  if (opts.envMap || (opts.RoomEnvironment && !scene.environment)) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = opts.envMap ? pmrem.fromEquirectangular(opts.envMap).texture
                                    : pmrem.fromScene(new opts.RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }
  scene.environmentIntensity = l.environmentIntensity;
  const hemi = new THREE.HemisphereLight(srgb(THREE, l.hemi.sky), srgb(THREE, l.hemi.ground), l.hemi.intensity);
  const sun = new THREE.DirectionalLight(srgb(THREE, l.sun.color), l.sun.intensity);
  const ms = Math.min(l.sun.shadowMapSize, opts.maxShadowMapSize || Infinity);
  sun.castShadow = true;
  sun.shadow.mapSize.set(ms, ms);
  sun.shadow.radius = l.sun.shadowRadius;
  sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.015;
  const rig = new THREE.Group(); rig.add(hemi, sun, sun.target);
  scene.add(rig);
  return {hemi, sun, rig, look: l};
}

// Per-object settings glTF cannot carry: sharp textures at grazing angles,
// shadows, and tags that should not be drawn (door-swing marks).
// opts.fastGlass: draw glass as see-through reflective sheets instead of with
// transmission, which re-renders the whole scene behind it every frame.
// opts.maxAnisotropy: cap texture filtering (it costs memory bandwidth on phones).
// opts.lite: phones: drop the clear coat (the costliest part of the material shader).
export function prepareModel(THREE, root, renderer, look, opts = {}) {
  const l = resolveLook(look), hide = new Set(l.hideTags);
  const aniso = Math.min(renderer.capabilities.getMaxAnisotropy(), opts.maxAnisotropy || Infinity);
  for (const t of root.userData.layers || []) if (t.hidden) hide.add(t.name);   // tags hidden in the SketchUp file
  const done = new Set();
  root.traverse(o => {
    if (o.userData.layer !== undefined && hide.has(o.userData.layer)) o.visible = false;
    if ((o.isLineSegments || o.isLine) && !done.has(o.material)) {   // outlines: soft graphite lines that sit on the faces
      const m = o.material; done.add(m);
      m.color = srgb(THREE, l.edges.color); m.transparent = l.edges.opacity < 1; m.opacity = l.edges.opacity;
      m.depthWrite = false; m.toneMapped = false;
    }
    if (!o.isMesh || o.userData.kind === 'edges') return;
    const mats = [].concat(o.material);
    for (const m of mats) {
      if (done.has(m)) continue; done.add(m);
      for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = aniso;
      // push faces a hair back in depth, so outlines drawn on them are not stippled through
      m.polygonOffset = true; m.polygonOffsetFactor = 1; m.polygonOffsetUnits = 1;
      if (opts.lite && m.isMeshPhysicalMaterial) { m.clearcoat = 0; m.sheen = 0; }   // phones: no second (clear) coat to shade
      if (opts.fastGlass && m.transmission > 0) {
        m.opacity = 1 - 0.75 * m.transmission; m.transmission = 0; m.transparent = true; m.depthWrite = false;
      }
    }
    o.receiveShadow = true;
    o.castShadow = !mats.some(m => m.transparent || m.transmission > 0);
  });
}

// Merge the model into one mesh per material and tag path, baked to world space.
// SketchUp files are thousands of small parts; drawn one by one they cost a draw
// call each (5,000 a frame for a shop fit-out). Merged it is a few dozen.
// The original tree is left untouched for picking and measuring: keep it out of
// the scene (or invisible) and raycast against it.
// Each merged mesh has userData.tags (every tag on its path) and userData.kind.
export function mergeModel(THREE, root) {
  root.updateMatrixWorld(true);
  const groups = new Map(), nm = new THREE.Matrix3();
  root.traverse(o => {
    if (!(o.isMesh || o.isLineSegments || o.isLine) || !o.geometry.attributes.position) return;
    const tags = [];
    for (let p = o; p; p = p.parent) {
      if (p.userData.layer !== undefined && !tags.includes(p.userData.layer)) tags.push(p.userData.layer);
      if (p.userData.tagRoot) break;   // tags above this node do not apply (see keepCountertops)
    }
    const kind = o.userData.kind || (o.isMesh ? 'faces' : 'edges');
    const key = [o.material.uuid, kind, ...tags.sort()].join('\u0001');
    let g = groups.get(key);
    if (!g) groups.set(key, g = {list: [], tags, kind, material: o.material, lines: !o.isMesh, verts: 0, idx: 0, uv: false});
    const geo = o.geometry, n = geo.attributes.position.count;
    g.list.push(o); g.verts += n; g.idx += geo.index ? geo.index.count : n;
    if (geo.attributes.uv) g.uv = true;
  });
  const out = new THREE.Group(); out.name = 'merged';
  const v = new THREE.Vector3();
  for (const g of groups.values()) {
    const pos = new Float32Array(g.verts * 3), nor = g.lines ? null : new Float32Array(g.verts * 3);
    const uv = g.uv ? new Float32Array(g.verts * 2) : null;
    const index = new (g.verts > 65535 ? Uint32Array : Uint16Array)(g.idx);
    let vo = 0, io = 0;
    for (const o of g.list) {
      const a = o.geometry.attributes, n = a.position.count, m = o.matrixWorld, flip = m.determinant() < 0;
      nm.getNormalMatrix(m);
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(a.position, i).applyMatrix4(m); v.toArray(pos, (vo + i) * 3);
        if (nor) { v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); v.toArray(nor, (vo + i) * 3); }
        if (uv && a.uv) { uv[(vo + i) * 2] = a.uv.getX(i); uv[(vo + i) * 2 + 1] = a.uv.getY(i); }
      }
      const src = o.geometry.index;
      const cnt = src ? src.count : n;
      for (let i = 0; i < cnt; i++) index[io + i] = (src ? src.getX(i) : i) + vo;
      if (flip && !g.lines) for (let i = io; i < io + cnt; i += 3) { const t = index[i + 1]; index[i + 1] = index[i + 2]; index[i + 2] = t; }
      vo += n; io += cnt;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    if (nor) geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    if (uv) geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(index, 1));
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    const mesh = g.lines ? new THREE.LineSegments(geo, g.material) : new THREE.Mesh(geo, g.material);
    mesh.userData = {tags: g.tags, kind: g.kind, parts: g.list.length};
    mesh.castShadow = g.list[0].castShadow; mesh.receiveShadow = g.list[0].receiveShadow;
    mesh.visible = g.list.every(o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; });
    mesh.matrixAutoUpdate = false;
    out.add(mesh);
  }
  out.matrixAutoUpdate = false;
  return out;
}

// ---------- walls, countertops and the backsplash

const WALL_DEF = /^wall(#\d+)?$/i;
const ownDef = o => { for (let p = o; p; p = p.parent) if (p.userData.definition) return p.userData.definition; return ''; };
const faceBox = (THREE, o) => {   // world box of an object's faces (edge lines left out)
  const b = new THREE.Box3();
  o.updateWorldMatrix(true, true);
  o.traverse(k => { if (k.isMesh && k.userData.kind !== 'edges') b.expandByObject(k); });
  return b;
};

// The wall's own faces in one plaster colour (look.walls), a shade apart from the cabinets' white.
// Windows, doors and anything else set into a wall keep their materials.
export function paintWalls(THREE, root, look) {
  const w = resolveLook(look).walls;
  if (!w?.color) return;
  const plaster = new THREE.MeshStandardMaterial({name: 'wall plaster', color: srgb(THREE, w.color), roughness: w.roughness ?? 0.92, metalness: 0,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1});
  root.traverse(o => {
    if (!o.isMesh || o.userData.kind === 'edges' || !WALL_DEF.test(ownDef(o))) return;
    const m = o.material;
    if (m.map || m.transparent || m.transmission > 0 || /moulding|skirting|פאנל/i.test(m.name)) return;
    plaster.side = m.side; o.material = plaster;
  });
}

// End panels. A hand-drawn side panel (Cabinet Sense "Outer Panel", tag _csUserDrawn) is sometimes
// left shallower than the cabinets it closes, so their sides and door edges show past it. Each standing
// panel is stretched, in its own plane, to the full depth of the cabinets beside it (doors included).
// Only its two outer edges move: a notch keeps its depth from the inner corner, so it still runs right
// across an open niche and nowhere else. Never shrinks a panel, nor stretches one by more than 30 cm a
// side. Call before mergeModel. Returns the number of panels changed.
export function fitEndPanels(THREE, root) {
  root.updateMatrixWorld(true);
  const tagsOf = o => { const t = []; for (let p = o; p; p = p.parent) if (p.userData.layer) t.push(p.userData.layer); return t; };
  const parts = [];
  root.traverse(o => {
    if (!o.isMesh || o.userData.kind === 'edges' || WALL_DEF.test(ownDef(o))) return;
    const t = tagsOf(o);
    if (t.includes('_csUserDrawn') || !t.some(x => x.startsWith('_cs')) || t.some(x => /^_cs(Decor|Swing)$/.test(x))) return;
    const b = new THREE.Box3().setFromObject(o);
    if (!b.isEmpty()) parts.push(b);
  });
  const panels = [];
  root.traverse(o => { if (o.userData.layer === '_csUserDrawn' && !panels.some(p => isAncestor(p, o))) panels.push(o); });
  let changed = 0;
  const v = new THREE.Vector3(), inv = new THREE.Matrix4();
  for (const node of panels) {
    const pb = faceBox(THREE, node), s = pb.getSize(new THREE.Vector3());
    const ax = s.x < s.z ? 'x' : 'z', along = ax === 'x' ? 'z' : 'x';
    if (pb.isEmpty() || s[ax] > 0.04 || s.y < 0.5 || s[along] < 0.15) continue;   // standing panels only
    const side = b => b.max[ax] >= pb.min[ax] - 0.03 && b.min[ax] <= pb.max[ax] + 0.03 &&
      Math.min(b.max.y, pb.max.y) - Math.max(b.min.y, pb.min.y) > 0.1 && b.max[ax] - b.min[ax] < 2;
    const near = parts.filter(side);
    let lo = pb.min[along], hi = pb.max[along];
    for (let k = 0; k < 8; k++) {   // grow over the parts that touch the panel's span, then over theirs
      let a = lo, z = hi;
      for (const b of near) if (b.min[along] < hi + 0.005 && b.max[along] > lo - 0.005) { a = Math.min(a, b.min[along]); z = Math.max(z, b.max[along]); }
      a = Math.max(a, pb.min[along] - 0.3); z = Math.min(z, pb.max[along] + 0.3);
      if (a === lo && z === hi) break;
      lo = a; hi = z;
    }
    if (pb.min[along] - lo < 0.003 && hi - pb.max[along] < 0.003) continue;
    node.traverse(m => {
      if (!(m.isMesh || m.isLineSegments || m.isLine)) return;
      const g = m.geometry = m.geometry.clone(), pos = g.attributes.position;   // the shape may be shared with other panels
      inv.copy(m.matrixWorld).invert();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
        if (Math.abs(v[along] - pb.min[along]) < 0.002) v[along] = lo;
        else if (Math.abs(v[along] - pb.max[along]) < 0.002) v[along] = hi;
        else continue;
        v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z);
      }
      pos.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere();
    });
    changed++;
  }
  return changed;
}

// Windows. A window in these files is often only a flat, unpainted face on the wall (a placeholder
// for the opening). It is drawn as a window instead: a slim white frame with a mullion, a sill, and
// glass showing soft daylight. The new window keeps the placeholder's tags, so it hides with its wall.
// Call before mergeModel. Returns the number of windows dressed.
export function dressWindows(THREE, root) {
  root.updateMatrixWorld(true);
  const walls = [];
  root.traverse(o => { if (WALL_DEF.test(o.userData.definition || '')) walls.push(faceBox(THREE, o)); });
  const found = [];
  root.traverse(o => {
    if (!o.isMesh || o.userData.kind === 'edges' || WALL_DEF.test(ownDef(o))) return;
    const m = o.material;
    if (m.map || m.transparent || !/^(default|material)$/i.test(m.name || 'default')) return;
    const b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3());
    const ax = s.x < s.z ? 'x' : 'z', along = ax === 'x' ? 'z' : 'x';
    if (s[ax] > 0.005 || s[along] < 0.3 || s.y < 0.3 || b.min.y < 0.2) return;
    // on a wall's face: the room is on the side away from the wall's middle
    const w = walls.find(w => (Math.abs(w.min[ax] - b.min[ax]) < 0.03 || Math.abs(w.max[ax] - b.max[ax]) < 0.03) &&
      w.min[along] <= b.min[along] + 0.01 && w.max[along] >= b.max[along] - 0.01 && w.min.y <= b.min.y && w.max.y >= b.max.y);
    if (!w) return;
    const dir = Math.sign(b.min[ax] - (w.min[ax] + w.max[ax]) / 2) || 1;
    found.push({o, b, ax, along, dir});
  });
  if (!found.length) return 0;
  const sky = skyTexture(THREE);
  const glass = new THREE.MeshBasicMaterial({map: sky, toneMapped: false, name: 'window daylight'});
  const frame = new THREE.MeshStandardMaterial({color: srgb(THREE, '#ecebe8'), roughness: 0.38, metalness: 0.15, name: 'window frame'});
  const inv = root.matrixWorld.clone().invert();
  for (const {o, b, ax, along, dir} of found) {
    const holder = new THREE.Group(); holder.name = 'Window';
    const tag = (() => { for (let p = o; p; p = p.parent) if (p.userData.layer && p.userData.layer !== 'Layer0') return p.userData.layer; })();
    holder.userData = {layer: tag, definition: 'Window'};
    const face = dir > 0 ? b.max[ax] : b.min[ax];
    // a box from across-wall range [a0, a1] (measured into the room from the face), along [l0, l1], height [y0, y1]
    const box = (a0, a1, l0, l1, y0, y1, mat) => {
      const bb = new THREE.Box3(); bb.min[ax] = face + dir * Math.min(a0, a1); bb.max[ax] = face + dir * Math.max(a0, a1);
      if (bb.min[ax] > bb.max[ax]) [bb.min[ax], bb.max[ax]] = [bb.max[ax], bb.min[ax]];
      bb.min[along] = l0; bb.max[along] = l1; bb.min.y = y0; bb.max.y = y1;
      const sz = bb.getSize(new THREE.Vector3()), m = new THREE.Mesh(new THREE.BoxGeometry(sz.x, sz.y, sz.z), mat);
      bb.getCenter(m.position); m.castShadow = mat !== glass; m.receiveShadow = true; holder.add(m);
    };
    const F = 0.05, D = 0.04, l0 = b.min[along], l1 = b.max[along], y0 = b.min.y, y1 = b.max.y;
    box(0.001, 0.004, l0 + F, l1 - F, y0 + F, y1 - F, glass);
    box(0, D, l0, l0 + F, y0, y1, frame); box(0, D, l1 - F, l1, y0, y1, frame);
    box(0, D, l0 + F, l1 - F, y1 - F, y1, frame); box(0, D, l0 + F, l1 - F, y0, y0 + F, frame);
    if (l1 - l0 > 0.75) { const mid = (l0 + l1) / 2; box(0, D, mid - 0.025, mid + 0.025, y0 + F, y1 - F, frame); }
    box(0, 0.12, l0 - 0.04, l1 + 0.04, y0 - 0.03, y0, frame);   // sill
    holder.applyMatrix4(inv); root.add(holder);
    o.parent.remove(o);   // the placeholder face
  }
  return found.length;
}
let skyCanvas = null;
function skyTexture(THREE) {   // daylight through a window: pale sky over a bright, hazy horizon
  if (!skyCanvas) {
    const c = skyCanvas = document.createElement('canvas'); c.width = 64; c.height = 256;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#c9dcec'); gr.addColorStop(0.55, '#e6eef4'); gr.addColorStop(0.75, '#f4f5f2'); gr.addColorStop(1, '#dfe2dc');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  }
  const t = new THREE.CanvasTexture(skyCanvas); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Countertops. Cabinet Sense draws worktops as user-drawn panels (tag _csUserDrawn): flat slabs at
// counter height on top of the base cabinets. Returns [{node, box, mesh}], mesh being its top surface's
// material holder (the biggest face mesh that is not the plain "Default" edge banding).
export function findCountertops(THREE, root) {
  const out = [];
  root.traverse(o => {
    if (o.userData.layer !== '_csUserDrawn' || out.some(c => c.node === o || o.parent && isAncestor(c.node, o))) return;
    const b = faceBox(THREE, o), s = b.getSize(new THREE.Vector3());
    if (b.isEmpty() || s.y > 0.06 || b.min.y < 0.7 || b.min.y > 1.1 || s.x * s.z < 0.04) return;
    let best = null, area = 0;
    o.traverse(k => {
      if (!k.isMesh || k.userData.kind === 'edges') return;
      const kb = new THREE.Box3().setFromObject(k), ks = kb.getSize(new THREE.Vector3()), a = ks.x * ks.z * (/^default$/i.test(k.material.name) ? 0.01 : 1);
      if (a > area) { area = a; best = k; }
    });
    if (best) out.push({node: o, box: b, mesh: best});
  });
  return out;
}
const isAncestor = (a, o) => { for (let p = o.parent; p; p = p.parent) if (p === a) return true; return false; };

// Keep countertops on screen when the wall (and the cabinets on it) is cut away: their tags stop at
// the countertop itself, so the wall's tag above it no longer hides them. Call before mergeModel.
export function keepCountertops(counters) { for (const c of counters) c.node.userData.tagRoot = true; }

// A marble panel on the wall above each countertop edge that meets a wall: look.backsplash.height high
// (60 cm), as thick as the countertop and in its material, standing on it. It stops short of anything
// already there: under a window or a wall cabinet it is lowered to fit; tall units, appliances and
// panels that stand on the counter (or below it) cut it off. Each panel is tagged like the wall it is
// on, so it hides with that wall. Call before mergeModel. Returns the panels added.
export function addBacksplash(THREE, root, look, counters = findCountertops(THREE, root)) {
  const H = resolveLook(look).backsplash?.height ?? 0.6;
  if (!H || !counters.length) return [];
  root.updateMatrixWorld(true);
  const walls = [], obstacles = [], skip = new Set(counters.map(c => c.node));
  root.traverse(o => { if (WALL_DEF.test(o.userData.definition || '')) walls.push({o, box: faceBox(THREE, o), tag: o.userData.layer}); });
  root.traverse(o => {
    if (!o.isMesh || o.userData.kind === 'edges' || !o.visible || WALL_DEF.test(ownDef(o))) return;
    for (let p = o; p; p = p.parent) if (skip.has(p)) return;
    const b = new THREE.Box3().setFromObject(o);
    if (!b.isEmpty()) obstacles.push(b);
  });
  const made = [], E = 0.004;
  for (const c of counters) {
    const b = c.box, top = b.max.y, t = Math.max(0.01, b.max.y - b.min.y);
    for (const ax of ['x', 'z']) for (const side of [-1, 1]) {
      const along = ax === 'x' ? 'z' : 'x', edge = side < 0 ? b.min[ax] : b.max[ax];
      // a wall whose inner face is at this edge (within 6 cm) and that rises past the counter
      const w = walls.find(w => {
        const face = side < 0 ? w.box.max[ax] : w.box.min[ax];
        const thin = w.box.max[ax] - w.box.min[ax] < w.box.max[along] - w.box.min[along];
        return thin && Math.abs(face - edge) < 0.06 && w.box.max.y > top + 0.1 && w.box.min.y < top &&
          w.box.min[along] < b.max[along] - 0.05 && w.box.max[along] > b.min[along] + 0.05 &&
          (side < 0 ? w.box.min[ax] < edge : w.box.max[ax] > edge);
      });
      if (!w) continue;
      const face = side < 0 ? w.box.max[ax] : w.box.min[ax];
      const lo = Math.max(b.min[along], w.box.min[along]), hi = Math.min(b.max[along], w.box.max[along]);
      const n0 = side < 0 ? face : face - t, n1 = n0 + t;   // the panel's slab across the wall's normal
      // what stands in its way, as intervals along the run
      const cuts = [];
      for (const ob of obstacles) {
        // across the wall: the panel's own slab, and the wall's thickness for windows set into it
        const f0 = Math.min(n0, w.box.min[ax]), f1 = Math.max(n1, w.box.max[ax]);
        if (ob.max[ax] <= f0 + E || ob.min[ax] >= f1 - E || ob.max.y <= top + E || ob.min.y >= top + H - E) continue;
        if (ob.max[along] <= lo + E || ob.min[along] >= hi - E) continue;
        cuts.push({a: ob.min[along], b: ob.max[along], cap: ob.min.y > top + 0.05 ? ob.min.y - top : 0});
      }
      const xs = [...new Set([lo, hi, ...cuts.flatMap(k => [k.a, k.b]).filter(v => v > lo && v < hi)])].sort((p, q) => p - q);
      const segs = [];
      for (let i = 0; i + 1 < xs.length; i++) {
        const a = xs[i], z = xs[i + 1], m = (a + z) / 2;
        if (z - a < 0.01) continue;
        let h = H;
        for (const k of cuts) if (k.a < m && k.b > m) h = Math.min(h, k.cap);
        if (h < 0.03) continue;
        const last = segs[segs.length - 1];
        if (last && Math.abs(last.b - a) < 1e-4 && Math.abs(last.h - h) < 1e-4) last.b = z; else segs.push({a, b: z, h});
      }
      for (const s of segs) {
        const box = new THREE.Box3();
        box.min[ax] = n0; box.max[ax] = n1; box.min[along] = s.a; box.max[along] = s.b; box.min.y = top; box.max.y = top + s.h;
        const mesh = slabMesh(THREE, box, c.mesh);
        const holder = new THREE.Group(); holder.name = 'Backsplash';
        holder.userData = {layer: w.tag, definition: 'Backsplash'};
        holder.add(mesh); root.add(holder);
        obstacles.push(box.clone());   // corners: the next panel stops at this one
        made.push(holder);
      }
    }
  }
  // the root may carry a transform (SketchUp's inches-to-metres); the boxes above are in world space
  const inv = root.matrixWorld.clone().invert();
  for (const h of made) { h.applyMatrix4(inv); h.updateMatrixWorld(true); }
  return made;
}

// A box in world space with the countertop's material, its texture at the same scale
// (texture repeats per metre measured on the countertop itself) and an outline.
function slabMesh(THREE, box, src) {
  const s = box.getSize(new THREE.Vector3()), geo = new THREE.BoxGeometry(s.x, s.y, s.z);
  const per = uvPerMetre(THREE, src), pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
  const c = box.getCenter(new THREE.Vector3());
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + c.x, y = pos.getY(i) + c.y, z = pos.getZ(i) + c.z;
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i));
    const [u, v] = nx > 0.5 ? [z, y] : ny > 0.5 ? [x, z] : [x, y];
    uv.setXY(i, u * per, v * per);
  }
  geo.translate(c.x, c.y, c.z);
  const mesh = new THREE.Mesh(geo, src.material);
  mesh.name = 'Backsplash'; mesh.castShadow = true; mesh.receiveShadow = true;
  const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMaterial(THREE, src));
  lines.userData.kind = 'edges';
  const g = new THREE.Group(); g.add(mesh, lines);
  return g;
}
function edgeMaterial(THREE, src) {   // the model's own outline material, if it has one
  let m = null;
  for (let p = src; p && !m; p = p.parent) p.traverse(k => { if (!m && (k.isLineSegments || k.isLine)) m = k.material; });
  return m || new THREE.LineBasicMaterial({color: 0x34322f, transparent: true, opacity: 0.45});
}
function uvPerMetre(THREE, mesh) {   // median texture repeats per metre over the mesh's triangle edges
  const g = mesh.geometry, p = g.attributes.position, uv = g.attributes.uv;
  if (!uv) return 1;
  const s = new THREE.Vector3().setFromMatrixScale(mesh.matrixWorld), r = [], a = new THREE.Vector3(), b = new THREE.Vector3();
  const n = Math.min(p.count, 3000);
  for (let i = 0; i + 1 < n; i++) {
    a.fromBufferAttribute(p, i).multiply(s); b.fromBufferAttribute(p, i + 1).multiply(s);
    const d = a.distanceTo(b), du = Math.hypot(uv.getX(i) - uv.getX(i + 1), uv.getY(i) - uv.getY(i + 1));
    if (d > 0.02 && du > 1e-6) r.push(du / d);
  }
  r.sort((x, y) => x - y);
  return r.length ? r[r.length >> 1] : 1;
}

// Bounding box of what is actually shown (hidden tags and edge lines left out).
export function visibleBox(THREE, root) {
  const box = new THREE.Box3(), b = new THREE.Box3();
  root.updateWorldMatrix(true, true);
  root.traverse(o => {
    if (!o.isMesh || o.userData.kind === 'edges') return;
    for (let p = o; p; p = p.parent) if (!p.visible) return;
    box.union(b.setFromObject(o));
  });
  return box;
}

// Aim the key light from above one corner and size its shadow to the model.
// dir: horizontal direction the light comes from (default: front-right).
export function fitLights(THREE, lights, box, dir = new THREE.Vector3(0.6, 0, 1.1)) {
  const s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), r = Math.max(s.x, s.z, 1);
  const d = dir.clone().setY(0).normalize();
  lights.sun.position.set(c.x + d.x * r * 1.1, box.max.y + r * 1.3, c.z + d.z * r * 1.1);
  lights.sun.target.position.copy(c);
  lights.sun.target.updateMatrixWorld();
  const sc = lights.sun.shadow.camera;
  sc.left = sc.bottom = -r * 1.2; sc.right = sc.top = r * 1.2; sc.near = 0.1; sc.far = r * 6; sc.updateProjectionMatrix();
}

// Recessed ceiling lights on a grid over a box (for walk-through scenes with a ceiling).
// Every fitting gets a glowing disc (drawn in one call). Real lights are costly per
// pixel, so at most `maxLights` are placed, on a coarser grid, each one brighter and
// reaching further so the room gets the same light overall.
export function addDownlights(THREE, parent, box, look) {
  const l = resolveLook(look).downlights, s = box.getSize(new THREE.Vector3());
  const grid = sp => [Math.max(1, Math.round(s.x / sp)), Math.max(1, Math.round(s.z / sp))];
  const at = (nx, nz, i, j) => [box.min.x + (i + 0.5) * s.x / nx, box.min.z + (j + 0.5) * s.z / nz];
  const group = new THREE.Group();
  const [nx, nz] = grid(l.spacing);
  const discs = new THREE.InstancedMesh(new THREE.CircleGeometry(0.06, 24).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({color: 0xfffbf4}), nx * nz);
  const m = new THREE.Matrix4();
  for (let i = 0, k = 0; i < nx; i++) for (let j = 0; j < nz; j++, k++) {
    const [x, z] = at(nx, nz, i, j); discs.setMatrixAt(k, m.makeTranslation(x, box.max.y - 0.003, z));
  }
  group.add(discs);
  let sp = l.spacing, [lx, lz] = [nx, nz];
  while (lx * lz > l.maxLights) { sp *= 1.15; [lx, lz] = grid(sp); }
  const boost = (nx * nz) / (lx * lz), reach = 6 * Math.sqrt(boost);
  for (let i = 0; i < lx; i++) for (let j = 0; j < lz; j++) {
    const [x, z] = at(lx, lz, i, j);
    // recessed in the ceiling and shining down, like a real downlight: a soft cone, so walls and
    // cabinet fronts get a gentle wash instead of a hot spot
    const p = new THREE.SpotLight(srgb(THREE, l.color), l.intensity * boost * 1.15, reach, Math.PI * 0.36, 0.75, 2);
    p.position.set(x, box.max.y - 0.02, z); p.target.position.set(x, box.min.y, z);
    group.add(p, p.target);
  }
  parent.add(group);
  return group;
}

// Oak planks drawn once on a canvas (about 1.6 m per texture repeat): planks of slightly different
// tone, fine grain, a few knots, and a seam between planks. A second canvas holds only the seams, as a
// bump map, so the joints catch the light like a real floor.
let plankCanvas = null, seamCanvas = null;
function drawPlanks() {
  const N = 2048, rows = 9, h = N / rows;
  const c = plankCanvas = document.createElement('canvas'); c.width = c.height = N;
  const b = seamCanvas = document.createElement('canvas'); b.width = b.height = 512;
  const g = c.getContext('2d'), gb = b.getContext('2d'), k = 512 / N;
  gb.fillStyle = '#fff'; gb.fillRect(0, 0, 512, 512); gb.fillStyle = '#000';
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tones = [[205, 182, 150], [196, 170, 136], [212, 191, 160], [188, 163, 130], [201, 177, 143]];
  for (let r = 0; r < rows; r++) {
    for (let x = -rnd() * 900; x < N;) {
      const len = 900 + rnd() * 700, y0 = r * h, [cr, cg, cb] = tones[Math.floor(rnd() * tones.length)], t = (rnd() - 0.5) * 10;
      g.fillStyle = `rgb(${cr + t},${cg + t},${cb + t})`; g.fillRect(x, y0, len, h);
      for (let n = 0; n < 70; n++) {   // grain: long, nearly straight strokes
        const y = y0 + rnd() * h, dark = rnd() < 0.5;
        g.strokeStyle = dark ? `rgba(120,88,55,${0.04 + rnd() * 0.09})` : `rgba(240,225,200,${0.04 + rnd() * 0.06})`;
        g.lineWidth = 0.6 + rnd() * 2.2;
        g.beginPath(); g.moveTo(x, y);
        g.bezierCurveTo(x + len * 0.33, y + (rnd() - 0.5) * 10, x + len * 0.66, y + (rnd() - 0.5) * 10, x + len, y + (rnd() - 0.5) * 8); g.stroke();
      }
      if (rnd() < 0.35) {   // a small knot
        const kx = x + 80 + rnd() * (len - 160), ky = y0 + 20 + rnd() * (h - 40), rad = 6 + rnd() * 10;
        const kg = g.createRadialGradient(kx, ky, 0, kx, ky, rad * 2.2);
        kg.addColorStop(0, 'rgba(95,65,40,.55)'); kg.addColorStop(0.45, 'rgba(120,85,55,.25)'); kg.addColorStop(1, 'rgba(120,85,55,0)');
        g.fillStyle = kg; g.beginPath(); g.ellipse(kx, ky, rad * 3, rad * 1.4, 0, 0, Math.PI * 2); g.fill();
      }
      const shade = g.createLinearGradient(0, y0, 0, y0 + h);   // slight bevel: plank edges a touch darker
      shade.addColorStop(0, 'rgba(70,50,30,.10)'); shade.addColorStop(0.08, 'rgba(70,50,30,0)');
      shade.addColorStop(0.92, 'rgba(70,50,30,0)'); shade.addColorStop(1, 'rgba(70,50,30,.12)');
      g.fillStyle = shade; g.fillRect(x, y0, len, h);
      g.fillStyle = 'rgba(70,50,30,.45)'; g.fillRect(x, y0, 2, h);
      gb.fillRect(x * k, y0 * k, 1.2, h * k);
      x += len;
    }
    g.fillStyle = 'rgba(70,50,30,.42)'; g.fillRect(0, r * h, N, 2);
    gb.fillRect(0, r * h * k, 512, 1.2);
  }
}
export function plankTexture(THREE, renderer) {
  if (!plankCanvas) drawPlanks();
  const make = (canvas, srgbSpace) => {
    const t = new THREE.CanvasTexture(canvas);
    if (srgbSpace) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };
  const t = make(plankCanvas, true);
  t.userData.bump = make(seamCanvas, false);
  return t;
}

// The walk-through room the .skp does not draw: a plank floor, a ceiling at wall
// height and downlights. Returns {group, floor, ceiling, downlights}.
export function addRoom(THREE, renderer, parent, box, look) {
  const s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), pad = 1.4;
  const group = new THREE.Group();
  const tex = plankTexture(THREE, renderer), bump = tex.userData.bump;
  tex.repeat.set((s.x + pad * 2) / 1.6, (s.z + pad * 2) / 1.6); bump.repeat.copy(tex.repeat);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(s.x + pad * 2, s.z + pad * 2).rotateX(-Math.PI / 2),
    new THREE.MeshPhysicalMaterial({map: tex, bumpMap: bump, bumpScale: 1.2, roughness: 0.5, metalness: 0,
      clearcoat: 0.25, clearcoatRoughness: 0.35}));   // oiled oak: a soft sheen over the wood
  floor.position.set(c.x, box.min.y - 0.001, c.z); floor.receiveShadow = true;
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(s.x, s.z).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({color: 0xf6f3ee, roughness: 0.95,
      emissive: 0xf6f3ee, emissiveIntensity: 0.42}));   // light bounced up from the floor and walls
  ceiling.position.set(c.x, box.max.y, c.z);
  group.add(floor, ceiling);
  const downlights = addDownlights(THREE, group, box, look);
  parent.add(group);
  return {group, floor, ceiling, downlights};
}

// Free the GPU memory of everything under an object (geometries, materials, textures).
export function dispose(root) {
  const seen = new Set();
  root.traverse(o => {
    if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
    for (const m of [].concat(o.material || [])) {
      if (seen.has(m)) continue; seen.add(m);
      for (const v of Object.values(m)) if (v?.isTexture && !seen.has(v)) { seen.add(v); v.dispose(); }
      m.dispose();
    }
  });
}
