// Hunch 4: Lego's own signal (Staff Pick). A scrapbook mock-up of a project page gets its three perks circled in marker,
// one per scroll step; then ribbons rain onto the supporter line, two 100-stud grids, and the balance scale tips
// slightly at the review stand. Every brick is drawn with brickSide / brickTop.
import './staffpick.css';
import { select } from 'd3-selection';
import 'd3-transition';
import { easeCubicInOut, easeCubicIn, easeElasticOut, easeBackOut } from 'd3-ease';
import { interpolateNumber } from 'd3-interpolate';
import { scaleSqrt } from 'd3-scale';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import { staffpick as C } from '../../../content/medium.js';
import { svgEl, stud, rng, brickSide } from '../../lib/brick.js';
import { makeScrolly, t, num } from '../../lib/section.js';
import { boldNums } from '../fanshop/popover.js';
import { hover } from '../../lib/section.js';
import { reduced } from '../../lib/state.js';

export const id = 'staffpick';
const S = d48.beat6.staff_pick;
const OR = S.era_adjusted_approval.staff_type.Si;           // 1.69, 1.02 to 2.79
const R10 = S.cohort_r10k;                                   // 50.0 vs 3.6
const T5 = S.timing_days.reached_5k, T1 = S.timing_days.reached_1k;
const GOLD = '#F2B705';

// ---------------------------------------------------------------------------------------------------------
// APPROXIMATED DATA. beat6.staff_pick holds only summary figures, not each pick's supporter count, so the
// 1,717 ribbons are placed with a seeded rng (identical on every load) to match the facts we do have:
//   - 43.1% of dated picks came before 1,000 supporters (timing_days.reached_1k.share_before)
//   - the median pick is 4 days after 1,000, i.e. the pile peaks just past 1,000
//   - 86.1% came before 5,000 (timing_days.reached_5k.share_before), 99.6% before 10,000
// Within each band the supporter count is drawn from a skewed curve; the exact shape is invented.
// ---------------------------------------------------------------------------------------------------------
function ribbonSupporters() {
  const r = rng(4717), out = [];
  const p1 = T1.share_before / 100, p5 = T5.share_before / 100, p10 = S.timing_days.reached_10k.share_before / 100;
  const pJust = p1 + (1 - p1) * 0.38;                         // a big bump of picks in the first ~450 supporters past 1,000
  for (let i = 0; i < S.picks_total; i++) {
    const u = r(), v = r();
    let s;
    if (u < p1) s = 1000 - 900 * Math.pow(v, 2.2);            // before 1,000, bunched up against it
    else if (u < pJust) s = 1000 + 450 * Math.pow(v, 1.6);    // just past 1,000 (the median lands here)
    else if (u < p5) s = 1450 + 3550 * Math.pow(v, 1.3);      // up to 5,000
    else if (u < p10) s = 5000 + 5000 * v;                    // up to 10,000
    else s = 10000;                                           // the last few, at the end of the line
    out.push(s);
  }
  return out;
}

