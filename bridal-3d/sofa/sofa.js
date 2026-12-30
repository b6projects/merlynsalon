// The brides' golden sofa, rendered once to a picture by shot.py. Many soft-light samples are averaged, for real shadows and lens blur.
// Units: 4.1 to a centimetre. Origin: middle of the seat's top edge, y up, z towards the viewer.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const q = new URLSearchParams(location.search), N = +(q.get('n') || 200), PX = +(q.get('px') || 3);
const L = -370, R = 370, B = -135, U = 325, W = (R - L) * PX, H = (U - B) * PX, PI = Math.PI;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const mix = (a, b, t) => a + (b - a) * t, sat = v => Math.max(0, Math.min(1, v)), smooth = (a, b, v) => { v = sat((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const cell = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j); return mix(mix(cell(i, j), cell(i + 1, j), u), mix(cell(i, j + 1), cell(i + 1, j + 1), u), v) * 2 - 1; };
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 5, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 9) * .17;

const r = new T.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H); document.body.append(r.domElement);
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.setClearColor(0, 0);
const scene = new T.Scene();

// The room the gold reflects: a dim warm hall with a big window, a softbox and lamps
{
  const hall = new T.Scene(), box = (w, h, d, x, y, z, c, k) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); hall.add(m); };
  box(20, 9, 20, 0, 2, 0, '#6b4a2c', .28); box(20, .1, 20, 0, -2.4, 0, '#a07848', .5); box(20, .1, 20, 0, 6.4, 0, '#fff0d8', .55);
  box(4.5, 3.6, .1, -5, 3, 7, '#fff3e0', 7); box(1.6, 4, .1, 4.6, 1.6, 8, '#ffe9cc', 4); box(.1, 3, 3, 9, 2, 1, '#ffdcae', 3); box(.1, 4, 2.2, -9, 1.6, 0, '#fff2df', 3.2);
  for (let i = -3; i <= 3; i++) box(.5, .12, .5, i * 1.7, 6.2, 3, '#fff0d0', 16);
  box(1.4, 3.4, .6, .6, -.4, 8.5, '#22160e', .4); box(20, .5, .1, 0, -1.2, 9, '#2a1a0f', .5);
  scene.environment = new T.PMREMGenerator(r).fromScene(hall, .012).texture;
}

// ---- Materials ----
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g, w, h); return c; };
const tex = (c, srgb) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
const TILE = 120;                                             // units per repeat of the velvet's nap
const grain = (lo, hi, fine) => canvas(1024, 1024, g => { const d = g.createImageData(1024, 1024); for (let i = 0; i < 1048576; i++) { const x = i % 1024, y = i >> 10, e = Math.min(x, y, 1023 - x, 1023 - y) / 90, v = mix(lo, hi, .5 + .5 * sat(e) * (fbm(x / 95 + y / 260, y / 120) * 1.5 + fbm(x / 26, y / 40) * .5)) + (cell(x, y) - .5) * fine; d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0); });
const cloth = new T.MeshPhysicalMaterial({ color: '#c19050', map: tex(grain(186, 255, 24), true), bumpMap: tex(grain(110, 146, 60)), bumpScale: .55, roughness: .62, metalness: .12, sheen: 1, sheenColor: '#ecc78c', sheenRoughness: .34, envMapIntensity: .75, vertexColors: true, side: T.DoubleSide });
const gilt = new T.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: .36, vertexColors: true, envMapIntensity: 1.25, side: T.DoubleSide });
gilt.roughnessMap = tex(canvas(256, 256, g => { const d = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const x = i % 256, y = i >> 8, v = 205 + 60 * fbm(x / 21, y / 21) + 14 * (cell(x, y) - .5); d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0); }));
const BRIGHT = new T.Color('#efc985'), PATINA = new T.Color('#b98a4c'), tmp = new T.Color();

