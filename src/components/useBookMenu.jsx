import { useEffect, useRef, useState } from 'react';
import { booking, wa } from '../data.js';

// A button with a small menu of links. The menu opens on the side with room (above the button when that sits in the phone's bottom bar), growing out of the button.
// button_ holds the button's own attributes; each item is a link's attributes plus its label.
export function useMenu(id, button_, label, items) {
  const [open, setOpen] = useState(false);
  const button = useRef(null), menu = useRef(null);
  const close = back => {
    setOpen(false);
    if (back) button.current.focus();
  };
  const show = () => {
    const m = menu.current, r = button.current.getBoundingClientRect(), w = m.offsetWidth;
    const low = r.bottom + 8 + m.offsetHeight > innerHeight;
    const room = document.documentElement.clientWidth - 8 - w;   // keeps the menu on screen
    const x = Math.max(8, Math.min(room, low ? r.left + r.width / 2 - w / 2 : r.left + w < room + w ? r.left : r.right - w));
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
    button: <button {...button_} id={id} ref={button} aria-haspopup="menu" aria-expanded={open} aria-controls={id + '-menu'} onClick={() => open ? close() : show()}>{label}</button>,
    menu: (
      <div className={open ? 'book-menu open' : 'book-menu'} id={id + '-menu'} role="menu" aria-labelledby={id} ref={menu} onClick={() => close(true)} onKeyDown={onKeyDown}>
        {items.map(({ label, ...link }) => <a key={link.href} role="menuitem" tabIndex={-1} {...link}>{label}</a>)}
      </div>
    ),
  };
}

export default function useBookMenu() {
  return useMenu('book', { className: 'btn btn-small' },
    <><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 2.8v4M16 2.8v4M9 15l2.2 2.2L15.5 13" /></svg>Book</>,
    [
      { label: 'WhatsApp us', href: wa(booking), target: '_blank', rel: 'noopener' },
      { label: 'Call Adambakkam', href: 'tel:+917010827167' },
      { label: 'Call Kakkan Nagar', href: 'tel:+919677737225' },
    ]);
}
