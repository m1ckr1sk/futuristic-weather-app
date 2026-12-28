import { CHROME, LINE } from './palette';

/** A domed space-age umbrella on a chrome shaft, painted with an ant. Handle at 0,0. */
export function Umbrella() {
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
      <g transform="translate(-1 -86)" fill="#5cf27a" stroke="#5cf27a" strokeLinecap="round">
        <ellipse cx="9" cy="0" rx="6" ry="4" stroke="none" />
        <ellipse cx="1.5" cy="0" rx="3" ry="2.2" stroke="none" />
        <circle cx="-5" cy="-0.8" r="2.6" stroke="none" />
        <path d="M0 0 L-3.5 5.5 M1.5 0 L1.5 6 M3 0 L6.5 5.5 M0 0 L-3.5 -5 M1.5 0 L2 -5.5 M3 0 L6.5 -5" strokeWidth="1" fill="none" />
        <path d="M-6.5 -2.8 Q-9.5 -7.5 -13 -7 M-5.5 -3.2 Q-6.5 -8.5 -9.5 -9.5" strokeWidth="0.9" fill="none" />
      </g>
    </g>
  );
}
