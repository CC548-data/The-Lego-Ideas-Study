// Hypothesis 3: Pace predicts the outcome. Gate 1 (the crowd): yes. Gate 2 (LEGO Review): no.
import './h3.css';
import { csvParse } from 'd3';
import { scaleLog } from 'd3';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import curvesRaw from '../../../data/stats_pack/beat6_momentum_curves.csv?raw';
import medsRaw from '../../../data/stats_pack/beat6_interval_medians.csv?raw';
import { h3 as C } from '../../../content/h3.js';
import { svgEl, stud, brickSide } from '../../lib/brick.js';
import { makeScrolly, t, pct, num, stamp, hover } from '../../lib/section.js';

export const id = 'h3';

const B6 = d48.beat6;
const curveRows = csvParse(curvesRaw, (r) => ({ curve: r.curve, bin: r.bin, n: +r.n, k: +r.k, pct: +r.pct, lo: +r.lo, hi: +r.hi }));
const medRows = csvParse(medsRaw, (r) => ({ interval: r.interval, outcome: r.outcome, n: +r.n, median: +r.median, q25: +r.q25, q75: +r.q75 }));
const CURVE_KEYS = ['step1_days_to_100__reach_1k', 'step2_days_100_to_1k__reach_5k', 'step3_days_1k_to_5k__reach_10k'];
const curves = CURVE_KEYS.map((k) => curveRows.filter((r) => r.curve === k));
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const binLabel = (b) => b.replace('<=', '≤');
const lt = (b) => ({ ...b });
const fs = B6.fast_start;
const pnum = (v) => pct(v, 1);

// A pair of big numbers with neutral swatches (these are not the Original / Third-party colours).
const bigPair = (a, la, b, lb, ca = 'var(--s1)', cb = 'var(--ink-3)') => `<div class="pair">
  <div class="num">${a}<small><i class="sw" style="background:${ca}"></i>${la}</small></div>
  <div class="num">${b}<small><i class="sw" style="background:${cb}"></i>${lb}</small></div></div>`;

