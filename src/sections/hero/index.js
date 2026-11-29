// Hero: title and dek on the left; on the right the detective stands in front of a shelf of brick-built "sets" with one empty gap.
import './hero.css';
import { hero } from '../../../content/story.js';
import { makeSection, t } from '../../lib/section.js';
import { svgEl, brickSide } from '../../lib/brick.js';
import { detective } from '../../lib/figures.js';
export const id = 'hero';
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const W = 520, H = 440;
const PLANK = 'color-mix(in srgb,var(--orange) 45%,var(--plate))';

// Little display models, each standing on a shelf line at y=base, centred on cx.
const MODELS = {
  house(g, cx, b) {
    brickSide(g, cx - 36, b - 30, 72, 30, 'var(--red)', 5);
    brickSide(g, cx - 28, b - 56, 56, 26, 'var(--yellow)', 4);
    brickSide(g, cx - 18, b - 76, 36, 20, 'var(--blue)', 3);
    svgEl('rect', { x: cx - 6, y: b - 18, width: 12, height: 18, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
  },
  tower(g, cx, b) {
    brickSide(g, cx - 30, b - 22, 60, 22, 'var(--blue)', 4);
    brickSide(g, cx - 24, b - 44, 48, 22, 'var(--green)', 3);
    brickSide(g, cx - 18, b - 66, 36, 22, 'var(--orange)', 2);
    brickSide(g, cx - 10, b - 88, 20, 22, 'var(--red)', 1);
  },
  car(g, cx, b) {
    brickSide(g, cx - 42, b - 26, 84, 20, 'var(--green)', 5);
    brickSide(g, cx - 20, b - 46, 40, 20, 'var(--green)', 2);
    svgEl('rect', { x: cx - 14, y: b - 42, width: 28, height: 12, fill: 'color-mix(in srgb,var(--blue) 25%,var(--page))', stroke: 'var(--ink)', 'stroke-width': 1 }, g);
    [-26, 26].forEach((d) => { svgEl('circle', { cx: cx + d, cy: b - 8, r: 9, fill: 'var(--ink)' }, g); svgEl('circle', { cx: cx + d, cy: b - 8, r: 3.5, fill: 'var(--plate)' }, g); });
  },
  castle(g, cx, b) {
    brickSide(g, cx - 40, b - 34, 80, 34, 'color-mix(in srgb,var(--ink-3) 55%,var(--plate))', 6);
    brickSide(g, cx - 40, b - 58, 22, 24, 'color-mix(in srgb,var(--ink-3) 55%,var(--plate))', 2);
    brickSide(g, cx + 18, b - 58, 22, 24, 'color-mix(in srgb,var(--ink-3) 55%,var(--plate))', 2);
    brickSide(g, cx - 10, b - 22, 20, 22, 'var(--purple)', 2);
  },
  rocket(g, cx, b) {
    brickSide(g, cx - 14, b - 24, 28, 24, 'var(--red)', 2);
    brickSide(g, cx - 14, b - 48, 28, 24, 'var(--page)', 2);
    brickSide(g, cx - 14, b - 72, 28, 24, 'var(--page)', 2);
    brickSide(g, cx - 8, b - 90, 16, 18, 'var(--red)', 1);
    brickSide(g, cx - 28, b - 22, 14, 22, 'var(--blue)', 1); brickSide(g, cx + 14, b - 22, 14, 22, 'var(--blue)', 1);
    svgEl('circle', { cx, cy: b - 60, r: 6, fill: 'color-mix(in srgb,var(--blue) 30%,var(--page))', stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
  },
  tree(g, cx, b) {
    brickSide(g, cx - 7, b - 30, 14, 30, 'color-mix(in srgb,var(--orange) 55%,var(--ink-2))', 1);
    brickSide(g, cx - 34, b - 52, 68, 22, 'var(--green)', 5);
    brickSide(g, cx - 26, b - 74, 52, 22, 'var(--green)', 4);
    brickSide(g, cx - 16, b - 96, 32, 22, 'color-mix(in srgb,var(--green) 80%,#fff)', 2);
  },
  robot(g, cx, b) {
    brickSide(g, cx - 24, b - 24, 18, 24, 'var(--ink-2)', 1); brickSide(g, cx + 6, b - 24, 18, 24, 'var(--ink-2)', 1);
    brickSide(g, cx - 30, b - 58, 60, 34, 'var(--yellow)', 4);
    brickSide(g, cx - 20, b - 82, 40, 24, 'var(--blue)', 3);
    svgEl('rect', { x: cx - 12, y: b - 74, width: 6, height: 6, fill: 'var(--page)', stroke: 'var(--ink)' }, g);
    svgEl('rect', { x: cx + 6, y: b - 74, width: 6, height: 6, fill: 'var(--page)', stroke: 'var(--ink)' }, g);
  },
};

export function mount(app) {
  const sec = makeSection(app, { id, cls: 'hero', html: `<div class="hero-copy">${t(hero.title, 'h1')}${t(hero.sub, 'p', 'sub')}<p class="hand">scroll ↓</p></div><div class="hero-art"></div>` });
  const svg = svgEl('svg', { class: 'hero-svg', viewBox: `0 0 ${W} ${H}`, role: 'img',
    'aria-label': 'A detective built from bricks stands in front of a shelf of brick-built sets. One space on the top shelf is empty.' }, sec.querySelector('.hero-art'));
  svgEl('rect', { x: 8, y: 8, width: W - 16, height: 392, rx: 10, fill: 'color-mix(in srgb,var(--plate) 70%,var(--page))', stroke: 'var(--ink)', 'stroke-width': 1.5 }, svg);
  svgEl('line', { x1: 0, x2: W, y1: 400, y2: 400, class: 'axis-line' }, svg);
  const shelf = (y) => { brickSide(svg, 24, y, W - 48, 14, PLANK, 18); };
  shelf(196); shelf(364);
  const slots = [86, 202, 318, 434];
  const top = ['house', null, 'tower', 'car'];
  const bot = ['castle', 'rocket', 'tree', null];
  const put = (names, base, row) => names.forEach((n, i) => {
    if (!n) return;
    const g = svgEl('g', { class: 'hero-set' }, svg);
    g.style.setProperty('--d', (row * 3 + i) * 110 + 'ms');
    MODELS[n](g, slots[i], base);
  });
  put(top, 196, 0); put(bot, 364, 1);
  // the lower shelf's last slot is left free for the detective.
  // the one empty gap on the top shelf
  const gap = svgEl('g', { class: 'hero-gap' }, svg);
  svgEl('rect', { x: slots[1] - 40, y: 196 - 92, width: 80, height: 92, rx: 4, fill: 'none', stroke: 'var(--ink-3)', 'stroke-width': 2, 'stroke-dasharray': '7 6' }, gap);
  const q = svgEl('text', { x: slots[1], y: 196 - 34, 'text-anchor': 'middle', class: 'hero-q' }, gap); q.textContent = '?';
  // the detective, in front of the lower shelf on the right
  const det = detective(188);
  det.setAttribute('x', 372); det.setAttribute('y', 212); det.removeAttribute('role'); det.setAttribute('aria-hidden', 'true');
  const dg = svgEl('g', { class: 'hero-det' }, svg);
  const bobG = svgEl('g', { class: 'det-bob' }, dg); bobG.appendChild(det);
  // entrance: walk in from the right edge, wave the magnifying glass, stop on the spot
  dg.addEventListener('animationend', (e) => {
    if (e.animationName !== 'hdet') return;
    dg.classList.remove('enter', 'walking'); dg.classList.add('set', 'wave');
    setTimeout(() => dg.classList.remove('wave'), 1800);
  });
  const enter = () => {
    if (reducedMotion()) { dg.classList.add('set'); return; }
    dg.classList.remove('set'); dg.classList.add('enter', 'walking');
  };
  setTimeout(enter, 900);
  dg.__enter = enter;
}
