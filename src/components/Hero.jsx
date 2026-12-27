import { useEffect, useState } from 'react';
import { booking, google, wa } from '../data.js';
import { still } from '../effects/still.js';
import Crest from './Crest.jsx';
import Magnet from './Magnet.jsx';

const rating = 'Rated 4.9 out of 5 in more than 2,500 Google reviews';

// The rating types itself out, waits, then starts over. The untyped rest keeps its space, so nothing shifts.
function Typed({ text }) {
  const [n, setN] = useState(null);
  useEffect(() => {
    if (still.matches) return;
    if (n === null) return setN(0);
    const typing = n < text.length;
    const wait = setTimeout(() => setN(typing ? n + 1 : 0), typing ? 45 + Math.random() * 45 : 6000);
    return () => clearTimeout(wait);
  }, [n, text]);
  return (
    <span className="typed" aria-hidden="true">
      {n === null ? text : <><span>{text.slice(0, n)}</span><span className="caret" /><span className="rest">{text.slice(n)}</span></>}
    </span>
  );
}

export default function Hero() {
  // Light follows the pointer over the satin, and the logo leans with it.
  const onPointerMove = e => {
    if (still.matches || e.pointerType === 'touch') return;
    const hero = e.currentTarget, h = hero.getBoundingClientRect();
    const x = (e.clientX - h.left) / h.width, y = (e.clientY - h.top) / h.height;
    hero.style.setProperty('--x', x * 100 + '%');
    hero.style.setProperty('--y', y * 100 + '%');
    hero.style.setProperty('--lean-x', x * 2 - 1);
    hero.style.setProperty('--lean-y', y * 2 - 1);
  };
  return (
    <section className="hero" onPointerMove={onPointerMove}>
      <div className="hero-light" aria-hidden="true" />
      <Crest />
      <div className="hero-text">
        <h1><span className="since">Since 2013</span> <span>Family salon in Adambakkam, Chennai</span> <span>Hair, Skin and Bridal care</span> <span className="love">To your family, From our love</span></h1>
        <div className="hero-actions">
          <Magnet className="btn" href={wa(booking)}>Book your appointments</Magnet>
        </div>
        <p className="rating"><a href={google} target="_blank" rel="noopener" aria-label={rating}><Typed text={rating} /></a></p>
      </div>
    </section>
  );
}