const put = (geo, mat) => { const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
// A grid surface from f(u,v) -> {p:[x,y,z], c: shade 0..1, uv:[..]}
const sheet = (nu, nv, f, mat) => {
  const pos = [], col = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const o = f(i / nu, j / nv); pos.push(...o.p); uv.push(...(o.uv || [o.p[0] / 40, o.p[1] / 40]));
    if (mat === gilt) tmp.copy(PATINA).lerp(BRIGHT, sat(o.c)); else tmp.setScalar(o.c ?? 1); col.push(tmp.r, tmp.g, tmp.b);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return put(g, mat);
};

// ---- Gilded wood: a turned profile that follows a path, with a slanting gadroon cut into its middle ----
const moulding = (pts, width, z, { pitch = 15, cutDeep = 5, bend = () => 0 } = {}) => {
  const c = new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal'); c.arcLengthDivisions = 1200; const len = c.getLength(), n = Math.round(len * 2.4), P = c.getSpacedPoints(n), dome = (t, m, w) => Math.sqrt(Math.max(0, 1 - ((t - m) / w) ** 2));
  sheet(n, 90, (u, v) => {
    const i = Math.round(u * n), p = P[i], a = P[Math.max(0, i - 4)], b = P[Math.min(n, i + 4)], d = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, t = v * 2 - 1;
    const g = Math.pow(Math.abs(Math.sin(PI * (u * len / pitch + t * .9))), .6), k = width / 36;
    const h = k * (5 * dome(t, 0, 1.02) + 7 * dome(t, .84, .16) + 5 * dome(t, -.86, .14) + 3 * dome(t, .6, .07)) + dome(t, -.12, .56) * (k * 4 + cutDeep * g);
    return { p: [p.x + nx * t * width / 2, p.y + ny * t * width / 2, z + h + bend(p.x, p.y)], c: .55 + .45 * g + .25 * fbm(p.x / 30, p.y / 30 + t), uv: [u * len / 90, v * width / 90] };
  }, gilt);
};
// A scroll that thins as it winds in, ending in a round eye
const scroll = (cx, cy, z, R0, a0, dir, turns, thick) => {
  const at = t => { const a = a0 + dir * t * turns * 2 * PI, q = R0 * Math.pow(1 - t, .8) + thick * .5; return new T.Vector3(cx + Math.cos(a) * q, cy + Math.sin(a) * q, z + t * thick * 1.2); };
  sheet(260, 24, (u, v) => { const p = at(u), q = at(Math.min(1, u + .002)).sub(at(Math.max(0, u - .002))).normalize(), a = v * 2 * PI, w = thick * (1 - .55 * u) * (u < .04 ? Math.sqrt(u / .04) : 1), nx = -q.y, ny = q.x; return { p: [p.x + nx * Math.cos(a) * w, p.y + ny * Math.cos(a) * w, p.z + Math.sin(a) * w], c: .75 + .2 * Math.sin(a), uv: [u * 3, v] }; }, gilt);
  knob(cx, cy, z + thick * 1.1, thick * 1.05);
};
const knob = (x, y, z, R0) => sheet(40, 24, (u, v) => { const a = u * 2 * PI, b = v * PI; return { p: [x + Math.cos(a) * Math.sin(b) * R0, y + Math.sin(a) * Math.sin(b) * R0, z + Math.cos(b) * R0], c: .9, uv: [u, v] }; }, gilt);
// A carved leaf: folded along its rib, curling forward at the tip, with lobed edges
const leaf = (x, y, z, dir, l, w, lift = 9) => sheet(50, 26, (u, v) => {
  const t = v * 2 - 1, half = w * Math.pow(Math.sin(PI * Math.pow(u, .75) * .97 + .04), .8) * (1 + .16 * Math.sin(u * 26)), side = t * half, h = lift * (Math.sin(u * PI * .9) + .5 * u) - Math.abs(t) ** 1.6 * half * .5 + 1.6 * Math.cos(t * 7 + u * 9) * (1 - Math.abs(t)), c = Math.cos(dir), s = Math.sin(dir);
  return { p: [x + c * u * l - s * side, y + s * u * l + c * side, z + h], c: .6 + .5 * (1 - Math.abs(t)) + .1 * Math.cos(t * 7), uv: [u, v] };
}, gilt);

// ---- Back: deep diamond buttoning under a carved, gently arched rail ----
const HALF = 296, top = x => 196 + 34 * Math.pow(Math.max(0, Math.cos(x / HALF * PI / 2)), 1.3), lean = y => -58 - y * .16;
const A = 62, D = 74;
const tuft = (x, y) => { const j = 3 * noise(x / 70, y / 70), a = Math.abs(Math.sin(PI * ((x + j) / A + y / D)) * Math.sin(PI * ((x + j) / A - y / D))); const i0 = Math.round(x / A * 2), j0 = Math.round(y / D * 2); let well = 0;
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let k = j0 - 1; k <= j0 + 1; k++) if ((i + k) % 2 === 0) { const dx = x - i * A / 2, dy = y - k * D / 2, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx); well += Math.exp(-((d / 11) ** 2)) * 6 + Math.exp(-(((d - 17) / 10) ** 2)) * 1.5 * noise(th * 3.2 + i * 9, k * 7 + i); }
  return Math.pow(a, .46) * 25 - well + 1.1 * fbm(x / 22, y / 26); };
