import { useEffect, useRef, useState } from 'react';

// Phones get the portrait cut. The width matches the phone rule for .promo in style.css.
const phone = '(max-width:760px)';

export default function Promo() {
  const film = useRef(null);
  // The section stays folded away until enough of the film has loaded to play without stopping, so a slow connection never shows a stalled player.
  const [ready, setReady] = useState(false);
  // The media on <source> picks the cut as the page loads, where the browser supports it.
  // This covers the browsers that ignore it, and a window resized or a phone turned across the breakpoint.
  useEffect(() => {
    const narrow = matchMedia(phone), video = film.current;
    const pick = () => {
      const cut = narrow.matches ? 'promo-portrait' : 'promo';
      video.poster = `/assets/${cut}-poster.webp`;
      if (video.currentSrc.endsWith(`/${cut}.mp4`)) return;
      video.src = `/assets/${cut}.mp4`;
      video.play().catch(() => {});
    };
    pick();
    // It may have finished loading before this code ran, and then the event below never comes.
    if (video.readyState === 4) setReady(true);
    narrow.addEventListener('change', pick);
    return () => narrow.removeEventListener('change', pick);
  }, []);
  return (
    <section className={ready ? 'film' : 'film waiting'} aria-label="Merlyn in half a minute">
      <video className="promo" ref={film} autoPlay muted loop playsInline preload="auto" onCanPlayThrough={() => setReady(true)} onContextMenu={e => e.preventDefault()} poster="/assets/promo-poster.webp" width="1920" height="1080" aria-label="A short film of haircuts, hair colour, mehendi and bridal work at Merlyn">
        <source src="/assets/promo-portrait.mp4" type="video/mp4" media={phone} />
        <source src="/assets/promo.mp4" type="video/mp4" />
      </video>
    </section>
  );
}
