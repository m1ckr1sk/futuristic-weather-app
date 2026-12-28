import { useEffect, useId, useRef, useState } from 'react';
import { compassPoint, convertWind, formatWind, windBand, type WindUnit } from '../wind/wind';
import { galeGusts, type GaleGusts } from '../wind/galeGusts';
import type { ForecastHour } from '../weather/types';
import { dayName, hourLabel } from './time';

const HEIGHT = 266;
const M = { top: 26, bottom: 92 };
/** A thin strip under the direction arrows, denser as Cloud Cover rises. */
const CLOUD_ROW = { gap: 24, height: 10 };
/** The rain row sits under the cloud strip; its bars fill it at this rate or above. */
const RAIN_ROW = { gap: 39, height: 24, fullMmPerHour: 4 };

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => entry && setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/** "Fri 20:00–23:00", or "Sat 22:00–Sun 02:00" when it runs past midnight. */
function spanLabel({ from, to }: GaleGusts) {
  const sameDay = to.slice(0, 10) === from.slice(0, 10) || to.endsWith('T00:00');
  return `${dayName(from)} ${hourLabel(from)}–${sameDay ? '' : `${dayName(to)} `}${hourLabel(to)}`;
}

const toPath = (points: [number, number][]) =>
  points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

/** Wind Speed and Gust for the coming Forecast Hours, coloured hour by hour by Wind Band. */
export function WindGraph({ hours, unit }: { hours: ForecastHour[]; unit: WindUnit }) {
  const id = useId();
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  if (!hours.length) return null;

  const plotH = HEIGHT - M.top - M.bottom;
  const slot = width / hours.length;
  const step = unit === 'm/s' ? 10 : 20; // round top value in the chosen unit
  const peak = convertWind(Math.max(...hours.map(h => h.gust)), unit);
  const topMph = (Math.max(1, Math.ceil(peak / step)) * step) / convertWind(1, unit); // never 0, even on a still day
  const x = (i: number) => slot * (i + 0.5);
  const y = (mph: number) => M.top + plotH - (mph / topMph) * plotH;
  const base = y(0);
  const speedLine = hours.map((h, i): [number, number] => [x(i), y(h.windSpeed)]);
  const gustLine = hours.map((h, i): [number, number] => [x(i), y(h.gust)]);
  const last = hours.length - 1;
  const labelEvery = slot * 3 >= 52 ? 3 : slot * 6 >= 52 ? 6 : 12;
  const hovered = hover === null ? null : hours[hover];
  const rainTop = base + RAIN_ROW.gap;
  const rainMax = Math.max(RAIN_ROW.fullMmPerHour, ...hours.map(h => h.rainRate));
  const dry = hours.every(h => h.rainRate <= 0);
  const gales = galeGusts(hours);

  // Hard colour stops wherever the Wind Band changes between hours.
  const stops = hours.flatMap((h, i) => {
    const color = windBand(h.windSpeed).color;
    const from = i === 0 ? 0 : (x(i - 1) + x(i)) / 2;
    const to = i === last ? width : (x(i) + x(i + 1)) / 2;
    return [
      <stop key={`${i}a`} offset={from / width} stopColor={color} />,
      <stop key={`${i}b`} offset={to / width} stopColor={color} />,
    ];
  });

  const pick = (e: React.PointerEvent) => {
    const left = ref.current?.getBoundingClientRect().left ?? 0;
    setHover(Math.min(last, Math.max(0, Math.floor((e.clientX - left) / slot))));
  };

  return (
    <figure className="wind-graph">
      <figcaption className="legend">
        <span><i className="key-speed" />Wind Speed</span>
        <span><i className="key-gust" />Gust</span>
        <span><i className="key-cloud" />Cloud</span>
        <span><i className="key-rain" />Rain</span>
        <span className="muted">{unit}, next {hours.length} hours</span>
        {gales.length > 0 && (
          <span className="gale-note">
            <i className="key-gale" />
            Gusts at Gale strength {gales.map(spanLabel).join(', ')}
          </span>
        )}
      </figcaption>
      <div className="plot" ref={ref} onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setHover(null)}>
        {width > 0 && (
          <svg width={width} height={HEIGHT} role="img" aria-label={`Wind Speed and Gust for the next ${hours.length} hours`}>
            <defs>
              <linearGradient id={`${id}-band`} gradientUnits="userSpaceOnUse" x1="0" x2={width} y1="0" y2="0">
                {stops}
              </linearGradient>
            </defs>
            {gales.map(g => (
              <rect key={g.from} className="gale-gust" x={slot * g.first} width={slot * (g.last - g.first + 1)} y={M.top} height={plotH} />
            ))}
            <path className="gust-ribbon" d={`${toPath(gustLine)}${toPath([...speedLine].reverse()).replace('M', 'L')}Z`} />
            <path className="speed-area" fill={`url(#${id}-band)`} d={`${toPath(speedLine)}L${x(last)} ${base}L${x(0)} ${base}Z`} />
            <path className="speed-line" stroke={`url(#${id}-band)`} d={toPath(speedLine)} />
            <text className="tick" x={width - 6} y={y(topMph) - 4} textAnchor="end">{formatWind(topMph, unit)}</text>
            <line className="grid" x1="0" x2={width} y1={y(topMph)} y2={y(topMph)} />

            <line className="now" x1={x(0)} x2={x(0)} y1={M.top - 6} y2={base} />
            <text className="now-label" x={x(0) + 4} y={M.top - 10}>Now</text>
            {hours.map((h, i) =>
              i > 0 && h.time.endsWith('T00:00') ? (
                <g key={h.time}>
                  <line className="midnight" x1={x(i)} x2={x(i)} y1={M.top} y2={base} />
                  {x(i) > 44 && <text className="tick" x={x(i) + 4} y={M.top - 10}>{dayName(h.time)}</text>}
                </g>
              ) : null,
            )}
            {hours.map((h, i) =>
              i % 3 === 0 ? (
                <path
                  key={h.time}
                  className="direction"
                  d="M0 -6 L4 5 L0 2 L-4 5 Z"
                  transform={`translate(${Math.max(x(i), 8)} ${base + 13}) rotate(${h.windDirection + 180})`}
                />
              ) : null,
            )}
            {hours.map((h, i) => (
              <rect
                key={h.time}
                className="cloud-cell"
                x={slot * i}
                width={slot + 0.5}
                y={base + CLOUD_ROW.gap}
                height={CLOUD_ROW.height}
                fillOpacity={0.05 + (Math.min(Math.max(h.cloudCover, 0), 100) / 100) * 0.75}
              />
            ))}
            <line className="rain-base" x1="0" x2={width} y1={rainTop + RAIN_ROW.height} y2={rainTop + RAIN_ROW.height} />
            {dry ? (
              <text className="tick" x={width / 2} y={rainTop + RAIN_ROW.height - 7} textAnchor="middle">No rain expected</text>
            ) : (
              hours.map((h, i) => {
                if (h.rainRate <= 0) return null;
                const barH = Math.max(2, (Math.sqrt(h.rainRate) / Math.sqrt(rainMax)) * RAIN_ROW.height);
                const barW = Math.max(slot - 2, 1.5);
                return (
                  <rect
                    key={h.time}
                    className="rain-bar"
                    x={x(i) - barW / 2}
                    width={barW}
                    y={rainTop + RAIN_ROW.height - barH}
                    height={barH}
                    rx={Math.min(1.5, barW / 2)}
                  />
                );
              })
            )}
            {hours.map((h, i) =>
              i % labelEvery === 0 ? (
                <text key={h.time} className="tick" x={i ? x(i) : 4} y={HEIGHT - 8} textAnchor={i ? 'middle' : 'start'}>
                  {hourLabel(h.time)}
                </text>
              ) : null,
            )}
            {hovered && hover !== null && (
              <g className="crosshair">
                <line x1={x(hover)} x2={x(hover)} y1={M.top} y2={base} />
                <circle cx={x(hover)} cy={y(hovered.windSpeed)} r="4.5" />
                <circle cx={x(hover)} cy={y(hovered.gust)} r="4.5" />
              </g>
            )}
          </svg>
        )}
        {hovered && hover !== null && (
          <div className="tooltip" style={{ left: Math.min(Math.max(x(hover), 95), width - 95) }}>
            <b>{dayName(hovered.time)} {hourLabel(hovered.time)}</b>
            <span>Wind Speed <b>{formatWind(hovered.windSpeed, unit)} {unit}</b></span>
            <span>Gust <b>{formatWind(hovered.gust, unit)} {unit}</b></span>
            <span>Cloud <b>{Math.round(hovered.cloudCover)}%</b></span>
            {hovered.rainRate > 0 && <span>Rain <b>{hovered.rainRate.toFixed(1)} mm/h</b></span>}
            <span>from {compassPoint(hovered.windDirection)}, {windBand(hovered.windSpeed).name}</span>
          </div>
        )}
      </div>
    </figure>
  );
}
