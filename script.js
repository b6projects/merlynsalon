const still = matchMedia('(prefers-reduced-motion:reduce)');

// Header: scrolling down draws its waves of hair to the right. They trail the scroll a little and settle softly.
if (!still.matches) {
  const waves = document.querySelector('.waves'), layers = [...waves.children];
  let at = scrollY, frame = 0;
  const flow = () => {
    at += (scrollY - at) * .12;
    // Each layer is one wave wider than the header, so wrapping after a full wave cannot be seen.
    layers.forEach((l, i) => l.style.transform = `translateX(${at * [.42, .28, .16][i] % (l.offsetWidth - waves.offsetWidth)}px)`);
    frame = Math.abs(scrollY - at) > .3 ? requestAnimationFrame(flow) : 0;
  };
  flow();
  addEventListener('scroll', () => { frame ||= requestAnimationFrame(flow); }, { passive: true });
}

// Hero: light follows the pointer over the satin.
const hero = document.querySelector('.hero');
hero?.addEventListener('pointermove', e => {
  if (still.matches || e.pointerType === 'touch') return;
  const h = hero.getBoundingClientRect();
  hero.style.setProperty('--x', (e.clientX - h.left) / h.width * 100 + '%');
  hero.style.setProperty('--y', (e.clientY - h.top) / h.height * 100 + '%');
  hero.style.setProperty('--lean-x', (e.clientX - h.left) / h.width * 2 - 1);
  hero.style.setProperty('--lean-y', (e.clientY - h.top) / h.height * 2 - 1);
});

// Hero: the logo's thickness, darker copies stacked close behind the face.
const body = document.querySelector('.crest-body');
if (body) for (let z = 1; z <= 9; z++) {
  const img = new Image();
  img.src = 'assets/logo.webp';
  img.alt = '';
  img.style.transform = `translateZ(calc(${-z} * min(1.5px,.2vw)))`;
  body.prepend(img);
}

// Hero: the Google rating types itself out, waits, then starts over. The untyped rest keeps its space, so nothing shifts.
const typed = document.querySelector('.typed');
if (typed && !still.matches) {
  const text = typed.textContent, done = document.createElement('span'), caret = document.createElement('span'), rest = document.createElement('span');
  caret.className = 'caret';
  rest.className = 'rest';
  typed.replaceChildren(done, caret, rest);
  const type = n => {
    done.textContent = text.slice(0, n);
    rest.textContent = text.slice(n);
    setTimeout(type, n < text.length ? 45 + Math.random() * 45 : 6000, n < text.length ? n + 1 : 0);
  };
  type(0);
}

// Magnetic buttons lean towards a nearby pointer.
document.querySelectorAll('.magnet').forEach(field => {
  const btn = field.firstElementChild, label = btn.firstElementChild, area = field.closest('section');
  const lean = (x, y) => {
    btn.style.transform = `translate(${x * .35}px,${y * .35}px)`;
    label.style.transform = `translate(${x * .12}px,${y * .12}px)`;
  };
  const free = () => { field.classList.remove('pull'); lean(0, 0); };
  area.addEventListener('pointermove', e => {
    if (still.matches || e.pointerType === 'touch') return free();
    const r = field.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    if (Math.hypot(x, y) > 130) return free();
    field.classList.add('pull');
    lean(x, y);
  });
  area.addEventListener('pointerleave', free);
  area.addEventListener('pointercancel', free);
});

