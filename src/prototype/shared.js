// PROTOTYPE - small pieces used by all three looks. Layout is never shared.
import React, { useEffect, useRef, useState } from 'react';
import { UNITS, bandOf, compass, dayName, hh } from './data';

// Wind Direction is where it blows FROM; the arrow points where the air is GOING.
export const Arrow = ({ dir, size = 14 }) => (
  <svg className="arrow" width={size} height={size} viewBox="-10 -10 20 20" aria-hidden="true">
    <path d="M0 -9 L6 7 L0 3 L-6 7 Z" fill="currentColor" transform={`rotate(${dir + 180})`} />
  </svg>
);

export const Units = ({ unit, setUnit }) => (
  <div className="units" role="group" aria-label="Wind units">
    {Object.keys(UNITS).map(u => (
      <button key={u} aria-pressed={u === unit} onClick={() => setUnit(u)}>{u}</button>
    ))}
  </div>
);

export const Search = () => (
  <input className="search" type="search" placeholder="Search for a place" aria-label="Search for a place" />
);

export const Credit = () => (
  <p className="credit">Sample data · Weather data by Open-Meteo (CC BY 4.0)</p>
);

export function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

const path = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

// mode: 'line' (A), 'ribbon' (B), 'bars' (C)
export function WindGraph({ hours, unit, mode, height = 240 }) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);
  const bleed = mode === 'ribbon';
  const m = { l: bleed ? 0 : 34, r: bleed ? 0 : 10, t: 26, b: 46 };
  const W = Math.max(width - m.l - m.r, 1);
  const H = height - m.t - m.b;
  const k = UNITS[unit];
  const nice = unit === 'm/s' ? 10 : 20; // round axis numbers in the chosen unit
  const top = Math.ceil(Math.max(...hours.map(h => h.gust)) * k / nice) * nice / k;
  const slot = W / hours.length;
  const x = i => m.l + slot * (i + 0.5);
  const y = v => m.t + H - (v / top) * H;
  const line = key => hours.map((h, i) => [x(i), y(h[key])]);
  const areaPath = `${path(line('speed'))}L${x(47)} ${y(0)}L${x(0)} ${y(0)}Z`;
  const labelEvery = slot * 3 >= 52 ? 3 : slot * 6 >= 52 ? 6 : 12;
  const h = hover == null ? null : hours[hover];
  const pick = e => {
    const px = e.clientX - ref.current.getBoundingClientRect().left;
    setHover(Math.min(hours.length - 1, Math.max(0, Math.floor((px - m.l) / slot))));
  };

  return (
    <div>
      <div className="legend">
        <span><i className="key-speed" />Wind Speed</span>
        <span><i className="key-gust" />Gust</span>
        <span className="muted">{unit}, next 48 hours</span>
      </div>
      <div className="graph" ref={ref} onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setHover(null)}>
        {width > 0 && (
          <svg width={width} height={height} role="img" aria-label="Wind Speed and Gust for the next 48 hours">
            {!bleed && [0, top / 2, top].map(v => (
              <g key={v}>
                <line className="grid" x1={m.l} x2={m.l + W} y1={y(v)} y2={y(v)} />
                <text className="tick" x={m.l - 6} y={y(v) + 4} textAnchor="end">{Math.round(v * k)}</text>
              </g>
            ))}

            {mode === 'line' && <path className="area" d={areaPath} />}
            {mode === 'line' && <path className="gust-line" d={path(line('gust'))} />}
            {bleed && <path className="ribbon" d={`${path(line('gust'))}${path(line('speed').reverse()).replace('M', 'L')}Z`} />}
            {bleed && <path className="area" d={areaPath} />}
            {mode !== 'bars' && <path className="speed-line" d={path(line('speed'))} />}
            {mode === 'bars' && hours.map((p, i) => {
              const w = Math.max(slot - 2, 1.5);
              return (
                <g key={i}>
                  <rect x={x(i) - w / 2} width={w} y={y(p.speed)} height={y(0) - y(p.speed)} rx={Math.min(2, w / 2)} fill={bandOf(p.speed).color} />
                  <rect className="gust-tick" x={x(i) - w / 2} width={w} y={y(p.gust) - 1} height="2" />
                </g>
              );
            })}

            <line className="now" x1={x(0)} x2={x(0)} y1={m.t - 6} y2={y(0)} />
            <text className="now-label" x={x(0) + 4} y={m.t - 10}>Now</text>
            {hours.map((p, i) => i > 0 && p.t.getHours() === 0 && (
              <g key={i}>
                <line className="midnight" x1={x(i)} x2={x(i)} y1={m.t} y2={y(0)} />
                {slot * i > 40 && <text className="tick" x={x(i) + 4} y={m.t - 10}>{dayName(p.t)}</text>}
              </g>
            ))}
            {hours.map((p, i) => i % 3 === 0 && (
              <path key={i} className="dir" d="M0 -6 L4 5 L0 2 L-4 5 Z" transform={`translate(${Math.max(x(i), 8)} ${y(0) + 13}) rotate(${p.dir + 180})`} />
            ))}
            {hours.map((p, i) => i % labelEvery === 0 && (
              <text key={i} className="tick" x={i ? x(i) : Math.max(x(0) - 4, 4)} y={height - 8} textAnchor={i ? 'middle' : 'start'}>{hh(p.t)}</text>
            ))}
            {h && (
              <g className="cross">
                <line x1={x(hover)} x2={x(hover)} y1={m.t} y2={y(0)} />
                <circle cx={x(hover)} cy={y(h.speed)} r="4.5" />
                <circle cx={x(hover)} cy={y(h.gust)} r="4.5" />
              </g>
            )}
          </svg>
        )}
        {h && (
          <div className="tip" style={{ left: Math.min(Math.max(x(hover), 90), width - 90) }}>
            <b>{dayName(h.t)} {hh(h.t)}</b>
            <span>Wind Speed <b>{Math.round(h.speed * k)} {unit}</b></span>
            <span>Gust <b>{Math.round(h.gust * k)} {unit}</b></span>
            <span>from {compass(h.dir)}, {bandOf(h.speed).name}</span>
          </div>
        )}
      </div>
    </div>
  );
}
