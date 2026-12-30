import { useEffect, useRef, useState } from 'react';
import { still } from '../effects/still.js';

// The welcome screen. index.html decides whether it shows (html.first-visit), so it is there before React starts.
// The widths of bridal-3d/flowers.py's leaves, all 292 tall. 3 and 5 are the gilded ones.
const leafWidths = [182, 182, 250, 182, 248, 182];
const between = (a, b) => a + Math.random() * (b - a);

// A new scatter on every launch, so it is made in the browser after the page starts. W and H are the screen's size.
function scatter(W, H) {
  const u = Math.sqrt(W * H) / 100, items = [];
  // tilt and flip lay each one a little differently, and depth decides what lies on what
  const add = (kind, x, y, w, more) => items.push({ kind, x, y, w, cy: w * (kind === 'head' ? .48 : .85), tilt: between(.72, 1), flip: 1, depth: Math.random() + (kind === 'leaf' ? 0 : .3), angle: between(-180, 180), sway: between(2, kind === 'leaf' ? 14 : 5), time: between(3, 7), ...more });
  // Rose leaves: one somewhere in each cell of a grid, so they look random but leave no bare patches.
  const cols = Math.round(Math.sqrt(90 * W / H)), rows = Math.ceil(90 / cols);
  const cells = Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols)]).sort(() => Math.random() - .5);
  const nameW = Math.min(W * .8, innerHeight * .62, 540);
  const leaf = (x, y, more) => {
    const n = Math.floor(Math.random() * leafWidths.length), h = between(7, 11) * u, w = h * leafWidths[n] / 292;
    add('leaf', x, y, w, { n, cy: h / 2, flip: Math.random() < .5 ? -1 : 1, ...more });
  };
  cells.forEach(([c, r]) => {
    const x = (c + between(-.1, 1.1)) * W / cols, y = (r + between(-.1, 1.1)) * H / rows;
    // None come to rest on the name; only the drifting ones cross it.
    if (Math.abs(x - W / 2) > nameW / 2 || Math.abs(y - H / 2) > nameW * .27) leaf(x, y, { breeze: Math.random() < .4 });
  });
  // Roses: the emptiest of a few random spots each, keeping clear of the name and the button. About half have lost their leaves.
  const roses = [];
  for (let n = 0; n < 18; n++) {
    const kind = n % 2 ? 'head' : 'rose', w = between(12, 23) * u * (kind === 'head' ? .85 : 1);
    let best, room = -1;
    for (let t = 0; t < 40; t++) {
      const x = between(.05, .95) * W, y = between(.06, .94) * H;
      if (Math.abs(x - W / 2) < nameW / 2 && Math.abs(y - H / 2) < nameW * .27 + w * .5) continue;
      if (Math.abs(x - W / 2) < 100 + w / 2 && y > H - 200 - w / 2) continue;
      const near = Math.min(1e9, ...roses.map(([a, b]) => Math.hypot(a - x, b - y)));
      if (near > room) { room = near; best = [x, y]; }
    }
    if (!best) continue;
    roses.push(best);
    add(kind, ...best, w, { breeze: true, colour: n % 4 < 2 ? 'red' : 'gold' });
  }
  items.sort((a, b) => a.depth - b.depth);
  // Carried by the breeze from left to right across the name, over and over. Already part of the way when the screen opens.
  for (let n = 0; n < 10; n++) {
    const time = between(11, 20), w = between(9, 12) * u;
    const drift = { '--run': W + w * 4 + 'px', '--rise': between(-60, 60) + 'px', animationDuration: time + 's', animationDelay: -time * (n + Math.random()) / 10 + 's' };
    const y = H / 2 + between(-.3, .2) * nameW;
    if (n % 5) leaf(-w * 2, y, { drift });
    else add('head', -w * 2, y, w, { drift, colour: n ? 'gold' : 'red' });
  }
  return items;
}

const morphDelay = 700, morphTime = 4000;

// The card changes shape into the hero's rating and booking buttons: two copies of it, one on the other, that part and reshape.
function morph(shapes, card) {
  const box = (r, borderRadius) => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius });
  const from = box(card.getBoundingClientRect(), '8px');
  return Promise.all(['.hero-cta .badge', '.hero-cta .book-card'].map((s, i) => {
    const to = box(document.querySelector(s).getBoundingClientRect(), '5px');
    return shapes.children[i].animate([from, to], { duration: morphTime, delay: morphDelay, fill: 'both', easing: 'cubic-bezier(.65,0,.35,1)' }).finished;
  }));
}

