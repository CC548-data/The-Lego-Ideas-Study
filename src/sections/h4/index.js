// Hypothesis 4: Lego's own signal (Staff Pick). Gate 1 and Gate 2.
import './h4.css';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import { h4 as C } from '../../../content/h4.js';
import { svgEl, stud, brickTop } from '../../lib/brick.js';
import { makeScrolly, t, pct, num, stamp, hover } from '../../lib/section.js';

export const id = 'h4';
const S = d48.beat6.staff_pick;

export function mount(app) {
  const g1k = S.timing_days.reached_1k, g5k = S.timing_days.reached_5k;
  const or = S.era_adjusted_approval.staff_type.Si;
  const eraN = S.era_adjusted_approval;
  const ps = S.cohort_r10k;
  const steps = [
    `<p class="kicker">${C.kicker.text}</p>${t(C.title, 'h2')}${t(C.line)}${t(C.whatIs, 'p', 'whatis')}
     <p class="num">${num(S.picks_total)}</p>${t(C.introCap, 'p', 'cap')}`,
    `${t(C.timingHead, 'h3')}<p class="num">+${g1k.median} days</p>${t(C.timingMedian, 'p', 'cap')}${t(C.timingShare, 'p', 'cap')}`,
    `${t(C.gate1Kicker, 'p', 'kicker')}${t(C.gate1Q, 'h3')}
     <div class="pair"><div class="num">${pct(ps.staff)}<small>Picked</small></div><div class="num">${pct(ps.non_staff)}<small>Not picked</small></div></div>${t(C.gate1Cap, 'p', 'cap')}`,
    `${t(C.gate2Kicker, 'p', 'kicker')}${t(C.gate2Q, 'h3')}<p class="num">${or.OR}<small>likely range ${or.ci[0]} to ${or.ci[1]}</small></p>${t(C.gate2Cap, 'p', 'cap')}`,
    `${t(C.nudgeHead, 'h3')}${t(C.nudgeCap, 'p', 'cap')}`,
    `<p class="kicker">Hunch 4 · verdict</p><div class="stamps">
       ${stamp('maybe', C.gate1Kicker.text, C.verdict1)}${stamp('maybe', C.gate2Kicker.text, C.verdict2)}</div>`,
  ];
  const { sec, stage, start } = makeScrolly(app, { id, steps, legends: ['', '', C.gate1Key.text] });
  sec.dataset.hunch = '4'; sec.dataset.verdict = 'maybe,maybe';

  const W = 448, H = 300;
  const svg = svgEl('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img',
    'aria-label': `Staff Pick ribbons. ${num(S.picks_total)} pages carry one. The median pick arrives ${g1k.median} days after an idea reaches 1,000 supporters, and ${g5k.share_before}% arrive before 5,000. Picked ideas reach 10,000 supporters ${ps.staff}% of the time against ${ps.non_staff}% for ideas not picked. Era-adjusted odds of approval are ${or.OR} times higher, likely range ${or.ci[0]} to ${or.ci[1]}.` }, stage);

  // ---- View A: timing track of baseplate tiles with a ribbon-flag brick just after 1,000
  const vA = svgEl('g', { class: 'view' }, svg);
  const MS = [['100', 'reached_100'], ['1,000', 'reached_1k'], ['5,000', 'reached_5k'], ['10,000', 'reached_10k']];
  const P = 9, TW = 8 * P, X = [8, 120, 232, 344], TY = 140;
  const BRICKS = [[2, 'var(--blue)'], [4, 'var(--green)'], [6, 'var(--orange)'], [8, 'var(--red)']]; // studs long, colour
  svgEl('line', { class: 'axis-line', x1: 8, y1: TY + 22, x2: 440, y2: TY + 22 }, vA);
  MS.forEach(([lab, key], m) => {
    const g = svgEl('g', {}, vA);
    // each milestone is its own coloured brick, and the bricks get longer as the milestone gets bigger
    const [bw, col] = BRICKS[m];
    brickTop(g, X[m] + (TW - bw * P) / 2, TY + P / 2, bw, 2, P, col);
    svgEl('text', { class: 'tlab', x: X[m] + TW / 2, y: TY + 52 }, g).textContent = lab;
    const d = S.timing_days[key];
    hover(svgEl('rect', { class: 'hit', x: X[m] - 2, y: TY - 2, width: TW + 4, height: 3 * P + 4, rx: 3 }, g),
      `${lab} supporters<br>${num(d.n)} picks with a date<br>${d.share_before}% of picks arrive before this milestone`);
  });
  svgEl('text', { class: 'tnote', x: 8, y: 22 }, vA).textContent = 'Milestones in supporters';
  // flag brick: a 2x1 brick with a pole and pennant, sitting on the track just after 1,000
  const fx = X[1] + (TW + BRICKS[1][0] * P) / 2 + 10;
  const flag = svgEl('g', { class: 'flag-g' }, vA);
  const fb = svgEl('g', { transform: `translate(${fx} ${TY + 4})` }, flag);
  brickTop(fb, 0, 0, 2, 1, 10, 'var(--hi)');
  svgEl('line', { x1: 5, y1: -34, x2: 5, y2: 0, stroke: 'var(--ink)', 'stroke-width': 1.6 }, fb);
  svgEl('path', { d: 'M5 -34 L25 -28 L5 -21 Z', fill: 'var(--hi)', stroke: 'var(--ink)', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, fb);
  hover(svgEl('rect', { class: 'hit', x: fx - 2, y: TY - 38, width: 30, height: 54, rx: 3 }, flag),
    `Staff Pick ribbon<br>median ${g1k.median} days after 1,000 supporters<br>${num(g1k.n)} dated picks reached 1,000`);
  svgEl('text', { class: 'rowlab', x: fx + 2, y: TY - 46 }, flag).textContent = `+${g1k.median} days`;
  // bracket: picks that arrive before 5,000
  const share = svgEl('g', { class: 'appear' }, vA);
  const by = TY + 78;
  svgEl('path', { d: `M${X[0]} ${by} v8 H${X[2] + TW / 2} v-8`, fill: 'none', stroke: 'var(--ink-2)', 'stroke-width': 1.4 }, share);
  svgEl('text', { class: 'tnote', x: (X[0] + X[2] + TW / 2) / 2, y: by + 24, 'text-anchor': 'middle' }, share).textContent = `${Math.round(g5k.share_before)}% of picks arrive before 5,000`;

  // ---- View B: Gate 1, two 10x10 stud plates
  const vB = svgEl('g', { class: 'view off' }, svg);
  const Q = 12, BX = [52, 276], BY = 66;
  const bstuds = [];
  [['Picked', ps.staff, 's3', S.cohort_r1k.n_staff], ['Not picked', ps.non_staff, 's4', null]].forEach(([lab, v, sc, n], i) => {
    const x0 = BX[i], k = Math.round(v);
    svgEl('text', { class: 'rowlab', x: x0, y: BY - 12 }, vB).textContent = lab;
    svgEl('rect', { class: 'plate', x: x0 - 2, y: BY - 2, width: 10 * Q + 4, height: 10 * Q + 4, rx: 3 }, vB);
    let j = 0;
    for (let r = 9; r >= 0; r--) for (let c = 0; c < 10; c++, j++) {
      const s = stud(vB, x0 + c * Q, BY + r * Q, Q);
      if (j < k) { s.dataset.on = sc; s.style.setProperty('--d', j * 9 + 'ms'); bstuds.push(s); }
    }
    svgEl('text', { class: 'pct', x: x0 + 5 * Q, y: BY + 10 * Q + 26 }, vB).textContent = pct(v);
    hover(svgEl('rect', { class: 'hit', x: x0 - 2, y: BY - 2, width: 10 * Q + 4, height: 10 * Q + 4, rx: 3 }, vB),
      `${lab}: reached 10,000 supporters<br>${pct(v)} of ideas${n ? ` (${n} picked ideas in the cohort)` : ''}<br>one stud = 1 idea in 100`);
  });
  svgEl('text', { class: 'tnote', x: 224, y: BY + 5 * Q + 4, 'text-anchor': 'middle' }, vB).textContent = 'vs';
  svgEl('text', { class: 'tnote', x: 224, y: 24, 'text-anchor': 'middle' }, vB).textContent = 'Share reaching 10,000 supporters';

  // ---- View C: Gate 2 odds scale
  const vC = svgEl('g', { class: 'view off' }, svg);
  const lo = 0.5, hi = 3.0, x = (v) => 24 + (v - lo) / (hi - lo) * 400, AY = 200, MY = 130;
  [0.5, 1, 1.5, 2, 2.5, 3].forEach((v) => {
    svgEl('line', { class: 'gridline', x1: x(v), y1: 60, x2: x(v), y2: AY }, vC);
    svgEl('text', { class: 'tlab', x: x(v), y: AY + 16 }, vC).textContent = v.toFixed(1);
  });
  svgEl('line', { class: 'axis-line', x1: x(lo), y1: AY, x2: x(hi), y2: AY }, vC);
  svgEl('text', { class: 'axis-lab', x: x(lo), y: AY + 36 }, vC).textContent = 'less likely approved';
  svgEl('text', { class: 'axis-lab', x: x(hi), y: AY + 36, 'text-anchor': 'end' }, vC).textContent = 'more likely approved';
  svgEl('line', { class: 'refline', x1: x(1), y1: 52, x2: x(1), y2: AY }, vC);
  svgEl('text', { class: 'tnote', x: x(1) + 6, y: 56 }, vC).textContent = '1.0 no difference';
  svgEl('line', { class: 'whisker', x1: x(or.ci[0]), y1: MY, x2: x(or.ci[1]), y2: MY }, vC);
  [or.ci[0], or.ci[1]].forEach((v, k) => {
    svgEl('line', { class: 'whisker', x1: x(v), y1: MY - 7, x2: x(v), y2: MY + 7 }, vC);
    svgEl('text', { class: 'tlab', x: x(v) + (k ? 0 : 14), y: MY + 22 }, vC).textContent = v.toFixed(2);
  });
  const mk = svgEl('g', {}, vC);
  brickTop(mk, x(or.OR) - 10, MY - 5, 2, 1, 10, 'var(--hi)');
  svgEl('text', { class: 'or-val', x: x(or.OR), y: MY - 14 }, mk).textContent = or.OR.toFixed(2);
  const nudge = svgEl('text', { class: 'hand-svg appear', x: x(or.OR) + 12, y: MY - 40 }, vC);
  nudge.textContent = C.nudgeHead.text.toLowerCase().replace('.', '');
  hover(svgEl('rect', { class: 'hit', x: x(or.ci[0]) - 4, y: MY - 28, width: x(or.ci[1]) - x(or.ci[0]) + 8, height: 44, rx: 3 }, vC),
    `Picked vs not picked, era-adjusted odds of approval<br>${or.OR} times, likely range ${or.ci[0]} to ${or.ci[1]}<br>p = ${or.p}, ${eraN.events} approvals among ${num(eraN.n)} decided ideas`);

  const light = (list, on) => list.forEach((s) => { s.classList.toggle('lit', on); s.classList.toggle(s.dataset.on, on); });
  start((i) => {
    vA.classList.toggle('off', i >= 2);
    vB.classList.toggle('off', i !== 2);
    vC.classList.toggle('off', i < 3);
    flag.classList.toggle('on', i >= 1 && i < 2);
    share.classList.toggle('on', i === 1);
    light(bstuds, i === 2);
    nudge.classList.toggle('on', i >= 4);
  });
}
