import { booking, google, wa } from '../data.js';
import { still } from '../effects/still.js';
import Crest from './Crest.jsx';
import Magnet from './Magnet.jsx';
import GoogleG from './GoogleG.jsx';

const rating = 'Rated 4.9 out of 5 in more than 2,500 Google reviews';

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
        <div className="hero-title">
          <p className="since">Since 2013</p>
          {/* Not shown, but search engines and screen readers still get the page's heading */}
          <h1 className="unseen">Family salon in Adambakkam, Chennai</h1>
          <p className="love">To your family, From our love</p>
        </div>
      </div>
      {/* Beside the logo on wide screens, one row under it on narrow ones */}
      <div className="hero-cta">
        <div className="from-left">
          <a className="badge" href={google} target="_blank" rel="noopener" aria-label={rating}>
            <GoogleG />
            <strong>4.9</strong>
            <span aria-hidden="true">★★★★★</span>
            <small>2,500+ reviews</small>
          </a>
        </div>
        <div className="from-right">
          <Magnet className="book-card" href={wa(booking)}>
            <img className="rose" src="/assets/rose-gold.webp" width="198" height="338" alt="" />
            Book Your Appointment
            <small>Click here</small>
          </Magnet>
        </div>
      </div>
    </section>
  );
}
