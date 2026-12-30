import { useEffect, useRef } from 'react';
import { still } from '../effects/still.js';
import { facebook, google, instagram } from '../data.js';
import GoogleG from './GoogleG.jsx';

export default function Footer() {
  const film = useRef(null);
  // Fetched and played only while the footer is on screen; with reduced motion the poster stays.
  useEffect(() => {
    if (still.matches) return;
    const video = film.current;
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) video.play().catch(() => {}); else video.pause(); });
    watch.observe(video);
    return () => watch.disconnect();
  }, []);
  return (
    <footer>
      <video ref={film} src="/assets/footer.mp4" poster="/assets/footer-poster.webp" muted loop playsInline preload="none" aria-hidden="true" />
      <div className="wrap">
        <img src="/assets/wordmark.webp" width="464" height="246" alt="Merlyn" loading="lazy" />
        <p>Merlyn Family Salon & Bridal Studio<br />Since 2013</p>
        <p className="social">
          <a href={instagram} target="_blank" rel="noopener" aria-label="Instagram">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <radialGradient id="footer-insta" cx=".28" cy="1.05" r="1.15"><stop offset=".22" stopColor="#fd5" /><stop offset=".48" stopColor="#ff543e" /><stop offset=".78" stopColor="#c837ab" /><stop offset="1" stopColor="#5b51d8" /></radialGradient>
              <rect width="48" height="48" rx="12" fill="url(#footer-insta)" />
              <g fill="none" stroke="#fff" strokeWidth="3.2"><rect x="9.5" y="9.5" width="29" height="29" rx="8.5" /><circle cx="24" cy="24" r="6.9" /></g><circle cx="32.3" cy="15.7" r="2" fill="#fff" />
            </svg>
          </a>
          <a href={facebook} target="_blank" rel="noopener" aria-label="Facebook">
            <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#1877F2" /><path fill="#fff" d="M27 47.8V31h5.6l1.1-7H27v-4.500c0-1.900.9-3.800 3.9-3.8h3v-6s-2.700-.5-5.3-.5c-5.4 0-8.9 3.3-8.9 9.200V24h-6v7h6v16.800a24 24 0 0 0 7.300 0z" /></svg>
          </a>
          <a href={google} target="_blank" rel="noopener" aria-label="Google reviews">
            <GoogleG />
          </a>
        </p>
      </div>
    </footer>
  );
}