// ---- little drawing helpers ----
const INK = 'var(--ink)';
function ribbonIcon(parent, r = 9, cls = '') {
  const g = svgEl('g', { class: 'rib ' + cls, transform: `scale(${r / 9})` }, parent);
  svgEl('polygon', { points: '-7,4 -11,20 -5.5,16.5 -2,21 0,6', fill: 'var(--red)', stroke: INK, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g);
  svgEl('polygon', { points: '7,4 11,20 5.5,16.5 2,21 0,6', fill: 'var(--red)', stroke: INK, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g);
  svgEl('circle', { r: 9.5, fill: 'var(--yellow)', stroke: INK, 'stroke-width': 1.3 }, g);
  svgEl('circle', { r: 6, fill: '#F6D262', stroke: INK, 'stroke-width': 0.9 }, g);
  svgEl('polygon', { points: '0,-3.6 1.1,-1.1 3.8,-1 1.7,0.8 2.4,3.5 0,2 -2.4,3.5 -1.7,0.8 -3.8,-1 -1.1,-1.1', fill: INK }, g);
  return g;
}
const rect = (p, x, y, w, h, fill, rx = 2, sw = 1.2) => svgEl('rect', { x, y, width: w, height: h, rx, fill, stroke: INK, 'stroke-width': sw }, p);

// The balance scale in its own local units: pivot at 0,0; beam half-length LB; the post runs down 170.
const LB = 135, HANG = 85;   // the plates hang about halfway down the post (170)
function makeScale(parent, labels) {
  const g = svgEl('g', { class: 'scale' }, parent);
  const body = svgEl('g', {}, g);
  brickSide(body, -52, 170, 104, 16, 'var(--plate)', 6);
  rect(body, -7, 0, 14, 170, '#8A867C', 2);
  const beam = svgEl('g', { class: 'beam' }, g);
  brickSide(beam, -LB - 10, -6, 2 * LB + 20, 12, 'var(--yellow)', 9);
  svgEl('circle', { r: 8, fill: 'var(--page)', stroke: INK, 'stroke-width': 1.4 }, g);
  const sides = [-1, 1].map((sgn) => {
    const hang = [svgEl('line', { stroke: INK, 'stroke-width': 1.3 }, g), svgEl('line', { stroke: INK, 'stroke-width': 1.3 }, g)];
    const pan = svgEl('g', { class: 'pan' }, g);
    brickSide(pan, -62, -2, 124, 13, 'var(--plate)', 8);   // pans ~35% larger than before so they read as weighing plates
    return { sgn, hang, pan };
  });
  // left pan: the ribbon (picked). right pan: a plain grey brick (not picked).
  const ribbon = ribbonIcon(sides[0].pan, 11, 'on-pan');
  ribbon.setAttribute('transform', 'translate(0 -28) scale(1.8)');
  brickSide(sides[1].pan, -26, -22, 52, 20, 'var(--ink-3)', 3);
  const lab = labels.map((txt, i) => { const tx = svgEl('text', { class: 'panlab', y: 33, 'text-anchor': 'middle', opacity: 0 }, sides[i].pan); tx.textContent = txt; return tx; });
  let cur = 0;
  const draw = (a) => {
    cur = a;
    beam.setAttribute('transform', `rotate(${a})`);
    const rad = (a * Math.PI) / 180;
    sides.forEach(({ sgn, hang, pan }) => {
      const ex = sgn * LB * Math.cos(rad), ey = sgn * LB * Math.sin(rad), py = ey + HANG;
      hang[0].setAttribute('x1', ex); hang[0].setAttribute('y1', ey); hang[0].setAttribute('x2', ex - 56); hang[0].setAttribute('y2', py);
      hang[1].setAttribute('x1', ex); hang[1].setAttribute('y1', ey); hang[1].setAttribute('x2', ex + 56); hang[1].setAttribute('y2', py);
      pan.setAttribute('transform', `translate(${ex} ${py})`);
    });
  };
  draw(0);
  return { g, draw, get angle() { return cur; }, ribbon, beam, labels: lab, pans: sides.map((s) => s.pan) };
}


// ---------------------------------------------------------------------------------------------------------
// The scrapbook: a made-up LEGO Ideas-like project page. No logo, no real names. Everything brick-shaped is brickSide.
// ---------------------------------------------------------------------------------------------------------
// A tiny brick-built lighthouse and café on an island (local units: ground at y=0, centred on the tower).
function lighthouse(parent, x, y, k) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${k})` }, parent);
  brickSide(g, -118, -14, 236, 14, 'var(--blue)', 15);
  brickSide(g, -78, -28, 150, 14, 'var(--green)', 9);
  brickSide(g, -74, -54, 54, 26, 'var(--orange)', 4);
  brickSide(g, -80, -63, 66 + 8, 9, 'var(--red)', 5);
  brickSide(g, -60, -44, 11, 16, '#FBFAF6', 1);
  brickSide(g, -42, -46, 14, 10, '#CFE0EE', 1);
  [[44, 'var(--red)'], [41, 'var(--page)'], [38, 'var(--red)'], [35, 'var(--page)'], [32, 'var(--red)']].forEach(([w, c], i) => brickSide(g, -w / 2, -28 - 14 * (i + 1), w, 14, c, 4));
  brickSide(g, -22, -106, 44, 8, 'var(--ink-2)', 5);
  brickSide(g, -12, -120, 24, 14, 'var(--yellow)', 3);
  brickSide(g, -17, -129, 34, 9, 'var(--red)', 4);
  return g;
}
const cloud = (p, x, y, k = 1) => { const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${k})` }, p); brickSide(g, 0, 0, 34, 8, '#fff', 3); brickSide(g, 8, -8, 20, 8, '#fff', 2); return g; };
// simple placeholder models for the other cards in the homepage row (local units: ground y=0, centred x=0)
const MODELS = [
  (g) => { brickSide(g, -62, -16, 124, 16, 'var(--green)', 8); brickSide(g, -46, -52, 92, 36, 'var(--orange)', 6); brickSide(g, -54, -66, 108, 14, 'var(--red)', 7); brickSide(g, -10, -42, 20, 26, '#FBFAF6', 2); },
  null,
  (g) => { brickSide(g, -56, -22, 112, 22, 'var(--purple)', 6); brickSide(g, -34, -50, 68, 28, 'var(--blue)', 4); brickSide(g, -24, -62, 14, 12, 'var(--yellow)', 1); brickSide(g, 10, -62, 14, 12, 'var(--yellow)', 1); },
  (g) => { brickSide(g, -48, -30, 96, 30, 'var(--yellow)', 6); brickSide(g, -30, -60, 60, 30, 'var(--red)', 4); brickSide(g, -14, -78, 28, 18, 'var(--green)', 2); },
];
const BGS = ['#F6E7B8', '#CFE0EE', '#D9CFEA', '#CFE8DA'];
const DARKRED = 'color-mix(in srgb, var(--red) 62%, #000)';
const THUMB = 'M1 9h4v10H1z M7 10l4-8q3-.5 2.6 3L13 8h5.4q2 .2 1.6 2.4l-1.4 6.8q-.4 1.8-2.2 1.8H7z';
const CHAT = 'M2 2h17a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 19 15h-8l-5 4v-4H2a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 2 2z';
// A project card in the real site's layout, in local units 250 x 330. Flat brick style, all names and counts made up.
function drawCard(parent, o) {
  const W = 250, H = 330, IH = 190;
  const g = svgEl('g', { class: 'pcard' }, parent);
  rect(g, 0, 0, W, H, INK, 5, 0).setAttribute('transform', 'translate(5 5)');
  rect(g, 0, 0, W, H, '#fff', 5, 1.5);
  svgEl('rect', { x: 0.75, y: 0.75, width: W - 1.5, height: IH - 0.75, rx: 4, fill: o.bg, stroke: 'none' }, g);
  // model
  if (o.lighthouse) {
    svgEl('rect', { x: 1, y: 164, width: W - 2, height: IH - 164, fill: '#B7D3E8' }, g);
    cloud(g, 24, 38, 1.1); cloud(g, 150, 28, 0.9);
    lighthouse(g, 130, 166, 0.88);
  } else {
    svgEl('rect', { x: 1, y: 158, width: W - 2, height: IH - 158, fill: 'rgba(0,0,0,.06)' }, g);
    cloud(g, 30, 34, 0.9);
    const mg = svgEl('g', { transform: `translate(${W / 2 - 6} 160) scale(1.25)` }, g);
    MODELS[o.model](mg);
  }
  svgEl('line', { x1: 0, y1: IH, x2: W, y2: IH, stroke: INK, 'stroke-width': 1.2 }, g);
  // corner banner: the Staff Pick ribbon
  if (o.ribbon) {
    const rb = svgEl('g', { class: 'cornerrib' }, g);
    svgEl('polygon', { points: `${W - 98},0.75 ${W - 0.75},0.75 ${W - 0.75},98`, fill: DARKRED }, rb);
    svgEl('text', { class: 'sp-rib', transform: `translate(${W - 35} 35) rotate(45)`, 'text-anchor': 'middle', y: 3.5 }, rb).textContent = 'STAFF PICK';
    svgEl('polygon', { transform: `translate(${W - 19} 20) scale(1.25)`, points: '0,-8 2.3,-2.6 8,-2.2 3.7,1.6 5,7.3 0,4.3 -5,7.3 -3.7,1.6 -8,-2.2 -2.3,-2.6', fill: '#fff' }, rb);
  }
  // supporters tab
  if (o.tab) {
    svgEl('polygon', { points: `1,${IH - 26} 128,${IH - 26} 118,${IH - 1} 1,${IH - 1}`, fill: 'var(--yellow)' }, g);
    svgEl('text', { class: 'sp-tabtxt', x: 12, y: IH - 8.5 }, g).textContent = '1K SUPPORTERS';
  }
  // avatar + username, title, counts
  svgEl('circle', { cx: 26, cy: IH + 28, r: 12, fill: o.av, stroke: INK, 'stroke-width': 1.2 }, g);
  if (o.text) {
    svgEl('text', { class: 'sp-user', x: 45, y: IH + 33 }, g).textContent = 'brickbuilder_42';
    svgEl('text', { class: 'sp-title big', x: 14, y: IH + 74 }, g).textContent = 'The Lighthouse Café';
  } else {
    rect(g, 45, IH + 24, 92, 8, '#D8D2C4', 4, 0);
    rect(g, 14, IH + 62, 150, 12, '#CFC8B8', 6, 0); rect(g, 14, IH + 80, 96, 12, '#CFC8B8', 6, 0);
  }
  const fy = H - 26;
  if (o.text) {
    const ic = (d, x) => svgEl('path', { d, transform: `translate(${x} ${fy - 11}) scale(.78)`, fill: 'none', stroke: 'var(--ink-2)', 'stroke-width': 1.7, 'stroke-linejoin': 'round' }, g);
    svgEl('text', { class: 'sp-ct', x: 14, y: fy + 4 }, g).textContent = '1,204'; ic(THUMB, 53);
    svgEl('text', { class: 'sp-ct', x: 86, y: fy + 4 }, g).textContent = '86'; ic(CHAT, 108);
    svgEl('text', { class: 'sp-ct', x: 160, y: fy + 4 }, g).textContent = '212 days';
    svgEl('circle', { cx: 232, cy: fy, r: 7.5, fill: 'none', stroke: 'var(--ink-2)', 'stroke-width': 1.7 }, g);
    svgEl('path', { d: `M232 ${fy - 4} V${fy} l3.5 2`, fill: 'none', stroke: 'var(--ink-2)', 'stroke-width': 1.5, 'stroke-linecap': 'round' }, g);
  } else {
    rect(g, 14, fy - 4, 44, 8, '#D8D2C4', 4, 0); rect(g, 70, fy - 4, 30, 8, '#D8D2C4', 4, 0); rect(g, 176, fy - 4, 58, 8, '#D8D2C4', 4, 0);
  }
  return g;
}

