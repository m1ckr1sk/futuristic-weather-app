import { useState } from 'react';
import { placeAt } from '../weather/myLocation';
import type { Place } from '../weather/types';

type State = { status: 'idle' } | { status: 'finding' } | { status: 'problem'; message: string };

const OUTSIDE_UK = 'You’re outside the UK, so the forecast is for a UK Place only.';
const REFUSED = 'Location access is turned off for this site.';
const NOT_FOUND = 'Couldn’t find your location.';

/** A button that makes the browser's location the Place, if it is in the UK. */
export function MyLocation({ onChoose }: { onChoose: (place: Place) => void }) {
  const [state, setState] = useState<State>({ status: 'idle' });
  if (!('geolocation' in navigator)) return null;

  const find = () => {
    setState({ status: 'finding' });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const place = placeAt(coords.latitude, coords.longitude);
        if (place) {
          setState({ status: 'idle' });
          onChoose(place);
        } else setState({ status: 'problem', message: OUTSIDE_UK });
      },
      error => setState({ status: 'problem', message: error.code === error.PERMISSION_DENIED ? REFUSED : NOT_FOUND }),
      { timeout: 15_000, maximumAge: 10 * 60_000 },
    );
  };

  return (
    <div className="my-location">
      <button type="button" onClick={find} disabled={state.status === 'finding'}>
        {state.status === 'finding' ? 'Finding you…' : 'Use my location'}
      </button>
      {state.status === 'problem' && (
        <p className="problem" role="alert">
          <span>{state.message}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setState({ status: 'idle' })}>
            ×
          </button>
        </p>
      )}
    </div>
  );
}
