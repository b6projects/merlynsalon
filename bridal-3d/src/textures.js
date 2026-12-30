// Everything painted is drawn here on canvases: makeup, silk weave, hair strands.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')); return c;
}
function tex(c, colour = true) {
  const t = new CanvasTexture(c); t.anisotropy = 8; t.wrapS = t.wrapT = RepeatWrapping;
  if (colour) t.colorSpace = SRGBColorSpace;
  return t;
}
function glow(g, x, y, rx, ry, rgb, a, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(rx, ry);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  r.addColorStop(0, `rgba(${rgb},${a})`); r.addColorStop(0.45, `rgba(${rgb},${a * 0.62})`); r.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore();
}

/* Face: the canvas covers x -1..1 and y -1.2..0.8 of the head, straight from the front. */
export const faceUV = (x, y) => [(x + 1) / 2, (y + 1.2) / 2];
export const SKIN = '#c68b69';
const eyeShape = g => { g.moveTo(-.165, -.032); g.bezierCurveTo(-.11, .062, .06, .115, .175, .032); g.bezierCurveTo(.10, -.052, -.06, -.075, -.165, -.032); };

function eye(g, s) {
  g.save(); g.translate(s * .305, .045); g.scale(s * 1.12, 1.16); // +x now points to the temple
  glow(g, .03, .085, .25, .13, '96,48,34', .7, .12);
  glow(g, .10, .07, .19, .10, '40,18,15', .75, .3);
  glow(g, -.10, .07, .11, .07, '214,150,96', .55);
  glow(g, .04, -.055, .22, .06, '80,40,30', .4, .1);
  g.save(); g.beginPath(); eyeShape(g); g.clip();
  g.fillStyle = '#efe4dc'; g.fillRect(-.3, -.2, .6, .4);
  glow(g, -.16, -.03, .05, .04, '196,110,96', .8);
  // Both eyes look the same way, back towards the viewer from the turned head.
  const ix = s * .036, iy = .012;
  g.fillStyle = '#160a07'; g.beginPath(); g.arc(ix, iy, .083, 0, 7); g.fill();
  const r = g.createRadialGradient(ix, iy - .02, .015, ix, iy, .076);
  r.addColorStop(0, '#2a130a'); r.addColorStop(.6, '#54290f'); r.addColorStop(1, '#241009');
  g.fillStyle = r; g.beginPath(); g.arc(ix, iy, .075, 0, 7); g.fill();
  g.strokeStyle = 'rgba(150,84,40,.35)'; g.lineWidth = .003;
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; g.beginPath(); g.moveTo(ix + .036 * Math.cos(a), iy + .036 * Math.sin(a)); g.lineTo(ix + .066 * Math.cos(a), iy + .066 * Math.sin(a)); g.stroke(); }
  g.fillStyle = '#060303'; g.beginPath(); g.arc(ix, iy, .034, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - s * .026, iy + .032, .016, .019, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(ix + s * .028, iy - .03, .008, 0, 7); g.fill();
  glow(g, 0, .095, .22, .055, '20,8,6', .85);
  g.restore();
  // Winged liner
  g.fillStyle = '#0b0606'; g.beginPath();
  g.moveTo(-.178, -.042); g.bezierCurveTo(-.11, .062, .06, .113, .165, .036);
  g.lineTo(.255, .098); g.bezierCurveTo(.18, .09, .11, .137, .01, .125); g.bezierCurveTo(-.08, .112, -.135, .045, -.178, -.042); g.fill();
  g.strokeStyle = '#150a08'; g.lineCap = 'round'; g.lineWidth = .013;
  g.beginPath(); g.moveTo(.175, .034); g.bezierCurveTo(.10, -.054, -.05, -.076, -.15, -.04); g.stroke();
  g.lineWidth = .0045;
  for (let i = 0; i < 16; i++) { const t = i / 15, x = -.08 + t * .23, y = -.066 + t * t * .075; g.beginPath(); g.moveTo(x, y); g.lineTo(x + .008 + t * .014, y - .026); g.stroke(); }
  g.strokeStyle = 'rgba(38,16,12,.55)'; g.lineWidth = .008; // lid crease
  g.beginPath(); g.moveTo(-.15, .035); g.bezierCurveTo(-.08, .135, .07, .175, .20, .115); g.stroke();
  g.restore();

  // Brow
  g.save(); g.scale(s, 1);
  g.fillStyle = 'rgba(44,25,19,.78)'; g.beginPath();
  g.moveTo(.125, .240); g.bezierCurveTo(.22, .272, .34, .305, .43, .298); g.bezierCurveTo(.50, .285, .55, .245, .60, .19);
  g.bezierCurveTo(.54, .262, .49, .328, .42, .338); g.bezierCurveTo(.32, .342, .21, .318, .125, .287); g.closePath(); g.fill(); g.clip();
  g.strokeStyle = 'rgba(18,9,8,.65)'; g.lineWidth = .0045;
  for (let i = 0; i < 90; i++) {
    const t = i / 90, x = .118 + t * .40, y = .226 + Math.sin(Math.min(t * 1.25, 1.2) * 1.45) * .072 + rnd() * .03 * (1 - t * .5);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + .022 + t * .02, y + .034 * (1 - t * 1.1)); g.stroke();
  }
  g.restore();
}
// Narrower than it is drawn, to sit on the sculpted mouth.
const lips = g => { const w = .86; const o = g; g = { moveTo: (x, y) => o.moveTo(x * w, y), bezierCurveTo: (a, b, c, d, e, f) => o.bezierCurveTo(a * w, b, c * w, d, e * w, f), quadraticCurveTo: (a, b, c, d) => o.quadraticCurveTo(a * w, b, c * w, d) };
  g.moveTo(-.275, -.548); g.bezierCurveTo(-.18, -.535, -.10, -.492, -.05, -.490); g.quadraticCurveTo(0, -.512, 0, -.512);
  g.quadraticCurveTo(0, -.512, .05, -.490); g.bezierCurveTo(.10, -.492, .18, -.535, .275, -.548);
  g.bezierCurveTo(.19, -.665, .10, -.703, 0, -.703); g.bezierCurveTo(-.10, -.703, -.19, -.665, -.275, -.548);
};
export function faceTextures() {
  const world = g => { g.scale(1024, -1024); g.translate(1, -.8); };
  const colour = canvas(2048, 2048, g => {
    g.fillStyle = SKIN; g.fillRect(0, 0, 2048, 2048); world(g);
    glow(g, 0, .42, .5, .32, '240,190,150', .4);              // lit forehead
    glow(g, 0, -.1, .10, .38, '248,205,168', .45);            // nose highlight
    glow(g, 0, -.86, .2, .12, '240,190,150', .3);
    for (const s of [-1, 1]) {
      glow(g, s * .47, -.22, .30, .17, '206,92,78', .20, s * .45);   // blush
      glow(g, s * .43, -.08, .20, .07, '255,214,176', .5, s * .3);   // cheekbone
      glow(g, s * .66, -.48, .26, .28, '130,74,52', .20);            // contour
      glow(g, s * .125, .04, .06, .22, '140,80,56', .24);            // sides of the nose
      glow(g, s * .058, -.366, .034, .018, '58,22,16', .95);          // nostrils
      glow(g, s * .125, -.33, .025, .05, '130,70,50', .35);
      glow(g, s * .265, -.545, .045, .045, '104,48,36', .6);            // smile corners
    }
    glow(g, 0, -.735, .17, .045, '112,58,42', .5);
    glow(g, 0, -.44, .035, .06, '140,78,56', .4);
    for (const s of [-1, 1]) eye(g, s);
    // Lips
    g.save(); g.beginPath(); lips(g); g.clip();
    g.fillStyle = '#b04450'; g.fillRect(-.4, -.8, .8, .4);
    glow(g, 0, -.645, .15, .04, '244,142,146', .7); glow(g, 0, -.52, .16, .03, '214,92,102', .5);
    for (const s of [-1, 1]) glow(g, s * .25, -.56, .08, .07, '96,18,34', .7);
    g.restore();
    g.strokeStyle = '#56101f'; g.lineWidth = .008; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-.25, -.540); g.bezierCurveTo(-.15, -.588, -.06, -.592, 0, -.583); g.bezierCurveTo(.06, -.592, .15, -.588, .25, -.540); g.stroke();
    g.fillStyle = '#5d0a12'; g.beginPath(); g.arc(0, .232, .021, 0, 7); g.fill();       // bindi
    g.fillStyle = '#3a1a14'; g.beginPath(); g.arc(.235, -.79, .0095, 0, 7); g.fill();   // beauty spot
    // Hair roots, so the hairline fades into skin
    for (let i = 0; i < 900; i++) {
      const a = (i / 900 - .5) * 3.1, r = .78 + rnd() * .05, x = Math.sin(a) * .80, y = .10 + Math.cos(a) * (r - .10);
      g.strokeStyle = `rgba(24,14,12,${.25 + rnd() * .5})`; g.lineWidth = .005;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x * 1.05, y + .08, x * 1.12, y + .22); g.stroke();
    }
  });
  const rough = canvas(1024, 1024, g => {
    g.fillStyle = 'rgb(0,132,0)'; g.fillRect(0, 0, 1024, 1024); g.scale(.5, .5); world(g);
    g.fillStyle = 'rgb(0,96,0)'; g.beginPath(); lips(g); g.fill();
    for (const s of [-1, 1]) { g.save(); g.translate(s * .305, .045); g.scale(s * 1.12, 1.16); g.fillStyle = 'rgb(0,28,0)'; g.beginPath(); eyeShape(g); g.fill(); g.restore(); }
  });
  return { map: tex(colour), roughnessMap: tex(rough, false) };
}

