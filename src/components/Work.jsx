import { instagram, mirrors } from '../data.js';

const Lamp = () => (
  <i><svg viewBox="0 0 48 66" aria-hidden="true"><path fill="url(#can)" d="M15 8h18l3 12v24l6 14H6l6-14V20z" /><path stroke="#5d3c0b" strokeWidth="1.5" d="M12 26h24M12 31h24M12 36h24" /><ellipse cx="24" cy="58" rx="18" ry="5" fill="#fff8dc" /></svg></i>
);

export default function Work() {
  return (
    <section className="work" id="work">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><linearGradient id="can"><stop stopColor="#7a5012" /><stop offset=".35" stopColor="#fef0b8" /><stop offset=".6" stopColor="#dcae47" /><stop offset="1" stopColor="#6b430a" /></linearGradient></svg>
      <div className="lights" aria-hidden="true"><Lamp /><Lamp /></div>
      <h2>Recent work from our chairs</h2>
      <p className="lead">Click on the section to see more</p>
      <ul className="mirrors">
        {mirrors.map(m => (
          <li key={m.type}><a href={'/work.html?type=' + m.type}><span className="glass"><img src={m.src} width="560" height="747" loading="lazy" alt={m.alt} /></span>{m.label}</a></li>
        ))}
      </ul>
      <a className="insta" href={instagram} target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true"><radialGradient id="ig" cx=".3" cy="1.05" r="1.15"><stop offset=".08" stopColor="#ffd55f" /><stop offset=".38" stopColor="#ff543e" /><stop offset=".62" stopColor="#c837ab" /><stop offset="1" stopColor="#4f5bd5" /></radialGradient><rect width="24" height="24" rx="6.5" fill="url(#ig)" /><g fill="none" stroke="#fff" strokeWidth="1.7"><rect x="4.2" y="4.2" width="15.6" height="15.6" rx="4.6" /><circle cx="12" cy="12" r="3.7" /></g><circle cx="16.6" cy="7.4" r="1.1" fill="#fff" /></svg>
        <span>See more on Instagram</span>
      </a>
    </section>
  );
}
