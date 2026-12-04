// look.js: show a model converted by skp2glb.py the way it was designed to look,
// in any three.js app (r155 or newer).
//
//   import * as THREE from 'three';
//   import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
//   import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
//   import {setupRenderer, setupScene, prepareModel, visibleBox, fitLights} from './look.js';
//
//   const renderer = new THREE.WebGLRenderer({antialias: true});
//   const gltf = await new GLTFLoader().loadAsync('model.glb');
//   const look = gltf.scene.userData.look;          // written by skp2glb.py from look.json
//   setupRenderer(THREE, renderer, look);
//   const lights = setupScene(THREE, renderer, scene, look, {RoomEnvironment});
//   prepareModel(THREE, gltf.scene, renderer, look);
//   scene.add(gltf.scene);
//   fitLights(THREE, lights, visibleBox(THREE, gltf.scene));
//
// The material finishes (roughness, clearcoat, glass) are already inside the
// .glb as standard glTF, so GLTFLoader reads them by itself. This module adds
// what glTF cannot hold: colour management, tone mapping, the environment and
// the light rig. It takes THREE as an argument so it has no imports of its own.

export const DEFAULT_LOOK = {
  toneMapping: 'ACES', exposure: 1.0,
  environment: 'room', environmentIntensity: 0.6,
  background: '#e9e4dc',
  hemi: {sky: '#fffaf2', ground: '#8c7f6c', intensity: 0.55},
  sun: {color: '#fff2e0', intensity: 2.6, shadowMapSize: 4096, shadowRadius: 3},
  downlights: {color: '#ffe6c8', intensity: 2.2, spacing: 1.4},
  hideTags: ['_csSwing'],
};

const merged = look => {
  const l = {...DEFAULT_LOOK, ...(look || {})};
  for (const k of ['hemi', 'sun', 'downlights']) l[k] = {...DEFAULT_LOOK[k], ...((look || {})[k] || {})};
  return l;
};
const srgb = (THREE, hex) => new THREE.Color().setStyle(hex, THREE.SRGBColorSpace);

// Colour management and tone mapping. Textures are sRGB, lighting is linear, output is sRGB.
export function setupRenderer(THREE, renderer, look) {
  const l = merged(look);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = {ACES: THREE.ACESFilmicToneMapping, AgX: THREE.AgXToneMapping,
    Neutral: THREE.NeutralToneMapping, None: THREE.NoToneMapping}[l.toneMapping] ?? THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = l.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}

// Background, image-based lighting, sky/ground fill and a shadow-casting key light.
// opts.RoomEnvironment: three's RoomEnvironment class (for environment "room");
// opts.envMap: a texture to use instead (for example an HDRI you loaded yourself).
export function setupScene(THREE, renderer, scene, look, opts = {}) {
  const l = merged(look);
  if (l.background) scene.background = srgb(THREE, l.background);
  const pmrem = new THREE.PMREMGenerator(renderer);
  if (opts.envMap) scene.environment = pmrem.fromEquirectangular(opts.envMap).texture;
  else if (opts.RoomEnvironment) scene.environment = pmrem.fromScene(new opts.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = l.environmentIntensity;
  const hemi = new THREE.HemisphereLight(srgb(THREE, l.hemi.sky), srgb(THREE, l.hemi.ground), l.hemi.intensity);
  const sun = new THREE.DirectionalLight(srgb(THREE, l.sun.color), l.sun.intensity);
  sun.castShadow = true;
  sun.shadow.mapSize.set(l.sun.shadowMapSize, l.sun.shadowMapSize);
  sun.shadow.radius = l.sun.shadowRadius;
  sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.015;
  scene.add(hemi, sun, sun.target);
  return {hemi, sun, look: l};
}

// Per-object settings glTF cannot carry: sharp textures at grazing angles,
// shadows, and tags that should not be drawn (door-swing marks).
export function prepareModel(THREE, root, renderer, look) {
  const l = merged(look), hide = new Set(l.hideTags || []), aniso = renderer.capabilities.getMaxAnisotropy();
  for (const t of root.userData.layers || []) if (t.hidden) hide.add(t.name);   // tags hidden in the SketchUp file
  root.traverse(o => {
    if (o.userData.layer !== undefined && hide.has(o.userData.layer)) o.visible = false;
    if (!o.isMesh || o.userData.kind === 'edges') return;
    const mats = [].concat(o.material);
    for (const m of mats) for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = aniso;
    o.receiveShadow = true;
    o.castShadow = !mats.some(m => m.transparent || m.transmission > 0);
  });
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
  const sc = lights.sun.shadow.camera;
  sc.left = sc.bottom = -r * 1.2; sc.right = sc.top = r * 1.2; sc.near = 0.1; sc.far = r * 6; sc.updateProjectionMatrix();
}

// Recessed ceiling lights on a grid over a box (for walk-through scenes with a ceiling).
export function addDownlights(THREE, parent, box, look) {
  const l = merged(look).downlights, s = box.getSize(new THREE.Vector3());
  const nx = Math.max(1, Math.round(s.x / l.spacing)), nz = Math.max(1, Math.round(s.z / l.spacing));
  const disc = new THREE.CircleGeometry(0.06, 32), glow = new THREE.MeshBasicMaterial({color: 0xfff6e8});
  const group = new THREE.Group();
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = box.min.x + (i + 0.5) * s.x / nx, z = box.min.z + (j + 0.5) * s.z / nz;
    const d = new THREE.Mesh(disc, glow); d.rotation.x = Math.PI / 2; d.position.set(x, box.max.y - 0.003, z); group.add(d);
    const p = new THREE.PointLight(srgb(THREE, l.color), l.intensity, 6, 2); p.position.set(x, box.max.y - 0.25, z); group.add(p);
  }
  parent.add(group);
  return group;
}