export function hairTexture() {
  return tex(canvas(2048, 256, g => {
    g.fillStyle = '#1a1210'; g.fillRect(0, 0, 2048, 256);
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * 2048, l = rnd();
      g.strokeStyle = l > .82 ? 'rgba(104,74,58,.5)' : l > .5 ? 'rgba(56,38,31,.6)' : 'rgba(6,4,4,.7)';
      g.lineWidth = .6 + rnd() * 1.8; g.beginPath(); g.moveTo(x, -4); g.bezierCurveTo(x + rnd() * 14 - 7, 90, x + rnd() * 14 - 7, 170, x + rnd() * 10 - 5, 260); g.stroke();
    }
  }));
}

/* Silk. Each pattern is drawn twice: once in colour, once as roughness/metalness so only the zari shines. */
const COL = { teal: '#0b6fa6', tealDark: '#075580', violet: '#2a17b8', violetDark: '#190b80', zari: '#c9ad82', zariPale: '#d8c8ae' };
const ORM = { teal: 'rgb(0,112,0)', tealDark: 'rgb(0,112,0)', violet: 'rgb(0,118,0)', violetDark: 'rgb(0,118,0)', zari: 'rgb(0,92,165)', zariPale: 'rgb(0,86,150)' };
const silk = (w, h, draw) => {
  const both = [COL, ORM].map(p => canvas(w, h, g => draw(g, p)));
  const [map, orm] = [tex(both[0]), tex(both[1], false)];
  return { map, roughnessMap: orm, metalnessMap: orm };
};
// Zari ground with rows of woven eye shapes and a lattice.
function brocade(g, p, x, y, w, h, ground, step = 46) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = p.zariPale; g.fillRect(x, y, w, h);
  g.strokeStyle = p[ground]; g.lineWidth = step * .085;
  const nx = Math.round(w / step), ny = Math.round(h / step), sx = w / nx, sy = h / ny;
  for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) {
    const cx = x + (i + (j & 1 ? 1 : .5)) * sx, cy = y + (j + .5) * sy;
    g.beginPath(); g.moveTo(cx, cy - sy * .62); g.quadraticCurveTo(cx + sx * .62, cy, cx, cy + sy * .62); g.quadraticCurveTo(cx - sx * .62, cy, cx, cy - sy * .62); g.stroke();
    g.fillStyle = p[ground]; g.beginPath(); g.ellipse(cx, cy, sx * .15, sy * .2, 0, 0, 7); g.fill();
  }
  g.restore();
}
// The big peacock-fan motif of the border and sleeves.
function fan(g, p, x, y, s, ground, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  for (let i = 0; i < 6; i++) {
    g.save(); g.rotate((i - 2.5) * .25); g.fillStyle = p.zari; g.beginPath(); g.ellipse(0, .74, .125, .60, 0, 0, 7); g.fill();
    g.strokeStyle = p[ground]; g.lineWidth = .018;
    for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(-.12, .30 + k * .08); g.lineTo(.12, .34 + k * .08); g.stroke(); }
    g.restore();
  }
  g.fillStyle = p.zari; g.beginPath(); g.arc(0, 0, .40, Math.PI, 0); g.quadraticCurveTo(.36, .24, 0, .26); g.quadraticCurveTo(-.36, .24, -.40, 0); g.fill();
  g.strokeStyle = p[ground]; g.lineWidth = .03;
  for (const r of [.30, .2, .1]) { g.beginPath(); g.arc(0, 0, r, Math.PI, 0); g.stroke(); }
  g.strokeStyle = p.zari; g.lineWidth = .1; g.beginPath(); g.arc(-.46, .12, .2, 1.9, 5.2); g.stroke();
  g.restore();
}
function buti(g, p, x, y, r, ground) {
  g.fillStyle = p.zari; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = p[ground]; g.lineWidth = r * .09;
  for (let i = 0; i < 10; i++) { const a = i * .628; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .3, r * .13, a, 0, 7); g.stroke(); }
  g.beginPath(); g.arc(x, y, r * .18, 0, 7); g.stroke();
  for (let i = 0; i < 14; i++) { const a = i * .449; g.fillStyle = p.zari; g.beginPath(); g.arc(x + Math.cos(a) * r * 1.16, y + Math.sin(a) * r * 1.16, r * .1, 0, 7); g.fill(); }
}
// 1 unit = 400 px. v = 0 is the diagonal top edge.
export const sareeUV = (along, below) => [along / 5.12, 1 - below / 5.12];
export const sareeSilk = () => silk(2048, 2048, (g, p) => {
  g.fillStyle = p.teal; g.fillRect(0, 0, 2048, 2048);
  g.fillStyle = p.tealDark; g.fillRect(0, 0, 2048, 14);
  brocade(g, p, 0, 26, 2048, 172, 'tealDark', 44);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) buti(g, p, (i + (j & 1 ? .5 : 0)) * 300 + 60, 370 + j * 250, 74, 'teal');
});
export const palluSilk = () => silk(1024, 1024, (g, p) => {
  g.fillStyle = p.violet; g.fillRect(0, 0, 1024, 1024);
  brocade(g, p, 70, 0, 400, 1024, 'violetDark', 73);
  g.fillStyle = p.violet; g.fillRect(238, 0, 10, 1024); g.fillRect(420, 0, 12, 1024);
  fan(g, p, 730, 330, 400, 'violet'); 
  g.fillStyle = p.teal; g.fillRect(960, 0, 64, 1024);
});
export const blouseUV = (x, y) => [(x + 2.56) / 5.12, (y + 5) / 5.12];
export const blouseSilk = () => silk(2048, 2048, (g, p) => {
  const X = x => (x + 2.56) * 400, Y = y => (.12 - y) * 400;
  g.fillStyle = p.violet; g.fillRect(0, 0, 2048, 2048);
  brocade(g, p, 0, Y(-3.62), 2048, 150, 'violetDark', 48);
  for (const x of [-1.78, 1.78]) fan(g, p, X(x), Y(-2.72), 175, 'violet', x > 0 ? -.25 : .25);
  for (const [x, y] of [[1.15, -2.05], [1.62, -2.12], [.95, -2.6], [-1.6, -2.1], [1.2, -3.05], [2.1, -2.2]]) buti(g, p, X(x), Y(y), 36, 'violet');
});

// Pierced goldwork: a lattice with dark garnet gaps, raised by a matching bump map.
export function jali(nx, ny) {
  const net = (gap, wire, dot) => canvas(128, 128, g => {
    g.fillStyle = gap; g.fillRect(0, 0, 128, 128); g.strokeStyle = wire; g.lineWidth = 22;
    g.beginPath(); g.moveTo(-10, -10); g.lineTo(138, 138); g.moveTo(138, -10); g.lineTo(-10, 138); g.stroke();
    g.fillStyle = dot; for (const [x, y] of [[64, 64], [0, 0], [128, 0], [0, 128], [128, 128]]) { g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); }
  });
  const map = tex(net('#4a1c0a', '#d08a30', '#f0b450')), bumpMap = tex(net('#000', '#aaa', '#fff'), false);
  map.repeat.set(nx, ny); bumpMap.repeat.set(nx, ny);
  return { map, bumpMap, bumpScale: 3 };
}
