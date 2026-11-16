// Original brick-built characters: stacks of generic studded bricks seen side-on.
// Deliberately not minifigures.
import { svgEl } from './brick.js';

function brick(g, x, y, w, h, fill, studs = 0) {
  svgEl('rect', { x, y, width: w, height: h, rx: 1.2, fill, stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
  const sw = w / (studs || 1);
  for (let i = 0; i < studs; i++) svgEl('rect', { x: x + i * sw + sw * 0.22, y: y - 2.6, width: sw * 0.56, height: 2.6, fill, stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
}

// Detective: two leg bricks, a coat brick, a head brick, a brim plate and cap brick, magnifier.
export function detective(size = 64) {
  const s = svgEl('svg', { viewBox: '0 0 48 64', width: size * 0.75, height: size, role: 'img', 'aria-label': 'Brick-built detective' });
  const g = svgEl('g', {}, s);
  brick(g, 11, 50, 8, 12, 'var(--blue)');          // legs
  brick(g, 21, 50, 8, 12, 'var(--blue)');
  brick(g, 9, 32, 22, 18, 'var(--orange)', 0);      // coat
  svgEl('line', { x1: 20, y1: 32, x2: 20, y2: 50, stroke: 'var(--ink)', 'stroke-width': 1 }, g);
  brick(g, 13, 19, 14, 13, 'var(--page)');          // head
  svgEl('rect', { x: 17, y: 24, width: 2.2, height: 2.2, fill: 'var(--ink)' }, g);
  svgEl('rect', { x: 22.5, y: 24, width: 2.2, height: 2.2, fill: 'var(--ink)' }, g);
  brick(g, 8, 15, 24, 4, 'var(--green)');           // hat brim plate
  brick(g, 13, 8, 14, 7, 'var(--green)', 2);        // hat crown with studs
  svgEl('line', { x1: 31, y1: 40, x2: 36, y2: 36, stroke: 'var(--ink)', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g); // arm + handle
  svgEl('circle', { cx: 40, cy: 31, r: 6, fill: 'color-mix(in srgb,var(--blue) 18%,var(--page))', stroke: 'var(--ink)', 'stroke-width': 1.8 }, g);
  return s;
}
