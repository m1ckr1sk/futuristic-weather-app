// PROTOTYPE look A: one round instrument is the hero; everything else orbits it.
import React from 'react';
import { UNITS, bandOf, compass, dayName } from './data';
import { Arrow, Credit, Search, Units, WindGraph } from './shared';

const polar = (r, deg) => [r * Math.sin(deg * Math.PI / 180), -r * Math.cos(deg * Math.PI / 180)];
const arc = (r, a, b) => {
  const [x1, y1] = polar(r, a), [x2, y2] = polar(r, b);
  return `M${x1} ${y1}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};
const MAX_MPH = 80;
const angle = mph => -130 + 260 * Math.min(mph / MAX_MPH, 1);

export default function VariantA({ data, unit, setUnit }) {
  const { now, days } = data, k = UNITS[unit], band = bandOf(now.speed);
  const [gx, gy] = polar(122, angle(now.gust));
  return (
    <main className="look a">
      <header>
        <div><h1>{data.place}</h1><p className="muted">{data.region}</p></div>
        <Search /><Units unit={unit} setUnit={setUnit} />
      </header>

      <section className="a-hero">
        <dl className="a-side">
          <div><dt>Conditions</dt><dd>{data.sky}</dd></div>
          <div><dt>Temperature</dt><dd>{data.temp}°C</dd></div>
          <div><dt>Updated</dt><dd>2 min ago</dd></div>
        </dl>

        <svg className="a-dial" viewBox="-200 -200 400 400" role="img"
          aria-label={`Wind Speed ${Math.round(now.speed * k)} ${unit}, gusting ${Math.round(now.gust * k)}, from ${compass(now.dir)}, ${band.name}`}>
          <circle className="ring" r="178" />
          {Array.from({ length: 72 }, (_, i) => {
            const [x1, y1] = polar(178, i * 5), [x2, y2] = polar(i % 9 ? 172 : 164, i * 5);
            return <line key={i} className="ring-tick" x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
          {['N', 'E', 'S', 'W'].map((c, i) => {
            const [x, y] = polar(149, i * 90);
            return <text key={c} className="cardinal" x={x} y={y + 5} textAnchor="middle">{c}</text>;
          })}
          <g className="a-needle" transform={`rotate(${now.dir + 180})`}>
            <path d="M0 -196 L11 -164 L0 -171 L-11 -164 Z" />
            <path className="tail" d="M-6 180 L0 172 L6 180 M-6 190 L0 182 L6 190" />
          </g>
          <path className="track" d={arc(122, -130, 130)} />
          <path className="fill" d={arc(122, -130, angle(now.speed))} />
          <circle className="gust-dot" cx={gx} cy={gy} r="7" />
          <text className="a-band" y="-52" textAnchor="middle">{band.name}</text>
          <text className="a-num" y="28" textAnchor="middle">{Math.round(now.speed * k)}</text>
          <text className="a-unit" y="58" textAnchor="middle">{unit}</text>
        </svg>

        <dl className="a-side right">
          <div><dt><i className="dot" />Gust</dt><dd>{Math.round(now.gust * k)} {unit}</dd></div>
          <div><dt>Wind Direction</dt><dd><Arrow dir={now.dir} size={18} /> from {compass(now.dir)}</dd></div>
          <div><dt>Wind Band</dt><dd>{band.name}</dd></div>
        </dl>
      </section>

      <section className="panel"><WindGraph hours={data.hours} unit={unit} mode="line" /></section>

      <section className="a-days" aria-label="Daily Peaks">
        {days.map((d, i) => (
          <div key={i} style={{ '--band': bandOf(d.speed).color }}>
            <span>{i ? dayName(d.t) : 'Today'}</span>
            <b>{Math.round(d.speed * k)}</b>
            <small>gust {Math.round(d.gust * k)}</small>
            <em>{bandOf(d.speed).name}</em>
          </div>
        ))}
      </section>
      <Credit />
    </main>
  );
}
