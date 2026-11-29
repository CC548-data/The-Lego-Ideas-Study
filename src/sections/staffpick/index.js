// Hunch 4: Lego's own signal (Staff Pick). The balance scale: perks dress up an idea card, ribbons rain onto the
// supporter line, two 100-stud grids, then the scale tips slightly at the review stand.
import './staffpick.css';
import { select } from 'd3-selection';
import 'd3-transition';
import { easeCubicInOut, easeCubicIn, easeElasticOut, easeBackOut } from 'd3-ease';
import { interpolateNumber } from 'd3-interpolate';
import { scaleSqrt } from 'd3-scale';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import { staffpick as C } from '../../../content/medium.js';
import { svgEl, stud, rng } from '../../lib/brick.js';
import { makeScrolly, t, num } from '../../lib/section.js';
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
const LB = 135, HANG = 56;
function makeScale(parent, labels) {
  const g = svgEl('g', { class: 'scale' }, parent);
  const body = svgEl('g', {}, g);
  rect(body, -52, 170, 104, 16, 'var(--plate)', 2);
  [-36, -12, 12, 36].forEach((x) => svgEl('circle', { cx: x, cy: 168, r: 4.2, fill: 'var(--stud-off)', stroke: INK, 'stroke-width': 1 }, body));
  rect(body, -7, 0, 14, 170, '#8A867C', 2);
  const beam = svgEl('g', { class: 'beam' }, g);
  rect(beam, -LB - 10, -6, 2 * LB + 20, 12, 'var(--yellow)', 3);
  for (let i = -3; i <= 3; i++) svgEl('circle', { cx: i * 40, cy: -8.5, r: 3.6, fill: '#F6D262', stroke: INK, 'stroke-width': 1 }, beam);
  svgEl('circle', { r: 8, fill: 'var(--page)', stroke: INK, 'stroke-width': 1.4 }, g);
  const sides = [-1, 1].map((sgn) => {
    const hang = [svgEl('line', { stroke: INK, 'stroke-width': 1.3 }, g), svgEl('line', { stroke: INK, 'stroke-width': 1.3 }, g)];
    const pan = svgEl('g', { class: 'pan' }, g);
    rect(pan, -40, -2, 80, 9, 'var(--plate)', 2);
    [-26, -9, 9, 26].forEach((x) => svgEl('circle', { cx: x, cy: -4.6, r: 3.2, fill: 'var(--stud-off)', stroke: INK, 'stroke-width': 0.9 }, pan));
    return { sgn, hang, pan };
  });
  // left pan: the ribbon (picked). right pan: a plain grey brick (not picked).
  const ribbon = ribbonIcon(sides[0].pan, 11, 'on-pan');
  ribbon.setAttribute('transform', 'translate(0 -19) scale(1.22)');
  rect(sides[1].pan, -17, -15, 34, 13, 'var(--ink-3)', 2);
  [-8, 8].forEach((x) => svgEl('circle', { cx: x, cy: -17.6, r: 3.4, fill: '#B3AFA4', stroke: INK, 'stroke-width': 1 }, sides[1].pan));
  const lab = labels.map((txt, i) => { const tx = svgEl('text', { class: 'panlab', y: 24, 'text-anchor': 'middle', opacity: 0 }, sides[i].pan); tx.textContent = txt; return tx; });
  let cur = 0;
  const draw = (a) => {
    cur = a;
    beam.setAttribute('transform', `rotate(${a})`);
    const rad = (a * Math.PI) / 180;
    sides.forEach(({ sgn, hang, pan }) => {
      const ex = sgn * LB * Math.cos(rad), ey = sgn * LB * Math.sin(rad), py = ey + HANG;
      hang[0].setAttribute('x1', ex); hang[0].setAttribute('y1', ey); hang[0].setAttribute('x2', ex - 36); hang[0].setAttribute('y2', py);
      hang[1].setAttribute('x1', ex); hang[1].setAttribute('y1', ey); hang[1].setAttribute('x2', ex + 36); hang[1].setAttribute('y2', py);
      pan.setAttribute('transform', `translate(${ex} ${py})`);
    });
  };
  draw(0);
  return { g, draw, get angle() { return cur; }, ribbon, beam, labels: lab, pans: sides.map((s) => s.pan) };
}

