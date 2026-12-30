import { useLayoutEffect, useRef, useState } from 'react';
import { gallery, wa } from '../data.js';
import { tilt } from '../effects/tilt.js';
import Tabs from './Tabs.jsx';

// Instagram's own player, scaled to the cover. Its layout needs about 340px.
function Player({ reel }) {
  const frame = useRef(null);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const screen = frame.current.parentElement;
    const size = new ResizeObserver(() => { frame.current.style.scale = screen.clientWidth / 340; });
    size.observe(screen);
    return () => size.disconnect();
  }, []);
  return (
    <iframe ref={frame} className={ready ? 'ready' : undefined} src={`https://www.instagram.com/reel/${reel.id}/embed/`} title={reel.title + ', Instagram reel'}
      allow="autoplay; encrypted-media; fullscreen" scrolling="no" onLoad={() => { setReady(true); frame.current.focus(); }} />
  );
}

function Piece({ reel }) {
  const [playing, setPlaying] = useState(false);
  return (
    <li className={playing ? 'piece playing' : 'piece'} {...tilt}>
      <div className="screen">
        <img src={`/assets/work/${reel.id}.webp`} width="480" height="853" loading="lazy" alt={reel.title} />
        {reel.play && <button className={playing ? 'play loading' : 'play'} type="button" disabled={playing} aria-label={'Play ' + reel.title} onClick={() => setPlaying(true)} />}
        {playing && <Player reel={reel} />}
      </div>
      <div className="piece-bar"><span>{reel.title}</span><a href={`https://www.instagram.com/reel/${reel.id}/`} target="_blank" rel="noopener" aria-label={`Watch ${reel.title} on Instagram`}><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#insta" /></svg></a></div>
    </li>
  );
}

export const InstaSymbol = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><symbol id="insta" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /></g><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" /></symbol></svg>
);

export default function Gallery() {
  const [active, setActive] = useState(gallery[0].id);
  // The gallery keeps its open tab in the address, so mirrors on the home page can link to it.
  useLayoutEffect(() => {
    const wanted = new URLSearchParams(location.search).get('type');
    if (gallery.some(g => g.id === wanted)) setActive(wanted);
  }, []);
  const choose = id => {
    setActive(id);
    history.replaceState(null, '', '?type=' + id);
  };
  return (
    <main id="main" className="gallery">
      <InstaSymbol />
      <h1>Gallery</h1>
      <Tabs label="Type of work" tabs={gallery} active={active} onChoose={choose} />
      {gallery.map(g => (
        <div key={g.id} className="panel" role="tabpanel" id={'panel-' + g.id} aria-labelledby={'tab-' + g.id} hidden={g.id !== active}>
          <h2>{g.title}</h2>
          <ul className="pieces">{g.reels.map(r => <Piece key={r.id} reel={r} />)}</ul>
          {g.id === 'smoothing' && <p className="more"><a className="link" href="/before-after">See smoothing before and after</a></p>}
          <a className="btn" href={wa(g.message)} target="_blank" rel="noopener">{g.book}</a>
        </div>
      ))}
    </main>
  );
}
