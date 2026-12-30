// The original photo as a real 3D relief. At rest it is the photo itself; as it sways, near parts move more than far ones.
// Only the bride moves. The arch, the lights and the backdrop stay still.
// Units are photo pixels, origin at the middle of the arch, +z towards the viewer.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const DIST = 1500;                                            // viewing distance
const LIMIT = { yaw: .17, pitch: .06 };                       // beyond this her features would start to look stretched

const still = new URLSearchParams(location.search).has('still'), box = document.querySelector('#stage');
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, stencil: true });
renderer.toneMapping = T.NeutralToneMapping;                   // for the frame; the photo's own colours bypass it
box.append(renderer.domElement);
const load = url => new T.TextureLoader().loadAsync(url);

// W, H: photo size. CX, CY: middle of the arch in the photo. ARCH: half width, spring line, foot. half: half the visible height.
// crown: true puts the lights on a rail across the top, for a photo that is cropped at the crown.
export async function start({ photoUrl, depthUrl, goldUrl, W, H, CX, CY, ARCH, half, crown }) {
    const arch = (g, w = ARCH.w) => {
      const s = new T.Shape(); s.moveTo(-w - g, ARCH.bottom - g); s.lineTo(w + g, ARCH.bottom - g); s.lineTo(w + g, ARCH.top);
      s.absarc(0, ARCH.top, w + g, 0, Math.PI, false); s.lineTo(-w - g, ARCH.bottom - g); return s;
    };
  const [photo, depth, gold] = await Promise.all([photoUrl, depthUrl, goldUrl].map(load));
  photo.colorSpace = T.SRGBColorSpace; photo.anisotropy = 8; photo.generateMipmaps = true; photo.minFilter = T.LinearMipmapLinearFilter;
  const scene = new T.Scene(), room = new T.Group(); scene.add(room);
  scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .03).texture;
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

  // The relief. Each point slides along the camera ray through its pixel, so the front view stays the untouched photo.
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const d2 = cv.getContext('2d', { willReadFrequently: true }); d2.drawImage(depth.image, 0, 0, W, H);
  const px = d2.getImageData(0, 0, W, H).data, geo = new T.PlaneGeometry(1, 1, W / 2, H / 2), pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = uv.getX(i) * W, y = (1 - uv.getY(i)) * H, z = (px[(Math.min(H - 1, Math.round(y)) * W + Math.min(W - 1, Math.round(x))) * 4] - 110) * T.MathUtils.smoothstep(W - x, 0, 60), k = (DIST - z) / DIST;   // level with the frame where the photo ends, so no gap opens
    pos.setXYZ(i, (x - CX) * k, (CY - y) * k, z);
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
  const rail = (CY - 13) * (DIST - 60) / DIST;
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

  const camera = new T.PerspectiveCamera(2 * Math.atan(half / DIST) * 180 / Math.PI, 1, 100, 4000);
  camera.position.z = DIST;
  const look = (yaw, pitch) => { tilt.value.set(yaw, pitch); renderer.render(scene, camera); };
  const size = () => { const w = box.clientWidth, h = box.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  size(); new ResizeObserver(() => { size(); look(now.x, now.y); }).observe(box);

  const now = { x: 0, y: 0 }, goal = { x: 0, y: 0 }; let grab = null, touched = false;
  const clamp = (v, m) => Math.max(-m, Math.min(m, v)), el = renderer.domElement;
  el.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, gx: goal.x, gy: goal.y }; touched = true; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!grab) return; goal.x = clamp(grab.gx - (e.clientX - grab.x) / box.clientWidth * .7, LIMIT.yaw); goal.y = clamp(grab.gy + (e.clientY - grab.y) / box.clientHeight * .4, LIMIT.pitch); });
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { grab = null; });
  look(0, 0); box.dataset.ready = 'yes';
  if (still) { window.shoot = look; return; }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setAnimationLoop(t => {
    if (!touched && !calm) { goal.x = Math.sin(t / 2000) * .13; goal.y = Math.sin(t / 3100) * .02; }
    now.x += (goal.x - now.x) * .08; now.y += (goal.y - now.y) * .08; look(now.x, now.y);
  });
}
