import { projectUk } from '../map/projection';
import { UK_OUTLINE, UK_VIEW_BOX } from '../map/ukOutline';
import type { Place } from '../weather/types';

/** A UK outline with a pin on the chosen Place. Shows where it is; it is not a control. */
export function UkMap({ place, className = '' }: { place: Place; className?: string }) {
  const { x, y } = projectUk(place.latitude, place.longitude);
  return (
    <svg className={`uk-map ${className}`} viewBox={UK_VIEW_BOX} role="img" aria-label={`Map of the UK with ${place.name} marked`}>
      <path className="uk-land" d={UK_OUTLINE} />
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
        <circle className="pin-pulse" r="6" />
        <circle className="pin-ring" r="7" />
        <circle className="pin-dot" r="3.2" />
      </g>
    </svg>
  );
}