sheet(1000, 420, (u, v) => {
  const x = mix(-HALF, HALF, u), y = mix(-22, top(x), v), k = tuft(x, y), rim = Math.sqrt(sat(Math.min(HALF - Math.abs(x), top(x) - y) / 16));
  return { p: [x, y, lean(y) + k * rim], c: mix(.8, 1, smooth(0, 12, k)), uv: [x / TILE, y / TILE] };
}, cloth);
for (let i = -12; i <= 12; i++) for (let j = 0; j <= 7; j++) if ((i + j) % 2 === 0) {
  const x = i * A / 2, y = j * D / 2; if (Math.abs(x) > HALF - 14 || y > top(x) - 14) continue;
  sheet(26, 12, (u, v) => { const a = u * 2 * PI, b = v * PI / 2, R = 6.2; return { p: [x + Math.cos(a) * Math.sin(b) * R, y + Math.sin(a) * Math.sin(b) * R, lean(y) - 2 + Math.cos(b) * 5], c: 1, uv: [.4 + i * .03 + Math.cos(a) * .05 * v, .5 + j * .04 + Math.sin(a) * .05 * v] }; }, cloth);
}
const rail = []; for (let i = 0; i <= 40; i++) { const x = mix(-HALF - 8, HALF + 8, i / 40); rail.push([x, top(x) + 12]); }
rail.unshift([-HALF - 18, 60], [-HALF - 20, 130], [-HALF - 18, 180]); rail.push([HALF + 18, 180], [HALF + 20, 130], [HALF + 18, 60]);
moulding(rail, 36, -86, { bend: (x, y) => 14 - (y - 100) * .04 });
{ // Crest: a scallop shell between scrolls and leaves
  const y = top(0) + 20;
  sheet(330, 90, (u, v) => { const a = (u - .5) * 3.0, f = Math.abs(Math.cos(a * 11 / 3.0 * PI)), rr = 4 + v * (46 + 5 * f) * (1 - .1 * Math.abs(a)), rib = Math.pow(f, .55) * 7 * v; return { p: [Math.sin(a) * rr, y + Math.cos(a) * rr, -78 + 15 * Math.sin(v * PI * .62) + rib], c: .55 + .5 * f, uv: [u * 2, v] }; }, gilt);
  knob(0, y + 1, -62, 9);
  for (const s of [-1, 1]) { scroll(s * 58, y + 9, -76, 17, s > 0 ? PI * .95 : PI * .05, -s, 1.4, 5); scroll(s * 101, y - 1, -78, 13, s > 0 ? PI * .95 : PI * .05, -s, 1.3, 4.2); leaf(s * 14, y - 2, -72, s > 0 ? .08 : PI - .08, 62, 11); leaf(s * 66, y - 3, -74, s > 0 ? -.12 : PI + .12, 74, 9); leaf(s * 40, y + 14, -74, s > 0 ? .75 : PI - .75, 34, 8); }
}

// Boards behind and between, so no daylight shows through
const board = (x0, x1, y0, y1, z, m, c) => sheet(40, 20, (u, v) => { const x = mix(x0, x1, u); return { p: [x, mix(y0, y1 ?? top(x) + 6, v), z], c }; }, m);
board(-306, 306, -120, null, -97, gilt, 0); board(-14, 14, -70, -6, 96, cloth, .35); board(-290, 290, -70, -50, 110, cloth, .3);

