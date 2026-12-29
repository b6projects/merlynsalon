// The original photo as a real 3D relief. At rest it is the photo itself; as it sways, near parts move more than far ones.
// Only the bride moves. The arch, the lights and the backdrop stay still.
// Units are photo pixels, origin at the middle of the arch, +z towards the viewer.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { still } from './still.js';

const DIST = 1500;                                            // viewing distance
const ARCH = { w: 250, top: 115, bottom: -365 };                // the same window for every portrait: half width, spring line, foot
const EDGE = 26;                                               // room around the arch for its gold frame
const LIMIT = { yaw: .34, pitch: .12 };                       // beyond this her features would start to look stretched

const load = url => new T.TextureLoader().loadAsync(url);

// One renderer draws every portrait and copies it to that portrait's own canvas: phones allow only a few WebGL canvases.
let studio;
const openStudio = () => {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, stencil: true });
  renderer.toneMapping = T.NeutralToneMapping;                 // for the frame; the photo's own colours bypass it
  renderer.setScissorTest(true);
  return { renderer, light: new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .03).texture, w: 0, h: 0 };
};

// W, H: photo size. CX, CY: the point of the photo in the middle of the arch. zoom: how large the photo is shown.
// crown: true puts the lights on a rail across the top, for a photo that is cropped at the crown.
async function build({ id, view: { W, H, CX, CY, zoom, crown } }) {
  const { renderer, light } = studio ??= openStudio();
  const arch = (g, w = ARCH.w) => {
    const s = new T.Shape(); s.moveTo(-w - g, ARCH.bottom - g); s.lineTo(w + g, ARCH.bottom - g); s.lineTo(w + g, ARCH.top);
    s.absarc(0, ARCH.top, w + g, 0, Math.PI, false); s.lineTo(-w - g, ARCH.bottom - g); return s;
  };
  const [photo, depth, gold] = await Promise.all(['photo.webp', 'depth.png', 'gold.png'].map(f => load(`/assets/bridal/${id}-${f}`)));
  photo.colorSpace = T.SRGBColorSpace; photo.anisotropy = 8;
  const scene = new T.Scene(), room = new T.Group(); scene.add(room);
  scene.environment = light;
  const lamp = new T.DirectionalLight('#fff0d8', 1); lamp.position.set(-300, 500, 700); scene.add(lamp);

  // Only what is seen through the arch is drawn
  const hole = new T.Mesh(new T.ShapeGeometry(arch(0), 48), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: T.ReplaceStencilOp }));
  hole.renderOrder = 0; room.add(hole);
  const through = { stencilWrite: true, stencilRef: 1, stencilFunc: T.EqualStencilFunc };

  // Backdrop: plain and pale like the wall she was photographed against, so nothing competes with her
  const c = document.createElement('canvas'); c.width = 256; c.height = 384; const g = c.getContext('2d');
  const wash = g.createRadialGradient(128, 130, 10, 128, 170, 260); wash.addColorStop(0, '#ecdabb'); wash.addColorStop(.5, '#cfae7e'); wash.addColorStop(1, '#80562c');
  g.fillStyle = wash; g.fillRect(0, 0, 256, 384);
  const back = new T.CanvasTexture(c); back.colorSpace = T.SRGBColorSpace;
  const wall = new T.Mesh(new T.PlaneGeometry(1000, 1350), new T.MeshBasicMaterial({ map: back, toneMapped: false, ...through })); wall.position.z = -260; wall.renderOrder = 1; room.add(wall);

  // The relief, from the depth map made by bridal-3d/calm.py (110 is level with the frame). Each point slides along the camera ray through its pixel, so the front view stays the untouched photo.
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const d2 = cv.getContext('2d', { willReadFrequently: true }); d2.drawImage(depth.image, 0, 0, W, H);
  const relief = d2.getImageData(0, 0, W, H).data, geo = new T.PlaneGeometry(1, 1, W / 2, H / 2), pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = uv.getX(i) * W, y = (1 - uv.getY(i)) * H, z = zoom * (relief[(Math.min(H - 1, Math.round(y)) * W + Math.min(W - 1, Math.round(x))) * 4] - 110), k = (DIST - z) / DIST;
    pos.setXYZ(i, (x - CX) * zoom * k, (CY - y) * zoom * k, z);
  }
  geo.computeVertexNormals();
  const tilt = { value: new T.Vector2() };
  const skin = new T.ShaderMaterial({
    uniforms: { photo: { value: photo }, gold: { value: gold }, tilt }, transparent: true, ...through,
    // Sideways by depth: points level with the frame stay put, so the photo's cut edges never show
    vertexShader: 'uniform vec2 tilt;varying vec2 u;varying vec3 n;void main(){u=uv;n=normal;vec3 p=position;p.xy-=p.z*tilt;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    // Photo colours pass straight through. As she turns, a glint travels over the gold and pearls only.
    fragmentShader: `uniform sampler2D photo,gold;uniform vec2 tilt;varying vec2 u;varying vec3 n;
      void main(){vec4 c=texture2D(photo,u);if(c.a<.01)discard;
        vec3 v=normalize(normalize(n)+vec3(tilt*5.,0.));
        float turn=min(1.,length(tilt)*9.),s=pow(max(0.,dot(v,normalize(vec3(-.35,.35,.87)))),24.);
        c.rgb+=vec3(1.,.80,.46)*texture2D(gold,u).r*s*turn*.55;
        gl_FragColor=c;
        #include <colorspace_fragment>
      }`,
  });
  const bride = new T.Mesh(geo, skin); bride.renderOrder = 2; room.add(bride);

  // Small focus lights: along the arch, or on a rail that covers the crop when the photo ends at the crown
  const brass = new T.MeshStandardMaterial({ color: '#dca03c', metalness: 1, roughness: .28, side: T.DoubleSide, transparent: true, ...through });
  const glow = new T.MeshBasicMaterial({ color: '#fff6df', toneMapped: false, transparent: true, ...through });
  const add = (mesh, order, parent = room) => { mesh.renderOrder = order; parent.add(mesh); return mesh; };
  const front = mesh => { mesh.onBeforeRender = r => r.clearDepth(); };   // lights always hang in front of her
  const soft = (frag, uniforms = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms, ...through,
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;void main(){${frag}}` });
  const beam = soft('float d=1.-u.y,x=abs(u.x-.5)*2.,w=mix(.07,1.,d);float a=(1.-smoothstep(w*.25,w,x))*pow(u.y,1.3)*.6;gl_FragColor=vec4(1.,.96,.86,a);');
  const halo = soft('float a=pow(max(0.,1.-length(u-.5)*2.),2.4)*.75;gl_FragColor=vec4(1.,.93,.76,a);');
  const rail = (CY - 13) * zoom * (DIST - 60) / DIST;
  if (crown) {
    front(add(new T.Mesh(new T.BoxGeometry(700, 200, 10).translate(0, rail + 100, 50), new T.MeshStandardMaterial({ color: '#d9c094', roughness: .9, envMapIntensity: .75, transparent: true, ...through })), 2.4));
    add(new T.Mesh(new T.CylinderGeometry(4.5, 4.5, 700, 20).rotateZ(Math.PI / 2).translate(0, rail + 3, 58), brass), 2.5);
  }
  for (const n of [-2, -1, 0, 1, 2]) {
    const a = n * .46, r = ARCH.w - 22;
    const at = crown ? new T.Vector3(n * 52, rail + 20, 72) : new T.Vector3(Math.sin(a) * r, ARCH.top + Math.cos(a) * r, 40);
    const aim = new T.Vector3(-at.x * .9, -at.y, 190).normalize(), can = new T.Group(); can.position.copy(at); room.add(can);
    can.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), aim);
    const body = add(new T.Mesh(new T.CylinderGeometry(5.2, 7, 20, 28, 1, true), brass), 2.6, can); if (n === -2) front(body);
    add(new T.Mesh(new T.SphereGeometry(5.2, 20, 10, 0, 6.2832, 0, 1.5708).translate(0, 10, 0), brass), 2.6, can);
    add(new T.Mesh(new T.CircleGeometry(6, 28).rotateX(Math.PI / 2).translate(0, -8.5, 0), glow), 2.6, can);
    const stem = add(new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 26, 10), brass), 2.6); stem.position.copy(at);
    if (crown) stem.position.y -= 8; else { stem.position.x += Math.sin(a) * 20; stem.position.y += Math.cos(a) * 20; stem.rotation.z = -a; }
    const flare = add(new T.Mesh(new T.PlaneGeometry(64, 64), halo), 2.7); flare.position.copy(at).addScaledVector(aim, 11);
    const ray = add(new T.Mesh(new T.PlaneGeometry(330, 620).translate(0, -310, 0), beam), 1.5); ray.position.copy(at); ray.rotation.z = -n * .13;
  }

  // Gold arch, in front of the cut edges of the photo
  const ringShape = arch(15); ringShape.holes.push(new T.Path(arch(0).getPoints(48)));
  const frame = new T.Mesh(new T.ExtrudeGeometry(ringShape, { depth: 14, bevelThickness: 7, bevelSize: 5, bevelSegments: 6, curveSegments: 64 }), new T.MeshStandardMaterial({ color: '#dca03c', metalness: 1, roughness: .24 }));
  frame.renderOrder = 3; frame.material.transparent = true; frame.onBeforeRender = r => r.clearDepth(); room.add(frame);   // always over the cut edges
  frame.position.z = 1;

  // The arch just fills the picture, with room for its gold edge
  const wide = ARCH.w + EDGE, high = -ARCH.bottom + EDGE;
  const camera = new T.PerspectiveCamera(2 * Math.atan(high / DIST) * 180 / Math.PI, wide / high, 100, 4000); camera.position.z = DIST;
  return (canvas, yaw, pitch) => {
    const w = canvas.width, h = canvas.height;
    if (w > studio.w || h > studio.h) renderer.setSize(studio.w = Math.max(w, studio.w), studio.h = Math.max(h, studio.h), false);
    renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h);
    tilt.value.set(yaw, pitch); renderer.render(scene, camera);
    const paper = canvas.getContext('2d'); paper.clearRect(0, 0, w, h);
    paper.drawImage(renderer.domElement, 0, studio.h - h, w, h, 0, 0, w, h);
  };
}

// Choosing a bride again must not load her twice
const built = new Map();
const portrait = bride => {
  if (!built.has(bride.id)) built.set(bride.id, build(bride).catch(err => { built.delete(bride.id); throw err; }));
  return built.get(bride.id);
};

const clamp = (v, m) => Math.max(-m, Math.min(m, v));

// Hangs a live portrait on a canvas. It loads when it comes near the screen and moves only while it is on it. Returns a clean-up.
export function hangPortrait(canvas, bride) {
  const off = new AbortController(), on = { signal: off.signal }, now = { x: 0, y: 0 }, goal = { x: 0, y: 0 }, phase = bride.id * 1.7;
  let draw, asked = false, seen = false, grab = null, frame = 0, turn = bride.id;
  const size = () => { const k = Math.min(devicePixelRatio, 2); canvas.width = Math.round(canvas.clientWidth * k); canvas.height = Math.round(canvas.clientHeight * k); };
  const step = t => {
    frame = seen ? requestAnimationFrame(step) : 0;
    if (!grab && turn++ % 2) return;                            // the sway is slow, so half the frames are enough; neighbours take turns
    if (!grab) {
      goal.x = still.matches ? 0 : Math.sin(t / 2000 + phase) * .26;
      goal.y = still.matches ? 0 : Math.sin(t / 3100 + phase) * .04;
    }
    now.x += (goal.x - now.x) * .08; now.y += (goal.y - now.y) * .08;
    draw(canvas, now.x, now.y);
  };
  const run = () => { if (draw && seen && !off.signal.aborted) { canvas.classList.add('live'); frame ||= requestAnimationFrame(step); } };
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || asked) return;
    asked = true;
    // Without WebGL the still picture underneath simply stays
    portrait(bride).then(d => { draw = d; run(); }, err => console.warn('3D portrait not shown:', err));
  }, { rootMargin: '300px' });
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); });
  const fit = new ResizeObserver(size);
  size(); near.observe(canvas); view.observe(canvas); fit.observe(canvas);
  canvas.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, gx: now.x, gy: now.y }; canvas.setPointerCapture(e.pointerId); }, on);
  canvas.addEventListener('pointermove', e => {
    if (!grab) return;
    goal.x = clamp(grab.gx - (e.clientX - grab.x) / canvas.clientWidth, LIMIT.yaw); goal.y = clamp(grab.gy + (e.clientY - grab.y) / canvas.clientHeight * .6, LIMIT.pitch);
  }, on);
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { grab = null; }, on);
  return () => { off.abort(); near.disconnect(); view.disconnect(); fit.disconnect(); cancelAnimationFrame(frame); };
}