// Heart-shaped rose petals from bridal-3d/flowers.py, brown and gold in turn.
const petals = [0, 1, 2].flatMap(n => ['brown', 'gold'].map(colour => `/assets/welcome/petal-${colour}-${n}.webp`));

// The hero's logo is fully drawn this long after the welcome leaves: its last part, in style.css, waits 2.2s and takes 1.2s.
const logoTime = 3400;

// The heart button bursts, then party poppers keep firing from the two bottom corners until that logo is complete.
// The hearts have their own layer on the page, so they carry on after the welcome has gone.
function poppers(button, total) {
  const r = button.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  const layer = document.body.appendChild(document.createElement('div'));
  layer.className = 'heart-spray';
  layer.setAttribute('aria-hidden', 'true');
  const g = 1400, drag = 2;   // air slows each petal, so it shoots out fast and then flutters down
  const flights = [];
  const shoot = (x, y, across, up, delay) => {
    const heart = layer.appendChild(document.createElement('img'));
    const size = between(16, 40), turn = between(-260, 260), flip = between(-540, 540), sway = between(8, 34), phase = between(0, 6);
    heart.src = petals[flights.length % petals.length];
    heart.alt = '';
    Object.assign(heart.style, { left: x - size / 2 + 'px', top: y - size / 2 + 'px', width: size + 'px', opacity: 0 });   // unseen until it launches
    const fall = t => g / drag * t - (up + g / drag) / drag * (1 - Math.exp(-drag * t));
    let time = .5;
    while (fall(time) < H - y + size && time < 4) time += .1;
    flights.push(heart.animate(Array.from({ length: 31 }, (_, i) => {
      const k = i / 30, t = k * time, out = (1 - Math.exp(-drag * t)) / drag;
      return { transform: `translate(${across * out + Math.sin(t * 6 + phase) * sway * k}px,${fall(t)}px) rotate(${turn * k}deg) rotateY(${flip * k}deg)`, opacity: k < .8 ? 1 : (1 - k) / .2 };
    }), { duration: time * 1000, delay, fill: 'forwards' }).finished);
  };
  // The launch speed that carries a petal about this high against the drag.
  const speed = height => height * drag + g / drag * 1.5;
  for (let n = 0; n < 50; n++) shoot(r.left + r.width / 2, r.top + r.height / 2, between(-.45, .45) * W * drag, speed(between(.1, .7) * H), between(0, 200));
  for (let at = 350; at < total - 2600; at += 650) {
    for (const [x, way] of [[0, 1], [W, -1]]) {
      const aim = between(.45, .8);
      for (let n = 0; n < 14; n++) shoot(x, H - 10, way * between(.6, 1.3) * aim * W * .6 * drag, speed(between(.75, 1.1) * aim * H), at + (way < 0 ? 200 : 0) + between(0, 120));
    }
  }
  Promise.all(flights).finally(() => layer.remove());
}

// Everything lying on the screen is carried down and off it, as if a breeze had caught it.
function blowAway(bed) {
  for (const el of bed.children) {
    const r = el.getBoundingClientRect(), from = getComputedStyle(el).translate;
    const [x = 0, y = 0] = from === 'none' ? [] : from.split(' ').map(parseFloat);
    const drift = between(40, 180), down = innerHeight - r.top + r.height;
    el.animate([
      { translate: `${x}px ${y}px` },
      { translate: `${x + drift * .7}px ${y + down * .2}px`, offset: .4 },
      { translate: `${x + drift * .3}px ${y + down * .55}px`, offset: .72 },
      { translate: `${x + drift}px ${y + down}px` },
    ], { duration: between(2400, 3600), delay: between(0, 500), easing: 'cubic-bezier(.3,.15,.7,.75)', fill: 'forwards' });
  }
}

