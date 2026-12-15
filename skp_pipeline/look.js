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
  toneMapping: 'Neutral', exposure: 0.85,
  environment: 'room', environmentIntensity: 0.6,
  background: '#e9e4dc',
  hemi: {sky: '#fffdf9', ground: '#8a867f', intensity: 0.55},
  sun: {color: '#fff8f0', intensity: 2.6, shadowMapSize: 4096, shadowRadius: 3},
  downlights: {color: '#fff6ee', intensity: 2.2, spacing: 1.4, maxLights: 9},
  hideTags: ['_csSwing'],
};

// The look with every missing setting filled in from DEFAULT_LOOK.
export function resolveLook(look) {
  if (look?._resolved) return look;
  const l = {...DEFAULT_LOOK, ...look, _resolved: true};
  for (const k of ['hemi', 'sun', 'downlights']) l[k] = {...DEFAULT_LOOK[k], ...look?.[k]};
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
export function prepareModel(THREE, root, renderer, look, opts = {}) {
  const l = resolveLook(look), hide = new Set(l.hideTags);
  const aniso = Math.min(renderer.capabilities.getMaxAnisotropy(), opts.maxAnisotropy || Infinity);
  for (const t of root.userData.layers || []) if (t.hidden) hide.add(t.name);   // tags hidden in the SketchUp file
  const done = new Set();
  root.traverse(o => {
    if (o.userData.layer !== undefined && hide.has(o.userData.layer)) o.visible = false;
    if (!o.isMesh || o.userData.kind === 'edges') return;
    const mats = [].concat(o.material);
    for (const m of mats) {
      if (done.has(m)) continue; done.add(m);
      for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = aniso;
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
    for (let p = o; p; p = p.parent) if (p.userData.layer !== undefined && !tags.includes(p.userData.layer)) tags.push(p.userData.layer);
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
    new THREE.MeshBasicMaterial({color: 0xfff6e8}), nx * nz);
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
    const p = new THREE.PointLight(srgb(THREE, l.color), l.intensity * boost, reach, 2);
    p.position.set(x, box.max.y - 0.25, z); group.add(p);
  }
  parent.add(group);
  return group;
}

// Oak planks drawn once on a canvas (about 1.6 m per texture repeat).
let plankCanvas = null;
export function plankTexture(THREE, renderer) {
  if (!plankCanvas) {
    const c = plankCanvas = document.createElement('canvas'); c.width = c.height = 1024;
    const g = c.getContext('2d'), rows = 8, h = 1024 / rows;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let r = 0; r < rows; r++) {
      for (let x = -rnd() * 600; x < 1024;) {
        const len = 460 + rnd() * 380, t = (rnd() - 0.5) * 22;
        g.fillStyle = `rgb(${200 + t},${174 + t * 0.9},${140 + t * 0.7})`; g.fillRect(x, r * h, len, h);   // light natural oak
        for (let k = 0; k < 26; k++) {  // grain
          const y = r * h + rnd() * h; g.strokeStyle = `rgba(110,80,50,${0.06 + rnd() * 0.1})`; g.lineWidth = 0.6 + rnd() * 1.4;
          g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + len * 0.3, y + (rnd() - 0.5) * 8, x + len * 0.7, y + (rnd() - 0.5) * 8, x + len, y + (rnd() - 0.5) * 6); g.stroke();
        }
        g.fillStyle = 'rgba(60,40,20,.55)'; g.fillRect(x, r * h, 2, h);
        x += len;
      }
      g.fillStyle = 'rgba(60,40,20,.5)'; g.fillRect(0, r * h, 1024, 2);
    }
  }
  const t = new THREE.CanvasTexture(plankCanvas);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

// The walk-through room the .skp does not draw: a plank floor, a ceiling at wall
// height and downlights. Returns {group, floor, ceiling, downlights}.
export function addRoom(THREE, renderer, parent, box, look) {
  const s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), pad = 1.4;
  const group = new THREE.Group();
  const tex = plankTexture(THREE, renderer); tex.repeat.set((s.x + pad * 2) / 1.6, (s.z + pad * 2) / 1.6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(s.x + pad * 2, s.z + pad * 2).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({map: tex, roughness: 0.55, metalness: 0}));
  floor.position.set(c.x, box.min.y - 0.001, c.z); floor.receiveShadow = true;
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(s.x, s.z).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({color: 0xf6f3ee, roughness: 0.95}));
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
