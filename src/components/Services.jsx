import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { services, wa } from '../data.js';
import { still } from '../effects/still.js';
import { tilt } from '../effects/tilt.js';
import Magnet from './Magnet.jsx';
import Tabs from './Tabs.jsx';

const place = id => services.findIndex(s => s.id === id);

function Page({ service, go, under }) {
  const i = place(service.id), prev = services[i - 1], next = services[i + 1];
  return (
    <div className={under ? 'page under' : 'page'} inert={under}>
      <div className="page-head">
        {prev ? <button className="page-prev" type="button" onClick={() => go?.(prev.id, '.page-prev')}>Back to {prev.label}</button> : <span />}
        <h3>{service.label}</h3>
        {next ? <button className="page-next" type="button" onClick={() => go?.(next.id, '.page-next')}>Turn to {next.label}</button> : <span />}
      </div>
      <ul className="prices">
        {service.prices.map(([name, price]) => <li key={name}><span>{name}</span><span>{price}</span></li>)}
      </ul>
      <img className="page-mark" src="/assets/wordmark.webp" width="464" height="246" alt="" />
      <div className="page-foot">
        <p className="page-note">Prices vary based on hair length and products<br />GST additional</p>
        <Magnet className="book-card" href={wa(service.message)}><img className="rose" src="/assets/rose-gold.webp" width="198" height="338" alt="" />Book appointment</Magnet>
      </div>
    </div>
  );
}

// The page in the air: going on lifts the old page off, going back lays the earlier page down.
function Leaf({ service, on, onDone }) {
  const leaf = useRef(null), back = useRef(null);
  useLayoutEffect(() => {
    const time = { duration: 1100, easing: 'cubic-bezier(.45,.05,.3,1)', direction: on ? 'normal' : 'reverse', fill: 'both' };
    // Fade the back, not the leaf: opacity on the leaf would flatten its two sides into one.
    const fade = back.current.animate({ opacity: [1, 1, 0], offset: [0, .8, 1] }, time);
    const turn = leaf.current.animate([
      { transform: 'rotateY(0) skewY(0)' },
      { transform: 'rotateY(-85deg) skewY(-5deg)', offset: .5 },
      { transform: 'rotateY(-180deg) skewY(0)' },
    ], time);
    turn.onfinish = onDone;
    return () => { turn.cancel(); fade.cancel(); };
  }, []);
  return (
    <div className="leaf" ref={leaf} inert>
      <Page service={service} />
      <div className="page blank" ref={back} />
    </div>
  );
}

// The services menu is a book beside a mirror.
export default function Services() {
  const [active, setActive] = useState(services[0].id);
  const [turn, setTurn] = useState(null); // { from, to, on, key } while a page is in the air
  const section = useRef(null), touch = useRef(null);
  const [menu, setMenu] = useState(false); // phones show the photo or the menu, one at a time
  const choose = id => {
    if (id === active) return;
    setActive(id);
    if (!still.matches) setTurn(t => ({ from: active, to: id, on: place(id) > place(active), key: (t?.key ?? 0) + 1 }));
  };
  // From a page's own buttons, keep the keyboard on the same button of the new page.
  const go = (id, button) => {
    flushSync(() => choose(id));
    const page = section.current.querySelector(`#panel-${id} .page`);
    (page.querySelector(button) || page.querySelector('.page-head button')).focus({ preventScroll: true });
  };
  const onTouchEnd = e => {
    const end = e.changedTouches[0], x = end.clientX - touch.current.clientX, y = end.clientY - touch.current.clientY;
    if (Math.abs(x) < 50 || Math.abs(x) < Math.abs(y) * 1.5) return;
    const next = services[place(active) + (x < 0 ? 1 : -1)];
    if (next) go(next.id, x < 0 ? '.page-next' : '.page-prev');
  };
  return (
    <section className={menu ? 'services show-menu' : 'services'} id="services" ref={section}>
      <h2>Services</h2>
      <p className="lead">A selection from the full menu.</p>
      {/* Phones only. Over the photo it is a Menu card; once the menu is open it lies over the small photo and brings the photo back. */}
      <button className="book-card swap" type="button" aria-label={menu ? 'Show the photo' : 'Show the menu'} onClick={() => setMenu(!menu)}>{menu ? '' : 'Menu'}</button>
      <Tabs label="Service type" tabs={services} active={active} onChoose={choose} />
      {services.map(s => (
        <div key={s.id} className="panel" role="tabpanel" id={'panel-' + s.id} aria-labelledby={'tab-' + s.id} hidden={s.id !== active}>
          <div className="book" onTouchStart={e => { touch.current = e.touches[0]; }} onTouchEnd={onTouchEnd}>
            <Page service={s} go={go} />
            {turn?.to === s.id && !turn.on && <Page service={services[place(turn.from)]} under />}
            {turn?.to === s.id && <Leaf key={turn.key} service={services[place(turn.on ? turn.from : turn.to)]} on={turn.on} onDone={() => setTurn(null)} />}
          </div>
          <div className="glass" {...tilt}>
            <img src={s.photo.src} width={s.photo.width} height={s.photo.height} loading="lazy" style={s.photo.position && { objectPosition: s.photo.position }} alt={s.photo.alt} />
          </div>
        </div>
      ))}
    </section>
  );
}
