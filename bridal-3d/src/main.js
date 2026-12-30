import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createBride } from './bride.js';

const q = new URLSearchParams(location.search), box = document.querySelector('#stage');
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: q.has('still') });
renderer.toneMapping = T.NeutralToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
box.append(renderer.domElement);

const scene = new T.Scene();
scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .03).texture;
scene.environmentIntensity = .55;
const light = (c, i, x, y, z) => { const l = new T.DirectionalLight(c, i); l.position.set(x, y, z); l.target.position.set(0, -1.6, 0); scene.add(l, l.target); return l; };
const key = light('#ffecd6', 2.4, -5, 4.5, 9);
key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.radius = 4; key.shadow.normalBias = .02; key.shadow.bias = -.0004;
Object.assign(key.shadow.camera, { left: -3.6, right: 3.6, top: 4, bottom: -4.6, near: 2, far: 20 });
light('#ffd3b0', .7, 6, 0, 7); light('#ffc98a', 1.7, 5, 4, -6); light('#c9d4ff', .7, -6, 2, -5);

const t0 = performance.now(), bride = createBride(); scene.add(bride);
const camera = new T.PerspectiveCamera(22, 1, .5, 60), aim = new T.Vector3(0, -1.72, 0);
const view = (deg = 0, dist = 16.6, y = -1.78, x = 0) => { const a = deg * Math.PI / 180; aim.set(x, y, 0); camera.position.set(x + Math.sin(a) * dist, y + .05 * dist, Math.cos(a) * dist); };
view();
if (q.has('still')) { window.shoot = view; window.buildMs = Math.round(performance.now() - t0); }   // used by shot.py

const controls = new OrbitControls(camera, renderer.domElement);
Object.assign(controls, { target: aim, enableZoom: false, enablePan: false, enableDamping: true, minAzimuthAngle: -.7, maxAzimuthAngle: .7, minPolarAngle: 1.2, maxPolarAngle: 1.65 });
renderer.domElement.style.touchAction = 'pan-y';     // a phone can still scroll past
if (q.has('still')) { controls.minAzimuthAngle = -Infinity; controls.maxAzimuthAngle = Infinity; }

const size = () => { const w = box.clientWidth, h = box.clientHeight; renderer.setPixelRatio(+(q.get('dpr') ?? Math.min(devicePixelRatio, 2))); renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
size(); new ResizeObserver(size).observe(box);

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('still');
let held = false; controls.addEventListener('start', () => { held = true; });
renderer.setAnimationLoop(t => {
  if (!calm && !held) bride.rotation.y = Math.sin(t / 2600) * .16;
  controls.update(); renderer.render(scene, camera);
  if (!box.dataset.ready) box.dataset.ready = 'yes';
});
