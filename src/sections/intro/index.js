// Intro: Tina's v1.0 words, with one simple brick visual per beat.
import './intro.css';
import { paras, viz, numbers as N } from '../../../content/intro.js';
import { makeScrolly, makeSection, t, num, hover } from '../../lib/section.js';
import { svgEl, stud, brickTop, brickSide } from '../../lib/brick.js';

export const id = 'intro';
// [Stage directions] in the draft are Tina's working notes. They stay in the content files for
// reference but are never rendered on the page.
export const notes = (s) => s.replace(/\s*<i>\s*\[(.+?)\]\s*<\/i>/g, '');

export function mount(app) {
  // The opening question stands alone, full width, before the scrolling steps begin.
  makeSection(app, { id: 'intro-lead', html: paras[0].map((p) => `<p class="lead">${notes(p)}</p>`).join('') });
  // Cue phrases: each chart column appears when its industry is mentioned in the copy (the phrase
  // scrolls past the cue line). Wrapping is display only; the wording in content/intro.js is untouched.
  const CUES = [['automotive models', 'c0'], ['fast-moving consumer goods', 'c1'], ['consumer electronics and appliances', 'c2'], ['The Lego brick.', 'c3'], ['Since the patenting', 'brick']];
  const cue = (html) => CUES.reduce((h, [phrase, key]) => h.replace(phrase, `<span class="cue" data-cue="${key}">${phrase}</span>`), html);
  const { sec, stage, start, legend } = makeScrolly(app, { id, steps: paras.slice(1).map((ps) => ps.map((p) => `<p>${cue(notes(p))}</p>`).join('')) });
  const W = 448, H = 300;
  const svg = svgEl('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img',
    'aria-label': `Major redesigns in fifty years: cars 7 to 10, packaged goods 5 to 7, electronics 20 to 25, the brick none since ${N.patentYear}. Side-on cutaway of a brick showing studs on top and tubes inside, beside the 1958 patent drawing. ${num(N.setsAllTime)} sets since 1949, ${num(N.setsSince2008)} of them (${N.pctSince2008}%) since 2008.` }, stage);
  const views = [];
  const view = () => { const g = svgEl('g', { class: 'view off' }, svg); views.push(g); return g; };
  const label = (g, x, y, text, cls = 'axis-lab', anchor = 'middle') => { const e = svgEl('text', { x, y, class: cls, 'text-anchor': anchor }, g); e.textContent = text; return e; };

  // V0: redesign stacks. One side-on brick per redesign, solid to the low estimate, dashed to the high.
  const v0 = view();
  const bh = 8.4, bw = 62, base = 244, fills = ['var(--blue)', 'var(--green)', 'var(--red)', 'var(--yellow)'];
  // The three industries are drawn as plain slabs with their own icon: no studs until the brick is revealed.
  // They sit centred; when the brick column arrives they slide left to make room.
  const colGs = [];
  const cols = svgEl('g', { class: 'cols' }, v0);
  const ink = { stroke: 'var(--ink)', 'stroke-width': 1.2, 'stroke-linejoin': 'round' };
  const ICONS = [
    (g, cx, y, f) => { // car
      svgEl('path', { d: `M${cx - 17} ${y + 15}v-6l5-1 4-6h12l5 6 5 1v6z`, fill: f, ...ink }, g);
      svgEl('circle', { cx: cx - 9, cy: y + 16, r: 3.4, fill: 'var(--page)', ...ink }, g); svgEl('circle', { cx: cx + 9, cy: y + 16, r: 3.4, fill: 'var(--page)', ...ink }, g);
    },
    (g, cx, y, f) => { // carton
      svgEl('path', { d: `M${cx - 9} ${y + 7}l4-5h10l4 5v13h-18z`, fill: f, ...ink }, g);
      svgEl('path', { d: `M${cx - 9} ${y + 7}h18M${cx - 4} ${y + 12}h8`, fill: 'none', ...ink }, g);
    },
    (g, cx, y, f) => { // phone
      svgEl('rect', { x: cx - 7, y: y + 1, width: 14, height: 20, rx: 2.5, fill: f, ...ink }, g);
      svgEl('rect', { x: cx - 4.5, y: y + 4, width: 9, height: 11, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 0.8 }, g);
    },
  ];
  viz.cols.forEach((name, c) => {
    const g = svgEl('g', { class: 'col' }, cols); colGs.push(g);
    const x = 37 + c * 104, [lo, hi] = viz.ranges[c], cx = x + bw / 2;
    svgEl('line', { x1: x - 8, x2: x + bw + 8, y1: base, y2: base, class: 'axis-line' }, g);
    for (let i = 0; i < hi; i++) {
      const r = svgEl('rect', { x, y: base - (i + 1) * bh, width: bw, height: bh - 1.5, rx: 2, fill: i < lo ? fills[c] : 'transparent', ...ink, class: 'rise' + (i < lo ? '' : ' maybe') }, g);
      r.style.setProperty('--d', (i * 45) + 'ms');
    }
    if (hi === 0) { const w = svgEl('g', { class: 'rise' }, g); brickTop(w, cx - 20, base - 23, 4, 2, 10, fills[c]); }
    else ICONS[c](g, cx, base + 5, fills[c]);
    label(g, cx, base + 40, name);
    label(g, cx, base + 53, hi ? `${lo} to ${hi}` : 'none', 'val intro-val');
    hover(svgEl('rect', { class: 'hit', x: x - 8, y: 20, width: bw + 16, height: base - 20 }, g), `${name}<br>${hi ? `${lo} to ${hi} major redesigns in fifty years` : `No change to the stud and tube since ${N.patentYear}`}`);
  });
  svgEl('foreignObject', { x: 0, y: 0, width: W, height: 34 }, v0).innerHTML = t(viz.redesigns, 'p', 'vizcap');

  // V1: the brick, side-on and cut open to show the studs on top and the tubes inside,
  // beside the original patent drawing (or a slot for it until the image is added).
  const v1 = view();
  const inkS = { stroke: 'var(--ink)', 'stroke-width': 1.6, 'stroke-linejoin': 'round' };
  const bx = 22, by = 96, U = 55, bwid = 4 * U, bhgt = 82, wall = 9, RED = 'var(--red)';
  for (let k = 0; k < 4; k++) svgEl('rect', { x: bx + k * U + 11, y: by - 13, width: U - 22, height: 13.8, rx: 1.5, fill: RED, ...inkS }, v1);          // studs
  svgEl('path', { d: `M${bx} ${by}h${bwid}v${bhgt}h${-wall}v${-(bhgt - wall)}h${-(bwid - 2 * wall)}v${bhgt - wall}h${-wall}z`, fill: RED, ...inkS }, v1); // shell, open underneath
  for (let k = 1; k < 4; k++) {                                                                                                                             // tubes, in section
    const cx = bx + k * U;
    svgEl('rect', { x: cx - 14, y: by + wall, width: 5.5, height: bhgt - wall, fill: RED, ...inkS }, v1);
    svgEl('rect', { x: cx + 8.5, y: by + wall, width: 5.5, height: bhgt - wall, fill: RED, ...inkS }, v1);
  }
  svgEl('line', { x1: bx - 8, x2: bx + bwid + 8, y1: by + bhgt + 0.8, y2: by + bhgt + 0.8, class: 'axis-line' }, v1);
  const note = (text, x, y, x2, y2) => {
    label(v1, x, y, text, 'rowlab', 'start');
    svgEl('path', { d: `M${x + 4} ${y + 4}Q${(x + x2) / 2 - 6} ${(y + y2) / 2 + 4} ${x2} ${y2}`, fill: 'none', stroke: 'var(--ink-2)', 'stroke-width': 1.2, 'stroke-linecap': 'round' }, v1);
    svgEl('circle', { cx: x2, cy: y2, r: 2, fill: 'var(--ink-2)' }, v1);
  };
  note(viz.stud.text, bx + 6, 60, bx + U + U / 2, by - 7);
  note(viz.tube.text, bx + U * 3 + 4, 214, bx + 2 * U + 11, by + 50);
  label(v1, bx, 236, viz.brick.text, 'rowlab', 'start');
  label(v1, bx, 278, String(N.patentYear), 'val intro-big', 'start');
  // patent sheet: built in if src/assets/patent-us3005282.(png|jpg|webp) exists
  const px = 268, py = 44, pw = 160, ph = 214;
  const sheets = import.meta.glob('../../assets/patent-us3005282.{png,jpg,jpeg,webp}', { eager: true, query: '?inline', import: 'default' });
  const sheet = Object.values(sheets)[0];
  if (sheet) {
    svgEl('rect', { x: px, y: py, width: pw, height: ph, fill: '#fff', stroke: 'var(--ink)', 'stroke-width': 1 }, v1);
    svgEl('image', { href: sheet, x: px + 4, y: py + 4, width: pw - 8, height: ph - 8, preserveAspectRatio: 'xMidYMid meet' }, v1);
  } else {
    svgEl('rect', { x: px, y: py, width: pw, height: ph, rx: 3, fill: 'color-mix(in srgb,var(--plate) 60%,transparent)', stroke: 'var(--ink-3)', 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, v1);
    svgEl('foreignObject', { x: px + 10, y: py + 70, width: pw - 20, height: 90 }, v1).innerHTML = `<p class="vizcap" style="text-align:center">${viz.patentSlot.text}</p>`;
  }
  svgEl('foreignObject', { x: px, y: py + ph + 5, width: pw, height: 36 }, v1).innerHTML = t(viz.patent, 'p', 'vizcap');

  // V2: all-time sets.
  const v2 = view();
  label(v2, W / 2, 160, num(N.setsAllTime), 'val intro-huge');
  label(v2, W / 2, 196, viz.sets.text, 'rowlab');

  // V3: kuso.
  const v3 = view();
  label(v3, W / 2, 150, '空想', 'val intro-huge');
  label(v3, W / 2, 196, viz.kuso.text, 'rowlab');

  // V4: share of sets since 2008, 100 studs.
  const v4 = view();
  const P = 22, x0 = W / 2 - 5 * P - 60, lit = Math.round(N.pctSince2008), studs = [];
  svgEl('rect', { class: 'plate', x: x0 - 3, y: 37, width: 10 * P + 6, height: 10 * P + 6, rx: 4 }, v4);
  for (let i = 0; i < 100; i++) { const s = stud(v4, x0 + (i % 10) * P, 40 + (9 - Math.floor(i / 10)) * P, P); if (i < lit) { s.style.setProperty('--d', i * 8 + 'ms'); studs.push(s); } }
  label(v4, x0 + 10 * P + 18, 120, N.pctSince2008 + '%', 'val intro-big', 'start');
  svgEl('foreignObject', { x: x0 + 10 * P + 18, y: 130, width: 120, height: 120 }, v4).innerHTML = `<p class="vizcap ph">${num(N.setsSince2008)} ${viz.era.text}</p>`;

  // V5: the box, dated.
  const v5 = view();
  svgEl('rect', { x: W / 2 - 110, y: 90, width: 220, height: 150, rx: 4, fill: 'var(--yellow)', stroke: 'var(--ink)', 'stroke-width': 2 }, v5);
  svgEl('rect', { x: W / 2 - 122, y: 72, width: 244, height: 24, rx: 3, fill: 'var(--yellow)', stroke: 'var(--ink)', 'stroke-width': 2 }, v5);
  svgEl('rect', { x: W / 2 - 78, y: 138, width: 156, height: 58, rx: 3, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, v5);
  label(v5, W / 2, 160, viz.box.text, 'axis-lab');
  label(v5, W / 2, 183, N.snapshot, 'val intro-mid');

  const MAP = [0, 1, 2, 3, 4, 5]; // step -> view
  let step = 0;
  // A cue has fired once its phrase has scrolled above the cue line (62% down the screen).
  const cueEls = [...sec.querySelectorAll('.cue')];
  const fired = (key) => { const e = cueEls.find((x) => x.dataset.cue === key); return !!e && e.getBoundingClientRect().top < innerHeight * (innerWidth < 900 ? 0.92 : 0.62); };
  function cues() {
    colGs.forEach((g, c) => g.classList.toggle('show', fired('c' + c)));
    cols.classList.toggle('four', fired('c3'));
    cueEls.forEach((e) => e.classList.toggle('hit', fired(e.dataset.cue)));
    // The stacks stay up while the brick is introduced; the big brick takes over at "Since the patenting".
    const v = step === 1 && !fired('brick') ? 0 : MAP[step];
    views.forEach((g, k) => g.classList.toggle('off', k !== v));
    legend(v === 0 ? viz.redesignsKey.text : v === 4 ? viz.eraKey.text : '');
  }
  addEventListener('scroll', cues, { passive: true }); addEventListener('resize', cues);
  start((i) => {
    step = i; cues();
    studs.forEach((s) => { s.classList.toggle('lit', i === 4); s.classList.toggle('s1', i === 4); });
  });
}
