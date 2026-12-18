// PROTOTYPE - throwaway. Question: what should the neon HUD main screen look like?
// Three looks on the existing `/` route, switchable via `?variant=A|B|C`;
// `?wind=Calm|Breezy|Strong|Gale` switches the sample weather.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BANDS, bandOf, sample } from './data';
import VariantA from './VariantA';
import VariantB from './VariantB';
import VariantC from './VariantC';
import './prototype.css';

const LOOKS = { A: ['Instrument', VariantA], B: ['Slipstream', VariantB], C: ['Flight deck', VariantC] };
const KEYS = Object.keys(LOOKS);
const read = () => {
  const q = new URLSearchParams(window.location.search);
  return {
    variant: LOOKS[q.get('variant')] ? q.get('variant') : 'A',
    wind: BANDS.some(b => b.name === q.get('wind')) ? q.get('wind') : 'Breezy',
  };
};

export default function HudPrototype() {
  const [state, setState] = useState(read);
  const [unit, setUnit] = useState('mph');
  const data = useMemo(() => sample(state.wind), [state.wind]);
  const step = useCallback(n => setState(s => ({
    ...s, variant: KEYS[(KEYS.indexOf(s.variant) + n + KEYS.length) % KEYS.length],
  })), []);

  useEffect(() => {
    window.history.replaceState(null, '', `?${new URLSearchParams(state)}`);
  }, [state]);

  useEffect(() => {
    const onKey = e => {
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step]);

  const [name, Look] = LOOKS[state.variant];
  return (
    <div className="proto" style={{ '--band': bandOf(data.now.speed).color }}>
      <Look data={data} unit={unit} setUnit={setUnit} />
      {process.env.NODE_ENV !== 'production' && (
        <nav className="switcher" aria-label="Prototype controls">
          <button onClick={() => step(-1)} aria-label="Previous look">←</button>
          <strong>{state.variant} ({name})</strong>
          <button onClick={() => step(1)} aria-label="Next look">→</button>
          <select value={state.wind} onChange={e => setState(s => ({ ...s, wind: e.target.value }))} aria-label="Sample wind">
            {BANDS.map(b => <option key={b.name}>{b.name}</option>)}
          </select>
        </nav>
      )}
    </div>
  );
}
