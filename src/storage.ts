import { useEffect, useState } from 'react';

/** State kept in localStorage, so it survives reloads. Falls back to the default if missing or unreadable. */
export function useStored<T>(key: string, fallback: T, isValid: (value: unknown) => value is T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      const parsed: unknown = raw === null ? undefined : JSON.parse(raw);
      return isValid(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Private browsing or full storage: keep working without remembering.
    }
  }, [key, value]);
  return [value, setValue] as const;
}
