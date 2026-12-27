import { useEffect, useId, useState } from 'react';
import { searchPlaces } from '../weather/openMeteo';
import type { Place } from '../weather/types';

const WAIT_MS = 300;

type Results = { status: 'idle' } | { status: 'done'; places: Place[] } | { status: 'failed' };

export function PlaceSearch({ onChoose }: { onChoose: (place: Place) => void }) {
  const id = useId();
  const [text, setText] = useState('');
  const [results, setResults] = useState<Results>({ status: 'idle' });
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const query = text.trim();

  useEffect(() => {
    if (query.length < 2) {
      setResults({ status: 'idle' });
      return;
    }
    let live = true;
    const timer = setTimeout(() => {
      searchPlaces(query).then(
        places => live && setResults({ status: 'done', places }),
        () => live && setResults({ status: 'failed' }),
      );
    }, WAIT_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [query]);

  const places = results.status === 'done' ? results.places : [];
  const showList = open && results.status !== 'idle';

  const choose = (place: Place) => {
    onChoose(place);
    setText('');
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && places.length) {
      e.preventDefault();
      setOpen(true);
      setActive(a => (a + 1) % places.length);
    } else if (e.key === 'ArrowUp' && places.length) {
      e.preventDefault();
      setActive(a => (a <= 0 ? places.length - 1 : a - 1));
    } else if (e.key === 'Enter') {
      const place = places[active] ?? (places.length === 1 ? places[0] : undefined);
      if (place) choose(place);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="place-search">
      <input
        type="search"
        role="combobox"
        aria-label="Search for a place"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-activedescendant={showList && active >= 0 ? `${id}-${active}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder="Search for a UK place"
        value={text}
        onChange={e => {
          setText(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      />
      <ul id={`${id}-list`} role="listbox" aria-label="Places" hidden={!showList}>
        {places.map((place, i) => (
          <li
            key={`${place.latitude},${place.longitude}`}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === active}
            // Choose on mousedown so the input's blur does not close the list first.
            onMouseDown={e => {
              e.preventDefault();
              choose(place);
            }}
          >
            {place.name}
            {place.region && <span className="place-region">, {place.region}</span>}
          </li>
        ))}
        {results.status === 'done' && !places.length && <li className="place-empty">No UK places match “{query}”</li>}
        {results.status === 'failed' && <li className="place-empty">Search isn’t working right now</li>}
      </ul>
    </div>
  );
}
