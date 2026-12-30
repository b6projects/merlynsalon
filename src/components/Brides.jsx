import { useEffect, useRef, useState } from 'react';
import { brides, wa } from '../data.js';
import { rollWheel } from '../effects/wheel.js';
import Magnet from './Magnet.jsx';
import Invite from './Invite.jsx';

function Portrait({ bride, children }) {
  const canvas = useRef(null), img = useRef(null), [ready, setReady] = useState(false);
  useEffect(() => {
    if (img.current.naturalWidth) setReady(true);             // it can arrive before React does
    let gone = false, takeDown;
    // The 3D library is large, so only this page fetches it, after the still pictures are up.
    import('../effects/portrait.js').then(m => { if (!gone) takeDown = m.hangPortrait(canvas.current, bride); }, () => {});
    return () => { gone = true; takeDown?.(); };
  }, [bride]);
  const done = () => setReady(true);
  return (
    <figure>
      <div className={ready ? 'arch' : 'arch waiting'}>
        <img ref={img} src={`/assets/bridal/${bride.id}.webp`} width="720" height="1020" loading="lazy" alt={bride.alt} onLoad={done} onError={done} />
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <figcaption>{bride.title}</figcaption>
      {children}
    </figure>
  );
}

// On a laptop the list is a picker, with one large portrait in the middle and its description beside it. On smaller screens the large one is hidden and every portrait in the list is live; on phones they ride a wheel.
// Hidden canvases never load, so CSS alone decides which portraits run.
export default function Brides() {
  const [shown, show] = useState(brides[0]), list = useRef(null);
  useEffect(() => rollWheel(list.current), []);
  const slide = way => list.current.scrollBy({ left: way * list.current.clientWidth, behavior: 'smooth' });
  return (
    <main id="main" className="gallery bridal-page">
      <div className="brides-intro">
        <h1>Our brides<img src="/assets/bouquet.webp" width="288" height="336" alt="" /></h1>
        <p className="lead">Let’s celebrate your day</p>
      </div>
      <ul className="brides" ref={list}>
        {brides.map(b => (
          <li key={b.id}>
            <Portrait bride={b}><button className="pick" aria-label={`Show ${b.title}`} aria-pressed={b === shown} onClick={() => show(b)} /></Portrait>
          </li>
        ))}
      </ul>
      <div className="slide">
        <button aria-label="Earlier portraits" onClick={() => slide(-1)}>←</button>
        <button aria-label="More portraits" onClick={() => slide(1)}>→</button>
      </div>
      <div className="stage"><Portrait key={shown.id} bride={shown} /></div>
      <div className="brides-next">
        <Magnet className="btn btn-floral" href={wa('Hi Merlyn, I’d like to book bridal makeup.')}>Book bridal makeup</Magnet>
        <Invite />
        <p className="quote" aria-live="polite">“{shown.title}”</p>
      </div>
    </main>
  );
}
