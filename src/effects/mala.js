import { still } from './still.js';

// A jasmine mala painted flower by flower. Scrolling strings it from both ends until a heart of roses joins them.
export function stringMala(mala) {
  const ctx = mala.getContext('2d');
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, mix = (a, b) => a + rnd() * (b - a);
  const paint = (w, h, draw) => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = w * 3; c.height = h * 3;
    g.scale(3, 3);
    draw(g);
    return c;
  };
  // A closed bud: green stem end at the bottom, plump tip at the top. Shade runs from lit front to shadowed back.
  const bud = shade => paint(12, 30, g => {
    const tube = g.createLinearGradient(4, 0, 8, 0);
    tube.addColorStop(0, '#dfe6b8'); tube.addColorStop(1, '#8da552');
    g.fillStyle = tube;
    g.beginPath(); g.moveTo(4.6, 30); g.quadraticCurveTo(4.4, 20, 3.6, 15); g.lineTo(8.4, 15); g.quadraticCurveTo(7.6, 20, 7.4, 30); g.fill();
    const body = g.createRadialGradient(4.4, 9, .5, 6, 10, 11);
    body.addColorStop(0, '#fff'); body.addColorStop(.55, '#fffdf4'); body.addColorStop(.85, '#f0ebcf'); body.addColorStop(1, '#c9c395');
    g.fillStyle = body;
    g.beginPath(); g.moveTo(6, .6); g.bezierCurveTo(11.6, 5, 11.4, 13, 8, 18.5); g.quadraticCurveTo(6, 20, 4, 18.5); g.bezierCurveTo(.6, 13, .4, 5, 6, .6); g.fill();
    g.strokeStyle = '#a9a36e88'; g.lineWidth = .5;
    g.beginPath(); g.moveTo(6.2, 1.4); g.bezierCurveTo(8.4, 6, 7.8, 13, 6.4, 18.5); g.stroke();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = `rgba(120,104,40,${shade})`;
    g.fillRect(0, 0, 12, 30);
  });
  const bloom = paint(26, 26, g => {
    g.translate(13, 13);
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i + ring / 2) * Math.PI / 3);
      const len = ring ? 8.5 : 12, f = g.createLinearGradient(0, 0, 0, -len);
      f.addColorStop(0, '#d9d7a4'); f.addColorStop(.35, '#fbf8e8'); f.addColorStop(1, '#fff');
      g.fillStyle = f; g.shadowColor = '#5b522466'; g.shadowBlur = 5; g.shadowOffsetY = 2;
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-5.4, -len * .45, -3.6, -len, 0, -len); g.bezierCurveTo(3.6, -len, 5.4, -len * .45, 0, 0); g.fill();
      g.restore();
    }
    g.fillStyle = '#e2c24c'; g.beginPath(); g.arc(0, 0, 1.5, 0, 7); g.fill();
  });
  const rose = tone => paint(30, 30, g => {
    g.translate(15, 15);
    for (let ring = 0; ring < 5; ring++) {
      const n = [7, 6, 5, 4, 3][ring], far = [8.2, 6.2, 4.3, 2.6, 1.1][ring], size = [6.4, 5.6, 4.6, 3.5, 2.3][ring];
      for (let i = 0; i < n; i++) {
        g.save();
        g.rotate(i / n * Math.PI * 2 + ring * .7);
        const f = g.createRadialGradient(0, -far + size * .5, .3, 0, -far, size);
        f.addColorStop(0, `hsl(${tone},78%,${17 + ring * 2}%)`); f.addColorStop(.7, `hsl(${tone},74%,${33 + ring * 2}%)`); f.addColorStop(1, `hsl(${tone + 4},72%,${47 + ring * 2}%)`);
        g.fillStyle = f; g.shadowColor = '#2a000899'; g.shadowBlur = 6; g.shadowOffsetY = 1.5;
        g.beginPath(); g.ellipse(0, -far, size * 1.08, size * .9, 0, 0, 7); g.fill();
        g.restore();
      }
    }
  });
  const buds = [.3, .18, .07, 0].map(bud), roses = [350, 345, 354].map(rose);
  let items = [], drawn = -1, W, H;
  const add = (img, x, y, w, turn, at, foot) => items.push({ img, x, y, w, h: w * img.height / img.width, turn, at, foot });
  const layout = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    W = mala.clientWidth; H = mala.clientHeight;
    mala.width = W * dpr; mala.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed = 7; items = []; drawn = -1;
    const k = Math.min(1, H / 236), half = W / 2, sag = 62 * k, join = 40 * k, R = 25 * k, step = 5.5 * k;
    const y = u => 16 * k + (join - 16 * k) * u + sag * 4 * u * (1 - u);
    for (const side of [1, -1]) for (let d = 0; d < half; d += step) {
      const u = d / half, slope = Math.atan2(y(u + .01) - y(u - .01), half * .02);
      const cx = side > 0 ? d : W - d, cy = y(u), along = side > 0 ? slope : Math.PI - slope;
      // Buds stand all round the string: the far ones first and darker, the near ones last, hiding the stems.
      [-1.4, 1.4, -1.05, 1.05, -.7, .7, -.3, .3].forEach((phi, i) => {
        const side2 = phi < 0 ? -1 : 1, out = Math.abs(Math.sin(phi + mix(-.15, .15)));
        const dir = along + side2 * side * (Math.PI / 2 - mix(.1, .75) * (rnd() < .8 ? 1 : -.6));
        const len = R * mix(.85, 1.1) * (i < 4 ? 1 : .8), back = len * (i < 4 ? .12 : i < 6 ? .3 : .52);
        const fx = cx + mix(-2, 2) - Math.cos(dir) * back, fy = cy + mix(-1.5, 1.5) - Math.sin(dir) * back;
        add(buds[i < 2 ? 0 : i < 4 ? 1 : i < 6 ? 2 : 3], fx + Math.cos(dir) * out, fy + Math.sin(dir) * out, len * .46, dir + Math.PI / 2, u, true);
      });
      if (rnd() < .1) add(bloom, cx, cy + mix(-9, 9) * k, mix(17, 22) * k, mix(0, 6), u);
    }
    // Every so often a rose is tied in, as on a real mala.
    for (const u of [.25, .5, .75]) for (const side of [1, -1]) add(roses[0], side > 0 ? u * half : W - u * half, y(u), 30 * k, u * 5, u + .01);
    // The heart: a cushion of small roses, edged with open jasmine, with two strands hanging below.
    const heart = (t, s) => [half + s * 16 * Math.sin(t) ** 3, join + 46 * k - s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
    const s = 4.1 * k;
    for (const dx of [-7, 7]) for (let i = 0; i < 8; i++) for (const a of [-.5, .5])
      add(buds[i % 2 + 2], half + dx * k, join + 106 * k + i * 8 * k, 8.4 * k, Math.PI + a, 1.12 + i * .012, true);
    for (const dx of [-7, 7]) add(roses[1], half + dx * k, join + 172 * k, 17 * k, dx, 1.22);
    for (let i = 0; i < 46; i++) { const [x, yy] = heart(i / 46 * Math.PI * 2, s * 1.12); add(bloom, x, yy, 21 * k, i * 1.7, 1.02 + Math.abs(i / 23 - 1) * .1); }
    for (const [f, n] of [[.95, 32], [.76, 25], [.56, 18], [.36, 12], [.16, 6], [0, 1]]) for (let i = 0; i < n; i++) {
      const [x, yy] = heart((i + f * 3) / n * Math.PI * 2, s * f);
      add(roses[(i + n) % 3], x, yy, mix(21, 25) * k, i * 2.1, 1.1 + (1 - f) * .13);
    }
    draw();
  };
  const draw = () => {
    const top = mala.getBoundingClientRect().top, p = still.matches ? 2 : Math.max(0, Math.min(1.34, (innerHeight * .96 - top) / (innerHeight * .5) * 1.34));
    if (p === drawn) return;
    drawn = p;
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingQuality = 'high';
    for (const f of items) {
      const t = Math.min(1, (p - f.at) / .09);
      if (t <= 0) continue;
      const grow = 1 - (1 - t) ** 3;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.turn + (1 - grow) * .9);
      ctx.scale(grow, grow);
      ctx.drawImage(f.img, -f.w / 2, f.foot ? -f.h : -f.h / 2, f.w, f.h);
      ctx.restore();
    }
  };
  let queued = false;
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
  addEventListener('scroll', onScroll, { passive: true });
  const size = new ResizeObserver(layout);
  size.observe(mala);
  return () => { removeEventListener('scroll', onScroll); size.disconnect(); };
}
