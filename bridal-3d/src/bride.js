// The bride: a half-length figure sculpted in code from the five trial photos.
// Units: 1 = about 10 cm. Origin = middle of the head, +z = front, -x = the side the pallu falls on.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cap, clamp, ell, gradient, lift, mix, nets, radial, sheet, smax, smin, smooth } from './sdf.js';
import * as tx from './textures.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const YAW = -0.42;                       // the head turns towards the pallu side
const NECK = V(0, -0.75, -0.25);

/* ---------- shapes ---------- */
function headF(x, y, z) {
  const m = Math.abs(x);
  let d = ell(x, y, z, 0, .32, -.20, .80, .86, .98);                       // skull
  d = smin(d, ell(x, y, z, 0, -.10, .13, .655, .82, .71), .25);            // face
  d = smin(d, ell(x, y, z, 0, -.785, .49, .22, .19, .23), .34);             // chin
  d = smin(d, cap(m, y, z, .45, -.42, .06, .13, -.80, .45, .17, .135), .30); // jaw line
  d = smin(d, ell(m, y, z, .40, -.20, .50, .23, .22, .23), .32);           // cheeks
  d = smin(d, cap(m, y, z, .10, .25, .77, .46, .27, .56, .06, .05), .16);  // brow
  d = smax(d, -ell(m, y, z, .30, .05, .98, .19, .12, .17), .16);           // sockets
  d = smin(d, ell(m, y, z, .305, .045, .60, .205, .16, .20), .05);         // eyes under the lids
  d = smin(d, cap(x, y, z, 0, .16, .80, 0, -.26, .955, .036, .054), .13);  // nose
  d = smin(d, ell(x, y, z, 0, -.285, .975, .070, .064, .072), .07);
  d = smin(d, ell(m, y, z, .082, -.318, .885, .050, .046, .075), .07);
  d = smin(d, ell(x, y, z, 0, -.60, .70, .30, .19, .175), .14);            // mouth mound
  d = smin(d, ell(m, y, z, .065, -.540, .845, .125, .036, .050), .05);     // upper lip
  d = smin(d, ell(x, y, z, 0, -.638, .835, .140, .048, .058), .05);       // lower lip
  d = smax(d, -ell(x, y, z, 0, -.584, .925, .22, .008, .045), .03);         // lip line
  d = smax(d, -ell(m, y, z, .275, -.55, .82, .030, .04, .05), .07);        // smile corners
  return d;
}
const hairF = (x, y, z) => {
  let d = ell(x, y, z, 0, .385, -.315, .885, .93, 1.05);
  d = smin(d, ell(x, y, z, 0, .92, -.40, .55, .40, .62), .3);              // lift at the crown
  return smin(d, ell(Math.abs(x), y, z, .70, -.02, -.42, .16, .42, .40), .16); // over and behind the ears
};
const headHair = (x, y, z) => Math.min(headF(x, y, z), hairF(x, y, z));

function torso(x, y, z) {
  const m = Math.abs(x);
  let d = cap(x, y, z, 0, -.5, -.27, 0, -1.75, -.32, .37, .42);
  d = smin(d, cap(m, y, z, 0, -1.25, -.40, 1.05, -1.90, -.38, .20, .24), .3);
  d = smin(d, cap(m, y, z, .3, -2.0, -.28, 1.28, -2.13, -.34, .32, .32), .25);
  d = smin(d, ell(x, y, z, 0, -2.9, -.25, 1.18, 1.4, .76), .3);
  d = smin(d, ell(m, y, z, .5, -3.02, .22, .58, .56, .50), .35);
  d = smin(d, ell(x, y, z, 0, -4.5, -.2, .95, 1.2, .64), .4);
  return smin(d, ell(x, y, z, 0, -5.9, -.25, 1.45, 1.2, .95), .4);
}
const arms = (x, y, z) => {
  const m = Math.abs(x);
  return smin(cap(m, y, z, 1.40, -2.25, -.34, 1.72, -4.55, -.30, .37, .25), cap(m, y, z, 1.72, -4.55, -.30, 1.10, -5.9, 1.0, .25, .18), .12);
};
const body = (x, y, z) => smin(torso(x, y, z), arms(x, y, z), .12);