const MARK = 'var(--red)';
// A wobbly hand-drawn marker loop (an ellipse, or a boxy one) that overshoots where it started.
function markerPath(cx, cy, rx, ry, seed, boxy = 0) {
  const r = rng(seed), a0 = -2.5 + (r() - 0.5) * 0.6, turns = 1.13, N = 64, ph = r() * 6, pts = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = a0 + u * turns * 2 * Math.PI;
    const wob = 1 + 0.035 * Math.sin(3 * a + ph) + 0.02 * Math.sin(5 * a + ph * 2);
    const grow = 0.965 + 0.075 * u;
    let c = Math.cos(a), s = Math.sin(a);
    if (boxy) { const e = 2 / (2 + boxy); c = Math.sign(c) * Math.abs(c) ** e; s = Math.sign(s) * Math.abs(s) ** e; }
    pts.push([cx + c * rx * wob * grow, cy + s * ry * wob * grow]);
  }
  return 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
}

// Three scenes on one made-up page: (1) the project card, (2) the Filters panel beside it, (3) the homepage strip.
// Each perk has a marker circle and a taped hand-written note, parented to the scene it belongs to.
const CARD_X = 195, CARD_Y = 80, SHIFT = -169;   // filter scene: card at x 26 and panel at 326, so both sit an even ~20px in from the frame
function buildScrapbook(parent) {
  const svg = svgEl('svg', { class: 'viz scrap', viewBox: '0 0 640 470', role: 'img',
    'aria-label': 'A made-up project page for an idea called The Lighthouse Café, shown as a mock-up. Three Staff Pick perks are circled in marker one at a time: the ribbon on the project card, the Staff Picks only filter, and the Staff Picks tab and row on the homepage.' }, parent);
  // the page
  rect(svg, 14, 14, 620, 450, INK, 6, 0);
  rect(svg, 6, 6, 624, 450, '#FBFAF6', 6, 1.6);
  const nav = svgEl('g', {}, svg);
  svgEl('path', { d: 'M6 46 V12 a6 6 0 0 1 6 -6 H624 a6 6 0 0 1 6 6 V46 Z', fill: 'var(--plate)', stroke: INK, 'stroke-width': 1.6 }, nav);
  brickSide(nav, 24, 22, 30, 16, 'var(--red)', 2);
  [[68, 54], [130, 40], [178, 48]].forEach(([x, w]) => rect(nav, x, 26, w, 7, '#CFC8B8', 3.5, 0));
  rect(nav, 488, 15, 126, 22, 'var(--page)', 11, 1.1);
  svgEl('circle', { cx: 501, cy: 26, r: 4.2, fill: 'none', stroke: 'var(--ink-3)', 'stroke-width': 1.3 }, nav);

  const gCard = svgEl('g', { class: 'sc sc-card' }, svg);
  const gFilter = svgEl('g', { class: 'sc sc-filter' }, svg);
  const gHome = svgEl('g', { class: 'sc sc-home' }, svg);
  gHome.style.transformOrigin = '320px 230px';

  // --- scene 1: the card, large ---
  const card = svgEl('g', { transform: `translate(${CARD_X} ${CARD_Y})` }, gCard);
  drawCard(card, { bg: '#CFE0EE', lighthouse: true, ribbon: true, tab: true, text: true, av: 'var(--purple)' });

  // --- scene 2: the Filters panel ---
  const px = 326, py = CARD_Y, pw = 280, ph = 330;   // same top and height as the card beside it, so the two line up
  rect(gFilter, px + 5, py + 5, pw, ph, INK, 6, 0);
  rect(gFilter, px, py, pw, ph, '#fff', 6, 1.5);
  svgEl('text', { class: 'sp-fh', x: px + pw / 2 - 8, y: py + 28, 'text-anchor': 'middle' }, gFilter).textContent = 'Filters';
  svgEl('path', { d: `M${px + pw / 2 + 26} ${py + 20} h14 M${px + pw / 2 + 26} ${py + 27} h14`, stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, gFilter);
  svgEl('path', { d: `M${px + pw - 28} ${py + 17} l11 11 M${px + pw - 17} ${py + 17} l-11 11`, stroke: INK, 'stroke-width': 1.8, 'stroke-linecap': 'round' }, gFilter);
  svgEl('line', { x1: px, y1: py + 42, x2: px + pw, y2: py + 42, stroke: 'var(--rule)', 'stroke-width': 1.2 }, gFilter);
  const radios = (head, hy, items, sel) => {
    svgEl('text', { class: 'sp-fhd', x: px + 16, y: hy }, gFilter).textContent = head;
    items.forEach((lab, i) => {
      const cy = hy + 19 + i * 19;
      svgEl('circle', { cx: px + 30, cy, r: 6.5, fill: '#fff', stroke: i === sel ? INK : 'var(--ink-3)', 'stroke-width': 1.6 }, gFilter);
      if (i === sel) svgEl('circle', { cx: px + 30, cy, r: 3.4, fill: INK }, gFilter);
      svgEl('text', { class: 'sp-fopt', x: px + 46, y: cy + 4.5 }, gFilter).textContent = lab;
    });
  };
  radios('Supporters', py + 66, ['0 - 999', '1,000 - 4,999', '5,000 - 9,999', '10,000', 'All'], 4);
  radios('Type of idea', py + 190, ['Original ideas', 'Third-Party IP', 'Both'], 2);
  const ry = py + 281;
  svgEl('text', { class: 'sp-fhd', x: px + 16, y: ry + 5 }, gFilter).textContent = 'Staff Picks only';
  rect(gFilter, px + pw - 36, ry - 10, 20, 20, INK, 4, 1);
  svgEl('path', { d: `M${px + pw - 31} ${ry} l4 4 l8 -8`, fill: 'none', stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gFilter);

  // --- scene 3: the homepage strip ---
  const ty = 66;
  rect(gHome, 22, ty, 196, 32, '#ECE8DE', 16, 0);
  svgEl('text', { class: 'sp-pill', x: 22 + 48, y: ty + 21, 'text-anchor': 'middle' }, gHome).textContent = 'Latest Ideas';
  rect(gHome, 116, ty + 2, 100, 28, INK, 14, 0);
  svgEl('text', { class: 'sp-pill on', x: 166, y: ty + 21, 'text-anchor': 'middle' }, gHome).textContent = 'Staff Picks';
  svgEl('circle', { cx: 240, cy: ty + 16, r: 8, fill: 'none', stroke: INK, 'stroke-width': 1.4 }, gHome);
  svgEl('path', { d: `M240 ${ty + 15} v5 M240 ${ty + 11.6} v.2`, stroke: INK, 'stroke-width': 1.8, 'stroke-linecap': 'round' }, gHome);
  rect(gHome, 508, ty, 112, 32, '#ECE8DE', 16, 0);
  svgEl('text', { class: 'sp-pill', x: 548, y: ty + 21, 'text-anchor': 'middle' }, gHome).textContent = 'See more';
  svgEl('path', { d: `M590 ${ty + 10} l6 6 l-6 6`, fill: 'none', stroke: INK, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gHome);
  const cy0 = 132, ck = 0.56;
  [0, 1, 2, 3].forEach((i) => {
    const cg = svgEl('g', { transform: `translate(${22 + i * 152} ${cy0}) scale(${ck})` }, gHome);
    const ours = i === 1;
    drawCard(cg, { bg: ours ? '#CFE0EE' : BGS[i], lighthouse: ours, model: i, ribbon: true, tab: i === 1 || i === 2, text: ours, av: ['var(--green)', 'var(--purple)', 'var(--orange)', 'var(--blue)'][i] });
  });

  // --- the three perks ---
  const labels = C.perks;                        // Ribbon, Staff Picks filter, Homepage feature
  const defn = [
    { parent: gCard, ox: CARD_X, oy: CARD_Y, marks: [markerPath(250 - 36, 36, 56, 54, 11)], note: [250 + 34, 10, -3], arrow: null, lines: [labels[0]] },
    { parent: gFilter, ox: 0, oy: 0, marks: [markerPath(px + pw / 2, py + 281, 134, 17, 13, 2.2)], note: [px + pw - 136, py + 296, 3], arrow: null, lines: ['Staff Picks', 'filter'] },
    { parent: gHome, ox: 0, oy: 0, marks: [markerPath(168, ty + 16, 57, 24, 12), markerPath(320, 226, 304, 106, 15, 3)], note: [272, 356, -2], arrow: null, lines: ['Homepage', 'feature'] },
  ];
  const out = defn.map((d) => {
    const g = svgEl('g', { class: 'mk' }, d.parent);
    const paths = d.marks.map((m) => {
      const path = svgEl('path', { class: 'mk-loop', d: m, fill: 'none', stroke: MARK, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: `translate(${d.ox} ${d.oy})` }, g);
      const len = path.getTotalLength(); path.style.strokeDasharray = len; path.style.strokeDashoffset = len; path._len = len;
      return path;
    });
    const [nx, ny, rot] = d.note;
    const w = Math.max(...d.lines.map((l) => l.length)) * 9.2 + 26, h = d.lines.length * 28 + 14;
    const note = svgEl('g', { class: 'mk-note', transform: `translate(${nx + d.ox} ${ny + d.oy}) rotate(${rot})` }, g);
    rect(note, 3, 3, w, h, INK, 2, 0);
    rect(note, 0, 0, w, h, '#FFF3A8', 2, 1.3);
    rect(note, w / 2 - 22, -7, 44, 13, 'rgba(255,255,255,.7)', 1, 0.8);
    d.lines.forEach((l, j) => { svgEl('text', { class: 'mk-text', x: 13, y: 27 + j * 28 }, note).textContent = l; });
    return { g, paths, note, arr: null };
  });
  return { svg, out, gCard, gFilter, gHome };
}

export function mount(app) {
  // perk phrases in the paragraph get <b> so the highlight can follow the marker
  const PH = [/(special ribbon)/, /(a separate category in filters)/, /(a dedicated feature on the homepage)/];
  let perkText = C.paras[1].text;
  // circles follow the sentence order: ribbon, filters, homepage
  [0, 1, 2].forEach((i) => { perkText = perkText.replace(PH[i], `<b class="perk-b" data-p="${i}">$1</b>`); });
  const para = (b) => t({ ...b, text: boldNums(b.text) });
  const steps = [
    `<span class="hunch-badge">${C.kicker}</span>${t(C.title, 'h2', 'hunch-q')}${t(C.paras[0])}`,
    t({ ...C.paras[1], text: perkText }),
    para(C.paras[2]), para(C.paras[3]), para(C.paras[4]),
  ];
  const { sec, stage, legend, start } = makeScrolly(app, { id, steps });
  sec.dataset.hunch = '4'; sec.dataset.verdict = C.verdict.join(',');
  const stepEls = [...sec.querySelectorAll('.step')];
  stepEls[1].classList.add('perks'); stepEls[3].classList.add('tall');

  const vt = document.createElement('p'); vt.className = 'viz-title'; stage.insertBefore(vt, stage.firstChild);
  const wrap = document.createElement('div'); wrap.className = 'sp-vis'; stage.insertBefore(wrap, vt.nextSibling);
  const VT = ['A made-up project page, for illustration purposes only.', null, 'When picks arrive, by number of supporters at the time', 'When picks arrive, by number of supporters at the time', 'Odds of approval: picked vs not picked'];
  VT[1] = VT[0];
  const GRID_T = 'Reached 10,000: picked vs not picked';
  const LEG = ['', '', 'One square = one Staff Pick | Across = supporters when picked (square-root scale)', 'One square = one Staff Pick | Across = supporters when picked (square-root scale)', 'Marker = era-adjusted approval odds, picked vs not | 1.0 = no difference | Bracket = likely range'];
  const GRID_LEG = 'One stud = 1 idea in 100';

  const scrap = buildScrapbook(wrap);

  const svg = svgEl('svg', { class: 'viz chart', role: 'img',
    'aria-label': `Staff Pick ribbons and a balance scale. ${num(S.picks_total)} pages carry a Staff Pick ribbon. Half of all picks arrive within ${T1.median} days of an idea passing 1,000 supporters, and ${Math.round(T5.share_before)}% come before 5,000. Picked ideas reach 10,000 supporters ${R10.staff}% of the time, against ${R10.non_staff}% for ideas not picked. After adjusting for era, picked ideas have ${OR.OR} times the odds of approval, likely range ${OR.ci[0]} to ${OR.ci[1]}.` }, wrap);
  const panel = document.createElement('div'); panel.className = 'whatis'; panel.hidden = true; panel.setAttribute('role', 'note');
  panel.innerHTML = `${t(C.whatIs, 'p')}<button type="button" class="x" aria-label="Close">Close</button>`;
  stage.appendChild(panel);
  const openWhat = (on) => { panel.hidden = on === undefined ? !panel.hidden : !on; };
  panel.querySelector('.x').addEventListener('click', () => { openWhat(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') openWhat(false); });

  const mq = matchMedia('(max-width:899px)');
  let swapT, ctitle, M, L, step = 0, sub = 0, perkIdx = -1, rained = false, sc, vTime, vGrid, vStand, band, ribs = [], climber, axisLine, grid1 = [], bracket, timers = [];
  const anim = () => !reduced();
  const Tr = (sel, dur, delay = 0, ease = easeCubicInOut) => (anim() && dur ? sel.transition().duration(dur).delay(delay).ease(ease) : sel.interrupt());
  const view = (el, on, delay = 0) => { el.style.transitionDelay = on && anim() ? delay + 's' : '0s'; el.classList.toggle('off', !on); };

  function build() {
    M = mq.matches; svg.replaceChildren(); ribs = []; grid1 = [];
    L = M ? { W: 390, H: 340, k: 0.62, piv: [195, 104], rw: 2.0, rh: 2.4, cw: 2.1, rows: 40, axY: 300, mx: 22, g1: 12, g1y: 76, stand: [195, 82, 0.58] }
      : { W: 700, H: 376, k: 1, piv: [350, 150], rw: 3.1, rh: 3.5, cw: 3.3, rows: 44, axY: 395, mx: 36, g1: 15, g1y: 84, stand: [350, 46, 0.74] };   // the scale sits higher, clear of the odds line below
    svg.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`);

    // chart title, inside the svg so it always sits just above the chart
    ctitle = svgEl('text', { class: 'ctitle', x: L.W / 2, y: M ? 16 : 20, 'text-anchor': 'middle' }, svg);
    // --- view: timing (supporter line + ribbons) ---
    vTime = svgEl('g', { class: 'view off' }, svg);
    const x0 = L.mx, x1 = L.W - L.mx, ay = L.axY;
    const X = scaleSqrt().domain([0, 10000]).range([x0, x1]);
    band = svgEl('g', { class: 'band' }, vTime);
    const bandTop = ay - L.rows * L.rh - 44;
    svgEl('rect', { x: x0, y: bandTop, width: X(5000) - x0, height: ay - bandTop, rx: 4 }, band);
    svgEl('text', { class: 'bandlab', x: x0 + 8, y: bandTop + 20 }, band).textContent = C.labels.band;
    hover(svgEl('rect', { class: 'hit', x: x0, y: bandTop, width: X(5000) - x0, height: ay - bandTop }, band),
      `${num(S.picks_total)} Staff Picks in all<br>${T5.share_before}% arrive before 5,000 supporters<br>median ${T1.median} days after 1,000`);
    [[0, '0'], [1000, '1,000'], [5000, '5,000'], [10000, '10,000']].forEach(([v, lab]) => {
      svgEl('line', { class: 'tick', x1: X(v), y1: ay, x2: X(v), y2: ay + 7 }, vTime);
      svgEl('text', { class: 'tlab', x: Math.min(Math.max(X(v), x0 + 4), x1 - 6), y: ay + 24, 'text-anchor': v === 0 ? 'start' : v === 10000 ? 'end' : 'middle' }, vTime).textContent = lab;
      if (v === 1000) svgEl('line', { class: 'refv', x1: X(v), y1: ay, x2: X(v), y2: bandTop + 30 }, vTime);
    });
    svgEl('text', { class: 'axlab', x: (x0 + x1) / 2, y: ay + (M ? 48 : 52), 'text-anchor': 'middle' }, vTime).textContent = 'Supporters the idea had when the pick arrived';
    axisLine = svgEl('line', { class: 'axis', x1: x0, y1: ay, x2: x1, y2: ay }, vTime);
    axisLine.style.strokeDasharray = x1 - x0;
    const pts = ribbonSupporters(), cols = Math.floor((x1 - x0) / L.cw), hts = new Array(cols).fill(0), rr = rng(99);
    const order = pts.map((s, i) => [s, i]).sort((a, b) => a[0] - b[0]);
    const ribLayer = svgEl('g', { class: 'ribs' }, vTime);
    order.forEach(([s]) => {
      let c = Math.min(cols - 1, Math.floor((X(s) - x0) / L.cw)), best = c;
      for (let d = 0; d < cols; d++) { const a = c - d, b = c + d; if (a >= 0 && hts[a] < L.rows) { best = a; break; } if (b < cols && hts[b] < L.rows) { best = b; break; } }
      const row = hts[best]++;
      const y = ay - 2 - (row + 1) * L.rh, x = x0 + best * L.cw;
      const el = svgEl('rect', { class: 'rb' + (rr() < 0.35 ? ' alt' : ''), x, width: L.rw, height: L.rh - 0.35, rx: 0.5, y }, ribLayer);
      ribs.push({ el, y, dx: (X(s) - x0) / (x1 - x0), r: rr() });
    });
    climber = svgEl('g', { class: 'climber' }, vTime);
    brickSide(climber, -9, -11, 18, 8, 'var(--yellow)', 2);
    climber.setAttribute('transform', `translate(${x0} ${ay})`); climber.style.opacity = 0;
    vTime._x = [x0, x1];
    vTime.setAttribute('transform', `translate(0 ${-(bandTop - (M ? 54 : 60))})`);

    // --- view: gate 1, two 10x10 stud grids ---
    vGrid = svgEl('g', { class: 'view off' }, svg);
    const Q = L.g1, gw = 10 * Q, gx = [L.W / 2 - gw - (M ? 24 : 56), L.W / 2 + (M ? 24 : 56)], gy = L.g1y;
    [[C.labels.picked, R10.staff], [C.labels.notPicked, R10.non_staff]].forEach(([lab, v], i) => {
      const k = Math.round(v);
      svgEl('text', { class: 'rowlab', x: gx[i] + gw / 2, y: gy - 16, 'text-anchor': 'middle' }, vGrid).textContent = lab;
      svgEl('rect', { class: 'plate', x: gx[i] - 2, y: gy - 2, width: gw + 4, height: gw + 4, rx: 3 }, vGrid);
      let j = 0;
      for (let r = 9; r >= 0; r--) for (let c = 0; c < 10; c++, j++) {
        const s = stud(vGrid, gx[i] + c * Q, gy + r * Q, Q);
        if (j < k) { s.dataset.on = 's3'; s.style.setProperty('--d', j * 14 + 'ms'); grid1.push(s); }
      }
      svgEl('text', { class: 'pct', x: gx[i] + gw / 2, y: gy + gw + (M ? 26 : 32), 'text-anchor': 'middle' }, vGrid).textContent = `${v}%`;
      hover(svgEl('rect', { class: 'hit', x: gx[i] - 2, y: gy - 2, width: gw + 4, height: gw + 4, rx: 3 }, vGrid),
        `${lab}: ${v}% reached 10,000 supporters<br>one stud = 1 idea in 100`);
    });
    const tg = svgEl('g', { class: 'gtag' }, vGrid);
    const tw = C.labels.tag.length * (M ? 6.4 : 7.4) + 20;
    const tgx = gx[0] + gw / 2 - tw / 2, tgy = gy + gw + (M ? 40 : 50);
    rect(tg, tgx, tgy, tw, 22, 'var(--yellow)', 11); svgEl('text', { class: 'tagtxt', x: gx[0] + gw / 2, y: tgy + 15, 'text-anchor': 'middle' }, tg).textContent = C.labels.tag;

    // --- view: gate 2, the review stand and the odds bracket ---
    vStand = svgEl('g', { class: 'view off' }, svg);
    const [sx, sy, sk] = L.stand;
    const standY = sy + 186 * sk;
    brickSide(vStand, sx - 150 * sk, standY, 300 * sk, 22 * sk, 'var(--plate)', 9);
    brickSide(vStand, sx - 105 * sk, standY + 22 * sk, 210 * sk, 20 * sk, '#CFC8B8', 0);
    const lo = 0.5, hi = 3.0, bx0 = L.mx + 10, bx1 = L.W - L.mx - 10, ox = (v) => bx0 + ((v - lo) / (hi - lo)) * (bx1 - bx0);
    const by = L.H - (M ? 62 : 84);
    svgEl('line', { class: 'axis', x1: bx0, y1: by + 18, x2: bx1, y2: by + 18 }, vStand);
    [0.5, 1, 1.5, 2, 2.5, 3].forEach((v) => {
      svgEl('line', { class: 'tick', x1: ox(v), y1: by + 18, x2: ox(v), y2: by + 24 }, vStand);
      svgEl('text', { class: 'tlab', x: ox(v), y: by + 40, 'text-anchor': 'middle' }, vStand).textContent = v.toFixed(1);
    });
    svgEl('line', { class: 'refv', x1: ox(1), y1: by - 34, x2: ox(1), y2: by + 18 }, vStand);
    const rb = rng(31), a = ox(OR.ci[0]), b = ox(OR.ci[1]), n = 14, up = M ? 9 : 12;
    let d = `M${a} ${by + 6} L${a + (rb() - 0.5)} ${by - up * 0.2}`;
    for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n, y = by - up + Math.sin(i * 1.3) * 2.2 + (rb() - 0.5) * 3; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
    d += ` L${b + (rb() - 0.5)} ${by + 6}`;
    bracket = svgEl('g', { class: 'bracket' }, vStand);
    svgEl('path', { d, fill: 'none', stroke: INK, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, bracket);
    const mk = svgEl('g', { class: 'marker', transform: `translate(${ox(OR.OR)} ${by + 4})` }, bracket);
    brickSide(mk, -11, -6, 22, 11, 'var(--yellow)', 2);
    svgEl('text', { class: 'orv', x: ox(OR.OR), y: by - up - 10, 'text-anchor': 'middle' }, bracket).textContent = OR.OR.toFixed(2);
    svgEl('text', { class: 'tlab ci', x: a, y: by + 56, 'text-anchor': 'middle' }, vStand).textContent = OR.ci[0].toFixed(2);
    svgEl('text', { class: 'tlab ci', x: b, y: by + 56, 'text-anchor': 'middle' }, vStand).textContent = OR.ci[1].toFixed(2);
    hover(svgEl('rect', { class: 'hit', x: a - 6, y: by - up - 26, width: b - a + 12, height: up + 40, rx: 4 }, bracket),
      `Picked vs not picked, era-adjusted odds of approval<br>${OR.OR} times, likely range ${OR.ci[0]} to ${OR.ci[1]}<br>${S.era_adjusted_approval.events} approvals among ${num(S.era_adjusted_approval.n)} decided ideas`);

    // --- the scale (one object, at the review stand) ---
    sc = makeScale(svg, [C.labels.picked, C.labels.notPicked]);
    sc.g.classList.add('off');
    sc.g.setAttribute('transform', `translate(${L.stand[0]} ${L.stand[1] + 60}) scale(${L.stand[2]})`);
    const tap = (el, label) => {
      el.setAttribute('tabindex', 0); el.setAttribute('role', 'button'); el.setAttribute('aria-label', label); el.classList.add('tappable');
      el.addEventListener('click', (e) => { e.stopPropagation(); openWhat(); });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWhat(); } });
    };
    svgEl('circle', { class: 'pulse', r: 14, cx: 0, cy: 0, fill: 'none' }, sc.ribbon);
    svgEl('circle', { class: 'rhit', r: 18, fill: 'transparent' }, sc.ribbon);
    tap(sc.ribbon, 'What is a Staff Pick?');
    setScrap(perkIdx, false);
    apply(false);
  }

  // ---------- the scrapbook: circle and annotate one perk at a time ----------
  let sceneIdx = -1;
  function setScrap(idx, animate) {
    const was = sceneIdx; sceneIdx = idx;
    const go = animate && anim();
    // scene motion, one thing at a time: card slides, then the filter panel arrives; or both leave, then the homepage pulls back
    const cardOn = idx <= 1, filterOn = idx === 1, homeOn = idx >= 2;
    const st = (el, on, delay, tf) => { el.style.transitionDelay = go ? delay + 's' : '0s'; el.style.opacity = on ? 1 : 0; el.style.transform = tf; el.style.pointerEvents = 'none'; };
    st(scrap.gCard, cardOn, was >= 2 && idx < 2 ? 0.45 : 0, `translate(${idx >= 1 ? SHIFT : 0}px,0)`);
    st(scrap.gFilter, filterOn, filterOn ? (was < 1 ? 0.65 : 0.9) : 0, filterOn ? 'translate(0,0)' : 'translate(60px,0)');
    st(scrap.gHome, homeOn, homeOn ? 0.45 : 0, homeOn ? 'scale(1)' : 'scale(1.28)');
    const base = idx === 0 ? 0.15 : idx === 1 ? 1.35 : 1.2;
    scrap.out.forEach((o, i) => {
      const on = i === idx, done = i < idx, show = i <= idx;
      o.g.classList.toggle('cur', on); o.g.classList.toggle('done', done);
      o.paths.forEach((path, j) => {
        path.style.transition = go && show ? `stroke-dashoffset .8s cubic-bezier(.5,0,.3,1) ${on ? base + j * 0.6 : 0}s` : 'none';
        path.style.visibility = show ? 'visible' : 'hidden';
        path.style.strokeDashoffset = show ? 0 : path._len;
      });
      o.note.style.transitionDelay = on && go ? (base + 0.6 + (o.paths.length - 1) * 0.6) + 's' : '0s';
    });
    sec.querySelectorAll('.perk-b').forEach((b) => b.classList.toggle('on', +b.dataset.p === idx));
  }

  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const tilt = (a, dur, ease = easeCubicInOut) => {
    if (!anim() || !dur) { select(sc.beam).interrupt('tilt'); sc.draw(a); return; }
    const i = interpolateNumber(sc.angle, a);
    select(sc.beam).transition('tilt').duration(dur).ease(ease).tween('a', () => (tt) => sc.draw(i(tt)));
  };

  function rain() {
    const [x0, x1] = vTime._x;
    climber.style.opacity = 1;
    const run = anim();
    Tr(select(climber), run ? 1500 : 0, 0, easeCubicInOut).attr('transform', `translate(${x1} ${L.axY})`);
    if (run) select(axisLine).style('stroke-dashoffset', x1 - x0).transition().duration(1500).ease(easeCubicInOut).style('stroke-dashoffset', 0);
    else axisLine.style.strokeDashoffset = 0;
    ribs.forEach((r) => {
      const el = select(r.el);
      if (!run) { el.attr('y', r.y).style('opacity', 1); return; }
      el.interrupt().attr('y', r.y - 150 - r.r * 60).style('opacity', 0)
        .transition().delay(r.dx * 1500 + r.r * 500).duration(520).ease(easeCubicIn).attr('y', r.y).style('opacity', 1);
    });
    rained = true;
    if (run) timers.push(setTimeout(() => { climber.style.opacity = 0; }, 1700)); else climber.style.opacity = 0;
  }
  function unrain() { ribs.forEach((r) => select(r.el).interrupt().style('opacity', 0)); axisLine.style.strokeDashoffset = L.W; rained = false; climber.style.opacity = 0; select(climber).interrupt().attr('transform', `translate(${vTime._x[0]} ${L.axY})`); }

  let prev = -1;
  function apply(animate) {
    const from = prev; prev = step;
    const doAnim = animate && anim();
    clearTimers();
    const scrapOn = step <= 1, gridOn = step === 3 && sub === 1;
    // the visual that is leaving fades out, then drops out of the layout so the stage re-centres on the other
    scrap.svg.classList.toggle('off', !scrapOn); svg.classList.toggle('off', scrapOn);
    clearTimeout(swapT);
    if (scrapOn) { scrap.svg.style.display = ''; swapT = setTimeout(() => { svg.style.display = 'none'; }, 550); }
    else { svg.style.display = ''; swapT = setTimeout(() => { scrap.svg.style.display = 'none'; }, 550); }
    // staged: the chart view that is leaving fades first, the next one follows
    view(vTime, step === 2 || (step === 3 && sub === 0));
    view(vGrid, gridOn, 0.55); view(vStand, step === 4, 0.4);
    band.classList.toggle('on', step >= 3);
    vt.textContent = VT[step] && step <= 1 ? VT[step] : '';
    ctitle.textContent = gridOn ? GRID_T : (VT[step] || '');
    legend(gridOn ? GRID_LEG : LEG[step]);
    sc.labels.forEach((l) => { l.style.transition = 'opacity .5s'; l.setAttribute('opacity', step === 4 ? 1 : 0); });
    // the scale only appears at the review stand
    if (step === 4) {
      const rise = from !== 4;
      if (rise) { sc.g.setAttribute('transform', `translate(${L.stand[0]} ${L.stand[1] + 60}) scale(${L.stand[2]})`); sc.g.style.opacity = 0; sc.draw(0); }
      sc.g.classList.remove('off');
      Tr(select(sc.g), 900, doAnim ? 500 : 0, easeBackOut).attr('transform', `translate(${L.stand[0]} ${L.stand[1]}) scale(${L.stand[2]})`).style('opacity', 1);
      tilt(-4, doAnim ? 2600 : 0, easeElasticOut);
    } else { sc.g.classList.add('off'); sc.g.style.opacity = 0; }
    if (step === 2 || step === 3) { if (!rained) { if (doAnim) timers.push(setTimeout(rain, 700)); else rain(); } }
    else if (step <= 1 && rained) unrain();
    grid1.forEach((s) => { s.classList.toggle('lit', gridOn); s.classList.toggle('s3', gridOn); });
    bracket.classList.toggle('on', step === 4);
    if (step !== 4) openWhat(false);
    if (step > 1) setScrap(2, false);
  }

  // ---------- sub-beats inside the two tall cards: driven by how far the pinned paragraph has scrolled ----------
  // progress 0..1 through a tall card's pinned stretch
  const progress = (el) => {
    const r = el.getBoundingClientRect(), p = el.querySelector('.card > p, .card > *:last-child'), ph = p ? p.getBoundingClientRect().height : 0;
    const pin = innerHeight * (M ? 0.3 : 0.36);
    return (pin - r.top) / Math.max(1, r.height - ph - (M ? innerHeight * 0.1 : 0));
  };
  // the perks play one at a time: scrolling fast queues the next one until the current circle has been drawn
  let perkWant = -1, perkTimer = 0, perkAt = 0;
  const PERK_DWELL = 2200;
  function nextPerk() {
    clearTimeout(perkTimer);
    if (perkWant < perkIdx) { perkIdx = perkWant; perkAt = performance.now(); setScrap(perkIdx, true); return; }   // going back: at once
    if (perkWant === perkIdx) return;
    const wait = perkIdx < 0 ? 0 : Math.max(0, perkAt + PERK_DWELL - performance.now());
    perkTimer = setTimeout(() => { perkIdx++; perkAt = performance.now(); setScrap(perkIdx, true); nextPerk(); }, wait);
  }
  function onScroll() {
    if (step === 1) {
      const pr = progress(stepEls[1]);
      const ni = pr < -0.02 ? -1 : Math.min(2, Math.floor(Math.max(0, pr) * 3));
      if (ni !== perkWant) { perkWant = ni; nextPerk(); }
    } else if (step === 3) {
      const ns = progress(stepEls[3]) > 0.5 ? 1 : 0;
      if (ns !== sub) { sub = ns; apply(true); }
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  mq.addEventListener('change', () => { build(); rained = false; prev = -1; apply(false); });

  build();
  start((i) => {
    step = i; sub = 0;
    if (i === 0) { clearTimeout(perkTimer); perkWant = -1; perkIdx = -1; setScrap(-1, true); }
    if (i === 3) sub = progress(stepEls[3]) > 0.5 ? 1 : 0;
    apply(true);
    if (i === 1) onScroll();
  });
}
