import { still } from './still.js';

const side = v => Math.max(-1, Math.min(1, v * 2 - 1)).toFixed(3);
const turn = (el, x, y) => { el.style.setProperty('--mx', x); el.style.setProperty('--my', y); };

// Mirrors turn towards the pointer; the reflection slides the other way. Spread onto the mirror's element.
export const tilt = {
  onPointerMove(e) {
    if (still.matches || e.pointerType === 'touch') return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    el.classList.add('tilt');
    turn(el, side((e.clientX - r.left) / r.width), side((e.clientY - r.top) / r.height));
  },
  onPointerLeave(e) {
    e.currentTarget.classList.remove('tilt');
    turn(e.currentTarget, 0, 0);
  },
};