const blouseF = (x, y, z) => {
  const neckline = 1 - Math.hypot(x / 1.02, (y + 1.55) / .98, z > -.3 ? 0 : (z + .3) / 3);
  const crease = .012 * Math.sin(y * 13 + x * 5) * smooth(1.25, 1.6, Math.abs(x));
  return Math.max(body(x, y, z) - .045 - crease, neckline * .9, -4.0 - y);
};
const TOP = [-.85, -1.62], ALONG = [.874, -.486], S = [-1.3, -1.45];
const below = (x, y) => -((x - TOP[0]) * .486 + (y - TOP[1]) * .874);
const along = (x, y) => (x - TOP[0]) * ALONG[0] + (y - TOP[1]) * ALONG[1];
// Pleats fan out from the shoulder: [0 valley .. 1 ridge, strength].
const pleat = (x, y, z) => {
  const dx = x - S[0], dy = S[1] - y, r = Math.sqrt(dx * dx + dy * dy);
  return [.5 + .5 * Math.sin(Math.atan2(dx, dy) * 27 + Math.sin(r * 1.3) * .8), smooth(.42, .8, below(x, y)) * smooth(.3, 1.5, r) * smooth(-.5, .1, z)];
};
const sareeF = (x, y, z) => {
  const b = below(x, y), [wave, strength] = pleat(x, y, z);
  const fold = wave ** 1.5 * .10 * strength;
  return smax(torso(x, y, z) - .085 - fold, -b, .03);
};
const clothed = (x, y, z) => Math.min(body(x, y, z), blouseF(x, y, z), sareeF(x, y, z));

function front(f, x, y, from = 2.4) {       // first surface met coming from the viewer
  let z = from;
  for (let i = 0; i < 60; i++) { const d = f(x, y, z); if (d < .002) break; z -= d * .7; if (z < -1.5) return null; }
  return V(x, y, z);
}

/* ---------- pallu ---------- */
function palluSheet() {
  const NU = 56, NV = 190, cols = [];
  for (let i = 0; i <= NU; i++) {
    const t = i / NU, x0 = mix(-1.63, -.95, t);
    let top = 0; while (clothed(x0, top - 1, -.36) > .01 && top > -2) top -= .01;
    const pivot = V(x0, top - 1 - .32, -.36), pts = [];
    const pleat = s => .030 * Math.sin(t * 31 + s) * (1 - smooth(.86, 1, t) * .5) + .02 * Math.sin(t * 9);
    for (let k = 0; k <= 30; k++) {         // from the back, over the shoulder
      const a = mix(3.4, 0, k / 30); let r = .1;
      const q = () => [pivot.x, pivot.y + Math.sin(a) * r, pivot.z + Math.cos(a) * r];
      while (r < 1.2 && clothed(...q()) < 0) r += .01;
      r = Math.max(r, mix(.16, .30, smooth(0, .3, t))) + mix(.05, .075, smooth(0, .3, t)) + pleat(0); pts.push(V(...q()));
    }
    let z = pts.at(-1).z;
    for (let k = 1; k <= NV - 30; k++) {    // hanging down the front, slanting to the waist
      const d = k * .0255, y = pivot.y - d, x = x0 + .02 * d + .062 * d * d * (.55 + t * .45), hit = front(clothed, x, y);
      const zs = (hit ? hit.z : -1) + .105;
      z = Math.max(zs, z - .010);
      pts.push(V(x, y, z + pleat(d * .5) * (.6 + d * .25)));
    }
    cols.push(pts);
  }
  // One pass of smoothing across the width keeps the cloth from copying every bump under it.
  const at = (i, j) => { const p = V(0, 0, 0); let n = 0; for (let o = -2; o <= 2; o++) { const c = cols[clamp(i + o, 0, NU)]; p.z += c[j].z; n++; } return V(cols[i][j].x, cols[i][j].y, p.z / n * .6 + cols[i][j].z * .4); };
  const g = sheet((u, v) => at(Math.round(u * NU), Math.round(v * NV)), NU, NV);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 4.6);
  return { g, cols, NU };
}

