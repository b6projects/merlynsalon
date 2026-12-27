import { useEffect, useRef, useState } from 'react';
import { brands } from '../data.js';
import { still } from '../effects/still.js';

// A sliding row. It repeats its set until it covers the widest this screen can show, plus one set to slide by.
function Row({ set }) {
  const row = useRef(null);
  const [n, setN] = useState(1);
  useEffect(() => {
    if (!still.matches) setN(Math.ceil(Math.max(screen.width, innerWidth) / (row.current.offsetWidth / row.current.childElementCount * set.length)) + 1);
  }, [set]);
  return (
    <ul className="brand-row" ref={row} style={{ '--n': n }}>
      {Array.from({ length: n }, (_, copy) => set.map(b => (
        <li key={b.name + copy} aria-hidden={copy > 0 || undefined}><div className="plaque"><span>{b.logo ? <img src={b.logo} alt={b.name} /> : b.name}</span><i /></div></li>
      )))}
    </ul>
  );
}

export default function Brands() {
  const section = useRef(null);
  // Rows rest while they are off screen.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => section.current?.classList.toggle('away', !e.isIntersecting));
    seen.observe(section.current);
    return () => seen.disconnect();
  }, []);
  return (
    <section className="brands" id="brands" ref={section}>
      <div className="wrap">
        <h2>Brands we use in the salon</h2>
      </div>
      {brands.map((set, i) => <Row key={i} set={set} />)}
    </section>
  );
}
