// Simple chunky icons, one per subject. Each is drawn in a 40x40 box centred on 0,0, in flat blocks with
// the shared 1.2px ink outline. Generic objects only: no franchise characters, no logos.
import { svgEl } from '../../lib/brick.js';

const INK = 'var(--ink)', PAPER = '#F4F1EA';
const lighter = (c) => `color-mix(in srgb,${c} 55%,#fff)`;
const darker = (c) => `color-mix(in srgb,${c} 62%,#000)`;

function star(r1, r2) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push((Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1));
  }
  return pts.join(' ');
}

const DRAW = {
  'Towns, Buildings & Modular Scenes': ({ R, P, t, d }) => {
    R(-13, -3, 26, 17, t); P('-17,-3 0,-17 17,-3', d); R(-3, 4, 7, 10, PAPER); R(-10, 1, 5, 5, PAPER); R(6, 1, 5, 5, PAPER);
  },
  'Film & TV': ({ R, P, t, d }) => {
    R(-15, -3, 30, 17, t); R(-15, -11, 30, 7, d); P('-10,-11 -5,-11 -8,-4 -13,-4', PAPER); P('1,-11 6,-11 3,-4 -2,-4', PAPER);
    P('11,-11 15,-11 15,-4 8,-4', PAPER); P('-4,2 -4,11 5,6.5', PAPER);
  },
  'Real-World Vehicles & Transport': ({ R, C, t, l }) => {
    R(-17, 0, 34, 10, t); R(-9, -9, 18, 9, l); R(-6, -6, 5, 5, PAPER); R(1, -6, 5, 5, PAPER);
    C(-9, 11, 4.5, '#333'); C(9, 11, 4.5, '#333'); C(-9, 11, 1.6, PAPER); C(9, 11, 1.6, PAPER);
  },
  'Nature, Animals & Plants': ({ R, P, t, d }) => {
    R(-3, 8, 6, 9, '#8B5E3C'); P('-14,9 0,-5 14,9', d); P('-11,1 0,-11 11,1', t); P('-7,-6 0,-18 7,-6', t);
  },
  // pencil and paper: simple and friendly
  'Animation, Anime & Cartoons': ({ R, P, t, d, g }) => {
    R(-15, -15, 24, 30, PAPER, 2); R(-10, -8, 14, 2.2, lighter(t), 0.6); R(-10, -2, 14, 2.2, lighter(t), 0.6); R(-10, 4, 9, 2.2, lighter(t), 0.6);
    const rot = 'rotate(38 9 2)';
    [R(5, -17, 8, 22, t, 1.2), R(5, -20.5, 8, 4.5, '#E58AA1', 1.2), P('5,5 13,5 9,15', PAPER), P('7.4,11 10.6,11 9,15', INK)].forEach((n) => n.setAttribute('transform', rot));
  },
  'Fantasy, Medieval & Castles': ({ R, d, t, path }) => {
    R(-14, -2, 28, 17, t); R(-14, -9, 7, 7, t); R(-3.5, -9, 7, 7, t); R(7, -9, 7, 7, t); path('M-4.5 15 V7 a4.5 4.5 0 0 1 9 0 V15 Z', d);
  },
  'Space & Science': ({ P, C, path, t, d }) => {
    P('-6,5 -14,15 -6,13', d); P('6,5 14,15 6,13', d); P('-3,12 0,20 3,12', '#E8B02A'); path('M0 -19 C10 -9 10 5 6 13 H-6 C-10 5 -10 -9 0 -19Z', t); C(0, -4, 3.8, PAPER);
  },
  'Video Games': ({ R, C, t, d }) => {
    R(-17, -8, 34, 17, t, 8); R(-12, -1.5, 10, 3, d, 0.8); R(-8.5, -5, 3, 10, d, 0.8); C(8, -2.5, 2.8, PAPER); C(13, 2.5, 2.8, PAPER);
  },
  'Landmarks & Real Places': ({ R, P, t }) => {
    R(-12, 14, 24, 3.5, '#555'); P('0,-19 8,14 -8,14', t); P('-3.5,14 0,5 3.5,14', PAPER); P('-4.6,-3 4.6,-3 5.4,1 -5.4,1', PAPER);
  },
  'Sci-Fi, Steampunk & Mechs': ({ R, C, t, d, line }) => {
    line(0, -10, 0, -16); C(0, -17, 2.3, d); R(-12, -10, 24, 21, t); R(-15.5, -3, 3.5, 9, d); R(12, -3, 3.5, 9, d);
    R(-8, -4, 6, 5, PAPER, 1); R(2, -4, 6, 5, PAPER, 1); R(-6, 5, 12, 3, d, 0.8);
  },
  'Vintage & Everyday Objects': ({ R, C, t, d, line }) => {
    line(7, -8, 14, -17); R(-16, -8, 32, 21, t); C(-6, 3, 5.5, PAPER); C(-6, 3, 1.8, d);
    R(3, -3, 10, 2, d, 0.6); R(3, 1, 10, 2, d, 0.6); R(3, 5, 10, 2, d, 0.6);
  },
  'Working Mechanisms & Machines': ({ R, C, t, d, g }) => {
    for (let i = 0; i < 8; i++) { const r = R(-3.2, -18, 6.4, 7, d, 1); r.setAttribute('transform', `rotate(${i * 45})`); }
    C(0, 0, 13, t); C(0, 0, 5, PAPER);
  },
  'Pirates, Western & Adventure': ({ P, line, t, d }) => {
    line(0, -18, 0, 7); P('2,-16 16,3 2,3', PAPER); P('-2,-12 -13,3 -2,3', t); P('-17,7 17,7 11,16 -11,16', '#8B5E3C');
  },
  'History, Art & Culture': ({ R, P, t, d }) => {
    P('-17,-6 0,-17 17,-6', d); R(-12.5, -5, 5, 16, t, 1); R(-2.5, -5, 5, 16, t, 1); R(7.5, -5, 5, 16, t, 1); R(-17, 11, 34, 5, d, 1);
  },
  'LEGO & Brick Culture': ({ R, t, d }) => {
    R(-9, -9, 8, 6, d, 1.4); R(1, -9, 8, 6, d, 1.4); R(-16, -4, 32, 17, t, 2); R(-16, 8, 32, 5, darker(t), 2);
  },
  'Board Games & Puzzles': ({ R, C, t }) => {
    R(-14, -14, 28, 28, t, 5); [[-7, -7], [7, -7], [0, 0], [-7, 7], [7, 7]].forEach(([x, y]) => C(x, y, 2.6, PAPER));
  },
  'Books & Literature': ({ R, t, d }) => {
    R(-12, -16, 25, 32, t, 2); R(-12, -16, 5.5, 32, d, 2); R(-2, -8, 11, 2.4, PAPER, 0.6); R(-2, -2, 11, 2.4, PAPER, 0.6);
  },
  'Music & Performing Arts': ({ R, C, P, t, d }) => {
    R(-4, -13, 3, 23, INK, 0.5); R(13, -16, 3, 23, INK, 0.5); P('-4,-13 16,-16 16,-9 -4,-6', d); C(-8.5, 10.5, 5.5, t); C(8.5, 7.5, 5.5, t);
  },
  'Seasonal & Holiday': ({ R, C, t, d }) => {
    C(-5, -12, 4.6, t); C(5, -12, 4.6, t); R(-14, -2, 28, 16, t); R(-16, -8, 32, 7, d, 1.5); R(-2.5, -8, 5, 22, PAPER, 0.8);
  },
  'Comics & Superheroes': ({ P, t, d }) => {
    P(star(19, 11), d); P('4,-14 -8,2 -1,2 -5,15 9,-3 1,-3', '#F4C430');
  },
  'Brands & Consumer Products': ({ R, C, t, d, path }) => {
    path('M-6 -6 V-10 a6 6 0 0 1 12 0 V-6', 'none'); R(-13, -6, 26, 22, t, 2); C(0, 4, 4.2, PAPER);
  },
  'Sports & Motorsport': ({ R, t, d, path }) => {
    path('M-10 -11 H-16 V-5 A6 6 0 0 0 -10 -1', 'none'); path('M10 -11 H16 V-5 A6 6 0 0 1 10 -1', 'none');
    R(-2.5, 5, 5, 7, d, 0.8); R(-10, 12, 20, 5, d, 1); path('M-10 -15 H10 V-3 A10 10 0 0 1 -10 -3 Z', t);
  },
  // a cup and a slice of cake, both in the group tint
  'Food & Drink': ({ R, C, P, t, d, l, path }) => {
    path('M-17 -3 H-3 V6 a7 7 0 0 1 -7 7 h0 a7 7 0 0 1 -7 -7 Z', t); path('M-3 -0.5 h3.2 a3.6 3.6 0 0 1 0 7.2 h-3.2', 'none');
    path('M-12 -9 q-2 -3 0 -5 M-8 -9 q-2 -3 0 -5', 'none');
    R(-18, 14, 36, 3.2, PAPER, 1.4);
    P('3,13 17,13 17,3 3,6', l); R(3, 7.5, 14, 2.4, d, 0.6); P('3,6 17,3 17,0.5 3,3.5', PAPER); C(14, -1, 2.4, 'var(--red)');
  },
  'Original Stories & Characters': ({ P, t, d }) => {
    P(star(18, 8.5), t);
  },
  'Book Nooks & Bookends': ({ R, t, d }) => {
    R(-17, -14, 4, 28, d, 1); R(-17, 11, 34, 4, d, 1); R(-10, -12, 6, 23, t, 1); R(-3, -8, 6, 19, lighter(t), 1); R(4, -13, 6, 24, t, 1);
  },
};

