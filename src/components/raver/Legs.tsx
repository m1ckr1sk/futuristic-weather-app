import { BOOT, CREAM, JEANS, JEANS_SHINE, LINE, SHORTS, SKIN, line, type Fills } from './palette';

/** Tapered jeans, or high-waisted shorts and bare legs, in moon boots. */
export function Legs({ short, fills }: { short: boolean; fills: Fills }) {
  return (
    <>
      {([[53, 50], [67, 70]] as const).map(([hip, foot]) => (
        <g key={hip} strokeLinecap="round" fill="none">
          {short ? (
            <>
              <path d={line([[hip, 100], [foot, 146]])} stroke={LINE} strokeWidth="7" />
              <path d={line([[hip, 100], [foot, 146]])} stroke={SKIN} strokeWidth="4.2" />
            </>
          ) : (
            <>
              <path d={line([[hip, 94], [foot, 146]])} stroke={LINE} strokeWidth="12" />
              <path d={line([[hip, 94], [foot, 146]])} stroke={JEANS} strokeWidth="8.6" />
              <path d={line([[hip + (foot < 60 ? 1.6 : -1.6), 98], [foot + (foot < 60 ? 1.6 : -1.6), 142]])} stroke={JEANS_SHINE} strokeWidth="1.6" />
            </>
          )}
          <g transform={`translate(${foot} 150)${foot < 60 ? ' scale(-1 1)' : ''}`}>
            <path d="M-7 -8 Q-8 2 -6 4 L10 4 Q12 0 9 -3 Q4 -4 3 -8 Z" fill={BOOT} stroke={LINE} strokeWidth="1.8" />
            <path d="M-7 3 L11 3 Q12 7 9 7 L-6 7 Q-8 7 -7 3 Z" fill={fills.chrome} stroke={LINE} strokeWidth="1.6" />
            <path d="M-5 -6 Q-5 -2 -3 0" fill="none" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.45" />
          </g>
        </g>
      ))}
      {short && (
        <g>
          <path d="M43 88 L77 88 L80 112 Q71 115 63 112 L60 101 L57 112 Q49 115 40 112 Z" fill={SHORTS} stroke={LINE} strokeWidth="2" />
          <path d="M42 106 Q48 108 56 106 M64 106 Q72 108 78 106" fill="none" stroke={CREAM} strokeWidth="1.6" />
        </g>
      )}
    </>
  );
}
