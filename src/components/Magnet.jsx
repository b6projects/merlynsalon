import { useEffect, useRef } from 'react';
import { still } from '../effects/still.js';

// A button that leans towards a nearby pointer anywhere in its section.
export default function Magnet({ className, href, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const field = ref.current, btn = field.firstElementChild, label = btn.firstElementChild, area = field.closest('section,main');
    const lean = (x, y) => {
      btn.style.transform = `translate(${x * .35}px,${y * .35}px)`;
      label.style.transform = `translate(${x * .12}px,${y * .12}px)`;
    };
    const free = () => { field.classList.remove('pull'); lean(0, 0); };
    const move = e => {
      if (still.matches || e.pointerType === 'touch') return free();
      const r = field.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      if (Math.hypot(x, y) > 130) return free();
      field.classList.add('pull');
      lean(x, y);
    };
    const off = new AbortController(), on = { signal: off.signal };
    area.addEventListener('pointermove', move, on);
    area.addEventListener('pointerleave', free, on);
    area.addEventListener('pointercancel', free, on);
    return () => off.abort();
  }, []);
  return <span className="magnet" ref={ref}><a className={className} href={href} target="_blank" rel="noopener"><span>{children}</span></a></span>;
}
