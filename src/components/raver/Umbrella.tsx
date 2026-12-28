import { CHROME, LINE } from './palette';

const ANT_GREEN = '#5cf27a';

/** The ant, walking along. Its body runs left to right from its head at about -5,0. */
function Ant({ transform }: { transform: string }) {
  return (
    <g transform={transform} fill={ANT_GREEN} stroke={ANT_GREEN} strokeLinecap="round">
      <ellipse cx="9" cy="0" rx="6" ry="4" stroke="none" />
      <ellipse cx="1.5" cy="0" rx="3" ry="2.2" stroke="none" />
      <circle cx="-5" cy="-0.8" r="2.6" stroke="none" />
      <path d="M0 0 L-3.5 5.5 M1.5 0 L1.5 6 M3 0 L6.5 5.5 M0 0 L-3.5 -5 M1.5 0 L2 -5.5 M3 0 L6.5 -5" strokeWidth="1" fill="none" />
      <path d="M-6.5 -2.8 Q-9.5 -7.5 -13 -7 M-5.5 -3.2 Q-6.5 -8.5 -9.5 -9.5" strokeWidth="0.9" fill="none" />
    </g>
  );
}

/**
 * A domed space-age umbrella on a chrome shaft, painted with an ant. Handle at 0,0.
 * In a gale it is blown inside out, its bare ribs poking up and the ant hanging on.
 */
export function Umbrella({ insideOut = false }: { insideOut?: boolean }) {
  if (insideOut) return <InsideOut />;
  return (
    <g className="raver-umbrella" transform="translate(88 60) rotate(-10)">
      <path d="M0 -100 L0 -4 Q0 6 -7 4" fill="none" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
      <path d="M0 -100 L0 -4 Q0 6 -7 4" fill="none" stroke={CHROME} strokeWidth="2" strokeLinecap="round" />
      <path
        d="M-46 -70 Q-44 -102 0 -104 Q44 -102 46 -70 Q34 -77 23 -70 Q11.5 -77 0 -70 Q-11.5 -77 -23 -70 Q-34 -77 -46 -70 Z"
        fill="#241d3d"
        stroke={LINE}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M0 -104 Q-18 -90 -23 -70 M0 -104 L0 -70 M0 -104 Q18 -90 23 -70" fill="none" stroke="#4b4170" strokeWidth="1.2" />
      {/* Gloss across the dome. */}
      <path d="M-36 -82 Q-30 -98 -8 -100" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      <circle cx="0" cy="-106" r="3" fill={CHROME} stroke={LINE} strokeWidth="1.4" />
      {/* The ant, walking across the canopy. */}
      <Ant transform="translate(-1 -86)" />
    </g>
  );
}

function InsideOut() {
  // The canopy cups upward from the top of a shorter shaft, its scalloped rim now on top.
  const ribEnds: [number, number][] = [[-47, -100], [-24, -104], [0, -106], [24, -104], [47, -100]];
  return (
    <g className="raver-umbrella inside-out" transform="translate(88 60) rotate(14)">
      <path d="M0 -70 L0 -4 Q0 6 -7 4" fill="none" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
      <path d="M0 -70 L0 -4 Q0 6 -7 4" fill="none" stroke={CHROME} strokeWidth="2" strokeLinecap="round" />
      <path d={ribEnds.map(([x, y]) => `M0 -70 L${x} ${y}`).join(' ')} stroke={LINE} strokeWidth="2.6" strokeLinecap="round" />
      <path d={ribEnds.map(([x, y]) => `M0 -70 L${x} ${y}`).join(' ')} stroke={CHROME} strokeWidth="1.2" strokeLinecap="round" />
      <path
        d="M0 -70 Q-28 -72 -42 -95 Q-33 -90 -22 -98 Q-11 -92 0 -100 Q11 -92 22 -98 Q33 -90 42 -95 Q28 -72 0 -70 Z"
        fill="#241d3d"
        stroke={LINE}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* The lighter underside, now showing. */}
      <path d="M0 -71 Q-20 -75 -30 -90 Q-14 -86 0 -92 Q14 -86 30 -90 Q20 -75 0 -71 Z" fill="#4b4170" opacity="0.7" />
      {/* Gusts whipping past. */}
      <path d="M-62 -84 L-50 -86 M-64 -74 L-48 -77 M-58 -64 L-48 -66" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />
      {/* The ant, clinging on to the shaft. */}
      <Ant transform="translate(1 -48) rotate(-90) scale(0.85)" />
    </g>
  );
}