/* ---------- jewellery parts, all instanced ---------- */
function partKinds() {
  const ball = (r, sx, sy, sz, x = 0, y = 0, z = 0) => new T.SphereGeometry(r, 12, 8).scale(sx, sy, sz).translate(x, y, z);
  const petals = (n, r, len, wid, h) => Array.from({ length: n }, (_, i) => ball(1, wid, len, h).translate(0, r, 0).rotateZ(i / n * Math.PI * 2));
  const ring = (R, r, z = 0) => new T.TorusGeometry(R, r, 6, 28).translate(0, 0, z);
  const m = l => mergeGeometries(l);
  const kinds = {
    disc: ball(1, 1, 1, .25), bead: ball(1, 1, 1, 1), pearl: new T.SphereGeometry(1, 18, 14), ruby: new T.SphereGeometry(1, 10, 6), stone: new T.OctahedronGeometry(1, 1),
    flower: m([...petals(6, .62, .42, .27, .22), ball(.26, 1, 1, 1, 0, 0, .12)]),
    // stamped coin with a beaded rim
    coin: m([ball(1, .88, .88, .30), ring(.86, .11), ring(.5, .07, .24), ball(.22, 1, 1, 1, 0, 0, .28), ...Array.from({ length: 12 }, (_, i) => ball(.12, 1, 1, 1, Math.cos(i * .5236) * .68, Math.sin(i * .5236) * .68, .2))]),
    // ribbed mango leaf
    leaf: m([ball(1, .30, 1, .20), ball(1, .13, .92, .26, -.24, 0, .02), ball(1, .13, .92, .26, .24, 0, .02), ball(1, .08, .8, .30)]),
    ring: new T.TorusGeometry(1, .13, 8, 36),
    // peacock: curled tail, body, neck, head
    peacock: m([new T.TorusGeometry(.55, .15, 7, 22, 4.4).rotateZ(1.2), new T.TorusGeometry(.30, .10, 6, 16, 4.4).rotateZ(1.6), ball(.32, 1, 1.25, .8, .28, -.38, .08), ball(.13, 1, 1.9, 1, .56, .02, .1), ball(.15, 1, 1, 1, .60, .30, .12), ball(.07, 2, .8, .8, .74, .28, .12), ...Array.from({ length: 8 }, (_, i) => ball(.10, 1, 1, 1, Math.cos(1.6 + i * .5) * .82, Math.sin(1.6 + i * .5) * .82, .02))]),
    // seated Lakshmi: crown, face, shoulders, arms, crossed legs, lotus, arch behind
    lakshmi: m([ball(.13, 1, 1.2, 1, 0, .38, .16), new T.ConeGeometry(.13, .40, 10).translate(0, .68, .14), ball(.15, 1.25, .28, 1, 0, .51, .15), ball(.2, 1.15, .75, .7, 0, .14, .12), ball(.13, 1, 1.3, .9, 0, -.08, .12), ...[-1, 1].flatMap(s => [new T.CapsuleGeometry(.055, .26, 3, 8).rotateZ(s * .55).translate(s * .29, .04, .13), new T.CapsuleGeometry(.05, .24, 3, 8).rotateZ(s * -.7).translate(s * .33, .27, .09), ball(.09, 1, 1, .7, s * .45, .42, .1), new T.CapsuleGeometry(.10, .26, 3, 8).rotateZ(s * 1.2).translate(s * .20, -.33, .18)]), ...Array.from({ length: 7 }, (_, i) => ball(.13, .8, 1.5, .7, (i - 3) * .16, -.62 + Math.abs(i - 3) * .03, .12)), new T.TorusGeometry(.62, .055, 6, 30, Math.PI).translate(0, .30, 0), ...Array.from({ length: 11 }, (_, i) => ball(.075, 1, 1, 1, Math.cos(i * .314) * .74, .30 + Math.sin(i * .314) * .74, 0))]),
    jasmine: m(Array.from({ length: 6 }, (_, i) => ball(1, .20, .46, .07).rotateX(.5).translate(0, .42, .16).rotateZ(i * 1.047)).concat(ball(.13, 1, 1, 1.2, 0, 0, .08))),
    bud: ball(1, .36, .8, .36),
  };
  // Mirrored copy: a negative instance scale would light it inside out.
  const p = kinds.peacockL = kinds.peacock.clone().scale(-1, 1, 1), ix = p.index.array;
  for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  return kinds;
}
class Jewels {
  constructor() { this.list = {}; }
  add(kind, p, n, s, { up = V(0, 1, 0), roll = 0, sx = 1, sy = 1, sz = 1 } = {}) {
    if (sx < 0) { kind += 'L'; sx = -sx; }
    const z = n.clone().normalize(), x = up.clone().cross(z).normalize(), y = z.clone().cross(x);
    const m = new T.Matrix4().makeBasis(x, y, z).multiply(new T.Matrix4().makeRotationZ(roll)).scale(V(s * sx, s * sy, s * sz)).setPosition(p);
    (this.list[kind] ??= []).push(m);
  }
  strand(kind, pts, s, gap, n = V(0, 0, 1)) { // beads threaded along a curve
    const c = new T.CatmullRomCurve3(pts), k = Math.max(2, Math.round(c.getLength() / gap));
    for (const p of c.getSpacedPoints(k)) this.add(kind, p, n, s);
  }
  build(kinds, mats, name) {
    const g = new T.Group(); g.name = name;
    for (const [k, ms] of Object.entries(this.list)) {
      const mesh = new T.InstancedMesh(kinds[k], mats[k] ?? mats.gold, ms.length);
      ms.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.name = `${name}-${k}`; mesh.castShadow = mesh.receiveShadow = true; g.add(mesh);
    }
    return g;
  }
}
const DOWN = V(0, -1, 0);
// Ruby bead, then a pearl, hanging under p.
function drop(j, p, n, s, f) {
  const q = (d, r) => { const v = p.clone().addScaledVector(DOWN, d * s); return f ? lift(f, v, r, true) : v; };
  j.add('bead', q(.3, .02), n, s * .28); j.add('ruby', q(.85, .02), n, s * .34); j.add('bead', q(1.3, .02), n, s * .2); j.add('pearl', q(2.0, s * .6), n, s * .62);
}

