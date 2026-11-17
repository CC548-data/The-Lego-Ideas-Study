// "And right now?" A dated snapshot of the pipeline as at 25 October 2026.
import './now.css';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import tierCsv from '../../../data/stats_pack/beat7_tier_by_status.csv?raw';
import year10kCsv from '../../../data/stats_pack/beat7_reached_10k_by_year.csv?raw';
import resultsCsv from '../../../data/stats_pack/beat7_review_results_by_year.csv?raw';
import * as d3 from 'd3';
import { now as C } from '../../../content/now.js';
import { svgEl, stud, rng, brickTop } from '../../lib/brick.js';
import { makeScrolly, t, num, hover } from '../../lib/section.js';

export const id = 'now';

const asNum = (v) => +v;
export function mount(app) {
  const b7 = d48.beat7;
  const tiers = d3.csvParse(tierCsv);
  const y10 = d3.csvParse(year10kCsv, d3.autoType);
  const res = d3.csvParse(resultsCsv, d3.autoType);
  const gather = Object.fromEntries(tiers.map((r) => [r.ptier, asNum(r['Still gathering'])]));
  const total = Object.values(gather).reduce((a, b) => a + b, 0);
  const near = b7.gathering_next_milestone.by_tier;

  const steps = [
    `${t(C.kicker, 'p', 'kicker')}${t(C.head, 'h2')}${t(C.asAt, 'p', 'asof-big')}${t(C.warn, 'p', 'cap')}`,
    `${t(C.gatherKicker, 'p', 'kicker')}${t(C.gatherNum, 'p', 'num')}${t(C.gatherCap, 'p', 'cap')}`,
    `${t(C.closeKicker, 'p', 'kicker')}${t(C.closeNum, 'p', 'num')}${t(C.closeCap, 'p', 'cap')}`,
    `${t(C.waitKicker, 'p', 'kicker')}${t(C.waitNum, 'p', 'num')}${t(C.waitCap, 'p', 'cap')}${t(C.waitCap2, 'p', 'cap')}`,
    `${t(C.queueKicker, 'p', 'kicker')}${t(C.queueHead, 'h3')}${t(C.queueCap, 'p', 'cap')}`,
    `${t(C.noForecast, 'p', 'big')}`,
  ];
  const { sec, stage, start } = makeScrolly(app, { id, steps, legends: [C.gatherKey.text, C.gatherKey.text, '', C.waitKey.text, C.queueKey.text, C.queueKey.text] });

  const W = 448, H = 318;
  const inReview = b7.in_review, wait = b7['10k_awaiting_review'];
  const topList = b7.gathering_5000_9999_top;
  const nearTop = near['5000-9999'].within_90pct;
  const svg = svgEl('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img',
    'aria-label': `Pipeline snapshot as at 25 October 2026. ${num(total)} ideas still gathering support, ${b7.gathering_next_milestone.close_90pct} within 90% of their next milestone. ${gather['5000-9999']} past 5,000, ${nearTop} within touching distance of 10,000; the closest has ${num(topList[0].sup)} supporters and ${topList[0].days_left} days left. ${wait.n} ideas about to enter review and ${inReview.n} in review; median wait ${inReview.median_days_since_10k} days, ${inReview.over_250_days} over 250 days, ${inReview.over_467_days} past 467 days. Ideas reaching 10,000 per year: ${y10.filter((r) => r.d10k >= 2019).map((r) => `${r.d10k} ${r.ideas}`).join(', ')}. Review results per year: ${res.filter((r) => r.review >= 2019).map((r) => `${r.review} ${r.total}`).join(', ')}.` }, stage);
  svgEl('text', { class: 'asat', x: W, y: 9 }, svg).textContent = 'As at 25 Oct 2026';
  const rand = rng(20261025);
  const pickSet = (n, k) => { const s = new Set(); while (s.size < Math.min(k, n)) s.add(Math.floor(rand() * n)); return s; };

  // ---- view A: still gathering as stud plates (1 stud = 10 ideas) ----
  const vA = svgEl('g', { class: 'view' }, svg);
  const P = 10, COLS = 44;
  const bands = [['<100', 'Under 100 supporters', 0], ['100-999', '100 to 999', near['0-999'].within_90pct],
    ['1000-4999', '1,000 to 4,999', near['1000-4999'].within_90pct], ['5000-9999', '5,000 to 9,999', nearTop]];
  const aStuds = []; let y = 30;
  bands.forEach(([key, label, within]) => {
    const n = gather[key], k = Math.max(1, Math.round(n / 10)), rows = Math.ceil(k / COLS);
    svgEl('text', { class: 'lab', x: 0, y: y }, vA).textContent = `${label} · ${num(n)} ideas`;
    y += 5;
    svgEl('rect', { class: 'plate', x: -2, y: y - 2, width: COLS * P + 4, height: rows * P + 4, rx: 3 }, vA);
    const hiSet = pickSet(k, Math.round(within / 10));
    const g = svgEl('g', {}, vA);
    for (let i = 0; i < k; i++) {
      const s = stud(g, (i % COLS) * P, y + Math.floor(i / COLS) * P, P);
      s.dataset.hi = hiSet.has(i) ? '1' : '';
      s.style.setProperty('--d', Math.round(rand() * 600) + 'ms');
      aStuds.push(s);
    }
    hover(svgEl('rect', { class: 'hit', x: -2, y: y - 2, width: COLS * P + 4, height: rows * P + 4, rx: 3 }, vA),
      `${label}<br>${num(n)} ideas still gathering (1 stud = 10)<br>${within ? `${within} within 90% of the next milestone${key === '100-999' ? ' (counted for all ideas under 1,000)' : ''}` : 'none counted within 90% in this band'}`);
    y += rows * P + 22;
  });

  // ---- view B: close calls scatter ----
  const vB = svgEl('g', { class: 'view off' }, svg);
  svgEl('text', { class: 'lab', x: 0, y: 11 }, vB).textContent = `${gather['5000-9999']} past 5,000 · the closest ${topList.length} shown`;
  const xmin = 8900, xmax = 10000, X0 = 40, X1 = 424, Y0 = 36, Y1 = 276, ymax = 700;
  const sx = (v) => X0 + (v - xmin) / (xmax - xmin) * (X1 - X0), sy = (v) => Y1 - v / ymax * (Y1 - Y0);
  [0, 200, 400, 600].forEach((v) => {
    svgEl('line', { class: 'gridline', x1: X0, x2: X1, y1: sy(v), y2: sy(v) }, vB);
    svgEl('text', { class: 'tick end', x: X0 - 6, y: sy(v) + 3 }, vB).textContent = v;
  });
  svgEl('text', { class: 'tick', x: 0, y: Y0 - 8 }, vB).textContent = 'days left';
  [9000, 9500, 10000].forEach((v) => svgEl('text', { class: 'tick mid', x: sx(v), y: Y1 + 14 }, vB).textContent = num(v));
  svgEl('text', { class: 'lab mid', x: (X0 + X1) / 2, y: Y1 + 29 }, vB).textContent = 'supporters';
  svgEl('line', { class: 'finish', x1: sx(10000), x2: sx(10000), y1: Y0 - 4, y2: Y1 }, vB);
  topList.forEach((d, i) => {
    const s = stud(vB, sx(d.sup) - 5, sy(d.days_left) - 5, 10);
    s.classList.add('lit'); if (i < nearTop) s.classList.add('hi');
    hover(s, `${num(d.sup)} supporters<br>${d.days_left} days left<br>${num(10000 - d.sup)} short of 10,000`);
  });
  svgEl('text', { class: 'hand-note', x: sx(topList[0].sup) + 12, y: sy(topList[0].days_left) - 2 }, vB).textContent = `closest: ${num(topList[0].sup)}`;
  svgEl('text', { class: 'hand-note', x: sx(topList[0].sup) + 12, y: sy(topList[0].days_left) + 12 }, vB).textContent = `${topList[0].days_left} days left`;

  // ---- view C: waiting on LEGO, 1 stud = 1 idea ----
  const vC = svgEl('g', { class: 'view off' }, svg);
  const CP = 12, CC = 20;
  const grid = (n, y0, hiN, ringN) => {
    svgEl('rect', { class: 'plate', x: -2, y: y0 - 2, width: CC * CP + 4, height: Math.ceil(n / CC) * CP + 4, rx: 3 }, vC);
    const g = svgEl('g', {}, vC), out = [];
    for (let i = 0; i < n; i++) {
      const s = stud(g, (i % CC) * CP, y0 + Math.floor(i / CC) * CP, CP);
      if (i < hiN) s.dataset.hi = '1';
      s.style.setProperty('--d', (i * 5) + 'ms');
      out.push(s);
      if (i < ringN) svgEl('rect', { class: 'dot-ring', x: (i % CC) * CP + 0.5, y: y0 + Math.floor(i / CC) * CP + 0.5, width: CP - 1, height: CP - 1, rx: 2 }, g);
    }
    return { g, studs: out };
  };
  svgEl('text', { class: 'lab', x: 0, y: 26 }, vC).textContent = `About to enter review · ${wait.n}`;
  const gw = grid(wait.n, 32, 0, 0);
  hover(gw.g, `${wait.n} ideas at 10,000, about to enter review<br>1 stud = 1 idea<br>median wait so far ${wait.median_days_since_10k} days`);
  const yR = 32 + Math.ceil(wait.n / CC) * CP + 30;
  svgEl('text', { class: 'lab', x: 0, y: yR - 6 }, vC).textContent = `In LEGO Review · ${inReview.n} · longest waits first`;
  const gr = grid(inReview.n, yR, inReview.over_250_days, inReview.over_467_days);
  hover(gr.g, `${inReview.n} ideas in review (1 stud = 1 idea)<br>median wait so far ${inReview.median_days_since_10k} days<br>${inReview.over_250_days} over 250 days, ${inReview.over_467_days} past 467 days`);
  const mid = Math.floor(inReview.n / 2), mrow = Math.floor(mid / CC);
  svgEl('line', { class: 'median', x1: -2, x2: CC * CP + 4, y1: yR + mrow * CP + (mid % CC ? CP : 0), y2: yR + mrow * CP + (mid % CC ? CP : 0) }, vC);
  const nx = CC * CP + 12;
  const annot = (txt, yy) => svgEl('text', { class: 'hand-note', x: nx, y: yy }, vC).textContent = txt;
  annot(`${inReview.over_467_days} past 467 days (the record)`, yR + 9);
  annot(`${inReview.over_250_days} waiting over 250 days`, yR + 2.2 * CP);
  annot(`median so far: ${inReview.median_days_since_10k} days`, yR + (mrow + 1) * CP + 12);

  // ---- view D: the queue, paired brick columns (1 brick = 20 ideas) ----
  const vD = svgEl('g', { class: 'view off' }, svg);
  const years = y10.filter((r) => r.d10k >= 2019).map((r) => r.d10k);
  const s1 = Object.fromEntries(y10.map((r) => [r.d10k, r.ideas])), s2 = Object.fromEntries(res.map((r) => [r.review, r.total]));
  const BP = 12, BW = 2, slot = 54, base = 288;
  svgEl('line', { class: 'axis-line', x1: 0, x2: W, y1: base + 1, y2: base + 1 }, vD);
  const tower = (x, v, fill, label, tag, d) => {
    const g = svgEl('g', { class: 'col' }, vD); g.style.setProperty('--d', d + 'ms');
    const full = Math.floor(v / 20), rem = v / 20 - full;
    const half = rem >= 0.75 ? 0 : rem >= 0.25 ? 1 : 0, nb = full + (rem >= 0.75 ? 1 : 0);
    for (let i = 0; i < nb; i++) brickTop(g, x, base - (i + 1) * BP, BW, 1, BP, fill);
    if (half) brickTop(g, x, base - (nb + 1) * BP, 1, 1, BP, fill);
    const h = nb + half;
    svgEl('text', { class: 'val' + (label ? ' b' : ''), x: x + BW * BP / 2, y: base - h * BP - 4 }, g).textContent = v;
    hover(svgEl('rect', { class: 'hit', x: x - 1, y: base - h * BP - 14, width: BW * BP + 2, height: h * BP + 14 }, g), tag);
  };
  years.forEach((yr, i) => {
    const x = i * slot + 2, bold = [2024, 2025, 2026].includes(yr);
    tower(x, s1[yr], 'var(--s1)', bold, `${yr}${yr === 2026 ? ' so far' : ''}: ${s1[yr]} ideas reached 10,000<br>1 brick = 20 ideas`, i * 60);
    tower(x + BW * BP + 3, s2[yr], 'var(--s2)', bold, `${yr}${yr === 2026 ? ' so far' : ''}: ${s2[yr]} results from LEGO<br>1 brick = 20 ideas`, i * 60 + 30);
    svgEl('text', { class: 'tick mid', x: x + BW * BP + 1.5, y: base + 14 }, vD).textContent = yr === 2026 ? '2026*' : yr;
  });
  svgEl('text', { class: 'tick', x: 0, y: base + 28 }, vD).textContent = '* so far this year';
  [['Reached 10,000', 'var(--s1)', 30], ['Results handed down', 'var(--s2)', 52]].forEach(([lab, fill, yy]) => {
    brickTop(vD, 0, yy - 11, BW, 1, BP, fill);
    svgEl('text', { class: 'lab', x: BW * BP + 8, y: yy - 2 }, vD).textContent = lab;
  });

  // ---- step logic ----
  const views = [vA, vA, vB, vC, vD, vD];
  const setLit = (list, on) => list.forEach((s) => {
    s.classList.toggle('lit', on); s.classList.toggle('hi', on && s.dataset.hi === '1');
  });
  start((i) => {
    [vA, vB, vC, vD].forEach((v) => v.classList.toggle('off', v !== views[i]));
    setLit(aStuds, i === 1);
    setLit(gw.studs, i === 3); setLit(gr.studs, i === 3);
  });
}
