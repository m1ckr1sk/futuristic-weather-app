import { useId } from 'react';
import { dressFor } from '../figure/dressFor';
import { hairInWind } from '../figure/hairInWind';
import { useAntic } from '../figure/useAntic';
import { Arms } from './raver/Arms';
import { Head } from './raver/Head';
import { Legs } from './raver/Legs';
import { CHROME, CHROME_DARK, type Fills } from './raver/palette';
import { armsFor } from './raver/poses';
import { FlagTop, Parka, Scarf, TORSO } from './raver/Torso';
import { Umbrella } from './raver/Umbrella';

interface RaverProps {
  temperature: number;
  raining: boolean;
  /** mph; his hair bends and whips more as it strengthens. */
  windSpeed: number;
  /** Degrees the wind comes from; his hair bends the way it is going. */
  windDirection: number;
  /** Snow is falling: he wears a woolly hat. */
  snowing: boolean;
  /** After dark he waves the glowstick more. */
  night: boolean;
}

/**
 * A retro-futurist cartoon raver with twin green hair horns and a flag jumper, dressed for
 * the temperature: wrapped up and shivering in the cold, in shorts and dancing when warm,
 * under an ant umbrella in the rain, with his hair blown about by the wind.
 */
export function Raver({ temperature, raining, windSpeed, windDirection, snowing, night }: RaverProps) {
  const id = useId();
  const antic = useAntic({ night });
  const { outfit, shiver, umbrella, insideOut, hat, description } = dressFor(temperature, { raining, snowing, windSpeed });
  const hair = hairInWind(windSpeed, windDirection);
  const wrapped = outfit === 'freezing';
  const short = outfit === 'warm';
  const { arms, inAntic } = armsFor(outfit, !!umbrella, antic);
  const fills: Fills = { hair: `url(#${id}-hair)`, shades: `url(#${id}-shades)`, chrome: `url(#${id}-chrome)` };

  return (
    <svg className={`raver raver-${outfit} shiver-${shiver}${antic ? ` antic-${antic}` : ''}`} viewBox="0 -42 120 207" role="img" aria-label={description}>
      <defs>
        <clipPath id={`${id}-torso`}>
          <path d={TORSO} />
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
          <Legs short={short} fills={fills} />
          <FlagTop short={short} clip={`url(#${id}-torso)`} />
          {wrapped && <Parka />}
          <Arms arms={arms} inAntic={inAntic} antic={antic} short={short} wrapped={wrapped} umbrella={!!umbrella} />
          {(outfit === 'cold' || wrapped) && <Scarf />}
          <Head hair={hair} shiver={shiver} antic={antic} short={short} wrapped={wrapped} hat={hat} fills={fills} />
          {umbrella && <Umbrella insideOut={insideOut} />}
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
