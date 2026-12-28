import { useId } from 'react';
import { dressFor } from '../figure/dressFor';
import type { AnticName } from '../figure/antics';
import { hairInWind } from '../figure/hairInWind';
import { useAntic } from '../figure/useAntic';

// A retro-futurist cartoon palette: bold outline, flat fills, cream for white.
const LINE = '#1b1530';
const CREAM = '#fbf5e6';
const SKIN = '#f2cfb1';
const RED = '#d7263d';
const BLUE = '#1d3a8f';
const JEANS = '#2e2c3d';
const JEANS_SHINE = '#4a4760';
const SHORTS = '#2f4f8f';
const CHROME = '#d9e1ea';
const CHROME_DARK = '#8b97a6';
const PARKA = '#e8752d';
const PARKA_DARK = '#b9551a';
const SCARF = '#1fb5a8';
const SCARF_STRIPE = '#f6c945';
const BOOT = '#26232f';

type Point = [number, number];
/** Shoulder, elbow and hand, left then right (as you look at him). */
type Arm = [Point, Point, Point];
const POSES: Record<'hug' | 'down' | 'rave', Arm[]> = {
  hug: [
    [[47, 58], [40, 78], [66, 74]],
    [[73, 58], [80, 78], [54, 74]],
  ],
  // Hands on his hips, elbows out.
  down: [
    [[47, 58], [37, 76], [45, 90]],
    [[73, 58], [83, 76], [75, 90]],
  ],
  rave: [
    [[47, 58], [35, 43], [31, 22]],
    [[73, 58], [89, 51], [101, 37]],
  ],
};
const UMBRELLA_ARM: Arm = [[73, 58], [85, 76], [88, 60]];

/** Where his left arm goes for an antic; the rest keep the pose they are in. */
const ANTIC_ARMS: Partial<Record<AnticName, Arm>> = {
  horns: [[47, 58], [37, 44], [35, 26]],
  glowstick: [[47, 58], [36, 44], [31, 28]],
  whistle: [[47, 58], [37, 57], [53, 47]],
  pogo: [[47, 58], [42, 40], [40, 22]],
};
const POGO_RIGHT_ARM: Arm = [[73, 58], [78, 40], [80, 22]];

