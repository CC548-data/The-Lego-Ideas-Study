// Predict: "spot the winner". Two 10x10 grids of brick pairs (one idea that made it, one that didn't).
// Gate 1: the magnifying glass sweeps and 92 of 100 pairs light green with a tick (AUC 0.922).
// Gate 2: the sweep goes through the four factors once (AUCs 0.38 / 0.43 / 0.56 / 0.64) and stops on the last (64). No looping.
// The companion flips a brick coin; its tally lands on about 50.
import './predict.css';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import { predict as C, scorecard as SC } from '../../../content/medium.js';
import { makeScrolly, t } from '../../lib/section.js';
import { svgEl, rng } from '../../lib/brick.js';
import { GUIDES } from '../../lib/figures.js';
import { reduced } from '../../lib/state.js';

export const id = 'predict';

const COLS = 10, CW = 34, CH = 26;
// serpentine visiting order of the 100 cells (row 0 left to right, row 1 right to left, ...)
const ORDER = Array.from({ length: 100 }, (_, k) => { const r = Math.floor(k / COLS), c = k % COLS; return r * COLS + (r % 2 ? COLS - 1 - c : c); });
const cellXY = (i) => [(i % COLS) * CW + CW / 2, Math.floor(i / COLS) * CH + CH / 2];

