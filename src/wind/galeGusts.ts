import { windBand } from './wind';

/** A run of Forecast Hours whose Gust reaches Gale strength. */
export interface GaleGusts {
  /** Index of the first and last hour of the run. */
  first: number;
  last: number;
  /** When it starts, and when its last hour ends, as UK local times ('YYYY-MM-DDTHH:mm'). */
  from: string;
  to: string;
}

/** An hour later than a local 'YYYY-MM-DDTHH:mm' time, read as wall-clock time. */
const hourAfter = (time: string) => new Date(new Date(`${time}Z`).getTime() + 3_600_000).toISOString().slice(0, 16);

/** Each run of hours whose Gust is at Gale strength (39 mph or more, in whole numbers). */
export function galeGusts(hours: readonly { time: string; gust: number }[]): GaleGusts[] {
  const runs: GaleGusts[] = [];
  hours.forEach((h, i) => {
    if (windBand(h.gust).name !== 'Gale') return;
    const run = runs.at(-1);
    if (run && run.last === i - 1) run.last = i;
    else runs.push({ first: i, last: i, from: h.time, to: '' });
  });
  for (const run of runs) run.to = hours[run.last + 1]?.time ?? hourAfter(hours[run.last]!.time);
  return runs;
}
