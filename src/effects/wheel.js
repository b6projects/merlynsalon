import { still } from './still.js';

// On phones the portraits ride a wheel: after the last one the first comes round again.
// The list scrolls natively. Each portrait is moved to the lap nearest the middle, and --at (0 in the middle, 1 for the next one) lets the CSS tilt it.
const LAPS = 41;   // shortcut: the wheel ends after 20 laps each way, hundreds of swipes; jumping back to the start would fight a swipe in progress
export function rollWheel(list) {
  const phone = matchMedia('(max-width:760px)'), items = [...list.children], n = items.length, start = n * (LAPS - 1) / 2;
  let step = 0;
  const place = at => items.forEach((li, i) => {
    const lap = Math.round((at - i) / n);
    li.style.left = `${lap * n * step}px`;
    li.style.setProperty('--at', (i + lap * n - at).toFixed(3));
  });
  const turn = () => { if (step) place(list.scrollLeft / step); };
  const fit = () => {
    const now = phone.matches ? items[0].getBoundingClientRect().width + parseFloat(getComputedStyle(list).columnGap) : 0;
    if (now === step) return;
    const first = !step, at = !first ? list.scrollLeft / step : still.matches ? start : start - 2;
    step = now;
    if (!step) { for (const li of items) li.removeAttribute('style'); return; }
    list.style.setProperty('--end', `${LAPS * n * step}px`);
    place(at);                                                  // first, as the list can only rest where a portrait stands
    list.scrollLeft = at * step;
    if (first && !still.matches) list.scrollTo({ left: start * step, behavior: 'smooth' });   // rolls in, which shows that it turns
  };
  const size = new ResizeObserver(fit);
  size.observe(list);
  list.addEventListener('scroll', turn, { passive: true });
  return () => { size.disconnect(); list.removeEventListener('scroll', turn); };
}
