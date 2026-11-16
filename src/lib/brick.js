// Flat, top-down brick drawing in SVG. One stud = one unit square of `pitch`.
const NS = 'http://www.w3.org/2000/svg';
export const svgEl = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
};
// Seeded RNG so layouts are identical on every load.
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// A 1x1 plate seen from above: square tile + round stud.
export function stud(parent, x, y, pitch, cls = '') {
  const g = svgEl('g', { class: 'stud ' + cls, transform: `translate(${x} ${y})` }, parent);
  svgEl('rect', { class: 'tile', x: 0.5, y: 0.5, width: pitch - 1, height: pitch - 1, rx: pitch * 0.12 }, g);
  svgEl('circle', { class: 'knob', cx: pitch / 2, cy: pitch / 2, r: pitch * 0.29 }, g);
  return g;
}
// A w x h brick seen from above (w, h in studs). Returns the <g>. Colour via `fill` (any CSS colour / var()).
export function brickTop(parent, x, y, w, h, pitch, fill = 'var(--s1)') {
  const g = svgEl('g', { class: 'brick', transform: `translate(${x} ${y})` }, parent);
  svgEl('rect', { x: 0.5, y: 0.5, width: w * pitch - 1, height: h * pitch - 1, rx: pitch * 0.12, fill, stroke: `color-mix(in srgb,${fill} 70%,#000)`, 'stroke-width': 0.8 }, g);
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++)
    svgEl('circle', { cx: (i + 0.5) * pitch, cy: (j + 0.5) * pitch, r: pitch * 0.29, fill: `color-mix(in srgb,${fill} 86%,#fff)`, stroke: `color-mix(in srgb,${fill} 70%,#000)`, 'stroke-width': 0.6 }, g);
  return g;
}
// A brick seen side-on: body w x h (px units) with `studs` studs on top. Ink outline, as the detective.
export function brickSide(parent, x, y, w, h, fill = 'var(--s1)', studs = 2) {
  const g = svgEl('g', { class: 'brick-side' }, parent);
  svgEl('rect', { x, y, width: w, height: h, rx: 1.2, fill, stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
  const sw = w / (studs || 1), sh = Math.min(3, h * 0.25);
  for (let i = 0; i < studs; i++) svgEl('rect', { x: x + i * sw + sw * 0.22, y: y - sh, width: sw * 0.56, height: sh, fill, stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
  return g;
}
