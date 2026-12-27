import { useEffect, useRef } from 'react';

interface WindFlowProps {
  windDirection: number;
  windSpeed: number;
  color: string;
  /** mm/h; 0 draws no rain or snow. */
  rainRate: number;
  snowing: boolean;
}

const RAIN_COLOR = 'rgb(205, 228, 255)';

/**
 * The whole-screen scene. Streaks drift the way the wind is going, faster and longer
 * as it strengthens. Rain falls through them, denser and faster as Rain Rate rises,
 * and is blown sideways by the wind; snow drifts down slowly. Decorative: hidden from
 * assistive technology, and drawn once without motion when the user prefers reduced motion.
 */
export function WindFlow({ windDirection, windSpeed, color, rainRate, snowing }: WindFlowProps) {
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

    let w = 0;
    let h = 0;
    let frame = 0;
    let streaks: { x: number; y: number; depth: number; phase: number }[] = [];
    let drops: { x: number; y: number; depth: number; phase: number }[] = [];
    const scatter = (count: number) =>
      Array.from({ length: Math.round(count) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        depth: 0.35 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
      }));

    const size = () => {
      w = canvas.width = canvas.clientWidth;
      h = canvas.height = canvas.clientHeight;
      streaks = scatter((w * h) / 6500);
      drops = scatter(((w * h) / 4000) * density);
    };

    const wrap = (p: { x: number; y: number }, margin: number) => {
      if (p.x < -margin) p.x = w + margin;
      else if (p.x > w + margin) p.x = -margin;
      if (p.y < -margin) p.y = h + margin;
      else if (p.y > h + margin) p.y = -margin;
    };

    const draw = () => {
      g.clearRect(0, 0, w, h);

      g.strokeStyle = color;
      for (const s of streaks) {
        const len = streakLength * s.depth;
        if (!still) {
          s.phase += 0.02;
          const sway = Math.sin(s.phase) * 0.35;
          s.x += (vx - vy * sway) * windPx * s.depth;
          s.y += (vy + vx * sway) * windPx * s.depth;
          wrap(s, len);
        }
        g.globalAlpha = s.depth * 0.5;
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

    const onResize = () => {
      size();
      if (still) draw();
    };

    size();
    draw();
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
    };
  }, [windDirection, windSpeed, color, rainRate, snowing]);

  return <canvas ref={ref} className="wind-flow" aria-hidden="true" />;
}
