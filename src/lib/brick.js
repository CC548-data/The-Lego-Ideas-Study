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
