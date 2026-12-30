import { instagram } from '../data.js';

export default function Invite() {
  return (
    <a className="invite" href={instagram} target="_blank" rel="noopener">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <radialGradient id="insta-glow" cx=".28" cy="1.05" r="1.15"><stop stopColor="#fd5" /><stop offset=".22" stopColor="#fd5" /><stop offset=".48" stopColor="#ff543e" /><stop offset=".78" stopColor="#c837ab" /><stop offset="1" stopColor="#5b51d8" /></radialGradient>
        <rect width="48" height="48" rx="12" fill="url(#insta-glow)" />
        <g fill="none" stroke="#fff" strokeWidth="3.2"><rect x="9.5" y="9.5" width="29" height="29" rx="8.5" /><circle cx="24" cy="24" r="6.9" /></g><circle cx="32.3" cy="15.7" r="2" fill="#fff" />
      </svg>
      <small>You’re invited</small>
      <strong>Follow us<i> on Instagram</i></strong>
      <span>Click here</span>
    </a>
  );
}
