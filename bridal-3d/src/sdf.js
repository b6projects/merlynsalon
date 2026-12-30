// Signed-distance shapes and the two meshers that turn them into smooth surfaces.
import { BufferAttribute, BufferGeometry, Vector3 } from 'three';

export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => {
  x -= cx; y -= cy; z -= cz;
  const u = x / rx, v = y / ry, w = z / rz, a = Math.sqrt(u * u + v * v + w * w), b = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2 + (w / rz) ** 2);
  return b < 1e-9 ? -Math.min(rx, ry, rz) : a * (a - 1) / b;
};
export const cap = (x, y, z, ax, ay, az, bx, by, bz, r1, r2 = r1) => {
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  const t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz));
  x -= ax + dx * t; y -= ay + dy * t; z -= az + dz * t;
  return Math.sqrt(x * x + y * y + z * z) - mix(r1, r2, t);
};

export function gradient(f, p, e = 0.01) {
  return new Vector3(
    f(p.x + e, p.y, p.z) - f(p.x - e, p.y, p.z),
    f(p.x, p.y + e, p.z) - f(p.x, p.y - e, p.z),
    f(p.x, p.y, p.z + e) - f(p.x, p.y, p.z - e)).normalize();
}
// Moves p along the surface normal until it floats d above f.
export function lift(f, p, d, onlyOut = false) {
  for (let i = 0; i < 6; i++) {
    const gap = d - f(p.x, p.y, p.z);
    if (onlyOut && gap <= 0) break;
    p.addScaledVector(gradient(f, p), gap * 0.9);
  }
  return p;
}

function finish(f, pos, idx, uvOf, e) {
  const n = new Float32Array(pos.length), uv = new Float32Array(pos.length / 3 * 2), p = new Vector3();
  for (let i = 0; i < pos.length / 3; i++) {
    p.fromArray(pos, i * 3);
    gradient(f, p, e).toArray(n, i * 3);
    if (uvOf) uv.set(uvOf(p.x, p.y, p.z), i * 2);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new BufferAttribute(n, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

// Naive surface nets.
export function nets(f, [x0, y0, z0], [x1, y1, z1], h, uvOf) {
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1;
  const v = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[at(i, j, k)] = f(x0 + i * h, y0 + j * h, z0 + k * h);
  const cell = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, sx = 0, sy = 0, sz = 0;
    const edge = (a, b, ax, ay, az, dx, dy, dz) => {
      if ((a < 0) === (b < 0)) return;
      const t = a / (a - b); c++; sx += ax + dx * t; sy += ay + dy * t; sz += az + dz * t;
    };
    const g = (a, b, d) => v[at(i + a, j + b, k + d)];
    const a = g(0, 0, 0), b = g(1, 0, 0), d = g(0, 1, 0), e = g(1, 1, 0), m = g(0, 0, 1), n = g(1, 0, 1), o = g(0, 1, 1), q = g(1, 1, 1);
    edge(a, b, 0, 0, 0, 1, 0, 0); edge(d, e, 0, 1, 0, 1, 0, 0); edge(m, n, 0, 0, 1, 1, 0, 0); edge(o, q, 0, 1, 1, 1, 0, 0);
    edge(a, d, 0, 0, 0, 0, 1, 0); edge(b, e, 1, 0, 0, 0, 1, 0); edge(m, o, 0, 0, 1, 0, 1, 0); edge(n, q, 1, 0, 1, 0, 1, 0);
    edge(a, m, 0, 0, 0, 0, 0, 1); edge(b, n, 1, 0, 0, 0, 0, 1); edge(d, o, 0, 1, 0, 0, 0, 1); edge(e, q, 1, 1, 0, 0, 0, 1);
    if (!c) continue;
    cell[at(i, j, k)] = pos.length / 3;
    pos.push(x0 + (i + sx / c) * h, y0 + (j + sy / c) * h, z0 + (k + sz / c) * h);
  }
  const quad = (flip, a, b, c, d) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = v[at(i, j, k)] < 0;
    if (a !== v[at(i + 1, j, k)] < 0) quad(!a, cell[at(i, j - 1, k - 1)], cell[at(i, j, k - 1)], cell[at(i, j, k)], cell[at(i, j - 1, k)]);
    if (a !== v[at(i, j + 1, k)] < 0) quad(!a, cell[at(i - 1, j, k - 1)], cell[at(i - 1, j, k)], cell[at(i, j, k)], cell[at(i, j, k - 1)]);
    if (a !== v[at(i, j, k + 1)] < 0) quad(!a, cell[at(i - 1, j - 1, k)], cell[at(i, j - 1, k)], cell[at(i, j, k)], cell[at(i - 1, j, k)]);
  }
  return finish(f, pos, idx, uvOf, h * 0.6);
}

// Star-shaped surface seen from c, poles on the z axis, rows packed towards the front.
export function radial(f, c, rows, cols, pack, uvOf, bump) {
  const pos = [], idx = [], uvs = [];
  for (let j = 0; j <= rows; j++) {
    const th = Math.PI * (j / rows) ** pack;
    for (let i = 0; i <= cols; i++) {
      const ph = i / cols * Math.PI * 2 - Math.PI / 2;
      const dx = Math.sin(th) * Math.cos(ph), dy = Math.sin(th) * Math.sin(ph), dz = Math.cos(th);
      let lo = .15, hi = 1.75;
      for (let n = 0; n < 15; n++) { const m = (lo + hi) / 2; f(c[0] + dx * m, c[1] + dy * m, c[2] + dz * m) < 0 ? lo = m : hi = m; }
      const r = lo + (bump ? bump(ph, th) : 0);
      pos.push(c[0] + dx * r, c[1] + dy * r, c[2] + dz * r);
      uvs.push(i / cols, j / rows);
      if (i < cols && j < rows) { const a = j * (cols + 1) + i, b = a + cols + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    }
  }
  const g = finish(f, pos, idx, uvOf, 0.006);
  if (!uvOf) g.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
  if (bump) g.computeVertexNormals();
  return g;
}

// Sheet from a function (u, v) => Vector3.
export function sheet(fn, nu, nv) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const p = fn(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(i / nu, 1 - j / nv);
    if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
