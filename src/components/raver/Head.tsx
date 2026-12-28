import type { AnticName } from '../../figure/antics';
import type { Shiver } from '../../figure/dressFor';
import type { HairInWind } from '../../figure/hairInWind';
import { CHROME, CHROME_DARK, CREAM, LINE, PARKA, SCARF, SCARF_STRIPE, SKIN, type Fills } from './palette';

interface HeadProps {
  hair: HairInWind;
  shiver: Shiver;
  antic: AnticName | null;
  /** Warm: shades and a grin. */
  short: boolean;
  /** Freezing: headphones over his ears. */
  wrapped: boolean;
  /** Snowing: a woolly hat squashes his hair out sideways. */
  hat: boolean;
  fills: Fills;
}

/** Twin glossy horns of green hair, a hard stare, earrings and a nose ring. */
export function Head({ hair, shiver, antic, short, wrapped, hat, fills }: HeadProps) {
  const manic = antic === 'twitch';
  return (
    <g className="raver-head">
      <Hair hair={hair} fill={fills.hair} squashed={hat} />
      <ellipse cx="46.5" cy="36" rx="2.6" ry="3.6" fill={SKIN} stroke={LINE} strokeWidth="1.5" />
      <ellipse cx="73.5" cy="36" rx="2.6" ry="3.6" fill={SKIN} stroke={LINE} strokeWidth="1.5" />
      <circle cx="46.8" cy="40.2" r="1.6" fill="none" stroke={CHROME} strokeWidth="1" />
      <circle cx="73.2" cy="40.2" r="1.6" fill="none" stroke={CHROME} strokeWidth="1" />
      {/* A squarer jaw than a plain circle. */}
      <path d="M46.5 33 Q46.5 21.5 60 21.5 Q73.5 21.5 73.5 33 Q73.5 43 66 47.5 Q60 49.5 54 47.5 Q46.5 43 46.5 33 Z" fill={SKIN} stroke={LINE} strokeWidth="2" />
      <path d="M66 46 Q71 42.5 72 37" fill="none" stroke={LINE} strokeWidth="0.9" opacity="0.35" />
      <path d="M50 24 Q60 19 70 24 Q62 22 56 25 Z" fill="#16a34a" stroke={LINE} strokeWidth="1.2" />
      {short ? <Shades fill={fills.shades} /> : <Eyes wide={shiver !== 'none' || manic} manic={manic} />}
      <path d="M60 36 Q61.6 38.6 59.6 39.4" fill="none" stroke={LINE} strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="61.2" cy="39.6" r="1.4" fill="none" stroke={CHROME_DARK} strokeWidth="1" />
      <Mouth antic={antic} short={short} shiver={shiver} chrome={fills.chrome} />
      {wrapped && <Headphones chrome={fills.chrome} />}
      {hat && <WoollyHat />}
    </g>
  );
}

/** Under a hat, his horns are squashed into tufts poking out at the sides. */
const HORNS = {
  up: {
    left: ['M48 28 Q45 18 42 9 Q50.5 14 58 22 Z', 'M47 24.5 Q45.5 18.5 44 13.5'],
    right: ['M72 28 Q75 18 78 9 Q69.5 14 62 22 Z', 'M70 22 Q73.5 16.5 75.5 13'],
  },
  squashed: {
    left: ['M48 29 Q41 28 35 30 Q39 24 47 22 Z', 'M45 25 Q41 26 38.5 28'],
    right: ['M72 29 Q79 28 85 30 Q81 24 73 22 Z', 'M75 25 Q79 26 81.5 28'],
  },
};