// ---- Seat: two feather cushions with piping, over a carved apron ----
const tube = (pts, R, mat, closed) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed, 'centripetal'), n = 260, f = c.computeFrenetFrames(n, closed), P = c.getSpacedPoints(n); sheet(n, 12, (u, v) => { const i = Math.round(u * n), a = v * 2 * PI, x = f.normals[i], y = f.binormals[i], s = Math.sin(a) * R, k = Math.cos(a) * R; return { p: [P[i].x + x.x * k + y.x * s, P[i].y + x.y * k + y.y * s, P[i].z + x.z * k + y.z * s], c: .9, uv: [u * 9, v] }; }, mat); };
for (const s of [-1, 1]) {
  const w = 286, d = 214, h = 60, cx = s * 143, g = new RoundedBoxGeometry(w, h, d, 40, 25), p = g.attributes.position, uv = g.attributes.uv, col = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = x / w * 2, b = z / d * 2, crown = (1 - a * a) * (1 - b * b), n = fbm((x + s * 90) / 46, (z + y) / 40);
    p.setXYZ(i, x + n * 1.2, y + (y > 0 ? crown * 15 + n * 4.5 : 0), z + (z > 0 ? (1 - a * a) * (1 - (y / h * 2) ** 2) * 9 + n * 2 : 0)); uv.setXY(i, (x + cx) / TILE, (y * .9 - z) / TILE); col.push(1, 1, 1);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); put(g, cloth).position.set(cx, -h / 2, 36);
  for (const y of [-7, -h + 7]) tube([[cx - w / 2 + 2, y, -20], [cx - w / 2 + 1, y, 110], [cx - w / 2 + 16, y, 139], [cx - 70, y, 146], [cx, y, 147], [cx + 70, y, 146], [cx + w / 2 - 16, y, 139], [cx + w / 2 - 1, y, 110], [cx + w / 2 - 2, y, -20]], 2.9, cloth);
}
moulding([[-330, -84], [-150, -84], [0, -90], [150, -84], [330, -84]], 48, 132, { pitch: 20, cutDeep: 6 });
{ const g = new T.BoxGeometry(660, 90, 200); g.setAttribute('color', new T.Float32BufferAttribute(new Array(g.attributes.position.count * 3).fill(.25), 3)); put(g, gilt).position.set(0, -108, 26); }

// ---- Arms: rolled and upholstered, faced with a carved scroll ----
for (const s of [-1, 1]) {
  const cx = s * 308, cy = 78, R = 31;
  sheet(150, 150, (u, v) => { const a = u * 2 * PI, z = mix(-70, 136, v), n = fbm(a * 2, z / 30) * 1.6 + Math.exp(-(((z - 128) / 16) ** 2)) * 1.6 * noise(a * 7, 3); return { p: [cx + Math.cos(a) * (R + n), cy + Math.sin(a) * (R + n), z], c: 1, uv: [a * R / TILE, z / TILE] }; }, cloth);
  for (const k of [-1, 1]) sheet(60, 60, (u, v) => ({ p: [cx + k * 24 + k * 5 * Math.sin(v * PI), mix(-70, cy, v), mix(-70, 134, u)], c: 1, uv: [u * 200 / TILE, v * 150 / TILE] }), cloth);
  sheet(60, 60, (u, v) => ({ p: [cx + (u - .5) * 62, mix(-72, cy, v), 135], c: .95, uv: [u * 50 / TILE, v * 150 / TILE] }), cloth);
  sheet(70, 14, (u, v) => { const a = u * 2 * PI; return { p: [cx + Math.cos(a) * v * (R + 2), cy + Math.sin(a) * v * (R + 2), 137 - 5 * v ** 4], c: .9, uv: [.3 + Math.cos(a) * v * .25, .3 + Math.sin(a) * v * .25] }; }, cloth);
  scroll(cx, cy, 138, R - 4, -PI / 2, s, 1.75, 7);
  moulding([[cx - s * 20, cy - 24], [cx - s * 17, 14], [cx - s * 20, -28], [cx - s * 27, -72]], 13, 137, { pitch: 11, cutDeep: 2 });
  moulding([[cx + s * 28, cy - 14], [cx + s * 22, 14], [cx + s * 22, -30], [cx + s * 28, -72]], 13, 137, { pitch: 11, cutDeep: 2 });
  leaf(cx, cy - 34, 138, -PI / 2, 62, 12);
}

