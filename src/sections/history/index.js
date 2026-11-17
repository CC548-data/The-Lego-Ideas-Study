// History: monthly idea submissions 2011 to 2026, revealed era by era.
import './history.css';
import * as d3 from 'd3';
import monthlyRaw from '../../../data/stats_pack/beat2_monthly.csv?raw';
import yearlyRaw from '../../../data/stats_pack/beat2_yearly.csv?raw';
import nums from '../../../data/stats_pack/beats_1_3_numbers.json';
import { history as C } from '../../../content/history.js';
import { svgEl, brickSide } from '../../lib/brick.js';
import { makeScrolly, t, num, hover } from '../../lib/section.js';
import { tip } from '../../lib/tip.js';

export const id = 'history';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const label = (m) => `${MON[+m.slice(5) - 1]} ${m.slice(0, 4)}`;

export function mount(app) {
  const data = d3.csvParse(monthlyRaw, (r) => ({ month: r.month, n: +r.ideas_submitted })).filter((d) => d.month >= '2011-01');
  const yearly = d3.csvParse(yearlyRaw, (r) => ({ year: r.year, n: +r.ideas_submitted, pm: +r.per_month }));
  const idx = (m) => data.findIndex((d) => d.month === m);
  const N = data.length, last = N - 1;
  const B2 = nums.beat2;
  const steady = yearly.filter((y) => y.year >= '2014' && y.year <= '2019').map((y) => y.pm);
  const y2019 = yearly.find((y) => y.year === '2019'), y2020 = yearly.find((y) => y.year === '2020');
  const era = (k) => B2.eras[k].per_month;
  const topMonths = Object.fromEntries(B2.top_months);

  // One line per rule change, in the colour of its brick flag on the chart (with the same little brick beside it).
  const rules = (fs) => `<ul class="rules ph">${fs.map((f) => `<li style="--c:${f.colour};--dark:${f.dark || 74}%">
    <svg viewBox="0 0 14 11" aria-hidden="true"><rect x="2.4" y=".7" width="3.2" height="2.6" fill="var(--c)" stroke="var(--ink)" stroke-width="1"/><rect x="8.4" y=".7" width="3.2" height="2.6" fill="var(--c)" stroke="var(--ink)" stroke-width="1"/><rect x=".6" y="3.2" width="12.8" height="7.2" rx="1" fill="var(--c)" stroke="var(--ink)" stroke-width="1"/></svg>
    <span><b>${f.when}</b> ${f.line}</span></li>`).join('')}</ul>`;
  const steps = [
    `${t(C.kicker, 'p', 'kicker')}${t(C.title, 'h2')}${t(C.steady, 'p', 'cap')}`,
    `${t(C.rulesKicker, 'p', 'kicker')}${t(C.rulesTitle, 'h3')}${rules(C.flags.filter((f) => !f.late))}${t(C.rulesCap, 'p', 'cap')}`,
    `${t(C.y2020Kicker, 'p', 'kicker')}<div class="num ${C.y2020Num.src === 'placeholder' ? 'ph' : ''}">${C.y2020Num.text}<small>${C.y2020Small.text}</small></div>${t(C.y2020Cap, 'p', 'cap')}`,
    `${t(C.capKicker, 'p', 'kicker')}<div class="num ${C.capNum.src === 'placeholder' ? 'ph' : ''}">${C.capNum.text}<small>${C.capSmall.text}</small></div>${rules(C.flags.filter((f) => f.late))}`,
    `${t(C.nowKicker, 'p', 'kicker')}<div class="num ${C.nowNum.src === 'placeholder' ? 'ph' : ''}">${C.nowNum.text}<small>${C.nowSmall.text}</small></div>${t(C.nowCap, 'p', 'cap')}`,
    `${t(C.close, 'h2')}`,
  ];
  const { sec, stage, start } = makeScrolly(app, { id, steps, legends: steps.map(() => C.avgKey.text) });

  // ---------- chart ----------
  const W = 448, H = 322, L = 30, R = 8, TOP = 84, BOT = 290;
  const ymax = 460;
  const x = (i) => L + (i / last) * (W - L - R);
  const y = (v) => BOT - (v / ymax) * (BOT - TOP);
  const svg = svgEl('svg', {
    class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img',
    'aria-label': `Monthly ideas submitted, January 2011 to ${label(B2.last_month)}. About ${Math.round(Math.min(...steady))} to ${Math.round(Math.max(...steady))} a month from 2014 to 2019. ${y2020.n} ideas in 2020 against ${y2019.n} in 2019, with ${topMonths['2020-04']}, ${topMonths['2020-05']} and ${topMonths['2020-06']} in April, May and June 2020. About ${Math.round(era('Oct 2024-Sep 2026'))} a month since October 2024 against ${Math.round(era('2022-Sep 2024'))} for 2022 to September 2024. ${Math.round(B2.y2026_per_month)} a month in 2026 so far.`,
  }, stage);
  const defs = svgEl('defs', {}, svg);
  const cp = svgEl('clipPath', { id: 'hist-clip' }, defs);
  const clipRect = svgEl('rect', { class: 'clip-rect', x: 0, y: 0, height: H }, cp);
  clipRect.style.width = '0px';

  // grid + axes
  const grid = svgEl('g', {}, svg);
  for (const v of [0, 100, 200, 300, 400]) {
    svgEl('line', { class: 'gridline' + (v === 0 ? ' zero' : ''), x1: L, x2: W - R, y1: y(v), y2: y(v) }, grid);
    svgEl('text', { class: 'axis-lab', x: L - 5, y: y(v) + 3, 'text-anchor': 'end' }, grid).textContent = v;
  }
  svgEl('text', { class: 'axis-lab', x: L - 5, y: y(400) - 12, 'text-anchor': 'start', transform: `translate(-24 0)` }, grid).textContent = 'ideas a month';
  for (let yr = 2011; yr <= 2026; yr += 3) {
    svgEl('text', { class: 'axis-lab', x: x(idx(`${yr}-01`)), y: BOT + 15, 'text-anchor': 'middle' }, grid).textContent = yr;
  }

  const segPath = (a, b) => data.slice(a, b + 1).map((d, k) => `${k ? 'L' : 'M'}${x(a + k).toFixed(1)} ${y(d.n).toFixed(1)}`).join('');

  // steady band (min..max of per-month 2014 to 2019), drawn behind the line
  const sMin = Math.min(...steady), sMax = Math.max(...steady);
  const sBand = svgEl('rect', { class: 'steady-band', x: x(idx('2014-01')), y: y(sMax), width: x(idx('2019-12')) - x(idx('2014-01')), height: y(sMin) - y(sMax) }, svg);

  // highlight underlays
  const band2020 = svgEl('rect', { class: 'band', x: x(idx('2020-04')) - 4, y: TOP - 6, width: x(idx('2020-06')) - x(idx('2020-04')) + 8, height: BOT - TOP + 6 }, svg);
  const under2026 = svgEl('path', { class: 'under', d: segPath(idx('2026-01'), last) }, svg);

  // ghost (whole series, faint) + drawn line (clipped to the reveal)
  svgEl('path', { class: 'ghost', d: segPath(0, last) }, svg);
  svgEl('path', { class: 'main', d: segPath(0, last), 'clip-path': 'url(#hist-clip)' }, svg);

  // 2020 peak dots + label
  const g2020 = svgEl('g', { class: 'on-step' }, svg);
  for (const m of ['2020-04', '2020-05', '2020-06']) svgEl('circle', { class: 'peak', cx: x(idx(m)), cy: y(data[idx(m)].n), r: 3 }, g2020);
  const lx = x(idx('2020-06')) + 12;
  svgEl('text', { class: 'rowlab', x: lx, y: y(440) + 6 }, g2020).textContent = C.note2020.text;
  svgEl('text', { class: 'val', x: lx, y: y(440) + 22, 'font-size': 13 }, g2020).textContent =
    ['2020-04', '2020-05', '2020-06'].map((m) => data[idx(m)].n).join(' / ');

  // steady-years label
  const gSteady = svgEl('g', { class: 'on-step' }, svg);
  svgEl('text', { class: 'rowlab', x: x(idx('2014-01')) + 2, y: y(235) }, gSteady).textContent =
    `about ${Math.round(sMin / 10) * 10} to ${Math.round(sMax / 10) * 10} a month`;

  // rule-change flags: brick on a pole, pole drops to the data point
  const flagsEarly = svgEl('g', { class: 'on-step' }, svg), flagsLate = svgEl('g', { class: 'on-step' }, svg);
  C.flags.forEach((f, k) => {
    const g = f.late ? flagsLate : flagsEarly;
    const i = idx(f.month), fx = x(i), fy = f.late ? 14 : 14 + k * 16;
    svgEl('line', { class: 'pole', x1: fx, x2: fx, y1: fy, y2: y(data[i].n), style: `stroke:color-mix(in srgb,${f.colour} 80%,#000)` }, g);
    brickSide(g, fx, fy - 4, 9, 6, f.colour, 2);
    const txt = svgEl('text', { class: 'flaglab', x: f.late ? fx - 4 : fx + 13, y: fy + 3, 'text-anchor': f.late ? 'end' : 'start' }, g);
    txt.textContent = f.label;
    hover(svgEl('rect', { class: 'hit', x: f.late ? fx - 130 : fx - 3, y: fy - 9, width: f.late ? 136 : 135, height: 15, rx: 2 }, g), f.tip);
  });

  // Moving average line (red): the average ideas a month for each period, from the stats pack.
  // It starts on 2011 to 2014 and steps to each later period as that period is revealed,
  // leaving a faint trail with the earlier averages.
  // Periods of three calendar years each; the last one is whatever of 2026 the data holds.
  // Each average is the mean of the monthly counts in that period.
  // calendar months in a period: a month missing from the file had no submissions, so it counts as zero
  const monthsIn = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5) - +a.slice(5)) + 1;
  const PERIODS = [];
  for (let y0 = 2011; y0 <= +B2.last_month.slice(0, 4); y0 += 3) {
    const a = `${y0}-01`, bWant = `${y0 + 2}-12`, b = bWant > B2.last_month ? B2.last_month : bWant;
    const part = bWant > B2.last_month;
    PERIODS.push([part ? (b.slice(0, 4) === String(y0) ? `${y0} (to ${label(b)})` : `${y0} to ${label(b)}`) : `${y0} to ${y0 + 2}`, a, b]);
  }
  const ERAS = PERIODS.map(([k, a, b]) => ({ k, x1: x(idx(a)), x2: x(idx(b)) + (W - L - R) / last, v: d3.sum(data.filter((d) => d.month >= a && d.month <= b), (d) => d.n) / monthsIn(a, b) }));
  const gTrail = svgEl('g', { class: 'avg-trail' }, svg);
  const trail = ERAS.map((e, n) => {
    const g = svgEl('g', { class: 'avg-era' }, gTrail);
    if (n) svgEl('line', { x1: e.x1, x2: e.x1, y1: y(ERAS[n - 1].v), y2: y(e.v), class: 'riser' }, g);
    svgEl('line', { x1: e.x1, x2: e.x2, y1: y(e.v), y2: y(e.v) }, g);
    svgEl('text', { class: 'avg-val', x: (e.x1 + e.x2) / 2, y: y(e.v) - 4, 'text-anchor': 'middle' }, g).textContent = Math.round(e.v);
    hover(svgEl('rect', { class: 'hit', x: e.x1, y: y(e.v) - 7, width: e.x2 - e.x1, height: 14 }, g), `${e.k}<br>average ${Math.round(e.v)} ideas a month`);
    return g;
  });
  const avgNow = svgEl('line', { class: 'avg-now', x1: 0, x2: 1, y1: 0, y2: 0, 'vector-effect': 'non-scaling-stroke' }, svg);
  const avgLab = svgEl('g', { class: 'avg-now-lab' }, svg);
  const avgChip = svgEl('rect', { class: 'avg-chip', rx: 3 }, avgLab);
  const avgTxt = svgEl('text', { class: 'val', 'text-anchor': 'middle', 'font-size': 11 }, avgLab);
  let reveal = 0;
  let eraAt = -1, eraTimer = null;
  const placeAvg = (n) => {
    eraAt = n; const e = ERAS[n];
    avgNow.style.transform = `translate(${e.x1}px,${y(e.v)}px) scale(${e.x2 - e.x1},1)`;
    // Put the label where it covers the least of the data line: try a few spots around the segment
    // and keep the first one whose box the (revealed) line does not pass through.
    const bw = 48, bh = 14, ly = y(e.v);
    const spots = [
      { ax: 'start', tx: e.x2 + 6, ty: ly + 4 },                 // just past the right end
      { ax: 'end', tx: e.x1 - 6, ty: ly + 4 },                   // just before the left end
      { ax: 'middle', tx: (e.x1 + e.x2) / 2, ty: ly - 8 },       // above the middle
      { ax: 'middle', tx: (e.x1 + e.x2) / 2, ty: ly + 17 },      // below the middle
      { ax: 'end', tx: e.x2, ty: ly + 30 }, { ax: 'end', tx: e.x2, ty: ly + 44 }, { ax: 'end', tx: e.x2, ty: ly - 22 },
    ];
    const hits = (sp) => {
      const x0 = sp.ax === 'start' ? sp.tx : sp.ax === 'end' ? sp.tx - bw : sp.tx - bw / 2, x1 = x0 + bw, y0 = sp.ty - bh, y1 = sp.ty + 3;
      if (x0 < L || x1 > W - R + 2 || y0 < TOP - 10 || y1 > BOT - 2) return 1e6;
      let n = 0;
      for (let i = 1; i <= Math.min(reveal, last); i++) {
        const xa = x(i - 1), xb = x(i); if (xb < x0 - 1 || xa > x1 + 1) continue;
        const ya = y(data[i - 1].n), yb = y(data[i].n);
        if (Math.max(ya, yb) >= y0 && Math.min(ya, yb) <= y1) n++;
      }
      return n;
    };
    let best = spots[0], bestN = Infinity;
    for (const sp of spots) { const n = hits(sp); if (n < bestN) { best = sp; bestN = n; } if (n === 0) break; }
    avgTxt.setAttribute('text-anchor', best.ax);
    avgLab.style.transform = `translate(${best.tx}px,${best.ty}px)`;
    avgTxt.textContent = `avg ${Math.round(e.v)}`;
    // solid chip behind the label so it stays readable wherever it lands
    const bb = avgTxt.getBBox();
    for (const [k, v] of [['x', bb.x - 4], ['y', bb.y - 1.5], ['width', bb.width + 8], ['height', bb.height + 3]]) avgChip.setAttribute(k, v);
    trail.forEach((g, k) => { g.classList.toggle('show', k <= n); g.classList.toggle('cur', k === n); });
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moveAvgTo = (target) => {
    clearTimeout(eraTimer);
    if (still || target <= eraAt) { placeAvg(target); return; }
    const hop = () => { placeAvg(eraAt + 1); if (eraAt < target) eraTimer = setTimeout(hop, 850); };
    hop();
  };
  const gAvg2 = svgEl('g', { class: 'on-step' }, svg);
  const avg = (g, a, b, v, text, anchor) => {
    svgEl('line', { class: 'avg', x1: x(idx(a)), x2: x(idx(b)), y1: y(v), y2: y(v) }, g);
    const left = anchor === 'left';
    const mid = left ? x(idx(a)) - 5 : anchor === 'end' ? x(idx(b)) : (x(idx(a)) + x(idx(b))) / 2;
    svgEl('text', { class: 'avglab', x: mid, y: y(v) + (left ? 4 : 14), 'text-anchor': left ? 'end' : anchor || 'middle' }, g).textContent = text;
  };
  avg(gAvg2, '2020-01', '2020-12', B2.y2020_per_month, `${Math.round(B2.y2020_per_month)} in 2020`, 'left');
  avg(gAvg2, '2026-01', B2.last_month, B2.y2026_per_month, `${Math.round(B2.y2026_per_month)} a month in 2026`, 'end');
  // 2026 label sits above its line so it clears the data
  gAvg2.lastChild.setAttribute('y', y(B2.y2026_per_month) - 22);

  // crosshair + tooltip, limited to the revealed months
  const T = tip();
  const xh = svgEl('line', { class: 'xh', y1: TOP - 6, y2: BOT }, svg);
  const xdot = svgEl('circle', { class: 'xdot', r: 4 }, svg);
  const overlay = svgEl('rect', { class: 'overlay', x: L, y: 0, width: W - L - R, height: BOT }, svg);
  const off = () => { xh.style.opacity = 0; xdot.style.opacity = 0; T.hide(); };
  overlay.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect(), sx = (e.clientX - r.left) / r.width * W;
    const i = Math.max(0, Math.min(reveal, Math.round((sx - L) / (W - L - R) * last)));
    const d = data[i];
    xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i));
    xdot.setAttribute('cx', x(i)); xdot.setAttribute('cy', y(d.n));
    xh.style.opacity = 1; xdot.style.opacity = 1;
    T.show(`${label(d.month)}<br>${num(d.n)} ideas`, e.clientX, e.clientY);
  });
  overlay.addEventListener('pointerleave', off);

  // ---------- steps ----------
  const ERA_END = [2, 2, 3, ERAS.length - 1, ERAS.length - 1, ERAS.length - 1]; // last period shown at each step
  const R_END = [idx('2019-12'), idx('2019-12'), idx('2022-12'), last, last, last];
  start((i) => {
    reveal = R_END[i];
    clipRect.style.width = (R_END[i] >= last ? W : x(R_END[i]) + 2) + 'px';
    off();
    const on = (n, v) => n.classList.toggle('show', v);
    on(sBand, i === 0);
    on(flagsEarly, i >= 1 && i <= 5); on(flagsLate, i >= 3);
    flagsEarly.classList.toggle('bare', i !== 1); flagsLate.classList.toggle('bare', i !== 3);
    on(band2020, i === 2); on(g2020, i === 2);
    on(gAvg2, i === 4); on(under2026, i === 4);
    moveAvgTo(ERA_END[i]);
    const quiet = i === 4 || i === 5; avgNow.classList.toggle('quiet', i === 4); avgLab.classList.toggle('quiet', quiet);
  });
}
