// Hypothesis 2: The subject matters. Tested at Gate 1 (the crowd) and Gate 2 (Lego review).
import './h2.css';
import * as d3 from 'd3';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import mixCsv from '../../../data/stats_pack/beat5_group_mix_by_stage.csv?raw';
import gatesCsv from '../../../data/stats_pack/beat5_group_gates.csv?raw';
import { h2 as C } from '../../../content/h2.js';
import { svgEl, stud } from '../../lib/brick.js';
import { makeScrolly, t, pct, num, stamp, hover } from '../../lib/section.js';

export const id = 'h2';

const B = d48.beat5;
const ROWS = ['Expired, all years', 'Decided (1,033)', 'Approved and on shelves (78)'];
const clean = (n) => n.replace(/^\d+\s/, '');
const range = (s) => s.split('-').map(Number);
// Seven neutral shades (group 0 is the highlight), alternating light/dark so neighbours differ.
const SHADE = [null, 38, 72, 52, 86, 30, 64, 46].map((p) => p && `color-mix(in srgb,var(--ink-3) ${p}%,var(--plate))`);

// Whole-stud shares that sum to exactly 100 (largest remainder).
function studCounts(mix, names) {
  const raw = names.map((n) => mix[n][1]);
  const base = raw.map(Math.floor);
  let left = 100 - base.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) base[i]++; });
  return base;
}

