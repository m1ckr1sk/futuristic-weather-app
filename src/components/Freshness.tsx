import { useEffect, useState } from 'react';

function useNow(everyMs: number) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(timer);
  }, [everyMs]);
  return now;
}

export function ago(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} hour${hours === 1 ? '' : 's'} ago`;
}

/** "Updated 3 min ago", or a warning when the latest refresh failed. */
export function Freshness({ updatedAt, failed, onRetry }: { updatedAt: number; failed: boolean; onRetry: () => void }) {
  const age = ago(useNow(30_000) - updatedAt);
  if (!failed) return <span className="freshness">Updated {age}</span>;
  return (
    <span className="freshness stale" role="alert">
      Couldn’t refresh. Showing the forecast from {age}.{' '}
      <button type="button" onClick={onRetry}>Retry</button>
    </span>
  );
}