// Draw one icon (tinted by group colour) into `parent`; returns the <g>.
export function icon(parent, name, tint, cls = '') {
  const g = svgEl('g', { class: 'icon ' + cls }, parent);
  const o = { t: tint, d: darker(tint), l: lighter(tint) };
  o.R = (x, y, w, h, f = tint, rx = 1.6) => svgEl('rect', { x, y, width: w, height: h, rx, fill: f, stroke: INK, 'stroke-width': 1.2 }, g);
  o.C = (cx, cy, r, f = tint) => svgEl('circle', { cx, cy, r, fill: f, stroke: INK, 'stroke-width': 1.2 }, g);
  o.P = (points, f = tint) => svgEl('polygon', { points, fill: f, stroke: INK, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g);
  o.line = (x1, y1, x2, y2) => svgEl('line', { x1, y1, x2, y2, stroke: INK, 'stroke-width': 1.8, 'stroke-linecap': 'round' }, g);
  o.path = (d, f = tint) => svgEl('path', { d, fill: f, stroke: INK, 'stroke-width': 1.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);
  (DRAW[name] || DRAW['LEGO & Brick Culture'])(o);
  return g;
}

// Generic "everything else" icon: a small stack of three bricks.
export function stackIcon(parent, tint, cls = '') {
  const g = svgEl('g', { class: 'icon ' + cls }, parent);
  const R = (x, y, w, h, f) => svgEl('rect', { x, y, width: w, height: h, rx: 1.6, fill: f, stroke: INK, 'stroke-width': 1.2 }, g);
  R(-14, 6, 28, 9, tint); R(-12, -3, 24, 9, lighter(tint)); R(-8, -12, 16, 9, tint);
  return g;
}
