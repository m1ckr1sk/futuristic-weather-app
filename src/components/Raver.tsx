import { useId } from 'react';
import { dressFor } from '../figure/dressFor';
import { hairInWind } from '../figure/hairInWind';

const INK = '#e8f1f5';
const HAIR = '#3ddc5c';
const SKIN = '#ecd6c4';
const RED = '#c8102e';
const BLUE = '#0a3161';
const DENIM = '#3a5583';
const COAT = '#5b6a3c';
const SCARF = '#e0a21b';

/** Shoulder, elbow and hand, left then right (as you look at him). */
type Arms = [[number, number], [number, number], [number, number]][];
const POSES: Record<'hug' | 'down' | 'rave', Arms> = {
  hug: [
    [[47, 57], [41, 77], [66, 72]],
    [[73, 57], [79, 77], [54, 72]],
  ],
  down: [
    [[47, 57], [42, 78], [41, 98]],
    [[73, 57], [78, 78], [79, 98]],
  ],
  rave: [
    [[47, 57], [35, 42], [30, 20]],
    [[73, 57], [89, 50], [101, 36]],
  ],
};

const UMBRELLA_ARM: Arms[number] = [[73, 57], [84, 75], [88, 60]];

/**
 * An umbrella drawn upright with its handle at 0,0, painted with an ant: black canopy,
 * outlined so it shows on a night sky.
 */
function Umbrella() {
  return (
    <g className="raver-umbrella" transform="translate(88 60) rotate(-10)">
      <path d="M0 -100 L0 -4 Q0 6 -7 4" fill="none" stroke="#c7ccd2" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M-44 -72 Q-40 -98 0 -100 Q40 -98 44 -72 Q33 -78 22 -72 Q11 -78 0 -72 Q-11 -78 -22 -72 Q-33 -78 -44 -72 Z"
        fill="#17191f"
        stroke={INK}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M0 -100 L-22 -72 M0 -100 L0 -72 M0 -100 L22 -72" stroke="#3a3e48" strokeWidth="0.9" />
      <path d="M0 -100 L0 -105" stroke="#c7ccd2" strokeWidth="2" strokeLinecap="round" />
      {/* The ant, walking across the canopy. */}
      <g transform="translate(-2 -86)" fill={HAIR} stroke={HAIR} strokeLinecap="round">
        <ellipse cx="9" cy="0" rx="5.5" ry="3.6" stroke="none" />
        <ellipse cx="1.5" cy="0" rx="2.8" ry="2" stroke="none" />
        <circle cx="-4.5" cy="-0.8" r="2.4" stroke="none" />
        <path d="M0 0 L-3 5 M1.5 0 L1.5 5.5 M3 0 L6 5 M0 0 L-3 -4.5 M1.5 0 L2 -5 M3 0 L6 -4.5" strokeWidth="0.9" fill="none" />
        <path d="M-6 -2.5 Q-9 -7 -12 -6.5 M-5 -3 Q-6 -8 -9 -9" strokeWidth="0.8" fill="none" />
      </g>
    </g>
  );
}

const line = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');

/**
 * A stick-figure raver with twin green hair spikes and a flag jumper, dressed for the
 * temperature: wrapped up and shivering in the cold, in shorts and dancing when it is warm.
 */
interface RaverProps {
  temperature: number;
  raining: boolean;
  /** mph; his hair bends and whips more as it strengthens. */
  windSpeed: number;
  /** Degrees the wind comes from; his hair bends the way it is going. */
  windDirection: number;
}