function Hair({ hair, fill, squashed }: { hair: HairInWind; fill: string; squashed: boolean }) {
  const horns = HORNS[squashed ? 'squashed' : 'up'];
  // Held down by the hat, the tufts only stir in the wind.
  const give = squashed ? 0.3 : 1;
  const style = {
    '--lean': `${hair.lean * give}deg`,
    '--flutter': `${hair.flutter * give}deg`,
    '--flutter-time': `${hair.flutterSeconds}s`,
  } as React.CSSProperties;
  return (
    <g className={`raver-hair${hair.flutter > 0 ? ' blowing' : ''}${squashed ? ' squashed' : ''}`} style={style} fill={fill} stroke={LINE} strokeWidth="1.8">
      {(['left', 'right'] as const).map(side => (
        <g key={side} className={`raver-horn raver-horn-${side}`}>
          <path d={horns[side][0]} />
          <path d={horns[side][1]} fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

/** Wraparound shades with a neon glint. */
function Shades({ fill }: { fill: string }) {
  return (
    <g>
      <path d="M46.6 31.5 L44.5 33.5 M73.4 31.5 L75.5 33.5" stroke={LINE} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M46 30 Q60 26.5 74 30 L73.2 35 Q67 38.4 61 35.8 Q60 35 59 35.8 Q53 38.4 46.8 35 Z" fill={fill} stroke={LINE} strokeWidth="1.6" />
      <path d="M49 31.5 Q53 30 57 30.4 M63.5 30.4 Q67 30 70.5 31" fill="none" stroke="#ff4fd8" strokeWidth="1.1" strokeLinecap="round" opacity="0.9" />
    </g>
  );
}

/** Heavy-lidded eyes, lined dark, under low brows; wide when shivering or manic. */
function Eyes({ wide, manic }: { wide: boolean; manic: boolean }) {
  const lid = wide ? 30.8 : 32.2;
  return (
    <>
      {[54.5, 65.5].map((x, i) => (
        <g key={x}>
          <path d={`M${x - 3.4} 33.6 Q${x} ${wide ? 37.2 : 36} ${x + 3.4} 33.6 L${x + 3.4} ${lid + 0.6} Q${x} ${lid - 0.4} ${x - 3.4} ${lid + 0.6} Z`} fill="#ffffff" />
          <circle cx={manic ? x : x + (i ? 0.9 : 1.5)} cy="34.1" r={manic ? 0.9 : 1.35} fill={LINE} />
          <path d={`M${x - 3.8} ${lid + 0.8} Q${x} ${lid - 0.8} ${x + 3.8} ${lid + 0.8}`} fill="none" stroke={LINE} strokeWidth="2.1" strokeLinecap="round" />
          <path d={`M${x - 3.2} 34.3 Q${x} ${wide ? 37.6 : 36.4} ${x + 3.2} 34.3`} fill="none" stroke={LINE} strokeWidth="1.1" strokeLinecap="round" />
          <path d={i ? `M${x + 3.6} ${lid + 0.8} L${x + 5.8} ${lid - 0.6}` : `M${x - 3.6} ${lid + 0.8} L${x - 5.8} ${lid - 0.6}`} stroke={LINE} strokeWidth="1.7" strokeLinecap="round" />
          <path d={i ? `M${x - 3.4} ${wide ? 28 : 29.6} L${x + 3.8} ${wide ? 27.6 : 28.4}` : `M${x - 3.8} ${wide ? 27.6 : 28.4} L${x + 3.4} ${wide ? 28 : 29.6}`} stroke={LINE} strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
    </>
  );
}

function Mouth({ antic, short, shiver, chrome }: { antic: AnticName | null; short: boolean; shiver: Shiver; chrome: string }) {
  if (antic === 'horns')
    return (
      /* Mouth wide, tongue out. */
      <g>
        <path d="M54.5 42 Q60 41 65.5 42 Q64.5 47.5 60 47.8 Q55.5 47.5 54.5 42 Z" fill="#3a1424" stroke={LINE} strokeWidth="1.5" />
        <path d="M56.8 44.5 Q60 43.6 63.2 44.5 L62.8 50.5 Q60 53 57.2 50.5 Z" fill="#f2678e" stroke={LINE} strokeWidth="1.3" />
        <path d="M60 45 L60 50" stroke="#c94470" strokeWidth="0.8" />
      </g>
    );
  if (antic === 'whistle')
    return (
      /* Cheeks puffed round a rave whistle, sound ringing out of it. */
      <g>
        <circle cx="52.2" cy="42.2" r="2.8" fill={SKIN} stroke={LINE} strokeWidth="1" opacity="0.95" />
        <circle cx="67.8" cy="42.2" r="2.8" fill={SKIN} stroke={LINE} strokeWidth="1" opacity="0.95" />
        <rect x="57.5" y="42.2" width="5" height="3" rx="1" fill={CHROME_DARK} stroke={LINE} strokeWidth="1.1" />
        <rect x="61.5" y="40.6" width="10" height="6.2" rx="3.1" fill={chrome} stroke={LINE} strokeWidth="1.3" />
        <circle cx="67.5" cy="43.7" r="1.3" fill={LINE} />
        <g className="raver-sound" fill="none" stroke={CREAM} strokeWidth="1.4" strokeLinecap="round">
          <path d="M75 39 Q78 43.7 75 48.4" />
          <path d="M79 36.5 Q83.5 43.7 79 50.9" />
        </g>
      </g>
    );
  if (antic === 'twitch')
    return (
      /* A Firestarter snarl. */
      <g>
        <path d="M54 43.4 Q57 41 60 42.4 Q63 41 66 43.4 L65.4 46.6 Q60 47.8 54.6 46.6 Z" fill="#ffffff" stroke={LINE} strokeWidth="1.5" />
        <path d="M56.2 42.2 L56.2 46.8 M58.4 41.9 L58.4 47.2 M60.6 42.3 L60.6 47.3 M62.8 41.9 L62.8 47.1 M54.3 45 L65.7 45" stroke={LINE} strokeWidth="0.7" />
      </g>
    );
  if (short)
    return (
      <g>
        <path d="M54 42.2 Q60 43.4 66.6 41.4 Q65 47.6 59.6 47.2 Q55 46.8 54 42.2 Z" fill="#ffffff" stroke={LINE} strokeWidth="1.5" />
        <path d="M54.6 44 L66 43.2" stroke={LINE} strokeWidth="0.7" opacity="0.6" />
      </g>
    );
  if (shiver === 'none')
    /* A lopsided smirk. */
    return <path d="M55.5 44 Q60 44.8 64 43 Q65.4 42.2 66 41" fill="none" stroke={LINE} strokeWidth="1.6" strokeLinecap="round" />;
  return (
    /* Chattering teeth. */
    <g>
      <rect x="54.5" y="42" width="11" height="4.2" rx="1.6" fill="#ffffff" stroke={LINE} strokeWidth="1.3" />
      <path d="M56.5 42 L56.5 46.2 M58.6 42 L58.6 46.2 M60.7 42 L60.7 46.2 M62.8 42 L62.8 46.2 M54.5 44.1 L65.5 44.1" stroke={LINE} strokeWidth="0.7" />
    </g>
  );
}

/** Retro chrome headphones keep his ears warm. */
function Headphones({ chrome }: { chrome: string }) {
  return (
    <g stroke={LINE} strokeWidth="1.6">
      <path d="M46 34 Q46 16 60 16 Q74 16 74 34" fill="none" stroke={LINE} strokeWidth="4" />
      <path d="M46 34 Q46 16 60 16 Q74 16 74 34" fill="none" stroke={CHROME} strokeWidth="2" />
      <ellipse cx="46" cy="36" rx="4.6" ry="6" fill={PARKA} />
      <ellipse cx="74" cy="36" rx="4.6" ry="6" fill={PARKA} />
      <ellipse cx="45" cy="36" rx="2" ry="3.4" fill={chrome} strokeWidth="1" />
      <ellipse cx="75" cy="36" rx="2" ry="3.4" fill={chrome} strokeWidth="1" />
    </g>
  );
}

/** A striped woolly hat with a bobble, pulled down to his brows. */
function WoollyHat() {
  return (
    <g className="raver-hat" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round">
      <path d="M45.5 25 Q45 11 60 10.5 Q75 11 74.5 25 Z" fill={SCARF} />
      <path d="M49 17 Q60 13.5 71 17" fill="none" stroke={SCARF_STRIPE} strokeWidth="2.2" />
      <rect x="44" y="21" width="32" height="6" rx="3" fill={SCARF_STRIPE} />
      <path d="M49 21.5 L49 26.5 M54 21.2 L54 26.8 M60 21 L60 27 M66 21.2 L66 26.8 M71 21.5 L71 26.5" stroke={LINE} strokeWidth="0.7" opacity="0.5" />
      <circle cx="60" cy="8.5" r="4.5" fill={CREAM} />
    </g>
  );
}
