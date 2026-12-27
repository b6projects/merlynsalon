import { useEffect, useRef, useState } from 'react';
import { booking, wa } from '../data.js';

// Opens on the side with room (above the button when that sits in the phone's bottom bar), growing out of the button.
export default function useBookMenu() {
  const [open, setOpen] = useState(false);
  const button = useRef(null), menu = useRef(null);
  const close = back => {
    setOpen(false);
    if (back) button.current.focus();
  };
  const show = () => {
    const m = menu.current, r = button.current.getBoundingClientRect(), w = m.offsetWidth;
    const low = r.bottom + 8 + m.offsetHeight > innerHeight;
    const x = low ? r.left + r.width / 2 - w / 2 : r.left + w < document.documentElement.clientWidth - 8 ? r.left : r.right - w;
    const y = low ? r.top - 14 - m.offsetHeight : r.bottom + 8;
    m.style.transition = 'none';
    m.style.left = x + 'px';
    m.style.top = y + 'px';
    m.style.transformOrigin = `${r.left + r.width / 2 - x}px ${r.top + r.height / 2 - y}px`;
    m.offsetWidth; // apply the position before the transition returns
    m.style.transition = '';
    setOpen(true);
  };
  useEffect(() => {
    if (!open) return;
    menu.current.firstElementChild.focus({ preventScroll: true });
    const outside = e => { if (!menu.current.contains(e.target) && !button.current.contains(e.target)) close(); };
    const resized = () => close();
    document.addEventListener('pointerdown', outside);
    addEventListener('resize', resized);
    return () => { document.removeEventListener('pointerdown', outside); removeEventListener('resize', resized); };
  }, [open]);
  const onKeyDown = e => {
    const items = [...menu.current.children], d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d) {
      e.preventDefault();
      items[(items.indexOf(document.activeElement) + d + items.length) % items.length].focus();
    }
    if (e.key === 'Escape' || e.key === 'Tab') close(true);
  };
  return {
    button: (
      <button className="btn btn-small" id="book" ref={button} aria-haspopup="menu" aria-expanded={open} aria-controls="book-menu" onClick={() => open ? close() : show()}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 2.8v4M16 2.8v4M9 15l2.2 2.2L15.5 13" /></svg>Book
      </button>
    ),
    menu: (
      <div className={open ? 'book-menu open' : 'book-menu'} id="book-menu" role="menu" aria-labelledby="book" ref={menu} onClick={() => close(true)} onKeyDown={onKeyDown}>
        <a role="menuitem" tabIndex={-1} href={wa(booking)} target="_blank" rel="noopener">WhatsApp us</a>
        <a role="menuitem" tabIndex={-1} href="tel:+917010827167">Call Adambakkam</a>
        <a role="menuitem" tabIndex={-1} href="tel:+919677737225">Call Kakkan Nagar</a>
      </div>
    ),
  };
}
