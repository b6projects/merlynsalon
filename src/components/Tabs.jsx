import { useEffect, useLayoutEffect, useRef } from 'react';

// Tab bar: one pill glides between labels. Each tab shows the panel with the id `panel-<id>`.
export default function Tabs({ label, tabs, active, onChoose }) {
  const bar = useRef(null), pill = useRef(null);
  const place = () => {
    const t = bar.current.querySelector('[aria-selected=true]');
    pill.current.style.width = t.offsetWidth + 'px';
    pill.current.style.transform = `translateX(${t.offsetLeft}px)`;
  };
  useLayoutEffect(place, [active]);
  useEffect(() => {
    const size = new ResizeObserver(place);
    bar.current.querySelectorAll('[role=tab]').forEach(t => size.observe(t, { box: 'border-box' })); // the padding shrinks with the window
    return () => size.disconnect();
  }, []);
  const onKeyDown = (e, i) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    const next = tabs[(i + d + tabs.length) % tabs.length].id;
    document.getElementById('tab-' + next).focus();
    onChoose(next);
  };
  return (
    <div className="tabs" role="tablist" aria-label={label} ref={bar}>
      <span className="pill" aria-hidden="true" ref={pill} />
      {tabs.map((t, i) => (
        <button key={t.id} role="tab" id={'tab-' + t.id} aria-controls={'panel-' + t.id} aria-selected={t.id === active}
          tabIndex={t.id === active ? 0 : -1} onClick={() => onChoose(t.id)} onKeyDown={e => onKeyDown(e, i)}>{t.label}</button>
      ))}
    </div>
  );
}
