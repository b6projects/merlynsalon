import { useState } from 'react';
import { pairs, wa } from '../data.js';
import Magnet from './Magnet.jsx';
import { InstaSymbol } from './Gallery.jsx';

// The before photo lies over the after photo and is cut off at the bar. The bar is a range input, so mouse, touch and arrow keys all move it.
function Pair({ pair }) {
  const [at, setAt] = useState(50);
  const src = half => `/assets/before-after/${pair.id}-${half}.webp`;
  return (
    <li className="piece">
      <div className="reveal" style={{ '--at': at + '%' }}>
        <img src={src('after')} width={pair.w} height={pair.h} loading="lazy" alt={`After ${pair.title.toLowerCase()}: ${pair.after}`} />
        <img className="was" src={src('before')} width={pair.w} height={pair.h} loading="lazy" alt={`Before: ${pair.before}`} />
        <span className="half" aria-hidden="true">Before</span><span className="half half-after" aria-hidden="true">After</span>
        <input type="range" min="0" max="100" value={at} onChange={e => setAt(+e.target.value)}
          aria-label={`${pair.title}: drag to compare before and after`} aria-valuetext={`${at}% before, ${100 - at}% after`} />
      </div>
      <div className="piece-bar"><span>{pair.title}</span><a href={`https://www.instagram.com/p/${pair.id}/`} target="_blank" rel="noopener" aria-label={`See ${pair.title} on Instagram`}><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#insta" /></svg></a></div>
    </li>
  );
}

export default function BeforeAfter() {
  return (
    <main id="main" className="gallery">
      <InstaSymbol />
      <h1>Before and After</h1>
      <ul className="pieces pairs">{pairs.map(p => <Pair key={p.id} pair={p} />)}</ul>
      <div className="book-float">
        <Magnet className="book-card" href={wa('Hi Merlyn, I’d like to book hair smoothening.')}>
          <img className="rose" src="/assets/rose-gold.webp" width="198" height="338" alt="" />
          Book Your Smoothening
          <small>Click here</small>
        </Magnet>
      </div>
    </main>
  );
}