function headJewels(kinds, mats) {
  const j = new Jewels(), f = headHair, C = V(0, .1, -.12);
  const spot = (az, y, d) => { // surface point at a compass angle and height
    const dir = V(Math.sin(az), 0, Math.cos(az)); let r = 1.6;
    while (r > .2 && f(dir.x * r, y, C.z + dir.z * r) > 0) r -= .01;
    const p = lift(f, V(dir.x * r, y, C.z + dir.z * r), d); return [p, gradient(f, p, .05)];
  };
  // Matha patti: coin, leaf and pearl drops from the parting down to each ear
  for (const s of [-1, 1]) for (let i = 0; i < 19; i++) {
    const t = i / 18, az = s * mix(.10, 1.62, t), y = .86 - .56 * smooth(-.05, .85, t) + .03 * t;
    const [p, n] = spot(az, y, .035); j.add('coin', p, n, .043);
    const [q, m] = spot(az, y - .125, .035); j.add('leaf', q, m, .070);
    const [a, o] = spot(az, y - .215, .025); j.add('bead', a, o, .014);
    const [b, w] = spot(az, y - .262, .034); j.add('pearl', b, w, .029);
  }
  // Round tikka in the middle
  const [c, n0] = spot(0, .60, .055), n = n0.clone(), up = V(0, 1, 0).addScaledVector(n, -n.y).normalize(), rt = up.clone().cross(n);
  const on = (x, y, d = 0) => c.clone().addScaledVector(rt, x).addScaledVector(up, y).addScaledVector(n, d);
  j.add('coin', on(0, 0, -.015), n, .19, { sz: .5 }); j.add('flower', on(0, 0, .04), n, .085); j.add('ruby', on(0, 0, .075), n, .030);
  for (let i = 0; i < 12; i++) { const a = i * .5236; j.add('ruby', on(Math.cos(a) * .105, Math.sin(a) * .105, .04), n, .018); j.add('flower', on(Math.cos(a) * .165, Math.sin(a) * .165, .02), n, .044); }
  for (let i = -3; i <= 3; i++) { const p = on(i * .052, -.205 + Math.abs(i) * .022, 0); j.add('bead', p, n, .016); j.add('pearl', lift(f, p.clone().add(V(0, -.052, .005)), .034), n, .026); }
  // Chain along the parting
  for (let i = 0; i < 20; i++) { const a = mix(.95, 1.75, i / 19); let r = 1.8; while (f(0, .2 + Math.sin(a) * r, C.z + Math.cos(a) * r) > 0) r -= .01; const p = V(0, .2 + Math.sin(a) * (r + .02), C.z + Math.cos(a) * (r + .02)); j.add(i % 2 ? 'bead' : 'coin', p, gradient(f, p, .05), i % 2 ? .020 : .034); }

  // Jhumkas with pearl chains back into the hair
  for (const s of [-1, 1]) {
    const p = V(s * .875, -.36, -.06), o = V(s * .75, 0, .66).normalize();
    const d = y => p.clone().add(V(0, y, 0));
    j.add('flower', d(.03), o, .075); j.add('lakshmi', d(-.10), o, .115); j.add('ring', d(-.225), o, .03);
    const dome = d(-.36);
    j.add('dome', dome, V(0, 0, 1), .155);
    for (let i = 0; i < 18; i++) {
      const a = i * .349, r = v => V(Math.cos(a) * v, 0, Math.sin(a) * v);
      j.add('pearl', dome.clone().add(r(.150)).add(V(0, -.125, 0)), r(1), .021); j.add('bead', dome.clone().add(r(.158)).add(V(0, -.085, 0)), r(1), .014);
      if (i % 2) j.add('leaf', dome.clone().add(r(.128)).add(V(0, -.01, 0)), r(1).add(V(0, .5, 0)), .06);
    }
    for (let k = 0; k < 4; k++) j.strand(k % 2 ? 'bead' : 'pearl', [d(-.02 - k * .03), V(s * (.98 + k * .01), -.36 - k * .07, -.32), V(s * .95, .02 - k * .10, -.62)], .0135, .029);
  }
  // Nath on the pallu-side nostril
  const no = V(-.165, -.315, .945), nn = V(-.55, .05, 1);
  j.add('flower', no, nn, .046); j.add('ruby', no.clone().add(V(-.01, 0, .02)), nn, .013);
  for (let i = 0; i < 6; i++) { const a = 1.9 + i * .62; j.add(i > 2 ? 'pearl' : 'bead', no.clone().add(V(Math.cos(a) * .035 - .012, -.062 + Math.sin(a) * .045, .012)), nn, .0155); }
  return j.build(kinds, mats, 'head-jewellery');
}

