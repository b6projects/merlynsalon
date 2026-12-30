import { useEffect, useRef, useState } from 'react';
import { still } from '../effects/still.js';
import useBookMenu, { useMenu } from './useBookMenu.jsx';

const links = [
  { section: 'services', label: 'Services', icon: <><circle cx="6" cy="6" r="2.8" /><circle cx="6" cy="18" r="2.8" /><path d="M8.3 7.7 20 17M8.3 16.3 20 7" /></> },
  { section: 'bridal', label: 'Bridal', icon: <><circle cx="12" cy="15" r="6" /><path d="M9.2 3h5.6L17 5.6 12 9 7 5.6z" /></> },
  { section: 'work', label: 'Our work', icon: <><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.5" cy="9.5" r="1.7" /><path d="m4 17 5-4 3.5 2.5L16 11l5 4.5" /></> },
  { section: 'branches', label: 'Branches', icon: <><path d="M12 21c4.5-4.8 7-8.2 7-11.3A7 7 0 0 0 5 9.7C5 12.8 7.5 16.2 12 21z" /><circle cx="12" cy="9.7" r="2.5" /></> },
];

const pages = ['bridal'];   // opens its own page, the others a section of the home page
const work = [{ label: 'Gallery', href: '/work', page: 'work' }, { label: 'Before & After', href: '/before-after', page: 'beforeafter' }];   // the pages under Our work

// Three layers of hair. Scrolling down draws them to the right; they trail the scroll a little and settle softly.
function Waves() {
  const ref = useRef(null);
  useEffect(() => {
    if (still.matches) return;
    const waves = ref.current, layers = [...waves.children];
    let at = scrollY, frame = 0;
    const flow = () => {
      at += (scrollY - at) * .12;
      // Each layer is one wave wider than the header, so wrapping after a full wave cannot be seen.
      layers.forEach((l, i) => l.style.transform = `translateX(${at * [.42, .28, .16][i] % (l.offsetWidth - waves.offsetWidth)}px)`);
      frame = Math.abs(scrollY - at) > .3 ? requestAnimationFrame(flow) : 0;
    };
    const onScroll = () => { frame ||= requestAnimationFrame(flow); };
    flow();
    addEventListener('scroll', onScroll, { passive: true });
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, []);
  return <div className="waves" aria-hidden="true" ref={ref}><i /><i /><i /></div>;
}

export default function Header({ page }) {
  const home = page === 'home';
  const [current, setCurrent] = useState(null);
  const book = useBookMenu();
  const inWork = work.some(w => w.page === page);
  const more = useMenu('work-more', { 'aria-current': inWork || current === 'work' || undefined },
    <><svg viewBox="0 0 24 24" aria-hidden="true">{links[2].icon}</svg>Our work</>,
    work.map(({ page: p, ...w }) => ({ ...w, 'aria-current': p === page ? 'page' : undefined })));
  // On the home page, mark the section that is on screen.
  useEffect(() => {
    if (!home) return;
    const spy = new IntersectionObserver(seen => seen.forEach(e => {
      const id = e.target.id;
      setCurrent(now => e.isIntersecting ? id : now === id ? null : now);
    }), { rootMargin: '-50% 0px' });
    links.forEach(l => spy.observe(document.getElementById(l.section)));
    return () => spy.disconnect();
  }, [home]);
  const top = home ? '' : '/';
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <Waves />
        <a className="top-logo" href={home ? '#main' : '/'}><img src="/assets/wordmark.webp" width="464" height="246" alt={home ? 'Merlyn, back to top' : 'Merlyn, home'} /></a>
        <nav aria-label="Main">
          {links.map(({ section, label, icon }) => section === 'work' ? <span key={section} className="sub">{more.button}</span> : (
            <a key={section} href={pages.includes(section) ? '/' + section : `${top}#${section}`}
              aria-current={home ? (current === section || undefined) : section === page ? 'page' : undefined}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>{label}
            </a>
          ))}
        </nav>
        {book.button}
      </header>
      {book.menu}
      {more.menu}
    </>
  );
}
