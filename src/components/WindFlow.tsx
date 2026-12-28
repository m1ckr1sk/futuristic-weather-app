import { useEffect, useRef } from 'react';

interface WindFlowProps {
  windDirection: number;
  windSpeed: number;
  color: string;
  /** mm/h; 0 draws no rain or snow. */
  rainRate: number;
  snowing: boolean;
  /** Cloud Cover, 0–100 %; 0 draws a clear sky. */
  cloudCover: number;
  /** 0 at night to 1 in full day; streaks are lightened against a day sky. */
  daylight: number;
}

const RAIN_COLOR = 'rgb(205, 228, 255)';
/** Sharper on high-resolution screens, but no more than 2 canvas pixels per CSS pixel, to keep it fast. */
const MOST_PIXELS_PER_PX = 2;
const CLOUD_COLOR = '214, 222, 232';

/** The colour mixed toward white by the given share, so it stands out on a blue sky. */
function lighten(hex: string, share: number): string {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const mix = (c: number) => Math.round(c + (255 - c) * share);
  return `rgb(${mix(r!)}, ${mix(g!)}, ${mix(b!)})`;
}

/** One soft round puff, drawn once and stamped many times. */
function makePuff(): HTMLCanvasElement | null {
  const puff = document.createElement('canvas');
  puff.width = puff.height = 128;
  const g = puff.getContext('2d');
  if (!g) return null;
  const shade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  shade.addColorStop(0, `rgba(${CLOUD_COLOR}, 1)`);
  shade.addColorStop(0.45, `rgba(${CLOUD_COLOR}, 0.55)`);
  shade.addColorStop(1, `rgba(${CLOUD_COLOR}, 0)`);
  g.fillStyle = shade;
  g.fillRect(0, 0, 128, 128);
  return puff;
}

/**
 * The whole-screen scene. Soft clouds, more and thicker as Cloud Cover rises, drift
 * slowly with the wind behind everything else. Streaks drift the way the wind is going, faster and longer
 * as it strengthens. Rain falls through them, denser and faster as Rain Rate rises,
 * and is blown sideways by the wind; snow drifts down slowly. Decorative: hidden from
 * assistive technology, and drawn once without motion when the user prefers reduced motion.
 */
