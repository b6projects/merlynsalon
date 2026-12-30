import { useEffect, useRef } from 'react';
import { wa } from '../data.js';
import { lightFireworks } from '../effects/fireworks.js';
import { stringMala } from '../effects/mala.js';
import Magnet from './Magnet.jsx';

export default function Bridal() {
  const mala = useRef(null), sky = useRef(null);
  useEffect(() => stringMala(mala.current), []);
  useEffect(() => lightFireworks(sky.current), []);
  return (
    <section className="bridal" id="bridal">
      <div className="wrap">
        <h2>Bridal makeup with Merlyn, from first trial to wedding day</h2>
        <p className="lead">We do your makeup, hair, saree draping and mehendi. Book the full set or only the parts you need. <a className="link" href="/bridal">See our brides</a></p>
        <canvas className="mala" aria-hidden="true" ref={mala} />
        <ol className="steps">
          <li><h3>Hairdo trial</h3><p>Try up to three hairdos and pick the one that suits your saree and jewellery.</p></li>
          <li><h3>Bridal facial</h3><p>An O3+ bridal facial before the functions begin.</p></li>
          <li><h3>Mehendi</h3><p>Full bridal designs, or simpler Arabic designs if you prefer.</p></li>
          <li><h3>Wedding day</h3><p>MAC makeup, hairdo, saree draping and nail polish. Senior artists are available.</p></li>
        </ol>
        <Magnet className="btn btn-ink btn-orbit" href={wa('Hi Merlyn, I\'d like to discuss my bridal plan. My wedding date is ')}>Let’s discuss your plan</Magnet>
      </div>
      <div className="parade" aria-hidden="true">
        <canvas ref={sky} />
        <img src="/assets/procession.svg" width="1281" height="190" alt="" />
      </div>
    </section>
  );
}