export function mount(app) {
  const first = (i) => curves[i][0], last = (i) => curves[i][curves[i].length - 1];
  const cardCurve = (i, big) => `${t(C.curves[i].kicker, 'p', 'kicker')}${big}${t(C.curves[i].cap, 'p', 'cap')}`;
  const sp = B6.speed_to_10k_approved_vs_not;
  const mS = B6.models.step1_speed, mF = B6.models.step1_full;

  const steps = [
    `${t(C.kicker, 'p', 'kicker')}<h2 class="${C.title.src === 'tina' ? '' : 'ph'}">${C.title.text}</h2>${t(C.line)}
     ${t(C.gate1Kicker, 'p', 'kicker')}${t(C.gate1Q, 'h3')}${t(C.cohort, 'p', 'cap')}`,
    cardCurve(0, bigPair(pnum(fs.within_1_day.reach_1k), fill(C.curves[0].fast.text, { n: num(fs.within_1_day.n) }),
      pnum(fs.after_14_days.reach_1k), fill(C.curves[0].slow.text, { n: num(fs.after_14_days.n) }))),
    cardCurve(1, bigPair(pnum(first(1).pct), fill(C.curves[1].fast.text, { bin: first(1).bin, n: num(first(1).n) }),
      pnum(last(1).pct), fill(C.curves[1].slow.text, { bin: last(1).bin, n: num(last(1).n) }))),
    cardCurve(2, bigPair(pnum(first(2).pct), fill(C.curves[2].fast.text, { bin: binLabel(first(2).bin), n: num(first(2).n) }),
      pnum(last(2).pct), fill(C.curves[2].slow.text, { bin: last(2).bin, n: num(last(2).n) }))),
    `${t(C.tryKicker, 'p', 'kicker')}<div class="tryit">
       <label for="h3-slider" class="${C.sliderLabel.src === 'placeholder' ? 'ph' : ''}">${C.sliderLabel.text}</label>
       <input id="h3-slider" type="range" min="0" max="${curves[0].length - 1}" step="1" value="1">
       <div class="ticks" aria-hidden="true">${curves[0].map((r) => `<span>${binLabel(r.bin)}</span>`).join('')}</div>
       <p class="readout" aria-live="polite"></p></div>${t(C.tryCap, 'p', 'cap')}`,
    `${t(C.modelKicker, 'p', 'kicker')}${bigPair(mS.auc.toFixed(2), C.modelPace.text, mF.auc.toFixed(2), C.modelFull.text, 'var(--s1)', 'var(--plate)')}${t(C.modelCap, 'p', 'cap')}`,
    `${t(C.gate2Kicker, 'p', 'kicker')}${t(C.gate2Q, 'h3')}
     ${bigPair(Math.round(sp.median_a), `${C.g2Approved.text} (n ${sp.n_approved})`, Math.round(sp.median_n), `${C.g2Not.text} (n ${num(sp.n_not)})`, 'var(--s4)', 'var(--ink-3)')}
     ${t(C.g2Verdict, 'h3')}${t({ src: C.g2Cap.src, text: fill(C.g2Cap.text, { p: sp.mw_p.toFixed(2), n: sp.n_approved }) }, 'p', 'cap')}`,
    `<p class="kicker">Hunch 3 · verdict</p><div class="stamps">
       ${stamp('yes', C.gate1Kicker.text, C.verdict1)}${stamp('no', C.gate2Kicker.text, C.verdict2)}</div>`,
  ];

  const { sec, stage, start } = makeScrolly(app, { id: 'h3', steps });
  sec.dataset.hunch = '3'; sec.dataset.verdict = 'yes,no';

  // ---------- visual ----------
  const W = 448, H = 320;
  const c1 = curves[0], c1f = c1.find((r) => r.bin === '1');
  const label = (a) => a.map((r) => `${binLabel(r.bin)} days ${pnum(r.pct)}`).join(', ');
  const svg = svgEl('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img',
    'aria-label': `Pace and outcome. Chance of reaching 1,000 supporters by days to the first 100: ${label(curves[0])}. Chance of reaching 5,000 by days from 100 to 1,000: ${label(curves[1])}. Chance of reaching 10,000 by days from 1,000 to 5,000: ${label(curves[2])}. A pace-only model scores ${mS.auc} out of 1, the full model ${mF.auc}, where 0.5 is a coin flip. Median days to reach 10,000: ${sp.median_a} for approved ideas, ${sp.median_n} for not approved, no real difference (p ${sp.mw_p}).` }, stage);

  // --- curve views ---
  const X0 = 30, PW = 414, BASE = 270, BH = 17, MAXH = BH * 10;
  const yOf = (p) => BASE - (p / 100) * MAXH;
  const views = [], colSets = [];
  let select = () => {};
  curves.forEach((rows, ci) => {
    const v = svgEl('g', { class: 'view off' + (ci === 0 ? ' pick' : '') }, svg);
    const cfg = C.curves[ci], pitch = PW / rows.length, bw = Math.min(44, pitch * 0.62);
    svgEl('text', { class: 'hd', x: 0, y: 14 }, v).textContent = cfg.title.text;
    svgEl('text', { class: 'sub', x: 0, y: 28 }, v).textContent = C.brickNote.text;
    [0, 50, 100].forEach((p) => {
      svgEl('line', { class: 'gridline', x1: X0 - 4, x2: X0 + PW, y1: yOf(p), y2: yOf(p) }, v);
      svgEl('text', { class: 'ylab', x: X0 - 7, y: yOf(p) + 3.5 }, v).textContent = p + '%';
    });
    const cols = [];
    rows.forEach((r, i) => {
      const cx = X0 + pitch * (i + 0.5), x = cx - bw / 2;
      const g = svgEl('g', { class: 'col' }, v);
      svgEl('rect', { class: 'selbg', x: cx - pitch / 2 + 2, y: yOf(100) - 24, width: pitch - 4, height: BASE - yOf(100) + 52, rx: 4 }, g);
      const units = r.pct / 10, full = Math.floor(units + 1e-9), part = units - full;
      const bricks = [];
      for (let b = 0; b < full + (part > 0.001 ? 1 : 0); b++) {
        const h = b < full ? BH : Math.max(1.6, part * BH);
        const y = BASE - b * BH - h;
        const bk = brickSide(g, x, y, bw, h, 'var(--s1)', 2);
        bk.classList.add('bk'); bk.style.setProperty('--d', b * 38 + 'ms');
        bricks.push(bk);
      }
      const wx = cx + bw / 2 + 6;
      svgEl('path', { class: 'whisk', d: `M${wx} ${yOf(r.lo)}V${yOf(r.hi)}M${wx - 3} ${yOf(r.lo)}H${wx + 3}M${wx - 3} ${yOf(r.hi)}H${wx + 3}` }, g);
      svgEl('text', { class: 'pv', x: cx, y: yOf(r.pct) - 8 }, g).textContent = pnum(r.pct);
      svgEl('text', { class: 'tick', x: cx, y: BASE + 14 }, g).textContent = binLabel(r.bin);
      const hit = svgEl('rect', { class: 'hit', x: cx - pitch / 2, y: yOf(100) - 18, width: pitch, height: BASE - yOf(100) + 38, rx: 3 }, g);
      hover(hit, `${binLabel(r.bin)} ${C.daysWord.text}<br>${num(r.k)} of ${num(r.n)} ideas reached ${cfg.to.text} (${pnum(r.pct)})<br>likely range ${r.lo}% to ${r.hi}%`);
      if (ci === 0) hit.addEventListener('click', () => select(i, true));
      cols.push(g);
    });
    svgEl('text', { class: 'xt', x: X0 + PW / 2, y: BASE + 34 }, v).textContent = cfg.x.text;
    colSets.push(cols); views.push(v);
  });

  // handwritten note on the one-day column of curve 1
  const iAnn = c1.indexOf(c1f), pitch1 = PW / c1.length;
  const ax = X0 + pitch1 * (iAnn + 0.5);
  const ann = svgEl('g', { class: 'ann' }, views[0]);
  const [a1, a2] = fill(C.annotation.text, { pct: Math.round(c1f.pct) }).split(': ');
  const at = svgEl('text', { x: ax + 72, y: 66 }, ann);
  svgEl('tspan', { x: ax + 72, dy: 0 }, at).textContent = a1 + ':';
  svgEl('tspan', { x: ax + 72, dy: 16 }, at).textContent = a2;
  svgEl('path', { d: `M${ax + 66} 76C${ax + 52} 84 ${ax + 44} 92 ${ax + 34} 100M${ax + 34} 100l1 -8M${ax + 34} 100l8 -2` }, ann);

  // --- model view ---
  const vm = svgEl('g', { class: 'view off' }, svg);
  const SX = 24, SW = 400, SY = 176, SP = SW / 50;
  const xA = (a) => SX + (a - 0.5) * 2 * SW;
  svgEl('text', { class: 'hd', x: 0, y: 14 }, vm).textContent = C.modelKicker.text;
  svgEl('text', { class: 'scale-note', x: 0, y: 28 }, vm).textContent = C.scaleNote.text;
  const litN = Math.round((mS.auc - 0.5) * 100);
  const mstuds = [];
  for (let i = 0; i < 50; i++) {
    const s = stud(vm, SX + i * SP, SY, SP);
    if (i < litN) { s.dataset.on = 's1'; s.style.setProperty('--d', i * 14 + 'ms'); mstuds.push(s); }
  }
  [0.5, 0.6, 0.7, 0.8, 0.9, 1.0].forEach((a) => {
    svgEl('text', { class: 'tick', x: a === 1 ? SX + SW - 4 : a === 0.5 ? SX + 4 : xA(a), y: SY + 24 }, vm).textContent = a.toFixed(1);
  });
  svgEl('text', { class: 'rowlab', x: SX, y: SY + 44 }, vm).textContent = C.scaleLow.text;
  svgEl('text', { class: 'rowlab', x: SX + SW, y: SY + 44, 'text-anchor': 'end' }, vm).textContent = C.scaleHigh.text;
  const mk = (a, level, fillc, name, val, tipHtml, above) => {
    const w = 24, h = 18, cx = xA(a), y = SY - h * level;
    const b = brickSide(vm, cx - w / 2, y, w, h, fillc, 2);
    b.classList.add('mk');
    hover(b, tipHtml);
    return { cx, y };
  };
  const m1 = mk(mS.auc, 1, 'var(--s1)', 0, 0, `${C.modelPaceShort.text}: ${mS.auc}<br>${num(mS.n)} ideas, ${num(mS.events)} reached 1,000`);
  const m2 = mk(mF.auc, 2, 'var(--plate)', 0, 0, `${C.modelFullShort.text}: ${mF.auc}<br>${num(mF.n)} ideas, ${num(mF.events)} reached 1,000`);
  const lab = (x, y, name, val) => {
    const tx = svgEl('text', { x, y, 'text-anchor': 'end' }, vm);
    svgEl('tspan', { class: 'mdl' }, tx).textContent = name + ' ';
    svgEl('tspan', { class: 'mval' }, tx).textContent = val.toFixed(2);
  };
  lab(m2.cx + 12, m2.y - 8, C.modelFullShort.text, mF.auc);
  svgEl('line', { x1: m1.cx, x2: m1.cx, y1: SY + 8, y2: SY + 22, stroke: 'var(--ink-3)', 'stroke-width': 1 }, vm);
  vm.querySelectorAll('.tick').forEach((tk) => { if (+tk.textContent === 0.9) tk.setAttribute('y', SY + 24); });
  // pace-only label sits below the scale, above the tick labels' row would clash, so place it under them
  lab(m1.cx + 12, SY + 66, C.modelPaceShort.text, mS.auc);
  svgEl('line', { x1: m1.cx, x2: m1.cx, y1: SY + 28, y2: SY + 52, stroke: 'var(--ink-3)', 'stroke-width': 1, 'stroke-dasharray': '2 2' }, vm);
  // hide the plain 0.9 tick that would sit under the pace-only leader
  vm.querySelectorAll('.tick').forEach((tk) => { if (tk.textContent === '0.9') tk.style.opacity = 0; });
  vm.querySelectorAll('.tick').forEach((tk) => { if (tk.textContent === '1.0') tk.setAttribute('x', SX + SW - 6); });

  // --- gate 2 dot plot ---
  const vg = svgEl('g', { class: 'view off' }, svg);
  const intervals = [...new Set(medRows.filter((r) => ['Approved/On Shelves', 'Not Approved'].includes(r.outcome)).map((r) => r.interval))]
    .filter((n) => n !== '10K to review result');
  const LX = 112, RX = 436, RY0 = 62, RS = 46;
  const xs = scaleLog().domain([0.8, 700]).range([LX, RX]);
  svgEl('text', { class: 'hd', x: 0, y: 14 }, vg).textContent = C.g2Title.text;
  svgEl('text', { class: 'sub', x: 0, y: 28 }, vg).textContent = C.g2Note.text;
  [1, 3, 10, 30, 100, 300].forEach((tk) => {
    svgEl('line', { class: 'gridline', x1: xs(tk), x2: xs(tk), y1: RY0 - 22, y2: RY0 + RS * (intervals.length - 1) + 22 }, vg);
    svgEl('text', { class: 'tick', x: xs(tk), y: RY0 + RS * (intervals.length - 1) + 36 }, vg).textContent = tk;
  });
  svgEl('text', { class: 'xt', x: (LX + RX) / 2, y: RY0 + RS * (intervals.length - 1) + 54 }, vg).textContent = C.g2Axis.text;
  const OUT = [['Approved/On Shelves', 'var(--s4)', -7, C.g2Approved.text], ['Not Approved', 'var(--ink-3)', 7, C.g2Not.text]];
  intervals.forEach((iv, i) => {
    const cy = RY0 + RS * i, isLast = i === intervals.length - 1;
    if (isLast) svgEl('rect', { class: 'plate', x: -4, y: cy - 22, width: W + 8, height: 44, rx: 4 }, vg);
    svgEl('text', { class: 'rowname', x: 0, y: cy + 4 }, vg).textContent = iv;
    OUT.forEach(([oc, col, dy, name]) => {
      const r = medRows.find((m) => m.interval === iv && m.outcome === oc);
      if (!r) return;
      const y = cy + dy;
      if (r.q75 > r.q25) svgEl('line', { x1: xs(r.q25), x2: xs(r.q75), y1: y, y2: y, stroke: col, 'stroke-width': 2, 'stroke-linecap': 'round' }, vg);
      const d = svgEl('circle', { cx: xs(r.median), cy: y, r: 4.6, fill: col, stroke: 'var(--page)', 'stroke-width': 1.2 }, vg);
      hover(d, `${name} · ${iv}<br>median ${r.median} ${C.g2Days.text} (n ${num(r.n)})<br>middle half ${r.q25} to ${r.q75} ${C.g2Days.text}`);
      if (isLast) svgEl('text', { class: 'dotlab', x: xs(r.median), y: dy < 0 ? y - 8 : y + 17 }, vg).textContent = Math.round(r.median);
      if (i === 0) {
        svgEl('circle', { cx: xs(5.5), cy: y, r: 3.6, fill: col }, vg);
        svgEl('text', { class: 'lg', x: xs(5.5) + 8, y: y + 3.5 }, vg).textContent = `${name} (n ${num(r.n)})`;
      }
    });
  });

  // ---------- interaction ----------
  const slider = sec.querySelector('#h3-slider'), readout = sec.querySelector('.readout');
  let active = 0, sel = +slider.value;
  const readText = () => {
    const r = c1[sel];
    readout.innerHTML = fill(C.readout.text, { pct: `<b>${r.pct}</b>`, k: num(r.k), n: num(r.n) });
    slider.setAttribute('aria-valuetext', `${binLabel(r.bin)} days: ${r.pct}% reached 1,000, ${r.k} of ${r.n}`);
    readout.classList.toggle('ph', C.readout.src === 'placeholder');
  };
  const paint = () => {
    const on = active === 4;
    views[0].classList.toggle('sel-mode', on);
    colSets[0].forEach((g, i) => g.classList.toggle('sel', on && i === sel));
  };
  select = (i, fromChart) => { sel = i; slider.value = i; readText(); paint(); };
  slider.addEventListener('input', () => select(+slider.value));
  readText();

  const built = new Set();
  const show = (list, i) => list.forEach((v, k) => v.classList.toggle('off', k !== i));
  start((i) => {
    active = i;
    const allViews = [...views, vm, vg];
    const which = [0, 0, 1, 2, 0, 3, 4, 4][i];
    allViews.forEach((v, k) => v.classList.toggle('off', k !== which));
    allViews.forEach((v, k) => { if (k === which && i !== 0) built.add(k); if (k === 0 && i === 0) built.delete(0); v.classList.toggle('built', built.has(k)); });
    ann.classList.toggle('off', i !== 1);
    mstuds.forEach((s) => { s.classList.toggle('lit', i === 5); s.classList.toggle('s1', i === 5); });
    paint();
  });
}
