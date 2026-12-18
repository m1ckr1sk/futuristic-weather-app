// PROTOTYPE look B: the whole screen is the wind. No panels, no dial.
import React, { useEffect, useRef } from 'react';
import { UNITS, bandOf, compass, dayName } from './data';
import { Arrow, Credit, Search, Units, WindGraph } from './shared';

function Flow({ dir, speed, color }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const a = (dir + 180) * Math.PI / 180, vx = Math.sin(a), vy = -Math.cos(a);
    const v = 0.6 + speed / 7, len = 18 + speed * 2.4;
    let w, h, ps, raf;
    const size = () => {
      w = c.width = c.clientWidth;
      h = c.height = c.clientHeight;
      ps = Array.from({ length: Math.round(w * h / 6500) }, () => ({
        x: Math.random() * w, y: Math.random() * h, z: 0.35 + Math.random() * 0.65, p: Math.random() * 6.3,
      }));
    };
    const draw = () => {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = color;
      for (const p of ps) {
        p.p += 0.02;
        const sway = Math.sin(p.p) * 0.35, L = len * p.z;
        p.x += (vx - vy * sway) * v * p.z;
        p.y += (vy + vx * sway) * v * p.z;
        if (p.x < -L) p.x = w + L; else if (p.x > w + L) p.x = -L;
        if (p.y < -L) p.y = h + L; else if (p.y > h + L) p.y = -L;
        g.globalAlpha = p.z * 0.5;
        g.lineWidth = p.z * 1.6;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - vx * L, p.y - vy * L);
        g.stroke();
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    const resize = () => { size(); if (still) draw(); };
    size();
    draw();
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [dir, speed, color]);
  return <canvas ref={ref} className="b-flow" aria-hidden="true" />;
}

export default function VariantB({ data, unit, setUnit }) {
  const { now, days } = data, k = UNITS[unit], band = bandOf(now.speed);
  return (
    <main className="look b">
      <Flow dir={now.dir} speed={now.speed} color={band.color} />
      <header><Search /><Units unit={unit} setUnit={setUnit} /></header>

      <section className="b-hero">
        <h1 className="b-place">{data.place} <span>{data.sky}, {data.temp}°C, updated 2 min ago</span></h1>
        <p className="b-num">{Math.round(now.speed * k)}<sub>{unit}</sub></p>
        <p className="b-line">
          <i className="swatch" />{band.name}, gusting <b>{Math.round(now.gust * k)}</b>, <Arrow dir={now.dir} size={26} /> from <b>{compass(now.dir)}</b>
        </p>
      </section>

      <section className="b-base">
        <WindGraph hours={data.hours} unit={unit} mode="ribbon" height={220} />
        <ol className="b-days" aria-label="Daily Peaks">
          {days.map((d, i) => (
            <li key={i}>
              <span>{i ? dayName(d.t) : 'Today'}</span>
              <b>{Math.round(d.speed * k)}<small> / {Math.round(d.gust * k)}</small></b>
              <em><i className="swatch" style={{ background: bandOf(d.speed).color }} />{bandOf(d.speed).name}</em>
            </li>
          ))}
        </ol>
        <p className="b-note muted">Daily Peak: Wind Speed / Gust</p>
        <Credit />
      </section>
    </main>
  );
}
