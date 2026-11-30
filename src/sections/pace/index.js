// Section `pace` (Hunch 1): the horizontal race. Three screens (guess, Gate 1, Gate 2) on one pinned page.
// Copy comes only from content/medium.js `pace`; numbers from data/stats_pack/beats_4_8_numbers.json.
//
// PIN / PAN / PAUSE: how it works, and why it never traps the reader
// -------------------------------------------------------------------
// The <section> is made tall (100vh pin + D px of scroll). Inside it `.pace-pin` is `position: sticky` and holds a
// 300%-wide `.pace-world`. Scroll offset inside the section maps to a pan position (0..2 screens) through a piecewise
// curve: [hold at the guess] -> [pan to Gate 1] -> [heat 1, then heat 2] -> [pan to Gate 2] -> [dwell].
// We never preventDefault the wheel, lock the scroll position or auto-scroll the reader: the page always scrolls at the
// browser's own speed. Lock in / Skip store the guess and *offer* the way on with a normal, interruptible smooth
// scroll; scrolling past the guess without pressing either counts as Skip. Only horizontal-dominant wheel/touch
// gestures are intercepted (turned into ordinary vertical scrolling). Arrow keys step between screens unless the
// focus is on the slider.
//
// ONE TRACK: every scene is drawn with the same lane plate (`plate()`): green baseplate, same edge, same dashed lane
// dividers, same start / 1,000 / 10,000 lines, and full-bleed to the screen edges so the track reads as one road that
// keeps going as the pan moves. Gate 2 ends in a fork at the LEGO Review stand.
//
// ONE THING MOVES AT A TIME: Gate 1 plays Heat 1, and only when the reader has scrolled on, Heat 2. Gate 2 runs as a
// timeline: runners to the 10,000 line, then the split at the stand, then the stopwatches count, then the medals.
//
// Reduced motion: no pin and no pan. The three screens stack vertically as still frames in their end states.
import './pace.css';
import { pace as C } from '../../../content/medium.js';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import { num, pct } from '../../lib/section.js';
import { svgEl, brickSide } from '../../lib/brick.js';
import { person } from '../../lib/figures.js';
import { state, reduced } from '../../lib/state.js';

export const id = 'pace';

const FS = d48.beat6.fast_start;
const SP = d48.beat6.speed_to_10k_approved_vs_not;
const L = C.labels;
const DAY1 = (L.heat1.match(/Day \d+/) || ['Day 1'])[0];   // the flag on each runner, taken from the Heat 1 label
const splitHeat = (s) => s.split(/\s*·\s*/);
const SHOW = [3, 5, 9];                                    // runners shown at the 1,000 line for each choice (of 10)
const answerIdx = (v) => (v < 40 ? 0 : v < 60 ? 1 : 2);    // 94.7% is about 9.5 in 10: "Most"
const REAL = answerIdx(FS.within_1_day.reach_1k);
const ease = (x) => x * x * (3 - 2 * x);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, f) => a + (b - a) * f;
const bold = (s) => s.replace(/(\d[\d.,]*%)|(about the same time to reach 10,000(?: supporters)?)|(more than two weeks)/g, (m) => `<b>${m}</b>`);
const T = (b, tag, cls = '') => `<${tag} class="${cls}${b.src === 'placeholder' ? ' ph' : ''}">${bold(b.text)}</${tag}>`;

const RW = 28, RH = 34;   // runner size at scale 1 (incl. studs)
const text = (parent, x, y, str, o = {}) => {
  const n = svgEl('text', { x, y, class: o.cls || '', 'text-anchor': o.anchor || 'start', 'font-size': o.size || 14 }, parent);
  n.textContent = str; return n;
};
const place = (g, x, y) => { g.style.transform = `translate(${x}px,${y}px)`; };

// An idea runner: a studded brick body with eyes and two leg bricks. Origin = top-left of a 28x34 box.
function runner(parent, { x, y, s, fill = 'var(--yellow)', ghost = false, flag = 0, cls = '' }) {
  const g = svgEl('g', { class: 'rn ' + cls }, parent);
  place(g, x, y);
  const b = svgEl('g', { transform: `scale(${s})` }, g);
  const st = ghost ? { fill: 'none', stroke: 'var(--ink-2)', 'stroke-width': 1.2, 'stroke-dasharray': '3 2' } : { fill, stroke: 'var(--ink)', 'stroke-width': 1.2 };
  svgEl('rect', { x: 5, y: 0, width: 6, height: 3.4, rx: 0.6, ...st }, b);
  svgEl('rect', { x: 17, y: 0, width: 6, height: 3.4, rx: 0.6, ...st }, b);
  svgEl('rect', { x: 0, y: 3, width: 28, height: 19, rx: 1.4, ...st }, b);
  const leg = ghost ? st : { fill: 'var(--ink-2)', stroke: 'var(--ink)', 'stroke-width': 1.2 };
  svgEl('rect', { x: 4, y: 22, width: 8, height: 11, rx: 1, ...leg }, b);
  svgEl('rect', { x: 16, y: 22, width: 8, height: 11, rx: 1, ...leg }, b);
  if (!ghost) { svgEl('rect', { x: 7, y: 9, width: 3.2, height: 3.2, fill: 'var(--ink)' }, b); svgEl('rect', { x: 18, y: 9, width: 3.2, height: 3.2, fill: 'var(--ink)' }, b); }
  if (flag) {   // a small flag on a pole, to the runner's left (not scaled, so the text stays legible)
    const f = svgEl('g', { class: 'pflag', 'aria-hidden': 'true' }, g);
    svgEl('line', { x1: -2, y1: 0, x2: -2, y2: RH * s * 0.8, stroke: 'var(--ink)', 'stroke-width': 1.2 }, f);
    svgEl('rect', { x: -2 - flag, y: 1, width: flag, height: 13, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 1 }, f);
    text(f, -2 - flag / 2, 11, DAY1, { anchor: 'middle', size: 9.5, cls: 'flag-t' });
  }
  return g;
}