export function mount(app) {
  const gates = d3.csvParse(gatesCsv).map((r) => ({
    name: r.group, label: clean(r.group), n: +r.cohort_n, k10: +r.reach_10k_k, r10: +r.reach_10k_pct,
    idx: +r.index_vs_cohort, idxCi: range(r.index_ci), dn: +r.decided_n, ak: +r.approved_k,
    ap: +r.approval_pct, apCi: range(r.approval_ci),
  }));
  const names = d3.csvParse(mixCsv).map((r) => r['']);
  const gi = Object.fromEntries(names.map((n, i) => [n, i]));
  const sorted = [...gates].sort((a, b) => b.idx - a.idx);
  const scr = gates.find((g) => gi[g.name] === 0);
  const places = gates.find((g) => g.label.startsWith('Places'));
  const fant = gates.find((g) => g.label.startsWith('Fantasy'));
  const sh = B.success_share_ci[names[0]];
  const MIX = B.mix_by_stage;
  const e = MIX[ROWS[0]].mix[names[0]][1], d = MIX[ROWS[1]].mix[names[0]][1], a = MIX[ROWS[2]].mix[names[0]];
  const overall = B.approval_overall_pct, coh = B.cohort_overall_r10k_pct;

  const big = (v, small) => `<div class="num">${v}<small>${small}</small></div>`;
  const steps = [
    `<p class="kicker ${C.kicker.src === 'placeholder' ? 'ph' : ''}">${C.kicker.text}</p>${t(C.title, 'h2')}${t(C.line)}${t(C.introCap, 'p', 'cap')}`,
    `${big(pct(e), t(C.expiredHead, 'span').replace('<span', '<span style="display:inline"'))}${t(C.expiredCap, 'p', 'cap')}`,
    `<div class="pair">${big(pct(d), t(C.decided, 'span'))}${big(pct(a[1]), t(C.approved, 'span') + ` (${a[0]} of ${MIX[ROWS[2]].n})`)}</div>${t(C.mixCap, 'p', 'cap')}`,
    `${t(C.gate1Kicker, 'p', 'kicker')}${t(C.gate1Q, 'h3')}${big(scr.idx.toFixed(2), `Screen & media index. Average is 1.00, with ${pct(coh)} reaching 10,000.`)}${t(C.gate1Cap, 'p', 'cap')}`,
    `${t(C.gate2Kicker, 'p', 'kicker')}${t(C.gate2Q, 'h3')}${big(pct(overall), 'of decided ideas are approved overall')}${t(C.gate2Cap, 'p', 'cap')}`,
    `${t(C.gate2Head, 'h3')}${t(C.gate2Cap2, 'p', 'cap')}`,
    `<p class="kicker">Hunch 2 · verdict</p><div class="stamps">${stamp('yes', C.gate1Kicker.text, C.verdict1)}${stamp('maybe', C.gate2Kicker.text, C.verdict2)}</div>`,
  ];
  const { sec, stage, start } = makeScrolly(app, { id: 'h2', steps, legends: [C.keyMix.text, C.keyMix.text, C.keyMix.text, C.keyIndex.text, C.keyRate.text, C.keyRate.text, C.keyRate.text] });
  sec.dataset.hunch = '2'; sec.dataset.verdict = 'yes,maybe';

  const W = 448, H = 300;
  const svg = svgEl('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img',
    'aria-label': `Ideas sorted into eight groups. Screen & media franchises are ${e}% of expired ideas, ${d}% of decided ideas and ${a[1]}% of the ${MIX[ROWS[2]].n} approved (${a[0]}). Gate 1: Screen & media ideas reach 10,000 supporters at ${scr.idx} times the average; places and buildings ${places.idx}; fantasy ${fant.idx}. Gate 2: approval rates by group, every likely range crosses the overall ${overall}%.` }, stage);

  // highlight-by-group across every view
  const groupNodes = {};
  const reg = (i, node) => { (groupNodes[i] ||= []).push(node); };
  const hl = (i) => { svg.classList.toggle('hl', i != null); Object.entries(groupNodes).forEach(([k, ns]) => ns.forEach((n) => n.classList.toggle('hot', +k === i))); };
  const bind = (node, i, html) => {
    hover(node, html);
    node.addEventListener('pointerenter', () => hl(i));
    node.addEventListener('pointerleave', () => hl(null));
  };

  // ---------- view 1: mix, three rows of 100 studs ----------
  const P = 12, GAP = 6, ROWH = 92;
  const vm = svgEl('g', { class: 'view' }, svg);
  const rows = ROWS.map((rn, r) => {
    const y0 = 8 + r * ROWH;
    const g = svgEl('g', { class: 'mixrow' }, vm);
    svgEl('text', { class: 'rowhead', x: 0, y: y0 + 8 }, g).textContent = rn;
    const mix = MIX[rn].mix, counts = studCounts(mix, names), lit = [];
    let col = 0, x = 0, firstX = 0;
    names.forEach((nm, i) => {
      const c = counts[i], cols = Math.ceil(c / 4), gx = x, gy = y0 + 18;
      if (!c) return;
      const grp = svgEl('g', { 'data-g': i }, g); reg(i, grp);
      for (let k = 0; k < c; k++) {
        const s = stud(grp, gx + Math.floor(k / 4) * P, gy + (k % 4) * P, P);
        s.setAttribute('data-g2', i);
        if (i === 0) s.dataset.on = 's1'; else { s.classList.add('nz'); s.style.setProperty('--c', SHADE[i]); }
        s.style.setProperty('--d', (Math.floor(k / 4) * 22 + i * 40) + 'ms');
        lit.push([s, i]);
      }
      const w = cols * P;
      bind(svgEl('rect', { class: 'hit', x: gx - 1, y: gy - 1, width: w + 2, height: 4 * P + 2, rx: 2 }, grp), i,
        `${clean(nm)}<br>${mix[nm][1]}% of ${rn.replace(/ \(.*/, '').toLowerCase()}<br>${mix[nm][0].toLocaleString()} of ${MIX[rn].n.toLocaleString()} ideas`);
      if (i === 0) {
        firstX = gx;
        const tx = svgEl('text', { class: 'glab after', x: gx, y: gy + 4 * P + 13 }, g);
        tx.textContent = `Screen & media franchises ${pct(mix[nm][1])}`;
      }
      x += w + GAP; col += cols;
    });
    // lit state toggled by the step
    return { g, lit };
  });
  const setRow = (r, on) => {
    rows[r].g.classList.toggle('on', on);
    rows[r].lit.forEach(([s, i]) => { s.classList.toggle('lit', on); if (i === 0) s.classList.toggle('s1', on); });
  };

  // ---------- shared chart frame for the two gate views ----------
  const LX = 0, X0 = 214, X1 = 392, ROW = 30, Y0 = 18;
  const gateView = (cls, { dom, fmt, val, lo, hi, ticks, tipHtml, refLine }) => {
    const v = svgEl('g', { class: cls }, svg);
    const xs = d3.scaleLinear().domain(dom).range([X0, X1]);
    ticks.forEach((tk) => {
      svgEl('line', { class: 'gridline', x1: xs(tk), x2: xs(tk), y1: Y0 - 6, y2: Y0 + ROW * 8 }, v);
      svgEl('text', { class: 'tick', x: xs(tk), y: Y0 + ROW * 8 + 12 }, v).textContent = fmt(tk, true);
    });
    sorted.forEach((gr, r) => {
      const i = gi[gr.name], cy = Y0 + r * ROW + ROW / 2 - 4;
      const row = svgEl('g', { 'data-g': i }, v); reg(i, row);
      svgEl('text', { class: 'gname', x: LX, y: cy + 3.5 }, row).textContent = gr.label;
      svgEl('line', { class: 'whisk', x1: xs(lo(gr)), x2: xs(hi(gr)), y1: cy, y2: cy }, row);
      svgEl('line', { class: 'whisk', x1: xs(lo(gr)), x2: xs(lo(gr)), y1: cy - 3.5, y2: cy + 3.5 }, row);
      svgEl('line', { class: 'whisk', x1: xs(hi(gr)), x2: xs(hi(gr)), y1: cy - 3.5, y2: cy + 3.5 }, row);
      svgEl('circle', { class: 'dot', cx: xs(val(gr)), cy, r: 5.2 }, row);
      svgEl('text', { class: 'val gval', x: W, y: cy + 4.5 }, row).textContent = fmt(val(gr));
      bind(svgEl('rect', { class: 'hit', x: -2, y: cy - ROW / 2 + 1, width: W + 4, height: ROW - 2, rx: 3 }, row), i, tipHtml(gr));
    });
    return { v, xs };
  };

  // ---------- view 2: Gate 1 index ----------
  const g1 = gateView('view off', {
    dom: [0, Math.ceil(d3.max(gates, (g) => g.idxCi[1]) * 2) / 2], fmt: (x, ax) => (ax ? x.toFixed(1) : x.toFixed(2)),
    val: (g) => g.idx, lo: (g) => g.idxCi[0], hi: (g) => g.idxCi[1], ticks: [0, 0.5, 1, 1.5, 2, 2.5],
    tipHtml: (g) => `${g.label}<br>${g.k10} of ${num(g.n)} reached 10,000 (${pct(g.r10)})<br>index ${g.idx.toFixed(2)}, likely range ${g.idxCi[0]} to ${g.idxCi[1]}`,
  });
  const x1 = g1.xs(1);
  svgEl('line', { class: 'refline', x1, x2: x1, y1: Y0 - 8, y2: Y0 + ROW * 8 }, g1.v);
  svgEl('text', { class: 'reftext', x: x1, y: Y0 - 10 }, g1.v).textContent = 'average';

  // ---------- view 3: Gate 2 approval rate ----------
  const g2 = gateView('view off', {
    dom: [0, Math.ceil(d3.max(gates, (g) => g.apCi[1]) / 5) * 5], fmt: (x, ax) => (ax ? x + '%' : pct(x)),
    val: (g) => g.ap, lo: (g) => g.apCi[0], hi: (g) => g.apCi[1], ticks: [0, 10, 20, 30],
    tipHtml: (g) => `${g.label}<br>${g.ak} of ${num(g.dn)} decided were approved (${pct(g.ap)})<br>likely range ${g.apCi[0]}% to ${g.apCi[1]}%`,
  });
  const x2 = g2.xs(overall);
  const ref2 = svgEl('g', { class: 'late' }, g2.v);
  svgEl('line', { class: 'refline', x1: x2, x2, y1: Y0 - 8, y2: Y0 + ROW * 8 }, ref2);
  svgEl('text', { class: 'reftext', x: x2, y: Y0 - 10 }, ref2).textContent = `overall ${pct(overall)}`;

  const views = [vm, g1.v, g2.v];
  start((i) => {
    const view = i <= 2 ? 0 : i === 3 ? 1 : 2;
    views.forEach((v, k) => v.classList.toggle('off', k !== view));
    setRow(0, i >= 1); setRow(1, i >= 2); setRow(2, i >= 2);
    ref2.classList.toggle('on', i >= 5);
    hl(null);
  });
}
