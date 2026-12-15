// The parts of three.js the pages use, bundled into one plain script (window.VENDOR) so a
// page works offline and from a file on a phone, with no CDN. Rebuild with build_vendor.sh.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
window.VENDOR = {THREE, GLTFLoader, OrbitControls, RoomEnvironment, EffectComposer, RenderPass, GTAOPass, OutputPass};
