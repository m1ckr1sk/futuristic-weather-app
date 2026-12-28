import { useEffect, useRef, useState } from 'react';
import { ANTICS, anticGap, nextAntic, type AnticName } from './antics';

/** Seconds after the page opens before his first antic. */
const FIRST_WAIT = { shortest: 4, longest: 8 };

/**
 * The antic the raver is doing right now, or null between them, favouring the glowstick
 * at night. None for people who
 * prefer reduced motion. While developing, ?antic=<name> holds one antic on screen,
 * and ?antic=none holds him without any.
 */
export function useAntic({ night = false } = {}): AnticName | null {
  const [antic, setAntic] = useState<AnticName | null>(null);
  // Read when choosing, so nightfall changes the odds without restarting the timers.
  const isNight = useRef(night);
  isNight.current = night;

  useEffect(() => {
    if (import.meta.env.DEV) {
      const held = new URLSearchParams(window.location.search).get('antic');
      const found = ANTICS.find(a => a.name === held);
      if (found) {
        setAntic(found.name);
        return;
      }
      if (held === 'none') return;
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let timer = 0;
    let last: AnticName | null = null;
    const waitThenStart = (seconds: number) => {
      timer = window.setTimeout(start, seconds * 1000);
    };
    const start = () => {
      const next = nextAntic(last, Math.random, { night: isNight.current });
      last = next.name;
      setAntic(next.name);
      timer = window.setTimeout(() => {
        setAntic(null);
        waitThenStart(anticGap());
      }, next.seconds * 1000);
    };
    waitThenStart(FIRST_WAIT.shortest + Math.random() * (FIRST_WAIT.longest - FIRST_WAIT.shortest));
    return () => window.clearTimeout(timer);
  }, []);

  return antic;
}