function bodyJewels(kinds, mats, pallu) {
  const j = new Jewels(), g = new T.Group(), f = clothed; g.name = 'body-jewellery';
  /* Choker: a fitted gold band, widest at the front */
  const band = (a, r) => {
    const w = mix(.32, .55, Math.cos(clamp(a / 1.9, -1, 1) * 1.57) ** 1.3), R = .45 + .52 * r ** 1.35 * w / .55;
    return lift(f, V(Math.sin(a) * R, -1.31 - w * r - .05 * Math.cos(a), -.30 + Math.cos(a) * R), .035, true);
  };
  const nrm = (a, r) => { const p = band(a, r), u = band(a + .02, r).sub(p), v = band(a, r + .03).sub(p); return v.cross(u).normalize(); };
  const plate = new T.Mesh(sheet((u, v) => band(mix(-2.0, 2.0, u), v), 90, 16), mats.backing); plate.castShadow = plate.receiveShadow = true; plate.name = 'choker-plate'; g.add(plate);
  const row = (r, n, kind, s, d, opt = {}, max = 1.95) => { for (let i = 0; i < n; i++) { const a = mix(-max, max, i / (n - 1)); if (opt.skip && Math.abs(a) < opt.skip) continue; const m = nrm(a, r); j.add(kind, band(a, r).addScaledVector(m, d), m, s, { ...opt, sx: opt.flip && a < 0 ? -1 : 1 }); } };
  row(0, 78, 'bead', .020, .01); row(.06, 62, 'ruby', .019, .015); row(.17, 38, 'leaf', .058, .02, {}); row(.30, 44, 'bead', .020, .02);
  row(.52, 21, 'peacock', .100, .03, { skip: .2, flip: true }); row(.74, 50, 'ruby', .017, .02, { skip: .15 }); row(.88, 27, 'flower', .062, .03);
  { const m = nrm(0, .5); j.add('lakshmi', band(0, .56).addScaledVector(m, .06), m, .21); }
  for (let i = 0; i < 24; i++) { const a = mix(-1.6, 1.6, i / 23), p = band(a, 1), m = nrm(a, 1); p.y -= .05; j.add('bead', p.clone().addScaledVector(m, .02), m, .016); p.y -= .05; j.add('pearl', lift(f, p, .045, true), m, .035); }

  const at = (x, y, d) => { const p = lift(f, front(f, x, y), d); return [p, gradient(f, p, .09)]; };
  // A flattened facing for big ornaments, so they hang instead of following every fold.
  const face = V(0, .06, 1).normalize();

  /* Peacock pendant on doubled pearl strands */
  const py = -2.62, pc = front(f, 0, py); pc.z = Math.max(pc.z, front(f, 0, py - .3).z, front(f, .2, py).z) + .07;
  for (const s of [-1, 1]) {
    const run = o => [band(s * .62, 1), at(s * (.40 + o), -2.06, .05)[0], pc.clone().add(V(s * (.17 + o), .36, .0))];
    for (const o of [-.03, .03]) for (const [i, p] of new T.CatmullRomCurve3(run(o)).getSpacedPoints(17).entries()) j.add(i % 4 === 3 ? 'bead' : 'pearl', lift(f, p, .035, true), face, .027);
    j.add('bead', pc.clone().add(V(s * .165, .33, 0)), face, .058);
    j.add('peacock', pc.clone().add(V(s * .235, -.06, .02)), face, .20, { sx: -s });
    j.add('flower', pc.clone().add(V(s * .12, .24, .02)), face, .07);
  }
  j.add('disc', pc.clone().add(V(0, -.02, -.04)), face, .33); j.add('ring', pc.clone().add(V(0, -.02, -.01)), face, .33, { sz: .7 }); j.add('lakshmi', pc.clone().add(V(0, .0, .05)), face, .27); j.add('flower', pc.clone().add(V(0, .30, .02)), face, .08);
  for (let i = 0; i < 13; i++) { const a = mix(-2.65, -.49, i / 12), p = pc.clone().add(V(Math.cos(a) * .32, Math.sin(a) * .27 - .02, 0)); j.add('ruby', p, face, .024); drop(j, p, face, .046, f); }

  /* Haram: long ribbed chains into a crescent */
  const cy = -3.12, inner = a => [Math.cos(a) * .66, cy + Math.sin(a) * .60];
  const thick = a => .10 + .40 * Math.max(0, -Math.sin(a)) ** 1.2;
  const cres = (a, r, d) => { const [x, y] = inner(a), k = thick(a) * r; const p = V(x + Math.cos(a) * k, y + Math.sin(a) * k, 0); return at(p.x, p.y, d); };
  // Smooth depth for the crescent: the fullest point nearby, so folds do not dent it.
  const cresS = (a, r, d) => { const [p] = cres(a, r, .05); let z = -9; for (const o of [-.10, -.05, 0, .05, .10]) for (const q of [-.08, 0, .08]) z = Math.max(z, front(f, p.x + o, p.y + q)?.z ?? -9, pallu(p.x + o, p.y + q)); return V(p.x, p.y, z + .035 + d); };
  const A0 = Math.PI + .02, A1 = Math.PI * 2 - .02;
  const cp = new T.Mesh(sheet((u, v) => cresS(mix(A0, A1, u), v, 0), 80, 10), mats.lattice); cp.castShadow = cp.receiveShadow = true; cp.name = 'haram-crescent'; g.add(cp);
  const arc = (r, n, kind, s, d, opt = {}) => { for (let i = 0; i < n; i++) { const a = mix(A0, A1, i / (n - 1)); if (opt.skip && Math.abs(a - Math.PI * 1.5) < opt.skip) continue; j.add(kind, cresS(a, r, d), face, s, { roll: a + Math.PI / 2, sx: opt.flip && a < Math.PI * 1.5 ? -1 : 1 }); } };
  arc(0, 64, 'bead', .022, .02); arc(.12, 44, 'ruby', .015, .02); arc(.66, 21, 'peacock', .100, .03, { skip: .26, flip: true }); arc(.33, 33, 'flower', .050, .03, { skip: .20 }); arc(.86, 40, 'ruby', .018, .025); arc(1, 60, 'bead', .024, .02);
  { const m = cresS(Math.PI * 1.5, .56, .05); j.add('coin', m, face, .125, { sz: .5 }); for (let i = 0; i < 12; i++) j.add('stone', m.clone().add(V(Math.cos(i * .5236) * .083, Math.sin(i * .5236) * .083, .035)), face, .019); j.add('stone', m.clone().add(V(0, 0, .05)), face, .036); for (let i = 0; i < 14; i++) j.add('ruby', m.clone().add(V(Math.cos(i * .449) * .15, Math.sin(i * .449) * .15, .01)), face, .02); }
  for (let i = 0; i < 29; i++) { const a = mix(A0 + .22, A1 - .22, i / 28), p = cresS(a, 1, .015); drop(j, p, face, .055, f); }
  for (const s of [-1, 1]) {
    const c = new T.CatmullRomCurve3([band(s * 1.25, .75), at(s * .74, -2.02, .05)[0], at(s * .74, -2.5, .05)[0], cresS(s < 0 ? A0 : A1, .5, .0)]), n = 30;
    c.getSpacedPoints(n).forEach((p, i) => {
      const q = lift(f, p, .055, true); q.z = Math.max(q.z, pallu(q.x, q.y) + .05); const t = c.getTangentAt(i / n), nn = gradient(f, q, .12), side = t.clone().cross(nn).normalize();
      for (const k of [-1, 0, 1]) j.add('flower', q.clone().addScaledVector(side, k * .052), nn, .034);
      for (const k of [-1.7, 1.7]) j.add(i % 3 ? 'bead' : 'pearl', q.clone().addScaledVector(side, k * .052), nn, .018);
      if (i % 3 === 0) j.add('ruby', q.clone().addScaledVector(nn, .02), nn, .018);
    });
  }

  /* Waist belt over the saree and pallu */
  const belt = (u, v, d) => {
    const a = mix(-1.45, 1.45, u), h = .13 + .17 * Math.exp(-((a / .55) ** 2)), y = -4.52 - .10 * Math.cos(a) + (.5 - v) * h * 2;
    const x = Math.sin(a) * 1.06; let z = Math.cos(a) * .6 - .2;
    for (const o of [-.08, 0, .08]) z = Math.max(z, front(f, x + o, y)?.z ?? -9);
    const near = pallu(x, y); return V(x, y, Math.max(z, near) + .045 + d);
  };
  const bp = new T.Mesh(sheet((u, v) => belt(u, v, 0), 90, 8), mats.lattice); bp.castShadow = bp.receiveShadow = true; bp.name = 'belt'; g.add(bp);
  const bn = u => { const d = belt(u + .02, .5, 0).sub(belt(u - .02, .5, 0)); return V(-d.z, 0, d.x).normalize(); };
  const line = (v, n, kind, s, d, opt = {}) => { for (let i = 0; i < n; i++) { const u = i / (n - 1); if (opt.skip && Math.abs(u - .5) < opt.skip) continue; j.add(kind, belt(u, v, d), bn(u), s, { sx: opt.flip && u < .5 ? -1 : 1 }); } };
  line(0, 90, 'bead', .021, .01); line(1, 90, 'bead', .021, .01); line(.5, 29, 'peacock', .092, .03, { skip: .06, flip: true }); line(.16, 60, 'ruby', .015, .02); line(.84, 60, 'ruby', .015, .02);
  { const m = belt(.5, .5, .05); j.add('coin', m, face, .17, { sz: .45 }); for (let i = 0; i < 14; i++) j.add('ruby', m.clone().add(V(Math.cos(i * .449) * .125, Math.sin(i * .449) * .125, .04)), face, .02); j.add('stone', m.clone().add(V(0, 0, .06)), face, .055); }
  for (let i = 0; i < 41; i++) { const u = i / 40, p = belt(u, 1, .02); p.y -= .05; j.add('bead', p, face, .016); p.y -= .055; j.add('pearl', p.clone(), face, .034); }
  g.add(j.build(kinds, mats, 'body-jewellery-parts'));
  return g;
}