export default function Intro() {
  const [state, setState] = useState('');   // '', 'morphing', 'leaving', 'gone'
  const [items, setItems] = useState([]);
  const bed = useRef(null), moved = useRef([]);
  // A hand through the pile: whatever the pointer reaches is shoved out of its way and stays there.
  // The button leans towards a nearby pointer, its label a little further.
  const lean = e => {
    const btn = button.current, r = btn.parentElement.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    const k = still.matches || e.pointerType === 'touch' || Math.hypot(x, y) > 190 ? 0 : 1;
    btn.style.translate = `${x * .35 * k}px ${y * .35 * k}px`;
    btn.firstElementChild.style.translate = `${x * .12 * k}px ${y * .12 * k}px`;
  };
  const push = e => {
    const b = bed.current.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top;
    items.forEach((it, i) => {
      const at = moved.current[i] ??= { x: it.x, y: it.y, turn: 0 };
      const el = bed.current.children[i], float = it.drift ? new DOMMatrix(getComputedStyle(el).transform) : { m41: 0, m42: 0 };
      const dx = at.x + float.m41 - px, dy = at.y + float.m42 - py, d = Math.hypot(dx, dy) || 1, reach = 30 + it.w * .35;
      if (d >= reach) return;
      let x = at.x + dx / d * (reach - d), y = at.y + dy / d * (reach - d);
      if (!it.drift) {
        x = Math.max(0, Math.min(b.width, x));
        y = Math.max(0, Math.min(b.height, y));
        at.turn += (reach - d) * (dx > 0 ? .5 : -.5);
      }
      at.x = x;
      at.y = y;
      el.style.translate = `${x - it.x}px ${y - it.y}px`;
      el.style.rotate = it.angle + at.turn + 'deg';
    });
  };
  const button = useRef(null), card = useRef(null), shapes = useRef(null);
  const behind = on => document.querySelectorAll('#root>:not(.welcome)').forEach(el => { el.inert = on; });
  const leave = () => {
    try { sessionStorage.setItem('merlyn-intro', '1'); } catch {}
    behind(false);
    document.documentElement.classList.add('welcome-done');
    setState('leaving');
    setTimeout(() => setState('gone'), 1850);
  };
  const go = () => {
    if (still.matches) return leave();
    setState('morphing');
    scrollTo(0, 0);
    poppers(button.current, morphDelay + morphTime + logoTime);
    blowAway(bed.current);
    morph(shapes.current, card.current).then(leave, leave);
  };
  useEffect(() => {
    if (!document.documentElement.matches('.first-visit:not(.welcome-done)')) return;
    behind(true);
    petals.forEach(src => { new Image().src = src; });
    moved.current = [];
    setItems(scatter(bed.current.clientWidth, bed.current.clientHeight));
    button.current.focus({ preventScroll: true });
    return () => behind(false);
  }, []);
  if (state === 'gone') return null;
  return (
    <div className={'welcome ' + state} role="dialog" aria-modal="true" aria-label="Welcome to Merlyn" onPointerMove={e => { lean(e); push(e); }} onPointerDown={push} onKeyDown={e => e.key === 'Escape' && leave()}>
      <div className="welcome-card" ref={card}>
      </div>
      <div className="welcome-bed" ref={bed} aria-hidden="true">
        {items.map((it, i) => (
          <i key={i} className={'welcome-' + it.kind + (it.drift ? ' drift' : '')} style={{ left: it.x - it.w / 2, top: it.y - it.cy, width: it.w, transformOrigin: `50% ${it.cy}px`, scale: `${it.flip} ${it.tilt}`, ...(it.drift || { rotate: it.angle + 'deg' }) }}>
            <span className={it.breeze || it.drift ? 'breeze' : undefined} style={{ '--sway': (it.drift ? 40 : it.sway) + 'deg', animationDuration: it.time + 's' }}>
              <img src={`/assets/welcome/${it.kind === 'leaf' ? 'leaf-' + it.n : it.kind + '-' + it.colour}.webp`} alt="" />
            </span>
          </i>
        ))}
      </div>
      <span className="welcome-cta">
        <button className="welcome-go" type="button" ref={button} onClick={go}><span>Let’s Get<br />Beautiful</span><i /></button>
      </span>
      <div className="welcome-shapes" ref={shapes} aria-hidden="true"><i /><i /></div>
      <img className="welcome-name" src="/assets/wordmark.webp" alt="Merlyn" loading="lazy" />
    </div>
  );
}