const line = (points: Point[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
const along = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** A domed space-age umbrella on a chrome shaft, painted with an ant. Handle at 0,0. */
function Umbrella() {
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

interface RaverProps {
  temperature: number;
  raining: boolean;
  /** mph; his hair bends and whips more as it strengthens. */
  windSpeed: number;
  /** Degrees the wind comes from; his hair bends the way it is going. */
  windDirection: number;
}

/**
 * A retro-futurist cartoon raver with twin green hair horns and a flag jumper, dressed for
 * the temperature: wrapped up and shivering in the cold, in shorts and dancing when warm,
 * under an ant umbrella in the rain, with his hair blown about by the wind.
 */
export function Raver({ temperature, raining, windSpeed, windDirection }: RaverProps) {
  const id = useId();
  const antic = useAntic();
  const { outfit, shiver, umbrella, description } = dressFor(temperature, { raining });
  const hair = hairInWind(windSpeed, windDirection);
  const hairStyle = {
    '--lean': `${hair.lean}deg`,
    '--flutter': `${hair.flutter}deg`,
    '--flutter-time': `${hair.flutterSeconds}s`,
  } as React.CSSProperties;
  const wrapped = outfit === 'freezing';
  const short = outfit === 'warm';
  const pose = short ? 'rave' : outfit === 'mild' ? 'down' : 'hug';
  // With an umbrella his right hand holds the handle beside him; antics use his left.
  const anticArm = antic ? ANTIC_ARMS[antic] : undefined;
  const arms: Arm[] = [
    anticArm ?? POSES[pose][0]!,
    umbrella ? UMBRELLA_ARM : antic === 'pogo' ? POGO_RIGHT_ARM : POSES[pose][1]!,
  ];
  const manic = antic === 'twitch';
  const torso = 'M45 55 Q46 47 60 47 Q74 47 75 55 L78 91 Q60 97 42 91 Z';

  return (
    <svg className={`raver raver-${outfit} shiver-${shiver}${antic ? ` antic-${antic}` : ''}`} viewBox="0 -42 120 207" role="img" aria-label={description}>
      <defs>
        <clipPath id={`${id}-torso`}>
          <path d={torso} />
        </clipPath>
        <linearGradient id={`${id}-hair`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b6ff5c" />
          <stop offset="0.55" stopColor="#3ee06a" />
          <stop offset="1" stopColor="#16a34a" />
        </linearGradient>
        <linearGradient id={`${id}-shades`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2f6b" />
          <stop offset="0.55" stopColor="#141022" />
          <stop offset="1" stopColor="#2b1d4f" />
        </linearGradient>
        <linearGradient id={`${id}-chrome`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor={CHROME} />
          <stop offset="1" stopColor={CHROME_DARK} />
        </linearGradient>
      </defs>
      <g className="raver-jump">
      <g className="raver-body" strokeLinejoin="round">
        {/* Legs: tapered jeans, or high-waisted shorts and bare legs, in moon boots. */}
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
              <path d="M-7 3 L11 3 Q12 7 9 7 L-6 7 Q-8 7 -7 3 Z" fill={`url(#${id}-chrome)`} stroke={LINE} strokeWidth="1.6" />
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

        {/* The flag jumper (or T-shirt): stripes, with stars on blue in the corner. */}
        <g clipPath={`url(#${id}-torso)`}>
          <rect x="38" y="44" width="44" height="56" fill={CREAM} />
          {[0, 2, 4, 6, 8].map(i => (
            <rect key={i} x="38" y={47 + i * 5.4} width="44" height="2.7" fill={RED} />
          ))}
          <rect x="42" y="47" width="17" height="19" fill={BLUE} />
          {[0, 1, 2].flatMap(r =>
            [0, 1, 2].map(c => (
              <path
                key={`${r}${c}`}
                transform={`translate(${46 + c * 4.6 + (r % 2) * 1.4} ${51.5 + r * 4.6}) scale(0.9)`}
                d="M0 -1.6 L0.5 -0.5 L1.6 -0.5 L0.7 0.2 L1 1.4 L0 0.7 L-1 1.4 L-0.7 0.2 L-1.6 -0.5 L-0.5 -0.5 Z"
                fill="#fff"
              />
            )),
          )}
          {/* Shading down one side, so he looks round. */}
          <path d="M66 46 Q78 60 78 92 L84 92 L84 46 Z" fill={LINE} opacity="0.14" />
        </g>
        <path d={torso} fill="none" stroke={LINE} strokeWidth="2" />
        {!short && <path d="M43 88 Q60 94 77 88 L78 92 Q60 98 42 92 Z" fill={RED} stroke={LINE} strokeWidth="1.6" />}

        {/* The quilted space-age parka hangs open so the flag still shows. */}
        {wrapped && (
          <g stroke={LINE} strokeWidth="1.8">
            <path d="M44 53 Q47 47 55 47 L53 101 L40 101 Q39 75 44 53 Z" fill={PARKA} />
            <path d="M76 53 Q73 47 65 47 L67 101 L80 101 Q81 75 76 53 Z" fill={PARKA} />
            <path d="M42 66 L54 66 M41 78 L54 78 M41 90 L53 90 M66 66 L78 66 M66 78 L79 78 M67 90 L79 90" stroke={PARKA_DARK} strokeWidth="1.2" />
            <path d="M54 48 L53 101 M66 48 L67 101" stroke={CHROME} strokeWidth="1.4" />
          </g>
        )}

        {/* Arms: puffy sleeves, then fists, or mittens in the freezing cold. */}
        {arms.map(([shoulder, elbow, hand], side) => (
          <g
            key={side}
            className={`raver-arm raver-arm-${side ? 'right' : 'left'}${umbrella && side ? ' holding' : ''}${(side ? antic === 'pogo' && !umbrella : anticArm) ? ` antic-arm antic-${antic}` : ''}`}
            strokeLinecap="round"
            fill="none"
          >
            {short ? (
              <>
                <path d={line([shoulder, elbow, hand])} stroke={LINE} strokeWidth="6.6" />
                <path d={line([shoulder, elbow, hand])} stroke={SKIN} strokeWidth="3.8" />
                <path d={line([shoulder, along(shoulder, elbow, 0.45)])} stroke={LINE} strokeWidth="11" />
                <path d={line([shoulder, along(shoulder, elbow, 0.45)])} stroke={RED} strokeWidth="8" />
              </>
            ) : (
              <>
                <path d={line([shoulder, elbow, hand])} stroke={LINE} strokeWidth="11.5" />
                <path d={line([shoulder, elbow, hand])} stroke={wrapped ? PARKA : RED} strokeWidth="8.2" />
                <path d={line([along(elbow, hand, 0.78), hand])} stroke={LINE} strokeWidth="12" strokeLinecap="butt" />
                <path d={line([along(elbow, hand, 0.8), hand])} stroke={wrapped ? PARKA_DARK : CREAM} strokeWidth="9" strokeLinecap="butt" />
              </>
            )}
            {side === 0 && antic === 'glowstick' && (
              <g>
                <path d={`M${hand[0] + 2} ${hand[1] + 4} L${hand[0] - 4} ${hand[1] - 15}`} stroke={LINE} strokeWidth="5.6" />
                <path className="raver-glow" d={`M${hand[0] + 2} ${hand[1] + 4} L${hand[0] - 4} ${hand[1] - 15}`} stroke="#9dff5c" strokeWidth="3.4" />
              </g>
            )}
            <circle cx={hand[0]} cy={hand[1]} r={wrapped ? 4.8 : 3.6} fill={wrapped ? '#2b2836' : SKIN} stroke={LINE} strokeWidth="1.7" />
            {side === 0 && antic === 'horns' && (
              /* Devil horns: index and little finger up at the edges, the rest folded under the thumb. */
              <g>
                <path d={`M${hand[0] - 2.7} ${hand[1] - 2.4} L${hand[0] - 3.8} ${hand[1] - 9.6} M${hand[0] + 2.9} ${hand[1] - 2} L${hand[0] + 4.6} ${hand[1] - 8.2}`} stroke={LINE} strokeWidth="3.9" />
                <path d={`M${hand[0] - 2.7} ${hand[1] - 2.4} L${hand[0] - 3.8} ${hand[1] - 9.6} M${hand[0] + 2.9} ${hand[1] - 2} L${hand[0] + 4.6} ${hand[1] - 8.2}`} stroke={wrapped ? '#2b2836' : SKIN} strokeWidth="2.1" />
                <path d={`M${hand[0] - 1.6} ${hand[1] - 3} Q${hand[0] + 0.1} ${hand[1] - 5.4} ${hand[0] + 1.8} ${hand[1] - 3}`} fill={wrapped ? '#2b2836' : SKIN} stroke={LINE} strokeWidth="1.2" />
                <path d={`M${hand[0] - 2.4} ${hand[1] + 0.6} L${hand[0] + 1.9} ${hand[1] + 0.2}`} stroke={LINE} strokeWidth="1" />
              </g>
            )}
          </g>
        ))}

        {/* Striped scarf, with a tail down the front. */}
        {(outfit === 'cold' || wrapped) && (
          <g stroke={LINE} strokeWidth="1.6">
            <rect x="47" y="44" width="26" height="9" rx="4.5" fill={SCARF} />
            <path d="M63 50 L70 50 L72 78 L64 78 Z" fill={SCARF} />
            <path d="M64 58 L70.6 58 M64.6 66 L71.2 66 M65 74 L71.8 74" stroke={SCARF_STRIPE} strokeWidth="2.4" />
            <path d="M51 45 L51 52 M57 44.5 L57 53 M66 44.5 L66 53" stroke={SCARF_STRIPE} strokeWidth="2" />
          </g>
        )}

        {/* Head: twin glossy horns of green hair, a hard stare, earrings and a nose ring. */}
        <g className="raver-head">
          <g className={`raver-hair${hair.flutter > 0 ? ' blowing' : ''}`} style={hairStyle} fill={`url(#${id}-hair)`} stroke={LINE} strokeWidth="1.8">
            <g className="raver-horn raver-horn-left">
              <path d="M48 28 Q45 18 42 9 Q50.5 14 58 22 Z" />
              <path d="M47 24.5 Q45.5 18.5 44 13.5" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.4" strokeLinecap="round" />
            </g>
            <g className="raver-horn raver-horn-right">
              <path d="M72 28 Q75 18 78 9 Q69.5 14 62 22 Z" />
              <path d="M70 22 Q73.5 16.5 75.5 13" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          </g>
          <ellipse cx="46.5" cy="36" rx="2.6" ry="3.6" fill={SKIN} stroke={LINE} strokeWidth="1.5" />
          <ellipse cx="73.5" cy="36" rx="2.6" ry="3.6" fill={SKIN} stroke={LINE} strokeWidth="1.5" />
          <circle cx="46.8" cy="40.2" r="1.6" fill="none" stroke={CHROME} strokeWidth="1" />
          <circle cx="73.2" cy="40.2" r="1.6" fill="none" stroke={CHROME} strokeWidth="1" />
          {/* A squarer jaw than a plain circle. */}
          <path d="M46.5 33 Q46.5 21.5 60 21.5 Q73.5 21.5 73.5 33 Q73.5 43 66 47.5 Q60 49.5 54 47.5 Q46.5 43 46.5 33 Z" fill={SKIN} stroke={LINE} strokeWidth="2" />
          <path d="M66 46 Q71 42.5 72 37" fill="none" stroke={LINE} strokeWidth="0.9" opacity="0.35" />
          <path d="M50 24 Q60 19 70 24 Q62 22 56 25 Z" fill="#16a34a" stroke={LINE} strokeWidth="1.2" />
          {short ? (
            /* Wraparound shades with a neon glint. */
            <g>
              <path d="M46.6 31.5 L44.5 33.5 M73.4 31.5 L75.5 33.5" stroke={LINE} strokeWidth="1.8" strokeLinecap="round" />
              <path d="M46 30 Q60 26.5 74 30 L73.2 35 Q67 38.4 61 35.8 Q60 35 59 35.8 Q53 38.4 46.8 35 Z" fill={`url(#${id}-shades)`} stroke={LINE} strokeWidth="1.6" />
              <path d="M49 31.5 Q53 30 57 30.4 M63.5 30.4 Q67 30 70.5 31" fill="none" stroke="#ff4fd8" strokeWidth="1.1" strokeLinecap="round" opacity="0.9" />
            </g>
          ) : (
            /* Heavy-lidded eyes, lined dark, under low brows. */
            [54.5, 65.5].map((x, i) => {
              const wide = shiver !== 'none' || manic;
              const lid = wide ? 30.8 : 32.2;
              return (
                <g key={x}>
                  <path d={`M${x - 3.4} 33.6 Q${x} ${wide ? 37.2 : 36} ${x + 3.4} 33.6 L${x + 3.4} ${lid + 0.6} Q${x} ${lid - 0.4} ${x - 3.4} ${lid + 0.6} Z`} fill="#ffffff" />
                  <circle cx={manic ? x : x + (i ? 0.9 : 1.5)} cy="34.1" r={manic ? 0.9 : 1.35} fill={LINE} />
                  <path d={`M${x - 3.8} ${lid + 0.8} Q${x} ${lid - 0.8} ${x + 3.8} ${lid + 0.8}`} fill="none" stroke={LINE} strokeWidth="2.1" strokeLinecap="round" />
                  <path d={`M${x - 3.2} 34.3 Q${x} ${wide ? 37.6 : 36.4} ${x + 3.2} 34.3`} fill="none" stroke={LINE} strokeWidth="1.1" strokeLinecap="round" />
                  <path d={i ? `M${x + 3.6} ${lid + 0.8} L${x + 5.8} ${lid - 0.6}` : `M${x - 3.6} ${lid + 0.8} L${x - 5.8} ${lid - 0.6}`} stroke={LINE} strokeWidth="1.7" strokeLinecap="round" />
                  <path d={i ? `M${x - 3.4} ${wide ? 28 : 29.6} L${x + 3.8} ${wide ? 27.6 : 28.4}` : `M${x - 3.8} ${wide ? 27.6 : 28.4} L${x + 3.4} ${wide ? 28 : 29.6}`} stroke={LINE} strokeWidth="2" strokeLinecap="round" />
                </g>
              );
            })
          )}
          <path d="M60 36 Q61.6 38.6 59.6 39.4" fill="none" stroke={LINE} strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="61.2" cy="39.6" r="1.4" fill="none" stroke={CHROME_DARK} strokeWidth="1" />
          {antic === 'horns' ? (
            /* Mouth wide, tongue out. */
            <g>
              <path d="M54.5 42 Q60 41 65.5 42 Q64.5 47.5 60 47.8 Q55.5 47.5 54.5 42 Z" fill="#3a1424" stroke={LINE} strokeWidth="1.5" />
              <path d="M56.8 44.5 Q60 43.6 63.2 44.5 L62.8 50.5 Q60 53 57.2 50.5 Z" fill="#f2678e" stroke={LINE} strokeWidth="1.3" />
              <path d="M60 45 L60 50" stroke="#c94470" strokeWidth="0.8" />
            </g>
          ) : antic === 'whistle' ? (
            /* Cheeks puffed round a rave whistle, sound ringing out of it. */
            <g>
              <circle cx="52.2" cy="42.2" r="2.8" fill={SKIN} stroke={LINE} strokeWidth="1" opacity="0.95" />
              <circle cx="67.8" cy="42.2" r="2.8" fill={SKIN} stroke={LINE} strokeWidth="1" opacity="0.95" />
              <rect x="57.5" y="42.2" width="5" height="3" rx="1" fill={CHROME_DARK} stroke={LINE} strokeWidth="1.1" />
              <rect x="61.5" y="40.6" width="10" height="6.2" rx="3.1" fill={`url(#${id}-chrome)`} stroke={LINE} strokeWidth="1.3" />
              <circle cx="67.5" cy="43.7" r="1.3" fill={LINE} />
              <g className="raver-sound" fill="none" stroke={CREAM} strokeWidth="1.4" strokeLinecap="round">
                <path d="M75 39 Q78 43.7 75 48.4" />
                <path d="M79 36.5 Q83.5 43.7 79 50.9" />
              </g>
            </g>
          ) : manic ? (
            /* A Firestarter snarl. */
            <g>
              <path d="M54 43.4 Q57 41 60 42.4 Q63 41 66 43.4 L65.4 46.6 Q60 47.8 54.6 46.6 Z" fill="#ffffff" stroke={LINE} strokeWidth="1.5" />
              <path d="M56.2 42.2 L56.2 46.8 M58.4 41.9 L58.4 47.2 M60.6 42.3 L60.6 47.3 M62.8 41.9 L62.8 47.1 M54.3 45 L65.7 45" stroke={LINE} strokeWidth="0.7" />
            </g>
          ) : short ? (
            <g>
              <path d="M54 42.2 Q60 43.4 66.6 41.4 Q65 47.6 59.6 47.2 Q55 46.8 54 42.2 Z" fill="#ffffff" stroke={LINE} strokeWidth="1.5" />
              <path d="M54.6 44 L66 43.2" stroke={LINE} strokeWidth="0.7" opacity="0.6" />
            </g>
          ) : shiver === 'none' ? (
            /* A lopsided smirk. */
            <path d="M55.5 44 Q60 44.8 64 43 Q65.4 42.2 66 41" fill="none" stroke={LINE} strokeWidth="1.6" strokeLinecap="round" />
          ) : (
            <g>
              <rect x="54.5" y="42" width="11" height="4.2" rx="1.6" fill="#ffffff" stroke={LINE} strokeWidth="1.3" />
              <path d="M56.5 42 L56.5 46.2 M58.6 42 L58.6 46.2 M60.7 42 L60.7 46.2 M62.8 42 L62.8 46.2 M54.5 44.1 L65.5 44.1" stroke={LINE} strokeWidth="0.7" />
            </g>
          )}
          {/* Retro chrome headphones keep his ears warm. */}
          {wrapped && (
            <g stroke={LINE} strokeWidth="1.6">
              <path d="M46 34 Q46 16 60 16 Q74 16 74 34" fill="none" stroke={LINE} strokeWidth="4" />
              <path d="M46 34 Q46 16 60 16 Q74 16 74 34" fill="none" stroke={CHROME} strokeWidth="2" />
              <ellipse cx="46" cy="36" rx="4.6" ry="6" fill={PARKA} />
              <ellipse cx="74" cy="36" rx="4.6" ry="6" fill={PARKA} />
              <ellipse cx="45" cy="36" rx="2" ry="3.4" fill={`url(#${id}-chrome)`} strokeWidth="1" />
              <ellipse cx="75" cy="36" rx="2" ry="3.4" fill={`url(#${id}-chrome)`} strokeWidth="1" />
            </g>
          )}
        </g>

        {umbrella && <Umbrella />}
      </g>
      </g>

      {/* Breath clouds in the freezing cold. */}
      {wrapped && (
        <g className="raver-breath" fill="#ffffff">
          <circle cx="70" cy="46" r="2.5" />
          <circle cx="76" cy="42" r="3.5" />
          <circle cx="84" cy="37" r="4.5" />
        </g>
      )}
    </svg>
  );
}