export function Raver({ temperature, raining, windSpeed, windDirection }: RaverProps) {
  const id = useId();
  const { outfit, shiver, umbrella, description } = dressFor(temperature, { raining });
  const hair = hairInWind(windSpeed, windDirection);
  const hairStyle = {
    '--lean': `${hair.lean}deg`,
    '--flutter': `${hair.flutter}deg`,
    '--flutter-time': `${hair.flutterSeconds}s`,
  } as React.CSSProperties;
  const wrapped = outfit === 'freezing';
  const pose = outfit === 'warm' ? 'rave' : outfit === 'mild' ? 'down' : 'hug';
  // With an umbrella his right hand holds the handle beside him.
  const arms = umbrella ? [POSES[pose][0]!, UMBRELLA_ARM] : POSES[pose];
  const sleeve = wrapped ? COAT : RED;
  const short = outfit === 'warm';
  const torsoBottom = short ? 92 : 98;

  return (
    <svg className={`raver raver-${outfit} shiver-${shiver}`} viewBox="0 -42 120 207" role="img" aria-label={description}>
      <defs>
        <clipPath id={`${id}-torso`}>
          <path d={`M47 52 Q60 48 73 52 L75 ${torsoBottom} L45 ${torsoBottom} Z`} />
        </clipPath>
      </defs>
      <g className="raver-body">
        {/* Legs: jeans, or shorts and bare legs. */}
        <g strokeLinecap="round" fill="none">
          {[[53, 48], [67, 72]].map(([hip, foot]) => (
            <g key={hip}>
              <path d={line([[hip!, 97], [foot!, 151]])} stroke={INK} strokeWidth={short ? 2.6 : 10} strokeOpacity={short ? 1 : 0.55} />
              {!short && <path d={line([[hip!, 97], [foot!, 151]])} stroke={DENIM} strokeWidth={7.5} />}
              <ellipse cx={foot! + (foot! < 60 ? -3 : 3)} cy={154} rx={6} ry={3} fill="#15171d" stroke={INK} strokeWidth={1.2} />
            </g>
          ))}
          {short && <path d="M45 90 L75 90 L78 117 L63 117 L60 102 L57 117 L42 117 Z" fill={DENIM} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />}
        </g>

        {/* The flag jumper (or T-shirt): stripes, with stars on blue in the corner. */}
        <g clipPath={`url(#${id}-torso)`}>
          <rect x="40" y="46" width="40" height="56" fill="#f4f4f4" />
          {[0, 2, 4, 6, 8].map(i => (
            <rect key={i} x="40" y={48 + i * 5.6} width="40" height="2.8" fill={RED} />
          ))}
          <rect x="44" y="48" width="16" height="19" fill={BLUE} />
          {[0, 1, 2].flatMap(r => [0, 1, 2].map(c => <circle key={`${r}${c}`} cx={48 + c * 4.5 + (r % 2) * 1.5} cy={53 + r * 4.5} r="0.9" fill="#fff" />))}
        </g>
        <path d={`M47 52 Q60 48 73 52 L75 ${torsoBottom} L45 ${torsoBottom} Z`} fill="none" stroke={INK} strokeWidth="1.4" />

        {/* The coat hangs open so the flag still shows. */}
        {wrapped && (
          <g fill={COAT} stroke={INK} strokeWidth="1.2">
            <path d="M46 52 L54 51 L52 100 L42 100 Z" />
            <path d="M74 52 L66 51 L68 100 L78 100 Z" />
          </g>
        )}

        {/* Arms: sleeves, then hands or mittens. */}
        {arms.map(([shoulder, elbow, hand], side) => (
          <g key={side} className={`raver-arm raver-arm-${side ? 'right' : 'left'}${umbrella && side ? ' holding' : ''}`} strokeLinecap="round" strokeLinejoin="round" fill="none">
            {short ? (
              <>
                <path d={line([shoulder, elbow, hand])} stroke={INK} strokeWidth="2.6" />
                <path d={line([shoulder, [shoulder[0] + (elbow[0] - shoulder[0]) * 0.4, shoulder[1] + (elbow[1] - shoulder[1]) * 0.4]])} stroke={RED} strokeWidth="8" />
              </>
            ) : (
              <>
                <path d={line([shoulder, elbow, hand])} stroke={INK} strokeWidth="9" strokeOpacity="0.55" />
                <path d={line([shoulder, elbow, hand])} stroke={sleeve} strokeWidth="6.5" />
              </>
            )}
            <circle cx={hand[0]} cy={hand[1]} r={wrapped ? 4.2 : 2.6} fill={wrapped ? SCARF : SKIN} stroke={wrapped ? INK : 'none'} strokeWidth="1" />
          </g>
        ))}

        {/* Scarf, with a tail that hangs down the front. */}
        {(outfit === 'cold' || wrapped) && (
          <g fill={SCARF} stroke={INK} strokeWidth="1">
            <rect x="49" y="46" width="22" height="8" rx="4" />
            <path d="M63 52 L69 52 L71 76 L64 76 Z" />
          </g>
        )}

        {/* Head: twin horns of green hair, heavy eyeliner and a nose ring. */}
        <g className="raver-head">
          {/* Each horn pivots at its root, bent over by the wind and whipping in it. */}
          <g className={`raver-hair${hair.flutter > 0 ? ' blowing' : ''}`} style={hairStyle} fill={HAIR} stroke="#178a33" strokeLinejoin="round">
            <g className="raver-horn raver-horn-left">
              <path d="M51 33 L37 4 L58 28 Z" strokeWidth="1.2" />
              <path d="M51 35 L46 26 L54 31 Z" strokeWidth="1" />
            </g>
            <g className="raver-horn raver-horn-right">
              <path d="M69 33 L83 4 L62 28 Z" strokeWidth="1.2" />
              <path d="M69 35 L74 26 L66 31 Z" strokeWidth="1" />
            </g>
          </g>
          <circle cx="60" cy="38" r="10.5" fill={SKIN} stroke={INK} strokeWidth="1.4" />
          <g fill="#111">
            <ellipse cx="56" cy="36.5" rx="2.1" ry="1.4" />
            <ellipse cx="64" cy="36.5" rx="2.1" ry="1.4" />
          </g>
          <path d="M52.5 35.4 L54 34.5 M67.5 35.4 L66 34.5" stroke="#111" strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="60.9" cy="41.8" r="1.3" fill="none" stroke="#c7ccd2" strokeWidth="0.8" />
          {shiver === 'none' ? (
            <path d={short ? 'M55.5 43.5 Q60 48 64.5 43.5' : 'M56.5 44.5 Q60 46 63.5 44.5'} fill="none" stroke="#111" strokeWidth="1.1" strokeLinecap="round" />
          ) : (
            <path d="M55.5 44.5 L57 43.5 L58.5 45 L60 43.5 L61.5 45 L63 43.5 L64.5 44.5" fill="none" stroke="#111" strokeWidth="0.9" strokeLinejoin="round" />
          )}
          {wrapped && (
            <g>
              <path d="M49 37 Q49 22 60 22 Q71 22 71 37" fill="none" stroke="#2a2d36" strokeWidth="2" />
              <circle cx="49" cy="38" r="4.4" fill={SCARF} stroke={INK} strokeWidth="1" />
              <circle cx="71" cy="38" r="4.4" fill={SCARF} stroke={INK} strokeWidth="1" />
            </g>
          )}
        </g>

        {umbrella && <Umbrella />}
      </g>

      {/* Breath clouds in the freezing cold. */}
      {wrapped && (
        <g className="raver-breath" fill={INK}>
          <circle cx="70" cy="45" r="2.5" />
          <circle cx="76" cy="41" r="3.5" />
          <circle cx="84" cy="36" r="4.5" />
        </g>
      )}
    </svg>
  );
}
