import { still } from './still.js';

// Fireworks over the procession, only while it is on screen.
export function lightFireworks(sky) {
  if (still.matches) return;
  const g = sky.getContext('2d'), rand = (a, b) => a + Math.random() * (b - a);
  const hues = [44, 48, 350, 328, 165, 275, 22];
  let W, H, rockets = [], sparks = [], next = 0, last = 0, frame = 0;
  const size = new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio, 1.5);
    W = sky.clientWidth; H = sky.clientHeight;
    sky.width = W * dpr; sky.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  });
  size.observe(sky);
  const burst = r => {
    const n = W < 700 ? 60 : 110, kind = Math.random(), power = rand(95, 165) * Math.min(1, H / 420);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      let vx = Math.cos(a), vy = Math.sin(a), v = power * (kind < .3 ? 1 : Math.sqrt(Math.random()));
      if (kind > .8) { vx = Math.sin(a) ** 3; vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; v = power; }
      sparks.push({ x: r.x, y: r.y, vx: vx * v, vy: vy * v, life: 1, fade: rand(.42, .72), hue: kind < .5 && i % 3 === 0 ? 48 : r.hue });
    }
  };
  const tick = now => {
    const dt = Math.min(.04, (now - last) / 1000);
    last = now;
    if (now > next) {
      const x = rand(.08, .92) * W, up = rand(.42, .64) * H;
      rockets.push({ x, y: H * .86, vx: rand(-22, 22), vy: -Math.sqrt(2 * 230 * up), hue: hues[Math.random() * hues.length | 0] });
      next = now + rand(260, 800) * Math.max(.7, Math.min(1.6, 1280 / W));
    }
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    const streak = (s, w, colour) => {
      g.strokeStyle = colour; g.lineWidth = w;
      s.x += s.vx * dt; s.y += s.vy * dt;
      g.beginPath(); g.moveTo(s.x - s.vx * .2, s.y - s.vy * .2); g.lineTo(s.x, s.y); g.stroke();
    };
    rockets = rockets.filter(r => {
      r.vy += 230 * dt;
      streak(r, 2.6, '#ffdf9a');
      if (r.vy < -25) return true;
      burst(r);
    });
    sparks = sparks.filter(s => {
      const drag = .22 ** dt;
      s.vx *= drag; s.vy = s.vy * drag + 42 * dt; s.life -= s.fade * dt;
      if (s.life <= 0) return false;
      streak(s, 2.2, `hsl(${s.hue},95%,${52 + s.life * 28}%,${Math.min(1, s.life * 1.6)})`);
      return true;
    });
    frame = requestAnimationFrame(tick);
  };
  const seen = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    sky.parentElement.classList.toggle('away', !e.isIntersecting);
    if (e.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(tick); }
  });
  seen.observe(sky);
  return () => { cancelAnimationFrame(frame); size.disconnect(); seen.disconnect(); };
}
