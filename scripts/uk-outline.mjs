// Usage: node uk-outline.mjs <countries.geojson> <out.ts>
// Extracts the United Kingdom from Natural Earth (public domain), projects it with
// the same projection the app uses for its pin, simplifies, and writes an SVG path.
import { readFileSync, writeFileSync } from 'node:fs';

const [src, out] = process.argv.slice(2);
const fc = JSON.parse(readFileSync(src, 'utf8'));
const uk = fc.features.find(f => f.properties.ADM0_A3 === 'GBR' || f.properties.ISO_A3 === 'GBR');
if (!uk) throw new Error('no GBR feature');
const polys = uk.geometry.type === 'Polygon' ? [uk.geometry.coordinates] : uk.geometry.coordinates;

// Must match src/map/projection.ts
const LAT0 = 54.5, K = Math.cos(LAT0 * Math.PI / 180), WEST = -8.7, NORTH = 61.0, SCALE = 40;
const px = ([lon, lat]) => [(lon - WEST) * K * SCALE, (NORTH - lat) * SCALE];

const dp = (pts, eps) => {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  let max = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.abs(dy * x - dx * y + b[0] * a[1] - b[1] * a[0]) / (Math.hypot(dx, dy) || 1);
    if (d > max) { max = d; idx = i; }
  }
  return max > eps ? [...dp(pts.slice(0, idx + 1), eps).slice(0, -1), ...dp(pts.slice(idx), eps)] : [a, b];
};
const area = pts => Math.abs(pts.reduce((s, [x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return s + x * y2 - x2 * y; }, 0) / 2);

let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, kept = 0, points = 0;
const d = polys.map(p => p[0].map(px)).filter(r => area(r) > 1.5).map(r => {
  const h = Math.floor(r.length / 2); // a closed ring starts where it ends, so simplify two halves
  const s = [...dp(r.slice(0, h + 1), 0.35).slice(0, -1), ...dp(r.slice(h), 0.35)];
  for (const [x, y] of s) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  kept++; points += s.length;
  return 'M' + s.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';
}).join('');

const vb = [Math.floor(minX) - 4, Math.floor(minY) - 4, Math.ceil(maxX - minX) + 8, Math.ceil(maxY - minY) + 8];
writeFileSync(out, `// Generated from Natural Earth 1:50m Admin 0 Countries (public domain), United Kingdom only.
// Projected with src/map/projection.ts. Regenerate rather than editing by hand.
export const UK_VIEW_BOX = '${vb.join(' ')}';
export const UK_OUTLINE = '${d}';
`);
console.log({ polygons: polys.length, kept, points, viewBox: vb.join(' '), bytes: d.length, name: uk.properties.NAME });