// Service tabs: one pill glides between labels.
{
  const bar = document.querySelector('.tabs'), pill = bar.querySelector('.pill');
  const tabs = [...bar.querySelectorAll('[role=tab]')];
  const pick = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    place();
  };
  const place = () => {
    const t = bar.querySelector('[aria-selected=true]');
    pill.style.width = t.offsetWidth + 'px';
    pill.style.transform = `translateX(${t.offsetLeft}px)`;
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => choose(t));
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length];
      next.focus();
      choose(next);
    });
  });
  // The services menu is a book: going on lifts the old page off, going back lays the earlier page down.
  const pageOf = t => document.querySelector(`#${t.getAttribute('aria-controls')} .page`);
  const turnPage = (from, to) => {
    const page = pageOf(to);
    if (!page || still.matches) return;
    document.querySelectorAll('.leaf, .under').forEach(e => e.remove());
    const on = tabs.indexOf(to) > tabs.indexOf(from), copy = t => pageOf(t).cloneNode(true);
    const leaf = document.createElement('div'), back = document.createElement('div');
    leaf.className = 'leaf';
    back.className = 'page blank';
    leaf.append(copy(on ? from : to), back);
    leaf.inert = true;
    if (!on) {
      const under = copy(from);
      under.classList.add('under');
      under.inert = true;
      page.parentElement.append(under);
    }
    page.parentElement.append(leaf);
    const time = { duration: 1100, easing: 'cubic-bezier(.45,.05,.3,1)', direction: on ? 'normal' : 'reverse', fill: 'both' };
    // Fade the back, not the leaf: opacity on the leaf would flatten its two sides into one.
    back.animate({ opacity: [1, 1, 0], offset: [0, .8, 1] }, time);
    leaf.animate([
      { transform: 'rotateY(0) skewY(0)' },
      { transform: 'rotateY(-85deg) skewY(-5deg)', offset: .5 },
      { transform: 'rotateY(-180deg) skewY(0)' },
    ], time)
      .onfinish = () => { page.parentElement.querySelectorAll('.leaf, .under').forEach(e => e.remove()); };
  };
  document.querySelectorAll('.book').forEach(book => {
    const go = b => {
      choose(document.getElementById('tab-' + b.dataset.go));
      const page = pageOf(bar.querySelector('[aria-selected=true]'));
      (page.querySelector('.' + b.className) || page.querySelector('[data-go]')).focus({ preventScroll: true });
    };
    book.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b)));
    let start;
    book.addEventListener('touchstart', e => { start = e.touches[0]; }, { passive: true });
    book.addEventListener('touchend', e => {
      const x = e.changedTouches[0].clientX - start.clientX, y = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(x) < 50 || Math.abs(x) < Math.abs(y) * 1.5) return;
      const b = book.querySelector(x < 0 ? '.page-next' : '.page-prev');
      if (b) go(b);
    });
  });
  // The gallery keeps its open tab in the address, so mirrors can link to it.
  const param = bar.dataset.param;
  const choose = t => {
    const from = bar.querySelector('[aria-selected=true]');
    if (t === from) return;
    pick(t);
    turnPage(from, t);
    if (param) history.replaceState(null, '', `?${param}=${t.id.slice(4)}`);
  };
  const wanted = param && new URLSearchParams(location.search).get(param);
  pick(tabs.find(t => t.id === 'tab-' + wanted) || tabs[0]);
  const size = new ResizeObserver(place);
  tabs.forEach(t => size.observe(t, { box: 'border-box' })); // the padding shrinks with the window
}

// Book menu: opens on the side with room (above the button when that sits in the phone's bottom bar), growing out of it.
{
  const btn = document.getElementById('book'), menu = document.getElementById('book-menu');
  const items = [...menu.children];
  const isOpen = () => menu.classList.contains('open');
  const close = back => {
    if (!isOpen()) return;
    menu.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    if (back) btn.focus();
  };
  const open = () => {
    const r = btn.getBoundingClientRect(), w = menu.offsetWidth;
    const low = r.bottom + 8 + menu.offsetHeight > innerHeight;
    const x = low ? r.left + r.width / 2 - w / 2 : r.left + w < document.documentElement.clientWidth - 8 ? r.left : r.right - w;
    const y = low ? r.top - 14 - menu.offsetHeight : r.bottom + 8;
    menu.style.transition = 'none';
    menu.style.left = x + 'px';
    menu.style.top = y + 'px';
    menu.style.transformOrigin = `${r.left + r.width / 2 - x}px ${r.top + r.height / 2 - y}px`;
    menu.offsetWidth; // apply the position before the transition returns
    menu.style.transition = '';
    menu.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    items[0].focus({ preventScroll: true });
  };
  btn.addEventListener('click', () => isOpen() ? close() : open());
  menu.addEventListener('click', () => close(true));
  menu.addEventListener('keydown', e => {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d) {
      e.preventDefault();
      items[(items.indexOf(document.activeElement) + d + items.length) % items.length].focus();
    }
    if (e.key === 'Escape') close(true);
    if (e.key === 'Tab') close(true);
  });
  document.addEventListener('pointerdown', e => { if (!menu.contains(e.target) && !btn.contains(e.target)) close(); });
  addEventListener('resize', () => close());
}

