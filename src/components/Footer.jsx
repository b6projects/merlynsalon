import { facebook, google, instagram } from '../data.js';

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <img src="/assets/wordmark.webp" width="464" height="246" alt="Merlyn" loading="lazy" />
        <p>Merlyn Family Salon & Bridal Studio<br />Since 2013</p>
        <p className="social">
          <a href={instagram} target="_blank" rel="noopener">Instagram</a>
          <a href={facebook} target="_blank" rel="noopener">Facebook</a>
          <a href={google} target="_blank" rel="noopener">Google</a>
        </p>
      </div>
    </footer>
  );
}
