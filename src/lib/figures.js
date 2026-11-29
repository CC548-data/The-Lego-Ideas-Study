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
  // legs, each in its own group so they can swing in a walk cycle (.walking .det-leg in base.css)
  brick(svgEl('g', { class: 'det-leg det-leg-l' }, g), 11, 50, 8, 12, 'var(--blue)');
  brick(svgEl('g', { class: 'det-leg det-leg-r' }, g), 21, 50, 8, 12, 'var(--blue)');
  brick(g, 9, 32, 22, 18, 'var(--orange)', 0);      // coat
  svgEl('line', { x1: 20, y1: 32, x2: 20, y2: 50, stroke: 'var(--ink)', 'stroke-width': 1 }, g);
  brick(g, 13, 19, 14, 13, 'var(--page)');          // head
  svgEl('rect', { x: 17, y: 24, width: 2.2, height: 2.2, fill: 'var(--ink)' }, g);
  svgEl('rect', { x: 22.5, y: 24, width: 2.2, height: 2.2, fill: 'var(--ink)' }, g);
  brick(g, 8, 15, 24, 4, 'var(--green)');           // hat brim plate
  brick(g, 13, 8, 14, 7, 'var(--green)', 2);        // hat crown with studs
  const gl = svgEl('g', { class: 'det-glass' }, g);   // arm + magnifier, in one group so it can wave (.wave in base.css)
  svgEl('line', { x1: 31, y1: 40, x2: 36, y2: 36, stroke: 'var(--ink)', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, gl);
  svgEl('circle', { cx: 40, cy: 31, r: 6, fill: 'color-mix(in srgb,var(--blue) 18%,var(--page))', stroke: 'var(--ink)', 'stroke-width': 1.8 }, gl);
  return s;
}

// ---------- guide animals, queue people, machine, turnstile (all original, brick-built) ----------
const eye = (g, x, y) => svgEl('rect', { x, y, width: 2.2, height: 2.2, fill: 'var(--ink)' }, g);
function root(vw, vh, size, label) {
  const s = svgEl('svg', { viewBox: `0 0 ${vw} ${vh}`, width: +(size * vw / vh).toFixed(1), height: size, role: 'img', 'aria-label': label });
  return [s, svgEl('g', {}, s)];
}