/* ---------- assembly ---------- */
export function createBride() {
  const root = new T.Group(); root.name = 'bride';
  const std = o => new T.MeshPhysicalMaterial(o);
  const gold = std({ color: '#e6a03c', metalness: 1, roughness: .27 });
  const mats = {
    gold, disc: std({ color: '#431407', metalness: .8, roughness: .6 }), skin: std({ color: '#bd8462', roughness: .52, sheen: .35, sheenColor: '#ff9d78', sheenRoughness: .5 }),
    pearl: std({ color: '#fbf1e2', roughness: .2, clearcoat: .8, clearcoatRoughness: .15, sheen: .4, sheenColor: '#ffd9d0' }),
    ruby: std({ color: '#a3081c', roughness: .12, clearcoat: 1 }), stone: std({ color: '#ffffff', roughness: .03, metalness: .1, clearcoat: 1, flatShading: true, envMapIntensity: 2 }),
    backing: std({ ...tx.jali(26, 5), metalness: 1, roughness: .4, side: T.DoubleSide }), lattice: std({ ...tx.jali(30, 5), metalness: 1, roughness: .36, side: T.DoubleSide }),
    jasmine: std({ color: '#fffaf0', roughness: .6, side: T.DoubleSide }), bud: std({ color: '#f4f0d8', roughness: .6 }),
  };
  const mesh = (name, g, m, parent = root) => { const o = new T.Mesh(g, m); o.name = name; o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const kinds = partKinds();
  kinds.dome = mergeGeometries([new T.LatheGeometry([[.12, .75], [.3, .72], [.62, .45], [.85, .05], [.95, -.4], [1, -.62], [.9, -.66], [.8, -.4]].map(p => new T.Vector2(...p)), 28).deleteAttribute('uv'), ...[.3, -.05, -.45].map((y, i) => new T.TorusGeometry([.72, .9, .99][i], .05, 6, 28).rotateX(Math.PI / 2).translate(0, y, 0).deleteAttribute('uv'))]);

  // Body and clothes
  mesh('skin', nets(body, [-2.3, -6, -1.4], [2.3, -.45, 1.4], .05), mats.skin);
  mesh('blouse', nets(blouseF, [-2.4, -4.1, -1.4], [2.4, -1.2, 1.2], .042, (x, y) => tx.blouseUV(x, y)), std({ ...tx.blouseSilk(), roughness: 1, metalness: 1, sheen: .5, sheenColor: '#6a55ff', sheenRoughness: .4 }));
  const silk = nets(sareeF, [-1.9, -6, -1.3], [1.9, -1.2, 1.3], .036, (x, y) => tx.sareeUV(along(x, y), below(x, y)));
  const pos = silk.attributes.position, shade = new Float32Array(pos.count * 3).fill(1); // valleys between pleats sit in shadow
  for (let i = 0; i < pos.count; i++) { const [w, k] = pleat(pos.getX(i), pos.getY(i), pos.getZ(i)); shade.fill(1 - .62 * k * (1 - w) ** 2, i * 3, i * 3 + 3); }
  silk.setAttribute('color', new T.BufferAttribute(shade, 3));
  mesh('saree', silk, std({ vertexColors: true, ...tx.sareeSilk(), roughness: 1, metalness: 1, sheen: .6, sheenColor: '#3fb8ff', sheenRoughness: .4 }));
  const pal = palluSheet();
  mesh('pallu', pal.g, std({ ...tx.palluSilk(), roughness: 1, metalness: 1, side: T.DoubleSide, sheen: .5, sheenColor: '#6a55ff', sheenRoughness: .4 }));
  const palluDepth = (x, y) => { let z = -9; for (const c of pal.cols) for (let k = 31; k < c.length; k += 2) if (Math.abs(c[k].x - x) < .05 && Math.abs(c[k].y - y) < .05) z = Math.max(z, c[k].z); return z; };
  root.add(bodyJewels(kinds, mats, palluDepth));

  // Head, turned on the neck
  const pivot = new T.Group(); pivot.name = 'head'; pivot.position.copy(NECK); pivot.rotation.set(.03, YAW, .045, 'YXZ'); root.add(pivot);
  const head = new T.Group(); head.position.copy(NECK).negate(); head.position.y -= .20; pivot.add(head);
  mesh('face', radial(headF, [0, -.12, .05], 230, 260, 1.35, (x, y) => tx.faceUV(x, y)), std({ ...tx.faceTextures(), roughness: 1, sheen: .35, sheenColor: '#ff9d78', sheenRoughness: .5 }), head);
  for (const s of [-1, 1]) mesh('ear', nets((x, y, z) => {
    const e = ell(x, y, z, s * .80, -.06, -.12, .085, .25, .155), hollow = ell(x, y, z, s * .885, -.02, -.10, .06, .165, .095);
    return smin(smax(e, -hollow, .05), ell(x, y, z, s * .80, -.27, -.07, .055, .08, .07), .06);
  }, [s * .8 - .16, -.42, -.36], [s * .8 + .16, .26, .12], .016), mats.skin, head);
  // Strands run from the hairline back to the bun, as lines around the z axis.
  const lumps = Array.from({ length: 3 }, (_, k) => [[7, 31, 83][k], tx.rnd() * 6, [.010, .006, .004][k]]);
  const hairMap = tx.hairTexture(); hairMap.repeat.set(2, 1);
  const parting = ph => -.022 * Math.exp(-(((ph - Math.PI / 2) / .018) ** 2));
  mesh('hair', radial(hairF, [0, .25, -.33], 90, 800, 1, null, (ph, th) => (lumps.reduce((a, [n, o, h]) => a + Math.sin(ph * n + o + Math.sin(th * 2 + o) * .8) * h, 0) + parting(ph)) * Math.sin(th)),
    std({ map: hairMap, roughness: .5, specularIntensity: .6, sheen: .3, sheenColor: '#5a3d30', sheenRoughness: .35 }), head);
  const bun = V(0, .10, -1.42);
  mesh('bun', radial((x, y, z) => ell(x, y, z, bun.x, bun.y, bun.z, .52, .55, .36), bun.toArray(), 40, 200, 1, null, (ph, th) => .03 * Math.sin(ph * 14 + th * 5) * Math.sin(th)), std({ map: hairMap, roughness: .45 }), head);
  const fl = new Jewels();
  for (let i = 0; i < 420; i++) {
    const a = tx.rnd() * 6.283, b = tx.rnd() * 6.283, R = .66, r = .17 + tx.rnd() * .05;
    const n = V(Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b));
    const p = V(Math.cos(a) * R, bun.y + Math.sin(a) * R * 1.05, bun.z + .10).addScaledVector(n, r);
    fl.add(tx.rnd() > .25 ? 'jasmine' : 'bud', p, n.clone().add(V(tx.rnd() - .5, tx.rnd() - .5, tx.rnd() - .5)), .105 + tx.rnd() * .03, { roll: tx.rnd() * 6 });
  }
  head.add(fl.build(kinds, mats, 'jasmine'));
  // Upper lashes
  const lash = [];
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) {
    const t = i / 19, x = s * (.305 - .13 + t * .32), y = .045 + .03 + Math.sin(t * 2.6 + .25) * .055, a = front(headF, x, y), L = .035 + .045 * t * t + (i % 2) * .008;
    const b = a.clone().add(V(s * (.01 + t * .05), L * .25, L * .7)), c = a.clone().add(V(s * (.02 + t * .08), L * .95, L * .85));
    lash.push(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, b, c), 5, .0026, 4));
  }
  mesh('lashes', mergeGeometries(lash), std({ color: '#0a0505', roughness: .7 }), head);
  head.add(headJewels(kinds, mats));
  return root;
}