// Mirrors turn towards the pointer; the reflection slides the other way.
document.querySelectorAll('.piece, .services .glass').forEach(m => {
  const turn = (x, y) => { m.style.setProperty('--mx', x); m.style.setProperty('--my', y); };
  m.addEventListener('pointermove', e => {
    if (still.matches || e.pointerType === 'touch') return;
    const r = m.getBoundingClientRect(), side = v => Math.max(-1, Math.min(1, v * 2 - 1)).toFixed(3);
    m.classList.add('tilt');
    turn(side((e.clientX - r.left) / r.width), side((e.clientY - r.top) / r.height));
  });
  m.addEventListener('pointerleave', () => { m.classList.remove('tilt'); turn(0, 0); });
});

// Gallery: swap the cover for Instagram's own player. Only reels Instagram allows on other sites have a button.
document.querySelectorAll('.play').forEach(b => b.addEventListener('click', () => {
  const frame = document.createElement('iframe');
  frame.src = `https://www.instagram.com/reel/${b.dataset.reel}/embed/`;
  frame.title = b.getAttribute('aria-label').replace('Play ', '') + ', Instagram reel';
  frame.allow = 'autoplay; encrypted-media; fullscreen';
  b.closest('.piece').classList.add('playing');
  frame.onload = () => { frame.classList.add('ready'); frame.focus(); };
  frame.scrolling = 'no';
  new ResizeObserver(() => frame.style.scale = b.parentElement.clientWidth / 340).observe(b.parentElement); // Instagram's layout needs about 340px
  b.classList.add('loading');
  b.disabled = true;
  b.after(frame);
}));

// Bridal: a jasmine mala painted flower by flower. Scrolling strings it from both ends until a heart of roses joins them.
const mala = document.querySelector('.mala');
if (mala) {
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
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } }, { passive: true });
  new ResizeObserver(layout).observe(mala);
}

// Bridal: fireworks over the procession, only while it is on screen.
const sky = document.querySelector('.parade canvas');
if (sky && !still.matches) {
  const g = sky.getContext('2d'), rand = (a, b) => a + Math.random() * (b - a);
  const hues = [44, 48, 350, 328, 165, 275, 22];
  let W, H, rockets = [], sparks = [], next = 0, last = 0, frame = 0;
  new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio, 1.5);
    W = sky.clientWidth; H = sky.clientHeight;
    sky.width = W * dpr; sky.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }).observe(sky);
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
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    sky.parentElement.classList.toggle('away', !e.isIntersecting);
    if (e.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }).observe(sky);
}

// Brands: repeat each row until it covers the widest this screen can show, plus one set to slide by.
const brands = document.querySelector('.brands');
if (brands && !still.matches) {
  brands.querySelectorAll('.brand-row').forEach(row => {
    const set = [...row.children], n = Math.ceil(Math.max(screen.width, innerWidth) / row.offsetWidth) + 1;
    for (let i = 1; i < n; i++) set.forEach(li => {
      const copy = li.cloneNode(true);
      copy.ariaHidden = 'true';
      row.append(copy);
    });
    row.style.setProperty('--n', n);
  });
  new IntersectionObserver(([e]) => brands.classList.toggle('away', !e.isIntersecting)).observe(brands);
}

// Menu: mark the section on screen.
if (hero) {
  const links = { services: '#services', bridal: '#bridal', work: 'work.html', branches: '#branches' };
  const spy = new IntersectionObserver(seen => seen.forEach(e => {
    const link = document.querySelector(`.top nav a[href="${links[e.target.id]}"]`);
    e.isIntersecting ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current');
  }), { rootMargin: '-50% 0px' });
  Object.keys(links).forEach(id => spy.observe(document.getElementById(id)));
}
