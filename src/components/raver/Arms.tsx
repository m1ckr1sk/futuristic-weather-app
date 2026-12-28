import type { AnticName } from '../../figure/antics';
import { CREAM, LINE, MITTEN, PARKA, PARKA_DARK, RED, SKIN, along, line, type Point } from './palette';
import type { Arm } from './poses';

interface ArmsProps {
  arms: [Arm, Arm];
  /** Which arms are doing the antic, left then right. */
  inAntic: [boolean, boolean];
  antic: AnticName | null;
  short: boolean;
  wrapped: boolean;
  umbrella: boolean;
}

/** Puffy sleeves, then fists, or mittens in the freezing cold. */
export function Arms({ arms, inAntic, antic, short, wrapped, umbrella }: ArmsProps) {
  return (
    <>
      {arms.map(([shoulder, elbow, hand], side) => (
        <g
          key={side}
          className={`raver-arm raver-arm-${side ? 'right' : 'left'}${umbrella && side ? ' holding' : ''}${inAntic[side] ? ` antic-arm antic-${antic}` : ''}`}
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
          {side === 0 && antic === 'glowstick' && <Glowstick hand={hand} />}
          <circle cx={hand[0]} cy={hand[1]} r={wrapped ? 4.8 : 3.6} fill={wrapped ? MITTEN : SKIN} stroke={LINE} strokeWidth="1.7" />
          {side === 0 && antic === 'horns' && <DevilHorns hand={hand} wrapped={wrapped} />}
        </g>
      ))}
    </>
  );
}

function Glowstick({ hand: [x, y] }: { hand: Point }) {
  const stick = `M${x + 2} ${y + 4} L${x - 4} ${y - 15}`;
  return (
    <g>
      <path d={stick} stroke={LINE} strokeWidth="5.6" />
      <path className="raver-glow" d={stick} stroke="#9dff5c" strokeWidth="3.4" />
    </g>
  );
}

/** Index and little finger up at the edges, the rest folded under the thumb. */
function DevilHorns({ hand: [x, y], wrapped }: { hand: Point; wrapped: boolean }) {
  const fingers = `M${x - 2.7} ${y - 2.4} L${x - 3.8} ${y - 9.6} M${x + 2.9} ${y - 2} L${x + 4.6} ${y - 8.2}`;
  const skin = wrapped ? MITTEN : SKIN;
  return (
    <g>
      <path d={fingers} stroke={LINE} strokeWidth="3.9" />
      <path d={fingers} stroke={skin} strokeWidth="2.1" />
      <path d={`M${x - 1.6} ${y - 3} Q${x + 0.1} ${y - 5.4} ${x + 1.8} ${y - 3}`} fill={skin} stroke={LINE} strokeWidth="1.2" />
      <path d={`M${x - 2.4} ${y + 0.6} L${x + 1.9} ${y + 0.2}`} stroke={LINE} strokeWidth="1" />
    </g>
  );
}