// The guide animals are built from square bricks only (no long ones), so they stay small and chunky:
// a square head on a square body, with little square feet, ears, beaks and tails.
export function duck(size = 64) {
  const [s, g] = root(44, 46, size, 'Brick-built duck');
  brick(g, 13, 38, 6, 7, 'var(--orange)'); brick(g, 21, 38, 6, 7, 'var(--orange)');  // feet
  brick(g, 4, 21, 6, 6, 'var(--yellow)', 1);                                         // tail
  brick(g, 9, 22, 18, 16, 'var(--yellow)', 0);                                       // body
  brick(g, 13, 27, 8, 7, 'color-mix(in srgb,var(--yellow) 65%,var(--orange))');      // wing
  brick(g, 17, 6, 15, 16, 'var(--yellow)', 2);                                       // head
  brick(g, 32, 12, 7, 6, 'var(--orange)');                                           // beak
  eye(g, 25.5, 11);
  return s;
}
export function dog(size = 64) {
  const [s, g] = root(46, 46, size, 'Brick-built dog');
  brick(g, 10, 38, 6, 7, 'var(--ink-2)'); brick(g, 19, 38, 6, 7, 'var(--ink-2)');    // feet
  brick(g, 2, 19, 6, 6, 'var(--orange)', 1);                                         // tail
  brick(g, 7, 22, 19, 16, 'var(--orange)', 0);                                       // body
  brick(g, 11, 27, 7, 7, 'var(--page)');                                             // patch
  brick(g, 21, 7, 16, 16, 'var(--orange)');                                          // head
  brick(g, 21, 1, 6, 7, 'var(--ink-2)');                                             // ear
  brick(g, 37, 14, 7, 7, 'var(--plate)');                                            // snout
  svgEl('rect', { x: 41, y: 14.6, width: 3, height: 3, fill: 'var(--ink)' }, g);
  eye(g, 30.5, 12);
  return s;
}
export function giraffe(size = 64) {
  const [s, g] = root(44, 60, size, 'Brick-built giraffe');
  brick(g, 10, 51, 6, 8, 'var(--yellow)'); brick(g, 19, 51, 6, 8, 'var(--yellow)');  // feet
  brick(g, 3, 36, 5, 6, 'var(--orange)');                                            // tail
  brick(g, 8, 36, 19, 15, 'var(--yellow)', 0);                                       // body
  brick(g, 17, 25, 10, 11, 'var(--yellow)');                                         // neck (one square)
  brick(g, 15, 8, 16, 17, 'var(--yellow)', 2);                                       // head, studs as horns
  brick(g, 31, 15, 7, 7, 'var(--orange)');                                           // snout
  eye(g, 24, 13);
  [[11, 40], [20, 43], [19.5, 28]].forEach(([x, y]) => svgEl('rect', { x, y, width: 4.5, height: 4.5, fill: 'var(--orange)', stroke: 'var(--ink)', 'stroke-width': 1 }, g));
  return s;
}
export function frog(size = 64) {
  const [s, g] = root(44, 42, size, 'Brick-built frog');
  brick(g, 6, 33, 9, 7, 'var(--green)'); brick(g, 29, 33, 9, 7, 'var(--green)');     // feet
  brick(g, 9, 15, 26, 19, 'var(--green)', 0);                                        // one square body-and-head
  brick(g, 10, 6, 10, 10, 'var(--page)', 1); brick(g, 24, 6, 10, 10, 'var(--page)', 1); // eyes
  eye(g, 14, 10); eye(g, 28, 10);
  brick(g, 16, 25, 12, 8, 'color-mix(in srgb,var(--green) 55%,var(--page))');        // belly
  svgEl('line', { x1: 15, y1: 21, x2: 29, y2: 21, stroke: 'var(--ink)', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, g);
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

// The golden goose: square bricks only, like the guide animals. Faces right. Gold is a mix of --yellow.
// Parts carry classes so scenes can animate them: .gs-wing (shrug), .gs-feet (waddle), .gs-head (peck/bob).
export const GOLD = 'color-mix(in srgb,var(--yellow) 82%,#fff)';
export function goose(size = 64) {
  // Upright and squarer than the duck: a long body, a short chunky neck, tall orange legs and a flat orange beak.
  const [s, g] = root(58, 58, size, 'Brick-built golden goose');
  const feet = svgEl('g', { class: 'gs-feet' }, g);
  brick(feet, 17, 45, 5, 10, 'var(--orange)'); brick(feet, 31, 45, 5, 10, 'var(--orange)');   // tall legs
  brick(feet, 14, 54, 11, 3, 'var(--orange)'); brick(feet, 28, 54, 11, 3, 'var(--orange)');   // flat feet
  brick(g, 1, 17, 8, 12, GOLD, 1);                                                          // tail, cocked up
  brick(g, 6, 25, 36, 21, GOLD, 0);                                                         // long body
  brick(g, 30, 36, 12, 9, 'color-mix(in srgb,var(--yellow) 45%,#fff)');                    // pale chest
  const wing = svgEl('g', { class: 'gs-wing' }, g);
  brick(wing, 10, 30, 19, 11, 'color-mix(in srgb,var(--yellow) 62%,var(--orange))');        // wing
  const neck = svgEl('g', { class: 'gs-head' }, g);
  brick(neck, 34, 14, 9, 13, GOLD, 0);                                                      // short neck, upright
  brick(neck, 32, 3, 13, 12, GOLD, 1);                                                      // head
  brick(neck, 45, 8, 11, 5, 'var(--orange)');                                               // flat orange beak
  svgEl('rect', { x: 39, y: 7, width: 2.4, height: 2.4, fill: 'var(--ink)' }, neck);
  svgEl('rect', { x: 37, y: 10.5, width: 5, height: 3, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 0.8 }, neck); // white cheek patch
  return s;
}