export function WindFlow({ windDirection, windSpeed, color, rainRate, snowing, cloudCover, daylight }: WindFlowProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    // Wind, seen from above: the streaks move along the direction the air is going.
    const going = ((windDirection + 180) * Math.PI) / 180;
    const vx = Math.sin(going);
    const vy = -Math.cos(going);
    const windPx = 0.6 + windSpeed / 7;
    const streakLength = 18 + Math.min(windSpeed, 70) * 2.4;

    // Rain, seen from the side: it falls down the screen and the wind pushes it across.
    const rate = Math.min(rainRate, 40);
    const fall = snowing ? 0.8 + Math.sqrt(rate) * 0.4 : 7 + Math.sqrt(rate) * 2.2;
    const drift = vx * windPx * (snowing ? 0.9 : 1.4);
    const dropLength = 8 + Math.sqrt(rate) * 5;
    const density = rate > 0 ? Math.min(2.6, 0.18 + Math.sqrt(rate / 2.5) * 0.7) : 0;

    // Cloud, seen from above like the streaks, higher up so it drifts more slowly.
    const cover = Math.min(Math.max(cloudCover, 0), 100) / 100;
    const cloudPx = windPx * 0.3;
    // A day sky is already greyed by cloud, so the puffs are fainter on it.
    const puffAlpha = (0.08 + cover * 0.05) * (1 - daylight * 0.35);
    const puff = cover > 0 ? makePuff() : null;
    // Under a full sky the streaks lose a little of their brightness.
    const streakAlpha = 0.5 * (1 - cover * 0.2) * (1 + daylight * 0.3);
    const streakColor = lighten(color, daylight * 0.5);

    let w = 0;
    let h = 0;
    let ratio = 0;
    let frame = 0;
    let streaks: { x: number; y: number; depth: number; phase: number }[] = [];
    let drops: { x: number; y: number; depth: number; phase: number }[] = [];
    let clouds: { x: number; y: number; reach: number; puffs: { dx: number; dy: number; r: number }[] }[] = [];
    const gather = (count: number) =>
      Array.from({ length: Math.round(count) }, () => {
        const size = 90 + Math.random() * 110 * (0.6 + cover);
        const puffs = Array.from({ length: 4 + Math.floor(Math.random() * 4) }, () => ({
          dx: (Math.random() - 0.5) * size * 2.6,
          dy: (Math.random() - 0.5) * size * 0.7,
          r: size * (0.55 + Math.random() * 0.6),
        }));
        return { x: Math.random() * w, y: Math.random() * h, reach: size * 3, puffs };
      });
    const scatter = (count: number) =>
      Array.from({ length: Math.round(count) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        depth: 0.35 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
      }));

    /**
     * Keeps a set at the count the area needs. On a resize the ones already there move
     * with it rather than being scattered afresh, so nothing jumps; only the difference
     * is added or dropped.
     */
    const fit = <T extends { x: number; y: number }>(list: T[], count: number, make: (n: number) => T[], sx: number, sy: number) => {
      for (const p of list) {
        p.x *= sx;
        p.y *= sy;
      }
      const n = Math.round(count);
      return list.length > n ? list.slice(0, n) : list.concat(make(n - list.length));
    };

    /** Matches the canvas to its size on screen. False when nothing changed. */
    const size = () => {
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      const r = Math.min(window.devicePixelRatio || 1, MOST_PIXELS_PER_PX);
      if (cw === w && ch === h && r === ratio) return false;
      canvas.width = Math.round(cw * r);
      canvas.height = Math.round(ch * r);
      g.setTransform(r, 0, 0, r, 0, 0); // draw in CSS pixels
      const sx = w ? cw / w : 1;
      const sy = h ? ch / h : 1;
      w = cw;
      h = ch;
      ratio = r;
      streaks = fit(streaks, (w * h) / 6500, scatter, sx, sy);
      drops = fit(drops, ((w * h) / 4000) * density, scatter, sx, sy);
      // A few small clouds in a mostly clear sky; enough to close up when overcast.
      clouds = puff ? fit(clouds, Math.max(2, ((w * h) / 60000) * cover), gather, sx, sy) : [];
      return true;
    };

    const wrap = (p: { x: number; y: number }, margin: number) => {
      if (p.x < -margin) p.x = w + margin;
      else if (p.x > w + margin) p.x = -margin;
      if (p.y < -margin) p.y = h + margin;
      else if (p.y > h + margin) p.y = -margin;
    };

    const draw = () => {
      g.clearRect(0, 0, w, h);

      if (puff) {
        g.globalAlpha = puffAlpha;
        for (const c of clouds) {
          if (!still) {
            c.x += vx * cloudPx;
            c.y += vy * cloudPx;
            wrap(c, c.reach);
          }
          // Puffs are wider than they are tall, so clouds read as banks rather than balls.
          for (const p of c.puffs) g.drawImage(puff, c.x + p.dx - p.r * 1.5, c.y + p.dy - p.r * 0.75, p.r * 3, p.r * 1.5);
        }
      }

      g.strokeStyle = streakColor;
      for (const s of streaks) {
        const len = streakLength * s.depth;
        if (!still) {
          s.phase += 0.02;
          const sway = Math.sin(s.phase) * 0.35;
          s.x += (vx - vy * sway) * windPx * s.depth;
          s.y += (vy + vx * sway) * windPx * s.depth;
          wrap(s, len);
        }
        g.globalAlpha = s.depth * streakAlpha;
        g.lineWidth = s.depth * 1.6;
        g.beginPath();
        g.moveTo(s.x, s.y);
        g.lineTo(s.x - vx * len, s.y - vy * len);
        g.stroke();
      }

      g.strokeStyle = RAIN_COLOR;
      g.fillStyle = RAIN_COLOR;
      const speed = Math.hypot(drift, fall);
      for (const d of drops) {
        if (!still) {
          d.phase += 0.03;
          const sway = snowing ? Math.sin(d.phase) * 0.6 : 0;
          d.x += (drift + sway) * d.depth;
          d.y += fall * d.depth;
          wrap(d, dropLength);
        }
        g.globalAlpha = 0.25 + d.depth * 0.45;
        if (snowing) {
          g.beginPath();
          g.arc(d.x, d.y, 1 + d.depth * 2, 0, Math.PI * 2);
          g.fill();
        } else {
          const len = dropLength * d.depth;
          g.lineWidth = 0.6 + d.depth * 0.8;
          g.beginPath();
          g.moveTo(d.x, d.y);
          g.lineTo(d.x - (drift / speed) * len, d.y - (fall / speed) * len);
          g.stroke();
        }
      }

      if (!still) frame = requestAnimationFrame(draw);
    };

    // Watch the canvas itself: it follows the page's height as content loads, and it
    // doesn't change when a phone's address bar slides in and out while scrolling.
    const observer = new ResizeObserver(() => {
      if (size() && still) draw();
    });

    size();
    draw();
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [windDirection, windSpeed, color, rainRate, snowing, cloudCover, daylight]);

  return <canvas ref={ref} className="wind-flow" aria-hidden="true" />;
}