export function mount(app) {
  const steps = [
    `<p class="kicker">${C.kicker}</p>${t(C.title, 'h2')}${t(C.paras[0])}`,
    ...C.paras.slice(1).map((p) => t(p)),
  ];
  const { sec, stage, start } = makeScrolly(app, { id, steps });
  sec.dataset.hunch = '4'; sec.dataset.verdict = C.verdict.join(',');

  const svg = svgEl('svg', { class: 'viz', role: 'img',
    'aria-label': `A balance scale and Staff Pick ribbons. ${num(S.picks_total)} pages carry a Staff Pick ribbon. Half of all picks arrive within ${T1.median} days of an idea passing 1,000 supporters, and ${Math.round(T5.share_before)}% come before 5,000. Picked ideas reach 10,000 supporters ${R10.staff}% of the time, against ${R10.non_staff}% for ideas not picked. After adjusting for era, picked ideas have ${OR.OR} times the odds of approval, likely range ${OR.ci[0]} to ${OR.ci[1]}.` }, stage);
  const panel = document.createElement('div'); panel.className = 'whatis'; panel.hidden = true; panel.setAttribute('role', 'note');
  panel.innerHTML = `${t(C.whatIs, 'p')}<button type="button" class="x" aria-label="Close">Close</button>`;
  stage.appendChild(panel);
  const openWhat = (on) => { panel.hidden = on === undefined ? !panel.hidden : !on; };
  panel.querySelector('.x').addEventListener('click', () => { openWhat(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') openWhat(false); });

  const mq = matchMedia('(max-width:899px)');
  let M, L, step = 0, sub = 0, rained = false, sc, vCard, vTime, vGrid, vStand, band, ribs = [], perks = [], climber, axisLine, grid1 = [], bracket, timers = [];
  const anim = () => !reduced();
  const Tr = (sel, dur, delay = 0, ease = easeCubicInOut) => (anim() && dur ? sel.transition().duration(dur).delay(delay).ease(ease) : sel.interrupt());
  const view = (el, on) => { el.classList.toggle('off', !on); };

  function build() {
    M = mq.matches; svg.replaceChildren(); ribs = []; perks = []; grid1 = [];
    L = M ? { W: 390, H: 400, k: 0.62, piv: [195, 104], card: [138, 78, 114, 150], fs: 10.5, rw: 2.0, rh: 2.4, cw: 2.1, rows: 40, axY: 300, mx: 22, g1: 12, g1y: 118, stand: [195, 82, 0.58], park: [346, 40, 0.2], axisY: 336 }
      : { W: 700, H: 520, k: 1, piv: [350, 150], card: [285, 124, 130, 188], fs: 12.5, rw: 3.1, rh: 3.5, cw: 3.3, rows: 44, axY: 395, mx: 36, g1: 15, g1y: 140, stand: [350, 112, 0.84], park: [640, 62, 0.3], axisY: 410 };
    svg.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`);
    const defs = svgEl('defs', {}, svg);
    const grad = svgEl('linearGradient', { id: 'sp-beam', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    svgEl('stop', { offset: 0, 'stop-color': '#F6D262', 'stop-opacity': 0.75 }, grad);
    svgEl('stop', { offset: 1, 'stop-color': '#F6D262', 'stop-opacity': 0.05 }, grad);

    // --- view: timing (supporter line + ribbons) ---
    vTime = svgEl('g', { class: 'view off' }, svg);
    const x0 = L.mx, x1 = L.W - L.mx, ay = L.axY;
    const X = scaleSqrt().domain([0, 10000]).range([x0, x1]);
    band = svgEl('g', { class: 'band' }, vTime);
    const bandTop = ay - L.rows * L.rh - 44;
    svgEl('rect', { x: x0, y: bandTop, width: X(5000) - x0, height: ay - bandTop, rx: 4 }, band);
    const bl = svgEl('text', { class: 'bandlab', x: x0 + 8, y: bandTop + 20 }, band); bl.textContent = C.labels.band;
    hover(svgEl('rect', { class: 'hit', x: x0, y: bandTop, width: X(5000) - x0, height: ay - bandTop }, band),
      `${num(S.picks_total)} Staff Picks in all<br>${T5.share_before}% arrive before 5,000 supporters<br>median ${T1.median} days after 1,000`);
    [[0, '0'], [1000, '1,000'], [5000, '5,000'], [10000, '10,000']].forEach(([v, lab]) => {
      svgEl('line', { class: 'tick', x1: X(v), y1: ay, x2: X(v), y2: ay + 7 }, vTime);
      const tx = svgEl('text', { class: 'tlab', x: Math.min(Math.max(X(v), x0 + 4), x1 - 6), y: ay + 24, 'text-anchor': v === 0 ? 'start' : v === 10000 ? 'end' : 'middle' }, vTime); tx.textContent = lab;
      if (v === 1000) svgEl('line', { class: 'refv', x1: X(v), y1: ay, x2: X(v), y2: bandTop + 30 }, vTime);
    });
    axisLine = svgEl('line', { class: 'axis', x1: x0, y1: ay, x2: x1, y2: ay }, vTime);
    axisLine.style.strokeDasharray = x1 - x0;
    // 1,717 ribbons, stacked in columns so the pile reads as a histogram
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
    rect(climber, -9, -11, 18, 8, 'var(--yellow)', 1.5); [-4, 4].forEach((x) => svgEl('circle', { cx: x, cy: -12.5, r: 2.2, fill: '#F6D262', stroke: INK, 'stroke-width': 0.9 }, climber));
    climber.setAttribute('transform', `translate(${x0} ${ay})`); climber.style.opacity = 0;
    vTime._x = [x0, x1];

    // --- view: gate 1, two 10x10 stud grids ---
    vGrid = svgEl('g', { class: 'view off' }, svg);
    const Q = L.g1, gw = 10 * Q, gx = [L.W / 2 - gw - (M ? 24 : 56), L.W / 2 + (M ? 24 : 56)], gy = L.g1y;
    [[C.labels.picked, R10.staff], [C.labels.notPicked, R10.non_staff]].forEach(([lab, v], i) => {
      const k = Math.round(v);
      const tl = svgEl('text', { class: 'rowlab', x: gx[i] + gw / 2, y: gy - 16, 'text-anchor': 'middle' }, vGrid); tl.textContent = lab;
      svgEl('rect', { class: 'plate', x: gx[i] - 2, y: gy - 2, width: gw + 4, height: gw + 4, rx: 3 }, vGrid);
      let j = 0;
      for (let r = 9; r >= 0; r--) for (let c = 0; c < 10; c++, j++) {
        const s = stud(vGrid, gx[i] + c * Q, gy + r * Q, Q);
        if (j < k) { s.dataset.on = 's3'; s.style.setProperty('--d', j * 14 + 'ms'); grid1.push(s); }
      }
      const pc = svgEl('text', { class: 'pct', x: gx[i] + gw / 2, y: gy + gw + (M ? 26 : 32), 'text-anchor': 'middle' }, vGrid); pc.textContent = `${v}%`;
      hover(svgEl('rect', { class: 'hit', x: gx[i] - 2, y: gy - 2, width: gw + 4, height: gw + 4, rx: 3 }, vGrid),
        `${lab}: ${v}% reached 10,000 supporters<br>one stud = 1 idea in 100`);
    });
    const tg = svgEl('g', { class: 'gtag' }, vGrid);
    const tw = C.labels.tag.length * L.fs * 0.56 + 18;
    const tgx = gx[0] + gw / 2 - tw / 2, tgy = gy + gw + (M ? 40 : 50);
    rect(tg, tgx, tgy, tw, 22, 'var(--yellow)', 11); svgEl('text', { class: 'tagtxt', x: gx[0] + gw / 2, y: tgy + 15, 'text-anchor': 'middle' }, tg).textContent = C.labels.tag;

    // --- view: gate 2, the review stand and the odds bracket ---
    vStand = svgEl('g', { class: 'view off' }, svg);
    const [sx, sy, sk] = L.stand;
    const standY = sy + 186 * sk;
    rect(vStand, sx - 150 * sk, standY, 300 * sk, 22 * sk, 'var(--plate)', 3);
    rect(vStand, sx - 105 * sk, standY + 22 * sk, 210 * sk, 20 * sk, '#CFC8B8', 3);
    for (let i = -4; i <= 4; i++) svgEl('circle', { cx: sx + i * 30 * sk, cy: standY - 2.2, r: 4 * sk, fill: 'var(--stud-off)', stroke: INK, 'stroke-width': 0.9 }, vStand);
    const lo = 0.5, hi = 3.0, bx0 = L.mx + 10, bx1 = L.W - L.mx - 10, ox = (v) => bx0 + ((v - lo) / (hi - lo)) * (bx1 - bx0);
    const by = L.H - (M ? 62 : 92);
    svgEl('line', { class: 'axis', x1: bx0, y1: by + 18, x2: bx1, y2: by + 18 }, vStand);
    [0.5, 1, 1.5, 2, 2.5, 3].forEach((v) => {
      svgEl('line', { class: 'tick', x1: ox(v), y1: by + 18, x2: ox(v), y2: by + 24 }, vStand);
      svgEl('text', { class: 'tlab', x: ox(v), y: by + 40, 'text-anchor': 'middle' }, vStand).textContent = v.toFixed(1);
    });
    svgEl('line', { class: 'refv', x1: ox(1), y1: by - 34, x2: ox(1), y2: by + 18 }, vStand);
    // wobbly hand-drawn bracket for the likely range
    const rb = rng(31), a = ox(OR.ci[0]), b = ox(OR.ci[1]), n = 14, up = M ? 9 : 12;
    let d = `M${a} ${by + 6} L${a + (rb() - 0.5)} ${by - up * 0.2}`;
    for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n, y = by - up + Math.sin(i * 1.3) * 2.2 + (rb() - 0.5) * 3; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
    d += ` L${b + (rb() - 0.5)} ${by + 6}`;
    bracket = svgEl('g', { class: 'bracket' }, vStand);
    svgEl('path', { d, fill: 'none', stroke: INK, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, bracket);
    const mk = svgEl('g', { class: 'marker', transform: `translate(${ox(OR.OR)} ${by + 4})` }, bracket);
    rect(mk, -11, -6, 22, 11, 'var(--yellow)', 2); [-5, 5].forEach((x) => svgEl('circle', { cx: x, cy: -8, r: 2.6, fill: '#F6D262', stroke: INK, 'stroke-width': 0.9 }, mk));
    svgEl('text', { class: 'orv', x: ox(OR.OR), y: by - up - 10, 'text-anchor': 'middle' }, bracket).textContent = OR.OR.toFixed(2);
    svgEl('text', { class: 'tlab ci', x: a, y: by + 56 + (M ? 0 : 0), 'text-anchor': 'middle' }, vStand).textContent = OR.ci[0].toFixed(2);
    svgEl('text', { class: 'tlab ci', x: b, y: by + 56, 'text-anchor': 'middle' }, vStand).textContent = OR.ci[1].toFixed(2);
    hover(svgEl('rect', { class: 'hit', x: a - 6, y: by - up - 26, width: b - a + 12, height: up + 40, rx: 4 }, bracket),
      `Picked vs not picked, era-adjusted odds of approval<br>${OR.OR} times, likely range ${OR.ci[0]} to ${OR.ci[1]}<br>${S.era_adjusted_approval.events} approvals among ${num(S.era_adjusted_approval.n)} decided ideas`);

    // --- the scale (one object that moves between positions) ---
    sc = makeScale(svg, [C.labels.picked, C.labels.notPicked]);
    sc.g.classList.add('off');
    sc.g.setAttribute('transform', `translate(${L.piv[0]} ${L.piv[1] + 70}) scale(${L.k})`);
    // the ribbon on the pan opens whatIs
    const tap = (el, label) => {
      el.setAttribute('tabindex', 0); el.setAttribute('role', 'button'); el.setAttribute('aria-label', label); el.classList.add('tappable');
      el.addEventListener('click', (e) => { e.stopPropagation(); openWhat(); });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWhat(); } });
    };
    const ring = svgEl('circle', { class: 'pulse', r: 14, fill: 'none' }, sc.ribbon); ring.setAttribute('cx', 0); ring.setAttribute('cy', 0);
    const hitR = svgEl('circle', { class: 'rhit', r: 18, fill: 'transparent' }, sc.ribbon);
    tap(sc.ribbon, 'What is a Staff Pick?');

    // --- view: the idea card and its perks ---
    vCard = svgEl('g', { class: 'view off' }, svg);
    const [cx, cy, cw, ch] = L.card, fs = L.fs;
    const cardG = svgEl('g', { class: 'card-art' }, vCard);
    rect(cardG, cx + 4, cy + 4, cw, ch, INK, 4, 0);
    rect(cardG, cx, cy, cw, ch, 'var(--page)', 4, 1.5);
    const pic = rect(cardG, cx + 8, cy + 8, cw - 16, ch * 0.52, '#CFE0EE', 3);
    const bw = (cw - 16) * 0.8;                    // a little brick model on the picture
    [['var(--red)', 0.84], ['var(--blue)', 0.62], ['var(--green)', 0.4]].forEach(([c, f], i) => {
      const w = bw * f, yy = cy + 8 + ch * 0.52 - 8 - (i + 1) * (ch * 0.1);
      rect(cardG, cx + cw / 2 - w / 2, yy, w, ch * 0.1, c, 1.6, 1);
      [0.22, 0.5, 0.78].forEach((p) => svgEl('circle', { cx: cx + cw / 2 - w / 2 + w * p, cy: yy - 1.6, r: 2.4, fill: 'rgba(255,255,255,.55)', stroke: INK, 'stroke-width': 0.8 }, cardG));
    });
    rect(cardG, cx + 10, cy + ch * 0.52 + 20, cw * 0.68, 7, '#D8D2C4', 3, 0); rect(cardG, cx + 10, cy + ch * 0.52 + 33, cw * 0.46, 7, '#E3DED2', 3, 0);
    svgEl('circle', { cx: cx + 16, cy: cy + ch - 20, r: 5.5, fill: 'var(--red)', stroke: INK, 'stroke-width': 1 }, cardG); rect(cardG, cx + 26, cy + ch - 23, cw * 0.3, 6, '#D8D2C4', 3, 0);

    const chip = (parent, txt, x, y, anchor = 'start') => {
      const w = txt.length * fs * 0.56 + 16, g = svgEl('g', { class: 'chip' }, parent);
      rect(g, anchor === 'end' ? x - w : x, y - fs - 2, w, fs + 10, 'var(--page)', 4, 1.2);
      svgEl('text', { class: 'chiptxt', x: (anchor === 'end' ? x - w : x) + 8, y: y + 3 }, g).textContent = txt;
      return g;
    };
    const [pRib, pSpot, pFilt, pMic] = C.perks;
    // 1 ribbon pinned to the card corner
    const gR = svgEl('g', { class: 'perk' }, vCard);
    const rbn = ribbonIcon(gR, M ? 11 : 14); rbn.setAttribute('transform', `translate(${cx + cw - 6} ${cy + 8}) scale(${(M ? 11 : 14) / 9})`);
    tap(gR, 'What is a Staff Pick?'); svgEl('circle', { class: 'rhit', cx: cx + cw - 6, cy: cy + 14, r: 20, fill: 'transparent' }, gR);
    const cR = chip(gR, pRib, cx + cw + (M ? 12 : 16), cy - (M ? 8 : 12));
    // 2 homepage spotlight
    const gS = svgEl('g', { class: 'perk spot' }, vCard);
    svgEl('polygon', { points: `${cx + cw / 2 - 9},${L.card[1] - 52} ${cx + cw / 2 + 9},${L.card[1] - 52} ${cx + cw + 36},${cy + ch + 8} ${cx - 36},${cy + ch + 8}`, fill: 'url(#sp-beam)' }, gS);
    rect(gS, cx + cw / 2 - 20, cy - 70, 40, 15, '#55524B', 3); [-10, 0, 10].forEach((x) => svgEl('circle', { cx: cx + cw / 2 + x, cy: cy - 72, r: 3.2, fill: '#8A867C', stroke: INK, 'stroke-width': 0.9 }, gS));
    chip(gS, pSpot, cx + cw / 2 + 30, cy - 60);
    // 3 Staff Picks filter tag
    const gF = svgEl('g', { class: 'perk' }, vCard);
    const tgw = pFilt.length * fs * 0.56 + 22, fy = cy + ch + (M ? 18 : 22);
    svgEl('path', { d: `M${cx + cw / 2 - tgw / 2} ${fy} h${tgw} v${fs + 8} h${-tgw} l-8 ${-(fs + 8) / 2} z`, fill: 'var(--yellow)', stroke: INK, 'stroke-width': 1.3, 'stroke-linejoin': 'round', transform: 'translate(8 0)' }, gF);
    svgEl('circle', { cx: cx + cw / 2 - tgw / 2 + 12, cy: fy + (fs + 8) / 2, r: 2.6, fill: 'var(--page)', stroke: INK, 'stroke-width': 1 }, gF);
    svgEl('text', { class: 'chiptxt', x: cx + cw / 2 + 6, y: fy + fs + 1, 'text-anchor': 'middle' }, gF).textContent = pFilt;
    // 4 creator interview microphone
    const gM = svgEl('g', { class: 'perk' }, vCard);
    const mx = cx + cw - 12, my = cy + ch - (M ? 46 : 58);
    rect(gM, mx - 3, my + 12, 6, 24, '#55524B', 2); svgEl('circle', { cx: mx, cy: my + 6, r: 9, fill: 'var(--page)', stroke: INK, 'stroke-width': 1.4 }, gM);
    svgEl('circle', { cx: mx, cy: my + 6, r: 5, fill: '#8A867C' }, gM); rect(gM, mx - 8, my + 34, 16, 4, '#55524B', 2);
    svgEl('path', { d: `M${mx + 13} ${my - 2} q6 8 0 16 M${mx + 18} ${my - 5} q9 11 0 22`, fill: 'none', stroke: INK, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, gM);
    chip(gM, pMic, cx + cw + (M ? 18 : 30), my + 52);
    perks = [gR, gS, gF, gM];
    [cR].forEach((c) => c.classList.add('chip-r'));
    apply(false);
  }

  // ---------- state: which view is showing and where the scale sits ----------
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const setScale = (pos, k, op, dur, ease = easeCubicInOut) => {
    const el = select(sc.g.node ? sc.g : sc.g);
    const tgt = `translate(${pos[0]} ${pos[1]}) scale(${k})`;
    Tr(select(sc.g), dur, 0, ease).attr('transform', tgt).style('opacity', op);
  };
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
    view(vCard, step <= 1); view(vTime, step === 2 || (step === 3 && sub === 0)); view(vGrid, step === 3 && sub === 1); view(vStand, step === 4);
    band.classList.toggle('on', step >= 3);
    sc.g.classList.remove('off');
    sc.labels.forEach((l) => { l.style.transition = 'opacity .5s'; l.setAttribute('opacity', step === 4 ? 1 : 0); });
    // scale
    if (step <= 1) {
      const rise = from < 0 || from > 1;
      if (rise) { sc.g.setAttribute('transform', `translate(${L.piv[0]} ${L.piv[1] + 70}) scale(${L.k})`); sc.g.style.opacity = 0; sc.draw(0); }
      setScale(L.piv, L.k, 1, rise ? 1000 : 700, easeBackOut);
      tilt(step === 1 ? -9 : 0, step === 1 ? 1600 : 700, easeElasticOut);
    } else if (step <= 3) {
      setScale(L.park, L.park[2], 0.95, 900); tilt(-9, 400);
    } else {
      setScale([L.stand[0], L.stand[1]], L.stand[2], 1, 900); tilt(-4, doAnim ? 2600 : 0, easeElasticOut);
    }
    // perks dress the card one by one
    perks.forEach((p, i) => {
      const on = () => { p.classList.add('on'); };
      if (step === 0) p.classList.remove('on');
      else if (step === 1 && doAnim && from === 0) timers.push(setTimeout(on, 250 + i * 800));
      else if (step <= 1) on();
    });
    document.querySelectorAll('#staffpick .chip-r').forEach(() => {});
    // timing
    if (step === 2 || step === 3) { if (!rained) { if (doAnim) timers.push(setTimeout(rain, 700)); else rain(); } }
    else if (step <= 1 && rained) unrain();
    // gate 1 studs
    grid1.forEach((s) => { const on = step === 3 && sub === 1; s.classList.toggle('lit', on); s.classList.toggle('s3', on); });
    if (step !== 3 && step !== 4 ) { /* nothing */ }
    bracket.classList.toggle('on', step === 4);
    if (step !== 4) openWhat(step <= 1 ? panel.hidden === false : false);
  }

  // Gate 1 comes in late during paragraph 4: once its text has risen well up the screen
  const subNow = () => {
    const first = steps[3] || sec.querySelectorAll('.step')[3];
    const p = first.querySelector('.card > *'); if (!p) return 0;
    return p.getBoundingClientRect().top < innerHeight * (M ? 0.42 : 0.2) ? 1 : 0;
  };
  let steps3;
  const stepEls = () => (steps3 = steps3 || [...sec.querySelectorAll('.step')]);
  const onScroll = () => {
    if (step !== 3) return;
    const p = stepEls()[3].querySelector('.card > *');
    const ns = p.getBoundingClientRect().top < innerHeight * (M ? 0.42 : 0.2) ? 1 : 0;
    if (ns !== sub) { sub = ns; apply(true); }
  };
  addEventListener('scroll', onScroll, { passive: true });
  mq.addEventListener('change', () => { build(); rained = false; prev = -1; apply(false); });

  build();
  start((i) => {
    step = i; sub = 0;
    if (i === 3) { const p = stepEls()[3].querySelector('.card > *'); sub = p && p.getBoundingClientRect().top < innerHeight * (M ? 0.42 : 0.2) ? 1 : 0; }
    apply(true);
  });
}