// ---- the one track style ----
const plate = (parent, x, y, w, h) => svgEl('rect', { class: 'lane', x, y, width: w, height: h, rx: 6 }, parent);
const vline = (parent, x, y1, y2) => svgEl('line', { class: 'mark', x1: x, y1, x2: x, y2 }, parent);
const seps = (parent, x1, x2, y, n, pitch) => { for (let i = 1; i < n; i++) svgEl('line', { class: 'sep', x1, y1: y + i * pitch, x2, y2: y + i * pitch }, parent); };

// =====================================================================================
// Screen 1: the start. The track begins here (it runs on into Gate 1), with a chequered start line and flag,
// three runners waiting on it, and a stand of little fans watching from above. ctx = { w, h, bl, br, tall }
// =====================================================================================
const FANS = ['var(--yellow)', 'var(--blue)', 'var(--red)', 'var(--green)', 'var(--purple)', 'var(--orange)'];
function buildGuess(svg, c) {
  // c.dy: how far the Gate 1 chart sits below this one on screen; c.plates: its two heat lanes. The track here is
  // drawn at exactly those heights, so the lanes run on unbroken into the next panel. c.sw: one screen's width.
  const { w, h, bl, br, tall, dy = 0, plates = [{ top: 30, h: 100 }, { top: 142, h: 100 }], sw = w, room = 0 } = c;
  const x0 = tall ? -bl : 0, x1 = w + br;
  const P = plates.map((p) => ({ top: dy + p.top, h: p.h }));
  // the stand, sitting above the first lane (back tier first, so each front tier hides the legs behind it)
  const tiers = 3, sBot = P[0].top - 30, sH = Math.min(clamp(h * 0.42, 84, 180), sBot + room - 4);
  if (!tall && sH > 54) {   // phones have no room above the lanes: the stand is left out there
    const tH = sH / tiers, sTop = sBot - sH;
    const fs = tH * 0.7 / RH, fw = RW * fs, gapF = Math.max(4, fw * 0.3);
    const sx0 = Math.max(0, x0 + 4), sx1 = Math.min(w, x1) - 4;
    for (let t = 0; t < tiers; t++) {
      const y = sTop + t * tH, inset = (tiers - 1 - t) * tH * 0.35;
      const n = Math.floor((sx1 - sx0 - inset * 2 - 8) / (fw + gapF));
      const off = sx0 + inset + (sx1 - sx0 - inset * 2 - n * (fw + gapF) + gapF) / 2;
      for (let k = 0; k < n; k++) {
        const fg = svgEl('g', { class: 'fan' }, svg);
        fg.style.animationDelay = `${((k * 7 + t * 3) % 11) * -0.17}s`;
        runner(fg, { x: off + k * (fw + gapF), y: y + tH * 0.12 - (k % 2) * 2, s: fs, fill: FANS[(k + t * 2) % FANS.length] });
      }
      svgEl('rect', { class: 'stand-tier', x: sx0 + inset - 4, y: y + tH * 0.62, width: sx1 - sx0 - inset * 2 + 8, height: tH * 0.38 + (t === tiers - 1 ? 6 : 0), rx: 3 }, svg);
    }
  }
  // the two lanes, full bleed to the right, at the heights of the Gate 1 heats
  P.forEach((p) => plate(svg, x0, p.top, x1 - x0 + 14, p.h));   // runs 14px under the next panel's lane, where a patch hides the join
  // chequered start line across both lanes
  const sX = Math.max(w * (tall ? 0.34 : 0.3), 70), q = 6;
  P.forEach((p) => { for (let r = 0; r * q < p.h - 0.5; r++) for (let cc = 0; cc < 2; cc++) svgEl('rect', { x: sX + cc * q, y: p.top + r * q, width: q, height: Math.min(q, p.h - r * q), fill: (r + cc) % 2 ? 'var(--page)' : 'var(--ink)' }, svg); });
  // phones: the label and flag sit inside the first lane, clear of the copy above
  text(svg, sX - 6, tall ? P[0].top + 16 : P[0].top - 8, L.start, { anchor: 'end', size: tall ? 12 : 14, cls: 'lab strong' });
  const fx = sX + q * 2 + 16, fTop = tall ? P[0].top + 8 : P[0].top - 46;
  svgEl('line', { x1: fx, y1: fTop, x2: fx, y2: tall ? fTop + 40 : P[0].top + 6, stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-linecap': 'round' }, svg);
  const flag = svgEl('g', { class: 'start-flag' }, svg);
  for (let r = 0; r < 3; r++) for (let cc = 0; cc < 4; cc++) svgEl('rect', { x: fx + cc * 6, y: fTop + r * 5, width: 6, height: 5, fill: (r + cc) % 2 ? 'var(--page)' : 'var(--ink)' }, flag);
  svgEl('rect', { x: fx, y: fTop, width: 24, height: 15, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.2 }, flag);
  // three runners on their marks, two in the first lane and one in the second; they run along with the side-scroll
  const pack = svgEl('g', { class: 'lead-pack' }, svg);
  const rs = Math.min((P[0].h - 16) / 2 * 0.8 / RH, 1.1), rw = RW * rs, rh = RH * rs;
  [[0, 0.3], [0, 0.72], [1, 0.5]].forEach(([li, f], i) => runner(pack, { x: sX - 6 - rw - (i % 2) * 6, y: P[li].top + P[li].h * f - rh / 2, s: rs, cls: 'fast' }));
  return {
    setN() {},
    // pan 0..1 across to Gate 1: the pack keeps pace with the screen, then hands over to the Gate 1 runners
    pan(t) {
      const f = clamp(t, 0, 1);
      pack.style.transform = `translateX(${(f * sw).toFixed(1)}px)`;
      pack.style.opacity = String(1 - clamp((f - 0.8) / 0.2, 0, 1));
      pack.classList.toggle('running', f > 0.01 && f < 0.99);
    },
  };
}

// =====================================================================================
// Screen 2: Gate 1, the two heats
// =====================================================================================
function buildGate1(svg, c) {
  const { w, h, bl, br, tall } = c;
  const rows = tall ? 5 : 2, cols = Math.ceil(10 / rows);
  const top = 30, gap = 12;
  const unit = (h - top - gap) / (rows * 2 + 1 + 0.5 + (tall ? 2.6 : 1.6));
  const rp = tall ? clamp((h - top - gap - 100) / (2 * rows + 1), 18, 27) : clamp(unit, 28, 52);
  const s = rp * 0.8 / RH, rw = RW * s, rh = RH * s, cp = rw + 7 * s + 4;
  // phones: a two-row header (heat name + %, starters + n) above the lane; the start and 1,000 lines begin under it
  const HEAD = 42;
  const plateH = tall ? 44 + rows * rp + 6 : Math.max(rows * rp + 16, 112);
  const b1h = plateH, b2h = plateH;
  const b1 = top, b2 = b1 + b1h + gap;
  // desktop: the heat labels sit at the left of each lane, so the start line and the waiting runners keep clear of them
  const startX = tall ? Math.max(w * 0.3, cols * cp + 20) : Math.max(w * 0.34, cols * cp + 196), kX = w * 0.8;
  text(svg, startX, 18, L.start, { anchor: 'middle', size: 14, cls: 'lab' });
  text(svg, kX, 18, L.mid, { anchor: 'middle', size: 16, cls: 'lab strong' });
  const heats = [
    { top: b1, h: b1h, label: L.heat1, val: FS.within_1_day },
    { top: b2, h: b2h, label: L.heat2, val: FS.after_14_days },
  ];
  const all = [];
  heats.forEach((H, hi) => {
    plate(svg, -bl, H.top, w + bl + br, H.h);
    svgEl('rect', { class: 'lane-join', x: -bl - 2, y: H.top + 1, width: 18, height: H.h - 2 }, svg);   // hides the join with the start panel's lane
    const lt = H.top + (tall ? HEAD : 0);
    vline(svg, startX, lt, H.top + H.h); vline(svg, kX, lt, H.top + H.h);
    const [a, b] = splitHeat(H.label);
    if (!tall) {
      text(svg, 12, H.top + 24, a, { size: 15, cls: 'lab' }); text(svg, 12, H.top + 43, b || '', { size: 15, cls: 'lab strong' });
      const p = text(svg, 12, H.top + 84, pct(H.val.reach_1k), { size: 40, cls: 'big pctv' }); p.dataset.heat = hi;
      text(svg, 12, H.top + 104, `n = ${num(H.val.n)}`, { size: 14, cls: 'lab' });
    } else {
      text(svg, 10, H.top + 18, a, { size: 13, cls: 'lab strong' });
      text(svg, 10, H.top + 35, b || '', { size: 12, cls: 'lab' });
      const p = text(svg, w - 10, H.top + 21, pct(H.val.reach_1k), { size: 22, cls: 'big pctv', anchor: 'end' }); p.dataset.heat = hi;
      text(svg, w - 10, H.top + 36, `n = ${num(H.val.n)}`, { size: 11, cls: 'lab', anchor: 'end' });
    }
    // 10 runners. Heat 1: 9 cross and the tenth stops on the line (94.7% is about 9.5 in 10). Heat 2: all barely leave the start.
    const crossing = Math.floor(H.val.reach_1k / 10);
    const y0 = H.top + (tall ? 44 : 10);
    for (let i = 0; i < 10; i++) {
      const row = i % rows, col = Math.floor(i / rows);
      const y = y0 + row * rp + (rp - rh) / 2;
      const sx = startX - 8 - rw - col * cp;
      const fx = hi === 0 ? (i < crossing ? kX + 8 + (cols - 1 - col) * cp : kX - rw / 2) : sx + 5 + (i % 3) * 3;
      const r = runner(svg, { x: sx, y, s, cls: 'slow' });
      r._to = [fx, y]; r._i = i; r._hi = hi; all.push(r);
    }
  });
  // the 'Your guess' ghost row was dropped (it read as noise and its label crossed the lines on phones)
  const drawGhosts = () => {};
  return {
    plates: heats.map((H) => ({ top: H.top, h: H.h })),
    drawGhosts,
    // one heat at a time
    playHeat(hi, instant) {
      svg.classList.toggle('instant', !!instant);
      all.filter((r) => r._hi === hi).forEach((r) => { r.style.transitionDelay = instant ? '0s' : `${(r._i % rows) * 0.12 + Math.floor(r._i / rows) * 0.07}s`; place(r, ...r._to); });
      svg.classList.add('go' + hi);
    },
  };
}

// =====================================================================================
// Screen 3: Gate 2. One lane to the 10,000 line, then a fork at the LEGO Review stand.
// =====================================================================================
function buildGate2(svg, c) {
  const { w, h, bl, br, tall } = c;
  const rows = tall ? 4 : 3;
  const aRows = 2, rRows = 3;
  const watchR = tall ? 27 : clamp(h * 0.1, 30, 44);
  const free = tall ? 0 : 0;
  // choose runner scale so the three lanes fit
  const sr = clamp((h - (tall ? watchR * 2 + 74 : 120) - 30) / ((aRows + rRows) * RH * 1.25 + 40), 0.55, tall ? 0.62 : 1.25);
  const s = sr, rw = RW * s, rh = RH * s, rp = rh * 1.2, cp = rw + 6 * s + 3;
  const mainH = rows * rp + 10, aH = aRows * rp + 10, rH = rRows * rp + 10;
  const aY = tall ? watchR * 2 + 102 : 34, rY = h - rH - 6;
  const cy = (aY + aH / 2 + rY + rH / 2) / 2, mainY = cy - mainH / 2;
  const startX = Math.max(w * 0.2, 90), tenX = w * (tall ? 0.5 : 0.47);
  const X0 = w * (tall ? 0.62 : 0.6), X1 = X0 + w * 0.06, X2 = w * (tall ? 1.0 : 0.85);
  const stH = (tall ? 3 : 3) * 20 * Math.max(0.8, s), half = Math.min(66, w * 0.11);
  const aMid = aY + aH / 2, rMid = rY + rH / 2;
  const packs = [
    { key: 'rejected', fill: 'var(--red)', day: SP.median_n, offs: [-34, -26, -18, -10, -4, 4, 10, 18, 26, 34], lab: L.rejected },
    { key: 'approved', fill: 'var(--blue)', day: SP.median_a, offs: [-24, -14, -5, 5, 14, 24], lab: L.approved },
  ];
  // the track: one plate that forks into an approved lane and a rejected lane
  const pts = [[-bl, mainY], [X0, mainY], [X1, aY], [X2, aY], [X2, aY + aH], [X1, aY + aH], [X1 - w * 0.025, cy], [X1, rY], [X2, rY], [X2, rY + rH], [X1, rY + rH], [X0, mainY + mainH], [-bl, mainY + mainH]];
  svgEl('polygon', { class: 'lane', points: pts.map((p) => p.join(',')).join(' '), 'stroke-linejoin': 'round' }, svg);
  seps(svg, -bl, X0 + 4, mainY + 5, rows, rp); seps(svg, X1 + 4, X2, aY + 5, aRows, rp); seps(svg, X1 + 4, X2, rY + 5, rRows, rp);
  vline(svg, startX, mainY - 12, mainY + mainH + 12); vline(svg, tenX, mainY - 12, mainY + mainH + 12);
  text(svg, startX, mainY + mainH + 30, L.mid, { anchor: 'middle', size: 16, cls: 'lab strong' });
  text(svg, tenX, mainY + mainH + 30, L.end, { anchor: 'middle', size: 16, cls: 'lab strong' });
  text(svg, X1 + 8, aY - 8, L.approved, { size: 14, cls: 'lab strong' });
  text(svg, X1 + 8, rY - 8, L.rejected, { size: 14, cls: 'lab strong' });
  // the LEGO Review stand: three side-on bricks, studs on top (brickSide), on the infield above the lane
  const stand = svgEl('g', { class: 'stand' }, svg);
  const tier = 20 * Math.max(0.8, s), bw = [half * 2, half * 1.45, half * 0.9];
  const sCol = ['var(--ink-2)', 'var(--green)', 'var(--yellow)'];
  bw.forEach((bwid, i) => brickSide(stand, tenX - bwid / 2, mainY - 6 - tier * (i + 1), bwid, tier, sCol[i], Math.max(1, Math.round(bwid / 26))));
  const jp = person(tier * 2.3, 'var(--purple)'); jp.removeAttribute('role'); jp.removeAttribute('aria-label'); jp.setAttribute('aria-hidden', 'true');
  jp.setAttribute('x', tenX - tier * 0.6); jp.setAttribute('y', mainY - 6 - tier * 3 - tier * 2.3 - 3); stand.appendChild(jp);
  text(stand, tenX + half + 10, mainY - 6 - tier * 2, L.stand, { size: 15, cls: 'lab strong' });
  const judge = [tenX, mainY - 6 - tier * 3];
  // runners, ranked by days to 10,000 across both packs: one mixed pack in one lane
  const list = [];
  packs.forEach((P, k) => P.offs.forEach((o) => list.push({ k, c: P.day + o })));
  list.sort((a, b) => a.c - b.c);
  const N = list.length, cols = Math.ceil(N / rows);
  const rank = [0, 0]; const runners = [];
  list.forEach((o, i) => {
    const row = i % rows, col = Math.floor(i / rows), P = packs[o.k];
    const y = mainY + 5 + row * rp + (rp - rh) / 2;
    const r = runner(svg, { x: startX - 8 - rw - col * cp, y, s, fill: P.fill, cls: 'raw' });
    const pr = rank[o.k]++, nR = P.offs.length, rws = o.k ? aRows : rRows, base = o.k ? aY : rY;
    const fx = X2 - 12 - rw - Math.floor(pr / rws) * cp, fy = base + 5 + (pr % rws) * rp + (rp - rh) / 2;
    runners.push({ g: r, i, k: o.k, sx: startX - 8 - rw - col * cp, qx: tenX - 10 - rw - col * cp, y, fx, fy, pr, last: pr === nR - 1 });
  });
  // stopwatches
  const wr = watchR;
  const wpos = tall ? [[w * 0.18, watchR + 30], [w * 0.82, watchR + 30]] : [[w * 0.93, aMid], [w * 0.93, rMid]];
  const wk = [1, 0];            // watch 0 is Approved (top lane), watch 1 is Rejected
  const watches = wk.map((k, j) => {
    const P = packs[k];
    const g = svgEl('g', { class: 'watch', transform: `translate(${wpos[j][0]} ${wpos[j][1]})` }, svg);
    svgEl('rect', { x: -wr * 0.18, y: -wr - 8, width: wr * 0.36, height: 8, rx: 2, fill: 'var(--ink-2)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
    svgEl('circle', { r: wr, fill: 'var(--page)', stroke: P.fill, 'stroke-width': 6 }, g);
    svgEl('circle', { r: wr + 3, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
    for (let q = 0; q < 12; q++) { const a = q * Math.PI / 6; svgEl('line', { x1: Math.sin(a) * (wr - 7), y1: -Math.cos(a) * (wr - 7), x2: Math.sin(a) * (wr - 11), y2: -Math.cos(a) * (wr - 11), stroke: 'var(--ink-3)', 'stroke-width': 1.4 }, g); }
    const hand = svgEl('line', { class: 'hand-l', x1: 0, y1: 0, x2: 0, y2: -(wr - 10), stroke: 'var(--ink-2)', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    const val = text(g, 0, wr * 0.36, '0', { anchor: 'middle', size: wr * 0.9, cls: 'big' });
    // reads as a sentence: 'Approved ideas took' [watch] 'days to reach 10k supporters'
    text(g, 0, -wr - 16, `${P.lab} ideas took`, { anchor: 'middle', size: 13, cls: 'lab strong' });
    text(g, 0, wr + 20, 'days to reach', { anchor: 'middle', size: 13, cls: 'lab' });
    text(g, 0, wr + 35, '10k supporters', { anchor: 'middle', size: 13, cls: 'lab' });
    return { val, hand, day: Math.round(P.day) };
  });
  // medals handed to a runner at the front and one at the back of each pack
  const medals = [];
  packs.forEach((P, k) => {
    const rs = runners.filter((q) => q.k === k);
    [rs.find((q) => q.pr === 0), rs.find((q) => q.last)].forEach((r) => {
      const m = svgEl('g', { class: 'medal' }, svg);
      const mk = svgEl('g', { transform: `scale(${clamp(s * 1.05, 0.5, 1.1)})` }, m);   // medal size follows the runner size
      svgEl('path', { d: 'M-5 -2 L-8 9 L-2 6 L0 11 L2 6 L8 9 L5 -2Z', fill: 'var(--red)', stroke: 'var(--ink)', 'stroke-width': 1 }, mk);
      svgEl('circle', { cx: 0, cy: -5, r: 6.5, fill: 'var(--yellow)', stroke: 'var(--ink)', 'stroke-width': 1.3 }, mk);
      svgEl('path', { d: 'M0 -9 L1.6 -5.6 L5 -5.4 L2.4 -3 L3.2 .5 L0 -1.4 L-3.2 .5 L-2.4 -3 L-5 -5.4 L-1.6 -5.6Z', fill: 'var(--ink)' }, mk);
      m._from = judge; m._to = [r.fx + rw * 0.92, r.fy + rh * 0.86]; // bottom-right, clear of the face
      place(m, ...m._from); medals.push(m);
    });
  });
  // timeline (seconds): runners to the 10,000 line, split at the stand, stopwatches count, medals
  const T1 = 2.4, T2a = 2.9, T2b = 5.0, T3a = 5.3, T3b = 7.0, T4 = 7.3, TEND = 8.2;
  let medalsOn = false;
  const frame = (t) => {
    runners.forEach((r) => {
      let x, y = r.y;
      const d1 = T1 * (0.7 + 0.3 * r.i / (N - 1));
      x = lerp(r.sx, r.qx, ease(clamp(t / d1, 0, 1)));
      const start = T2a + (r.i / (N - 1)) * (T2b - T2a) * 0.55, u = clamp((t - start) / ((T2b - T2a) * 0.45), 0, 1);
      if (u > 0) {
        const f = ease(u), cut = 0.45;
        if (f < cut) x = lerp(r.qx, X0 - rw - 4, ease(f / cut));
        else { const g2 = ease((f - cut) / (1 - cut)); x = lerp(X0 - rw - 4, r.fx, g2); y = lerp(r.y, r.fy, g2); }
      }
      place(r.g, x, y);
    });
    const f3 = ease(clamp((t - T3a) / (T3b - T3a), 0, 1));
    watches.forEach((wt) => { const v = wt.day * f3; wt.val.textContent = Math.round(v); wt.hand.setAttribute('transform', `rotate(${(v * 3.1) % 360})`); });
    const on = t >= T4;
    if (on !== medalsOn) { medalsOn = on; medals.forEach((m, i) => { m.style.transitionDelay = `${i * 0.18}s`; place(m, ...(on ? m._to : m._from)); m.classList.toggle('on', on); }); }
  };
  frame(0);
  let raf = 0;
  return {
    frame, TEND,
    play(instant) {
      cancelAnimationFrame(raf);
      if (instant) { svg.classList.add('instant'); frame(TEND + 5); return; }
      let t0 = null;
      const step = (now) => { if (t0 === null) t0 = now; const t = (now - t0) / 1000; frame(t); if (t < TEND) raf = requestAnimationFrame(step); else frame(TEND + 5); };
      raf = requestAnimationFrame(step);
    },
  };
}

// =====================================================================================
export function mount(app) {
  const sec = document.createElement('section');
  sec.id = id; sec.className = 'sec-pace pace';
  sec.dataset.verdict = 'yes,no';
  sec.style.setProperty('--acc', 'var(--green)');
  const dots = [L.start, L.mid, L.end];
  const gq = C.guessQ;
  sec.innerHTML = `
  <div class="pace-pin">
    <div class="pace-world">
      <div class="pace-screen" data-i="0"><div class="ps-in grid">
        <div class="ps-copy">
          <span class="hunch-badge">${C.kicker}</span>
          <h2 class="hunch-q ps-title">${C.title.text}</h2>
          ${T(C.lead, 'p', 'ps-lead')}
          <div class="guess" role="group" aria-labelledby="pace-q">
            <p id="pace-q" class="gq">${gq.text}</p>
            <div class="g-slider">
              <input type="range" min="0" max="2" step="1" value="1" aria-labelledby="pace-q">
              <div class="g-stops" aria-hidden="true">${C.choices.map((c, i) => `<button type="button" tabindex="-1" data-v="${i}">${c}</button>`).join('')}</div>
            </div>
            <div class="g-row"><output class="g-out" aria-live="polite"></output>
              <div class="g-btns"><button type="button" class="btn lock">${C.lock}</button></div></div>
          </div>
        </div>
        <div class="ps-slot"><p class="viz-title">Fast starters: how many reach 1,000?</p><div class="pace-viz"><svg class="pace-svg" role="img"></svg></div></div>
      </div></div>
      <div class="pace-screen" data-i="1"><div class="ps-in">
        <div class="ps-copy two">${T(C.g1[0], 'p', 'ps-big beat b1')}${T(C.g1[1], 'p', 'ps-big beat b2 dim')}</div>
        <div class="ps-slot"><p class="viz-title">Share reaching 1,000 supporters, by how fast they started</p><div class="pace-viz"><svg class="pace-svg" role="img"></svg></div></div>
      </div></div>
      <div class="pace-screen" data-i="2"><div class="ps-in">
        <div class="ps-copy">${T(C.g2, 'p', 'ps-big g2')}</div>
        <div class="ps-slot"><p class="viz-title">Days to reach 10,000: approved vs rejected</p><div class="pace-viz"><svg class="pace-svg" role="img"></svg></div></div>
      </div></div>
    </div>
    <nav class="pace-dots" aria-label="${C.title.text}"><i class="fill"></i><span class="dl" aria-hidden="true">Supporter milestone</span>${dots.map((d, i) => `<button type="button" data-i="${i}" aria-label="${d}"><i></i><span>${d}</span></button>`).join('')}</nav>
  </div>`;
  app.appendChild(sec);

  const pin = sec.querySelector('.pace-pin'), world = sec.querySelector('.pace-world');
  const screens = [...sec.querySelectorAll('.pace-screen')];
  const svgs = [...sec.querySelectorAll('.pace-svg')];
  const vizs = [...sec.querySelectorAll('.pace-viz')];
  const slider = sec.querySelector('input[type=range]'), out = sec.querySelector('.g-out');
  const stops = [...sec.querySelectorAll('.g-stops button')];
  const dotBtns = [...sec.querySelectorAll('.pace-dots button')], dotFill = sec.querySelector('.pace-dots .fill');
  const b2 = sec.querySelector('.beat.b2');

  let still = reduced(), tall = innerWidth < 900;
  let g1, g2, g3, played = { h0: false, h1: false, g2: false }, decided = false, cur = 0;
  let P = 0, S = 0, D2a = 0, D2b = 0, D3 = 0, TOTAL = 0, lastW = 0, lastH = 0;

  // ---------- size the three slots, then (re)build the scenes inside them ----------
  const aria = () => {
    svgs[0].setAttribute('aria-label', `${C.choices[slider.value]}: ${SHOW[slider.value]} of 10 fast starters shown at the ${L.mid} line. ${L.start}, ${L.mid}.`);
    svgs[1].setAttribute('aria-label', `${L.heat1}: ${pct(FS.within_1_day.reach_1k)} reached ${L.mid}, n = ${num(FS.within_1_day.n)}. ${L.heat2}: ${pct(FS.after_14_days.reach_1k)}, n = ${num(FS.after_14_days.n)}.`);
    svgs[2].setAttribute('aria-label', `${L.rejected}: ${Math.round(SP.median_n)} ${L.days}, n = ${SP.n_not}. ${L.approved}: ${Math.round(SP.median_a)} ${L.days}, n = ${SP.n_approved}. They run in one lane to ${L.end}, then split at ${L.stand}.`);
  };
  const size = () => {
    const vh = pin.clientHeight || innerHeight, vw = innerWidth;
    const reserve = tall ? 70 : 124;                         // room for the progress track at the bottom
    const pad = tall ? 14 : 28;
    screens.forEach((scr, i) => {
      const ps = scr.querySelector('.ps-in'), copy = scr.querySelector('.ps-copy'), slot = scr.querySelector('.ps-slot'), viz = vizs[i];
      const title = slot.querySelector('.viz-title');
      viz.style.height = '0px';
      const cs = getComputedStyle(ps), gapY = parseFloat(cs.rowGap) || 0;
      let h;
      if (i === 0 && !tall) h = vh - pad * 2 - reserve - title.offsetHeight - 10;
      else h = vh - pad - reserve - copy.offsetHeight - gapY - title.offsetHeight - 16;
      h = clamp(h, tall ? 180 : 240, tall ? 520 : 600);
      if (i === 0 && !tall) h = Math.min(h, 400);
      if (i === 1 && !tall) h = Math.min(h, 400);
      if (i === 2 && !tall) h = Math.min(h, 420);
      viz.style.height = h + 'px';
    });
  };
  const build = () => {
    size();
    svgs.forEach((s, i) => {
      s.replaceChildren(); s.classList.remove('go0', 'go1', 'instant');
      const r = vizs[i].getBoundingClientRect(), scr = screens[i].getBoundingClientRect();
      const w = r.width, h = parseFloat(vizs[i].style.height) || r.height;
      s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('width', w); s.setAttribute('height', h);
      // how far the slot is from the screen's edges: the track runs to them (full bleed)
      s._ctx = { w, h, bl: Math.max(0, r.left - scr.left), br: Math.max(0, scr.right - r.right), tall };
    });
    // the milestone legend sits just under the lowest chart (or its caption), not at the foot of the screen
    const nav = sec.querySelector('.pace-dots'), pr = pin.getBoundingClientRect();
    const low = screens[1].querySelector('.ps-slot').getBoundingClientRect().bottom - pr.top;   // under the Gate 1 chart, the panel the legend belongs to
    const topPx = Math.min(low + 18, pin.clientHeight - nav.offsetHeight - 16);
    const dl = nav.querySelector('.dl'); nav.style.setProperty('--dl-w', (dl && dl.offsetWidth ? dl.offsetLeft + dl.offsetWidth + 4 : 0) + 'px');
    nav.style.setProperty('--dots-top', topPx + 'px'); nav.style.setProperty('--dots-bottom', 'auto');
    g2 = buildGate1(svgs[1], svgs[1]._ctx);
    g1 = buildGuess(svgs[0], { ...svgs[0]._ctx, dy: svgs[1].getBoundingClientRect().top - svgs[0].getBoundingClientRect().top, plates: g2.plates, sw: screens[0].offsetWidth, room: svgs[0].getBoundingClientRect().top - screens[0].getBoundingClientRect().top - 12 }); g3 = buildGate2(svgs[2], svgs[2]._ctx);
    g1.setN(SHOW[slider.value]); g2.drawGhosts(state.paceGuess);
    if (still || played.h0) g2.playHeat(0, true);
    if (still || played.h1) g2.playHeat(1, true);
    if (still || played.g2) g3.play(true);
    b2.classList.toggle('dim', !(still || played.h1));
    aria();
  };

  // ---------- the guess: a three-stop slider ----------
  const syncGuess = () => {
    const v = +slider.value;
    out.textContent = C.choices[v]; slider.setAttribute('aria-valuetext', C.choices[v]);
    slider.style.setProperty('--p', v * 50 + '%');
    stops.forEach((b, i) => b.classList.toggle('on', i === v));
    g1.setN(SHOW[v]); aria();
  };
  slider.addEventListener('input', syncGuess);
  stops.forEach((b) => b.addEventListener('click', () => { slider.value = b.dataset.v; syncGuess(); }));
  const next = () => (still ? screens[1].scrollIntoView({ behavior: 'auto', block: 'start' }) : goto(1));
  const lock = sec.querySelector('.lock');
  lock.addEventListener('click', () => { decided = true; state.set('paceGuess', +slider.value); next(); });
  state.on('paceGuess', (n) => {
    g2.drawGhosts(n);
    const locked = n !== null && n !== undefined;
    sec.classList.toggle('locked', locked);
    lock.textContent = locked ? `✓ ${C.lock}` : C.lock;
  });

  // ---------- scroll maths: about 80vh of scroll per beat ----------
  const secTop = () => sec.getBoundingClientRect().top + scrollY;
  const offsets = () => [P * 0.35, P + S + D2a * 0.5, P + S + D2a + D2b + S + D3 * 0.4];
  const goto = (i) => scrollTo({ top: secTop() + offsets()[clamp(i, 0, 2)], behavior: reduced() ? 'auto' : 'smooth' });
  const layout = () => {
    const nowTall = innerWidth < 900, nowStill = reduced();
    const rebuild = nowTall !== tall || nowStill !== still || !g1 || Math.abs(innerWidth - lastW) > 40 || Math.abs(innerHeight - lastH) > 90;
    tall = nowTall; still = nowStill;
    sec.classList.toggle('still', still); sec.classList.toggle('tall', tall);
    if (rebuild) { lastW = innerWidth; lastH = innerHeight; build(); syncGuess(); }
    const vh = pin.clientHeight || innerHeight;
    P = vh * 0.9; S = vh * 0.55; D2a = vh * 0.8; D2b = vh * 0.8; D3 = vh * 1.0;
    TOTAL = P + S + D2a + D2b + S + D3;
    sec.style.height = still ? '' : `${vh + TOTAL}px`;
    update();
  };
  const panAt = (o) => {
    if (o <= P) return 0;
    if (o <= P + S) return ease((o - P) / S);
    if (o <= P + S + D2a + D2b) return 1;
    if (o <= P + S + D2a + D2b + S) return 1 + ease((o - P - S - D2a - D2b) / S);
    return 2;
  };
  let ticking = false;
  const update = () => {
    ticking = false;
    if (still) { world.style.transform = ''; return; }
    const o = clamp(scrollY - secTop(), 0, TOTAL);
    const pan = panAt(o);
    world.style.transform = `translate3d(${(-pan * 100 / 3).toFixed(4)}%,0,0)`;
    if (g1 && g1.pan) g1.pan(pan);
    dotFill.style.width = `calc((100% - var(--dl-w, 0px)) * ${(pan / 2).toFixed(4)})`;
    const idx = Math.round(pan);
    if (idx !== cur) cur = idx;
    dotBtns.forEach((b, i) => { b.setAttribute('aria-current', i === idx ? 'step' : 'false'); b.classList.toggle('on', i <= idx); });
    screens.forEach((s, i) => { s.classList.toggle('here', i === idx); s.inert = Math.abs(pan - i) > 0.6; });
    // scrolling past the guess without locking in counts as a skip
    if (!decided && o > P + S * 0.15) { decided = true; state.set('paceGuess', null); }
    if (pan > 0.8 && !played.h0) { played.h0 = true; g2.playHeat(0, false); }
    // Heat 2 starts only once Heat 1 has had its beat
    if (o > P + S + D2a && !played.h1) { played.h1 = true; g2.playHeat(1, false); b2.classList.remove('dim'); }
    if (pan > 1.8 && !played.g2) { played.g2 = true; g3.play(false); }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { layout(); });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', layout);

  // ---------- side-swipe, arrow keys, dots ----------
  pin.addEventListener('wheel', (e) => {            // only horizontal-dominant gestures; vertical wheel is never touched
    if (still || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !e.deltaX) return;
    e.preventDefault(); scrollBy(0, e.deltaX);
  }, { passive: false });
  let tx = null, ty = null;
  pin.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  pin.addEventListener('touchmove', (e) => {
    if (still || tx === null) return;
    const x = e.touches[0].clientX, y = e.touches[0].clientY, dx = x - tx, dy = y - ty;
    if (Math.abs(dx) > Math.abs(dy) * 1.2 && Math.abs(dx) > 6) { scrollBy(0, -dx * (S / innerWidth) * 1.1); tx = x; ty = y; }
  }, { passive: true });
  pin.addEventListener('scroll', () => { pin.scrollLeft = 0; });      // keep focus from scrolling the clipped world
  pin.addEventListener('focusin', (e) => { const s = e.target.closest('.pace-screen'); if (s && !still) { const i = +s.dataset.i; if (i !== cur) goto(i); } });
  document.addEventListener('keydown', (e) => {
    if (still || e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;   // the slider needs its arrow keys
    const r = sec.getBoundingClientRect();
    if (r.top > innerHeight * 0.3 || r.bottom < innerHeight * 0.7) return;     // only while the race is on screen
    e.preventDefault(); goto(cur + (e.key === 'ArrowRight' ? 1 : -1));
  });
  dotBtns.forEach((b) => b.addEventListener('click', () => goto(+b.dataset.i)));

  layout();
  syncGuess();
  if (state.paceGuess !== null && state.paceGuess !== undefined) { decided = true; slider.value = state.paceGuess; syncGuess(); }
  // fonts / late layout can change the copy height: measure again once everything has settled
  addEventListener('load', () => { lastW = 0; layout(); });
}
