// A retro-futurist cartoon palette: bold outline, flat fills, cream for white.
export const LINE = '#1b1530';
export const CREAM = '#fbf5e6';
export const SKIN = '#f2cfb1';
export const RED = '#d7263d';
export const BLUE = '#1d3a8f';
export const JEANS = '#2e2c3d';
export const JEANS_SHINE = '#4a4760';
export const SHORTS = '#2f4f8f';
export const CHROME = '#d9e1ea';
export const CHROME_DARK = '#8b97a6';
export const PARKA = '#e8752d';
export const PARKA_DARK = '#b9551a';
export const SCARF = '#1fb5a8';
export const SCARF_STRIPE = '#f6c945';
export const BOOT = '#26232f';
export const MITTEN = '#2b2836';

/** The gradients the figure shares, as url(#…) fills. Each figure on the page has its own. */
export interface Fills {
  hair: string;
  shades: string;
  chrome: string;
}

/** A path through the points, in figure coordinates. */
export type Point = [number, number];
export const line = (points: Point[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
export const along = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
