import { useEffect, useRef } from 'react';

/**
 * Streaks drifting across the whole screen in the direction the wind is going,
 * faster and longer as it strengthens. Decorative: hidden from assistive technology,
 * and drawn once without motion when the user prefers reduced motion.
 */
export function WindFlow({ windDirection, windSpeed, color }: { windDirection: number; windSpeed: number; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const going = ((windDirection + 180) * Math.PI) / 180;
    const vx = Math.sin(going);
    const vy = -Math.cos(going);
    const speed = 0.6 + windSpeed / 7;
    const length = 18 + Math.min(windSpeed, 70) * 2.4;
    let w = 0;
    let h = 0;
    let frame = 0;
    let streaks: { x: number; y: number; depth: number; phase: number }[] = [];

    const size = () => {
      w = canvas.width = canvas.clientWidth;
      h = canvas.height = canvas.clientHeight;
      streaks = Array.from({ length: Math.round((w * h) / 6500) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        depth: 0.35 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const draw = () => {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = color;
      for (const s of streaks) {
        const len = length * s.depth;
        if (!still) {
          s.phase += 0.02;
          const sway = Math.sin(s.phase) * 0.35;
          s.x += (vx - vy * sway) * speed * s.depth;
          s.y += (vy + vx * sway) * speed * s.depth;
          if (s.x < -len) s.x = w + len;
          else if (s.x > w + len) s.x = -len;
          if (s.y < -len) s.y = h + len;
          else if (s.y > h + len) s.y = -len;
        }
        g.globalAlpha = s.depth * 0.5;
        g.lineWidth = s.depth * 1.6;
        g.beginPath();
        g.moveTo(s.x, s.y);
        g.lineTo(s.x - vx * len, s.y - vy * len);
        g.stroke();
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
  }, [windDirection, windSpeed, color]);

  return <canvas ref={ref} className="wind-flow" aria-hidden="true" />;
}
