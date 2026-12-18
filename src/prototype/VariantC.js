// PROTOTYPE look C: flight deck. Sliding tapes frame a forecast that dominates.
import React from 'react';
import { UNITS, bandOf, compass, dayName } from './data';
import { Arrow, Credit, Search, Units, WindGraph, useWidth } from './shared';

const NAMES = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };

function DirectionTape({ dir }) {
  const [ref, width] = useWidth();
  const px = 4.2, first = Math.ceil((dir - width / 2 / px) / 5) * 5;
  const marks = Array.from({ length: Math.ceil(width / px / 5) }, (_, i) => first + i * 5);
  return (
    <div className="c-direction" ref={ref}>
      <svg width={width} height="58" role="img" aria-label={`Wind from ${compass(dir)}, ${Math.round(dir)} degrees`}>
        {marks.map(d => {
          const x = width / 2 + (d - dir) * px, n = ((d % 360) + 360) % 360;
          return (
            <g key={d}>
              <line x1={x} x2={x} y1="58" y2={n % 15 ? 52 : 46} />
              {n % 45 === 0 && <text x={x} y="30" textAnchor="middle">{NAMES[n]}</text>}
            </g>
          );
        })}
      </svg>
      <div className="c-bug"><Arrow dir={dir} size={16} /> from {compass(dir)} {Math.round(dir)}°</div>
    </div>
  );
}

function SpeedTape({ speed, gust, unit }) {
  const k = UNITS[unit], H = 380, s = speed * k, g = gust * k;
  const px = 7 / k, y = v => H / 2 - (v - s) * px;
  const step = unit === 'm/s' ? 1 : 2;
  const n = Math.ceil(H / px / step) + 2, first = Math.floor((s - H / 2 / px) / step) * step;
  const gy = Math.max(y(g), 18);
  return (
    <div className="c-tape">
      <svg width="118" height={H} role="img" aria-label={`Wind Speed ${Math.round(s)}, Gust ${Math.round(g)} ${unit}`}>
        {Array.from({ length: n }, (_, i) => first + i * step).filter(v => v >= 0).map(v => (
          <g key={v}>
            <line x1="104" x2={(v / step) % 5 ? 112 : 118} y1={y(v)} y2={y(v)} />
            {(v / step) % 5 === 0 && Math.abs(y(v) - H / 2) > 48 && Math.abs(y(v) - gy) > 24 && y(v) > 12 && y(v) < H - 8 &&
              <text x="96" y={y(v) + 5} textAnchor="end">{v}</text>}
          </g>
        ))}
        <line className="c-span" x1="112" x2="112" y1={y(s)} y2={gy} />
        <g className="c-gust" transform={`translate(0 ${gy})`}>
          <rect x="1" y="-15" width="97" height="30" /><path d="M98 -7 L110 0 L98 7 Z" />
          <text x="49" y="5" textAnchor="middle">Gust {Math.round(g)}</text>
        </g>
      </svg>
      <div className="c-speed"><b>{Math.round(s)}</b><span>{unit}</span></div>
    </div>
  );
}

export default function VariantC({ data, unit, setUnit }) {
  const { now, days } = data, k = UNITS[unit], band = bandOf(now.speed);
  const max = Math.max(...days.map(d => d.gust));
  return (
    <main className="look c">
      <header>
        <h1>{data.place}</h1>
        <p>{data.sky}, {data.temp}°C, updated 2 min ago</p>
        <Search /><Units unit={unit} setUnit={setUnit} />
      </header>
      <DirectionTape dir={now.dir} />
      <div className="c-deck">
        <SpeedTape speed={now.speed} gust={now.gust} unit={unit} />
        <section className="c-main">
          <p className="c-status"><i className="swatch" />{band.name}</p>
          <WindGraph hours={data.hours} unit={unit} mode="bars" height={340} />
        </section>
        <section className="c-days">
          <h2>Daily Peak, {unit}</h2>
          {days.map((d, i) => (
            <div key={i}>
              <span>{i ? dayName(d.t) : 'Today'}</span>
              <div className="c-bar">
                <i style={{ width: `${d.speed / max * 100}%`, background: bandOf(d.speed).color }} />
                <u style={{ left: `calc(${d.gust / max * 100}% - 2px)` }} />
              </div>
              <b>{Math.round(d.speed * k)}<small> G{Math.round(d.gust * k)}</small></b>
              <em>{bandOf(d.speed).name}</em>
            </div>
          ))}
        </section>
      </div>
      <Credit />
    </main>
  );
}