// A panel = SVG grid + sweeping magnifier + live count.
function panel(host, label, seed) {
  const svg = svgEl('svg', { class: 'pd-grid', viewBox: `0 0 ${COLS * CW} ${10 * CH}`, role: 'img' });
  const cells = [];
  for (let i = 0; i < 100; i++) {
    const [cx, cy] = cellXY(i);
    const g = svgEl('g', { class: 'pc', transform: `translate(${cx - CW / 2} ${cy - CH / 2})` }, svg);
    svgEl('rect', { class: 'bg', x: 1, y: 1, width: CW - 2, height: CH - 2, rx: 3 }, g);
    // left: the idea that didn't make it (grey); right: the one that did (gold)
    svgEl('rect', { class: 'b0', x: 4, y: 7, width: 11, height: 12, rx: 1.2 }, g);
    svgEl('circle', { class: 's0', cx: 9.5, cy: 7, r: 2.6 }, g);
    svgEl('rect', { class: 'b1', x: 19, y: 7, width: 11, height: 12, rx: 1.2 }, g);
    svgEl('circle', { class: 's1', cx: 24.5, cy: 7, r: 2.6 }, g);
    svgEl('path', { class: 'tick', d: 'M23 4l3 3.2 6-7', transform: 'translate(-1 3)' }, g);
    cells.push(g);
  }
  // magnifying glass
  const mag = svgEl('g', { class: 'mag', opacity: 0 }, svg);
  svgEl('line', { x1: 8, y1: 8, x2: 22, y2: 22, class: 'mh' }, mag);
  svgEl('circle', { cx: 0, cy: 0, r: 13, class: 'ml' }, mag);
  svgEl('path', { d: 'M-8 -4a9 9 0 0 1 7 -6', class: 'mg' }, mag);
  host.appendChild(svg);
  // rank: which cells light first (a seeded shuffle, so the lit sets are nested as the count changes)
  const rnd = rng(seed), perm = Array.from({ length: 100 }, (_, i) => i);
  for (let i = 99; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const rank = []; perm.forEach((cell, r) => { rank[cell] = r; });
  const P = { svg, cells, mag, rank, raf: 0, count: 0, onCount: () => {}, label };
  P.paint = (n) => { let k = 0; cells.forEach((c, i) => { const on = rank[i] < n; c.classList.toggle('on', on); if (on) k++; }); P.count = k; P.onCount(k); };
  P.clear = () => { cancelAnimationFrame(P.raf); mag.setAttribute('opacity', 0); P.paint(0); };
  // sweep the glass over the grid; cells light (or go out) as it passes
  P.sweep = (n, dur = 2200) => {
    cancelAnimationFrame(P.raf);
    if (reduced()) { P.paint(n); return; }
    const t0 = performance.now();
    const from = cells.map((c) => c.classList.contains('on'));
    const frame = (now) => {
      const p = Math.max(0, Math.min(1, (now - t0) / dur)), f = p * 100;
      let k = 0;
      for (let s = 0; s < 100; s++) {
        const i = ORDER[s], want = rank[i] < n, on = s < f ? want : from[i];
        if (s < f && cells[i].classList.contains('on') !== want) cells[i].classList.toggle('on', want);
        if (on) k++;
      }
      P.count = k; P.onCount(k);
      const s0 = Math.min(99, Math.floor(f)), s1 = Math.min(99, s0 + 1), fr = f - s0;
      const [ax, ay] = cellXY(ORDER[s0]), [bx, by] = cellXY(ORDER[s1]);
      mag.setAttribute('transform', `translate(${ax + (bx - ax) * fr} ${ay + (by - ay) * fr})`);
      mag.setAttribute('opacity', p < 1 ? 1 : 0);
      if (p < 1) P.raf = requestAnimationFrame(frame); else P.paint(n);
    };
    P.raf = requestAnimationFrame(frame);
  };
  return P;
}

// Deterministic coin: find a seed whose 100 flips land on 50 heads.
function coinFlips() {
  for (let seed = 1; seed < 500; seed++) {
    const r = rng(seed), f = Array.from({ length: 100 }, () => r() < 0.5);
    if (f.filter(Boolean).length === 50) return f;
  }
  return Array.from({ length: 100 }, (_, i) => i % 2 === 0);
}

// Key numbers in the copy get the highlighter stroke (wrapped here, the words stay in content/medium.js).
const hl = (s) => s.replace(/(\d+ times out of 100|\d+ in 100|about \d+)/g, '<b>$1</b>').replace(/(worst was )(\d+)/, '$1<b>$2</b>');

export function mount(app) {
  const M = d48.beat6.models;
  const g1 = Math.round(M.step1_speed.auc * 100);
  const fkeys = ['step3_type_group_year', 'step3_plus_tags_speed', 'step3_plus_staff', 'step3_plus_comments_leaky'];
  const scores = fkeys.map((k) => Math.round(M[k].auc * 100));
  const lo = Math.min(...scores), hi = Math.max(...scores);
  const FL = C.factors.map(([label], i) => ({ label, score: scores[i] }));

  const { sec, stage, legend, start } = makeScrolly(app, {
    id,
    steps: [t(C.title, 'h2') + t({ ...C.paras[0], text: hl(C.paras[0].text) }), ...C.paras.slice(1).map((p) => t({ ...p, text: hl(p.text) }))],
    legends: ['', '', C.small.text, C.small.text],
  });
  const box = document.createElement('div'); box.className = 'pd';
  box.innerHTML = `<div class="pd-panels">
      <figure class="pd-panel" data-g="1"><figcaption><span class="viz-title">${SC.g1}: which one made it?</span><span class="cnt" aria-hidden="true"><b>0</b></span></figcaption><div class="host"></div></figure>
      <figure class="pd-panel" data-g="2"><figcaption><span class="viz-title">${SC.g2}: adding one factor at a time</span><span class="cnt" aria-hidden="true"><b>0</b></span></figcaption><div class="host"></div></figure>
    </div>
    <div class="pd-tags" role="group" aria-label="${SC.g2}">${FL.map((f, i) => `<button type="button" class="tag" data-i="${i}" tabindex="-1" aria-hidden="true">${f.label}</button>`).join('')}</div>
    <p class="pd-read" aria-live="polite"></p>
    <div class="pd-coin"><span class="viz-title">Coin flip: heads in 100 flips</span><span class="comp"></span><span class="coin" aria-hidden="true"><i></i></span><span class="tally" aria-hidden="true"><b>0</b></span></div>`;
  stage.insertBefore(box, stage.firstChild);

  const P1 = panel(box.querySelector('[data-g="1"] .host'), SC.g1, 11);
  const P2 = panel(box.querySelector('[data-g="2"] .host'), SC.g2, 29);
  const cnt1 = box.querySelector('[data-g="1"] .cnt b'), cnt2 = box.querySelector('[data-g="2"] .cnt b');
  P1.onCount = (k) => { cnt1.textContent = k; };
  P2.onCount = (k) => { cnt2.textContent = k; };
  P1.svg.setAttribute('aria-label', `${SC.g1}: the model tells the winner of a pair in ${g1} of 100 pairs.`);
  P2.svg.setAttribute('aria-label', `${SC.g2}: the model tells the winner in between ${lo} and ${hi} of 100 pairs, depending on which factors it has: ${FL.map((f) => `${f.label} ${f.score}`).join(', ')}.`);

  const tags = [...box.querySelectorAll('.tag')], read = box.querySelector('.pd-read');
  const coinEl = box.querySelector('.coin'), tallyEl = box.querySelector('.tally b');
  // the coin sits beside the last line of copy ('…even a coin flip would get you about 50…'), not in a card of its own
  { const lastP = [...sec.querySelectorAll('.step .card')].pop()?.querySelector('p'); if (lastP) { lastP.classList.add('pd-coinline'); lastP.prepend(coinEl); } }
  const flips = coinFlips();

  // companion (follows the guide event; defaults to the duck)
  const compSlot = box.querySelector('.comp');
  const showComp = (name) => { compSlot.replaceChildren((GUIDES[name] || GUIDES.duck)(64)); };
  showComp(window.__guide);
  document.addEventListener('guide', (e) => showComp(e.detail && e.detail.name));

  // ---- Gate 2 sweep: through the four factors once, then it stops on the last ----
  let shown = 0, curF = -1, seq = 0, seqRunning = false, seqDone = false, wantCoin = false, active = -1;
  const showFactor = (i, dur) => {
    curF = i;
    tags.forEach((b, k) => b.classList.toggle('cur', k === i));
    read.innerHTML = `${FL[i].label} <b>${FL[i].score}</b>`;
    P2.sweep(FL[i].score, dur);
  };
  const revealTag = (i) => { const b = tags[i]; b.classList.add('on'); b.removeAttribute('aria-hidden'); b.tabIndex = 0; };
  function seqTick() {
    if (shown < FL.length) { revealTag(shown); showFactor(shown, 1300); shown++; seq = setTimeout(seqTick, 2000); return; }
    seqRunning = false; seqDone = true;                       // stopped on the last factor (64)
    if (wantCoin) { wantCoin = false; coinGo(); }
  }
  const startSeq = () => { if (seqRunning || seqDone) return; seqRunning = true; seq = setTimeout(seqTick, 500); };
  // a tap on a pill takes over: the automatic run stops (all four pills shown) and that factor's score shows
  tags.forEach((b, i) => b.addEventListener('click', () => {
    if (seqRunning) { clearTimeout(seq); seqRunning = false; seqDone = true; FL.forEach((_, k) => revealTag(k)); shown = FL.length; if (wantCoin) { wantCoin = false; coinGo(); } }
    showFactor(i, 700);
  }));

  // ---- coin ----
  let coinRun = 0;
  const coinReset = () => { clearInterval(coinRun); coinEl.classList.remove('spin'); tallyEl.textContent = 0; };
  function coinGo() {
    coinReset();
    const heads = flips.filter(Boolean).length;
    if (reduced()) { tallyEl.textContent = heads; return; }
    coinEl.classList.add('spin');
    let k = 0, h = 0;
    coinRun = setInterval(() => {
      for (let s = 0; s < 2 && k < 100; s++, k++) if (flips[k]) h++;
      tallyEl.textContent = h;
      if (k >= 100) { clearInterval(coinRun); coinEl.classList.remove('spin'); }
    }, 45);
  }

  // One thing moves at a time, once: step 1 sweeps Gate 1, step 2 runs Gate 2 through its factors, step 3 flips the coin.
  let gate1Done = false, coinDone = false;
  function apply(i) {
    active = i;
    box.classList.toggle('coin-on', i >= 3);
    box.classList.toggle('g2-on', i >= 2);
    box.classList.toggle('g1-on', i >= 1);   // phones: the charts wait for the first result card; the intro card stands alone   // phones show one gate at a time: Gate 1 until the Gate 2 step, back again on the way up
    if (reduced()) {
      P1.paint(i >= 1 ? g1 : 0);
      FL.forEach((_, k) => { if (i >= 2) revealTag(k); });
      if (i >= 2) { showFactor(FL.length - 1, 0); shown = FL.length; } else { P2.paint(0); read.textContent = ''; }
      tallyEl.textContent = i >= 3 ? flips.filter(Boolean).length : 0;
      return;
    }
    if (i < 1 && gate1Done) { gate1Done = false; P1.paint(0); }   // back above it: Gate 1 sweeps again next time
    if (i >= 1 && !gate1Done) { gate1Done = true; P1.sweep(g1, 2300); }
    if (i >= 2) startSeq();
    if (i >= 3 && !coinDone) { coinDone = true; if (seqDone) coinGo(); else wantCoin = true; }
  }
  start((i) => apply(i));
}
