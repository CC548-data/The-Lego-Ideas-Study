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

// ---------- guide animals, queue people, machine, turnstile (all original, brick-built) ----------
const eye = (g, x, y) => svgEl('rect', { x, y, width: 2.2, height: 2.2, fill: 'var(--ink)' }, g);
function root(vw, vh, size, label) {
  const s = svgEl('svg', { viewBox: `0 0 ${vw} ${vh}`, width: +(size * vw / vh).toFixed(1), height: size, role: 'img', 'aria-label': label });
  return [s, svgEl('g', {}, s)];
}

export function duck(size = 64) {
  const [s, g] = root(56, 56, size, 'Brick-built duck');
  brick(g, 17, 46, 5, 9, 'var(--orange)'); brick(g, 28, 46, 5, 9, 'var(--orange)'); // legs
  brick(g, 4, 28, 8, 6, 'var(--yellow)', 1);                                       // tail
  brick(g, 10, 30, 30, 16, 'var(--yellow)', 0);                                    // body
  brick(g, 15, 35, 14, 8, 'color-mix(in srgb,var(--yellow) 65%,var(--orange))');   // wing
  brick(g, 27, 15, 14, 15, 'var(--yellow)', 2);                                    // head
  brick(g, 41, 22, 9, 4, 'var(--orange)');                                         // beak
  eye(g, 35, 20);
  return s;
}
export function dog(size = 64) {
  const [s, g] = root(70, 52, size, 'Brick-built dog');
  brick(g, 10, 40, 5, 11, 'var(--ink-2)'); brick(g, 19, 40, 5, 11, 'var(--ink-2)');
  brick(g, 40, 40, 5, 11, 'var(--ink-2)'); brick(g, 49, 40, 5, 11, 'var(--ink-2)');
  brick(g, 3, 17, 5, 11, 'var(--orange)');                                         // tail
  brick(g, 8, 26, 46, 14, 'var(--orange)', 0);                                     // body
  brick(g, 20, 29, 9, 6, 'var(--page)');                                           // patch
  brick(g, 50, 12, 14, 15, 'var(--orange)');                                       // head
  brick(g, 52, 4, 5, 8, 'var(--ink-2)');                                           // ear
  brick(g, 64, 18, 6, 8, 'var(--plate)');                                          // snout
  svgEl('rect', { x: 67.5, y: 18.5, width: 2.8, height: 2.8, fill: 'var(--ink)' }, g);
  eye(g, 58, 16);
  return s;
}
export function giraffe(size = 64) {
  const [s, g] = root(58, 80, size, 'Brick-built giraffe');
  [10, 16, 36, 42].forEach((x) => brick(g, x, 62, 4, 17, 'var(--yellow)'));
  brick(g, 3, 50, 5, 10, 'var(--orange)');                                         // tail
  brick(g, 8, 48, 40, 14, 'var(--yellow)', 0);                                     // body
  brick(g, 38, 34, 9, 14, 'var(--yellow)'); brick(g, 38, 22, 9, 12, 'var(--yellow)'); // neck
  brick(g, 35, 9, 15, 13, 'var(--yellow)', 2);                                     // head + horns
  brick(g, 50, 13, 7, 8, 'var(--orange)');                                         // snout
  eye(g, 42, 13);
  [[14, 51], [26, 54], [40, 38], [40, 26]].forEach(([x, y]) => svgEl('rect', { x, y, width: 5, height: 5, fill: 'var(--orange)', stroke: 'var(--ink)', 'stroke-width': 1 }, g));
  return s;
}
export function frog(size = 64) {
  const [s, g] = root(64, 48, size, 'Brick-built frog');
  brick(g, 5, 33, 15, 13, 'var(--green)');                                         // back leg
  brick(g, 40, 38, 6, 8, 'var(--green)');                                          // front leg
  brick(g, 10, 26, 38, 14, 'var(--green)', 0);                                     // body
  brick(g, 34, 17, 24, 14, 'var(--green)');                                        // head
  brick(g, 36, 8, 9, 9, 'var(--page)', 1); brick(g, 47, 8, 9, 9, 'var(--page)', 1); // eyes
  eye(g, 41, 11); eye(g, 52, 11);
  svgEl('line', { x1: 41, y1: 26.5, x2: 58, y2: 26.5, stroke: 'var(--ink)', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, g);
  return s;
}
export const GUIDES = { duck, dog, giraffe, frog };

// A plain queue person: two legs, a body, a head. No hat.
export function person(size = 52, colour = 'var(--blue)') {
  const [s, g] = root(28, 48, size, 'Brick-built person');
  brick(g, 6, 36, 7, 11, 'var(--ink-2)'); brick(g, 15, 36, 7, 11, 'var(--ink-2)');
  brick(g, 4, 20, 20, 16, colour, 0);
  brick(g, 7, 6, 14, 14, 'var(--page)', 2);
  eye(g, 11, 11); eye(g, 16, 11);
  return s;
}

// The contraption: hopper on top, chute on the right, a dial, and a blank nameplate (name is HTML text elsewhere).
// Geometry (viewBox 0 0 130 110): hopper mouth centre (54,10); chute exit (124,92). Shaking part is g.m-shake.
// `name` (optional) is lettered on the nameplate in the page's display font.
export function machine(size = 110, name = '') {
  const [s, g] = root(130, 110, size, 'Brick-built contraption with a hopper and a chute');
  brick(g, 14, 98, 12, 10, 'var(--ink-2)'); brick(g, 86, 98, 12, 10, 'var(--ink-2)');
  const m = svgEl('g', { class: 'm-shake' }, g);
  brick(m, 8, 50, 100, 48, 'var(--blue)', 0);
  brick(m, 40, 36, 28, 14, 'var(--orange)');                                       // hopper stem
  brick(m, 32, 28, 44, 8, 'var(--orange)'); brick(m, 24, 20, 60, 8, 'var(--orange)'); brick(m, 16, 12, 76, 8, 'var(--orange)');
  svgEl('rect', { x: 20, y: 10, width: 68, height: 2.5, fill: 'var(--ink)' }, m);   // dark mouth
  svgEl('circle', { cx: 28, cy: 74, r: 12, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, m); // dial
  svgEl('line', { x1: 28, y1: 74, x2: 34, y2: 67, stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-linecap': 'round' }, m);
  brick(m, 48, 58, 52, 16, 'var(--page)', 0);                                      // nameplate
  if (name) svgEl('text', { x: 74, y: 68.4, 'text-anchor': 'middle', 'font-size': 6.6, textLength: 46, lengthAdjust: 'spacingAndGlyphs', style: 'font-family:var(--display);font-weight:600;fill:var(--ink)' }, m).textContent = name;
  [['var(--red)', 50], ['var(--yellow)', 62], ['var(--green)', 74]].forEach(([c, x]) => svgEl('rect', { x, y: 82, width: 8, height: 8, fill: c, stroke: 'var(--ink)', 'stroke-width': 1.2 }, m));
  brick(m, 108, 74, 10, 6, 'var(--yellow)'); brick(m, 114, 80, 10, 6, 'var(--yellow)'); brick(m, 120, 86, 8, 6, 'var(--yellow)'); // chute steps
  return s;
}

// A brick-built gate with a rotating three-arm bar. Arms are g.arms (rotates about the hub at 35,34).
export function turnstile(size = 80) {
  const [s, g] = root(70, 70, size, 'Brick-built turnstile gate');
  brick(g, 2, 60, 66, 8, 'var(--ink-2)', 0);                                        // base
  brick(g, 4, 26, 9, 34, 'var(--blue)', 1); brick(g, 57, 26, 9, 34, 'var(--blue)', 1); // posts
  brick(g, 30, 40, 10, 20, 'var(--plate)', 0);                                      // hub post
  const a = svgEl('g', { class: 'arms' }, g);
  a.style.transformOrigin = '35px 34px';
  [0, 120, 240].forEach((r) => {
    const arm = svgEl('g', { transform: `rotate(${r} 35 34)` }, a);
    svgEl('rect', { class: 'arm', x: 33, y: 16, width: 4, height: 18, rx: 1, fill: 'var(--orange)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, arm);
    svgEl('rect', { class: 'arm', x: 31, y: 13, width: 8, height: 5, rx: 1, fill: 'var(--orange)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, arm);
  });
  svgEl('circle', { cx: 35, cy: 34, r: 4.5, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
  return s;
}