// ---- Light, sampled: a large window high on the left, and a soft hall all around ----
const sun = new T.DirectionalLight('#fff', 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .9; sun.shadow.radius = 1.5;
Object.assign(sun.shadow.camera, { left: -470, right: 470, top: 430, bottom: -430, near: 100, far: 2100 }); scene.add(sun, sun.target); sun.target.position.set(0, 80, 0);
const DIST = 1500, cam = new T.PerspectiveCamera(20, 1, 200, 4000), white = new T.MeshLambertMaterial({ color: '#fff', side: T.DoubleSide });
const opt = { type: T.FloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, one = new T.WebGLRenderTarget(W, H, opt), sum = [0, 1, 2].map(() => new T.WebGLRenderTarget(W, H, { ...opt, depthBuffer: false }));
const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), flatCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), pass = (m, to) => { quad.material = m; r.setRenderTarget(to); r.render(quad, flatCam); };
const plain = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const addUp = new T.ShaderMaterial({ uniforms: { t: { value: one.texture } }, vertexShader: plain, fragmentShader: `uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=texture2D(t,u)/${N}.;}`, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthTest: false, depthWrite: false, transparent: true });
for (const t of sum) { r.setRenderTarget(t); r.clear(); }
r.autoClear = false;
for (let i = 0; i < N; i++) {
  const key = i % 5 < 3, dir = new T.Vector3(), a = 2 * PI * rnd(), b = Math.sqrt(rnd());
  if (key) dir.set(-.42 + Math.cos(a) * b * .36, .72 + Math.sin(a) * b * .3, .85).normalize(); else { dir.set(Math.cos(a) * b, Math.sin(a) * b * .8 + .25, Math.sqrt(1 - b * b) + .15).normalize(); }
  sun.position.copy(sun.target.position).addScaledVector(dir, 1050); sun.color.set(key ? '#fff0dc' : '#f4dcc0'); sun.intensity = key ? 3.5 : 2.4;
  // The lens is as wide as a phone's portrait mode: sharp at the front of the seat, softer towards the back
  const la = 2 * PI * rnd(), lb = Math.sqrt(rnd()) * 23, ex = Math.cos(la) * lb, ey = 270 + Math.sin(la) * lb, F = DIST - 90, n = 200 / F, jx = (rnd() - .5) / PX, jy = (rnd() - .5) / PX;
  cam.position.set(ex, ey, DIST); cam.projectionMatrix.makePerspective((L - ex + jx) * n, (R - ex + jx) * n, (U - ey + jy) * n, (B - ey + jy) * n, 200, 4000); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  const room = scene.environment, tint = sun.color.clone(), power = sun.intensity;
  for (const to of [0, 1, 2]) {
    scene.overrideMaterial = to === 2 ? white : null; scene.environment = to === 1 ? room : null; sun.visible = to !== 1; if (to === 2) { sun.color.set('#fff'); sun.intensity = PI; }
    r.setRenderTarget(one); r.clear(); r.render(scene, cam); pass(addUp, sum[to]);
  }
  scene.environment = room; sun.color.copy(tint); sun.intensity = power; sun.visible = true;
  if (i % 10 === 9) await new Promise(requestAnimationFrame);
}
const finish = new T.ShaderMaterial({ uniforms: { a: { value: sum[0].texture }, e: { value: sum[1].texture }, o: { value: sum[2].texture } }, vertexShader: plain, depthTest: false, transparent: true, blending: T.NoBlending,
  fragmentShader: `uniform sampler2D a,e,o;varying vec2 u;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec4 c=texture2D(a,u);float k=max(c.a,1e-4),x=clamp(texture2D(o,u).r/k*1.9,0.,1.);
    vec3 alb=vec3(.76,.57,.32),p=2.0404*alb-.3324,q=-4.7951*alb+.6417,s=2.7552*alb+.6903,m=max(vec3(x),((x*p+q)*x+s)*x);   // light bouncing between gold surfaces
    vec3 v=c.rgb/k*1.05+texture2D(e,u).rgb/k*m*1.05+alb*alb*(1.-x)*x*.10;
    v=(v*(2.51*v*.62+.03))/(v*.62*(2.43*v+.59)+.14)*.93;v=mix(vec3(dot(v,vec3(.3,.59,.11))),v,.93)*vec3(1.05,1.,.97);
    gl_FragColor=vec4(pow(clamp(v,0.,1.),vec3(1./2.2))*c.a,c.a);}` });
r.setRenderTarget(null); r.clear(); pass(finish, null); window.photo = r.domElement.toDataURL();
// Its depth, for the sway: black at z = -130, white at z = 170
scene.overrideMaterial = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying float z;void main(){z=(position.z+modelMatrix[3].z+130.)/300.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float z;void main(){gl_FragColor=vec4(vec3(z),1.);}' });
{ const F = DIST - 90, n = 200 / F; cam.position.set(0, 270, DIST); cam.projectionMatrix.makePerspective(L * n, R * n, (U - 270) * n, (B - 270) * n, 200, 4000); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); r.clear(); r.render(scene, cam); }
window.depth = r.domElement.toDataURL(); document.title = 'ready';
