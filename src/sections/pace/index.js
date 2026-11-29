// Section `pace` (Hunch 1): the horizontal race. Three screens (guess, Gate 1, Gate 2) on one pinned page.
// Copy comes only from content/medium.js `pace`; numbers from data/stats_pack/beats_4_8_numbers.json.
//
// PIN / PAN / PAUSE: how it works, and why it never traps the reader
// -------------------------------------------------------------------
// The <section> is made tall (100vh pin + D px of scroll). Inside it `.pace-pin` is `position: sticky` and holds a
// 300%-wide `.pace-world`. Scroll offset inside the section maps to a pan position (0..2 screens) through a
// piecewise curve: [hold at the guess] -> [pan to Gate 1] -> [dwell] -> [pan to Gate 2] -> [dwell].
//
// The "pause at the guess" is that first HOLD segment (the pan stays at 0 for P = 0.8 viewport heights of scroll).
// We deliberately do NOT preventDefault the wheel, lock the scroll position, or auto-scroll the reader around:
// the page always scrolls, at the browser's own speed, in both directions. While the pan holds, the guess panel
// stays on screen; Lock in / Skip store the guess and *offer* the way on by smooth-scrolling to Gate 1 (a normal,
// interruptible scroll). If the reader simply scrolls past the hold without pressing either, that counts as Skip
// (state.set('paceGuess', null)), and the panel stays usable if they scroll back. The alternatives (a wheel trap,
// or a section whose height changes on Lock) either steal control or make the scrollbar jump, so a fixed-length
// hold is the one that cannot strand anyone. Only horizontal-dominant wheel/touch gestures are intercepted, and
// those are converted into ordinary vertical scrolling so the pan follows a side-swipe; vertical gestures are
// untouched. Arrow keys step between screens unless the focus is on the slider (which needs them).
//
// Reduced motion: no pin and no pan. The three screens stack vertically as still frames in their end states.
import './pace.css';
import { pace as C } from '../../../content/medium.js';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import { t, num, pct } from '../../lib/section.js';
import { svgEl } from '../../lib/brick.js';
import { detective, GUIDES, person } from '../../lib/figures.js';
import { state, reduced } from '../../lib/state.js';

export const id = 'pace';

const FS = d48.beat6.fast_start;
const SP = d48.beat6.speed_to_10k_approved_vs_not;
const L = C.labels;
const DAY1 = (L.heat1.match(/Day \d+/) || ['Day 1'])[0];   // the flag on each runner, taken from the Heat 1 label
const splitHeat = (s) => s.split(/\s*·\s*/);
const unit = (n) => C.guessUnit.replace('{n}', n);
const ease = (x) => x * x * (3 - 2 * x);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, f) => a + (b - a) * f;

// ---------- geometry for the two layouts (viewBox units) ----------
const GEO = {
  wide: { name: 'wide', W: 1000, startX: 320, kX: 800, s: 1, rows: 2, cols: 5, cp: 34, lane: 38, fs: 14, flagW: 34 },
  tall: { name: 'tall', W: 480, startX: 130, kX: 360, s: 0.7, rows: 3, cols: 4, cp: 24, lane: 32, fs: 13, flagW: 34 },
};
const RW = 28, RH = 34;   // runner size at scale 1 (incl. studs)

const text = (parent, x, y, str, o = {}) => {
  const n = svgEl('text', { x, y, class: o.cls || '', 'text-anchor': o.anchor || 'start', 'font-size': o.size || 14 }, parent);
  n.textContent = str; return n;
};
const place = (g, x, y) => { g.style.transform = `translate(${x}px,${y}px)`; };

// An idea runner: a studded brick body with eyes and two leg bricks. Origin = top-left of a 28x34 box.
function runner(parent, { x, y, s, fill = 'var(--yellow)', ghost = false, flag = false, cls = '' }) {
  const g = svgEl('g', { class: 'rn ' + cls }, parent);
  place(g, x, y);
  const b = svgEl('g', { transform: `scale(${s})` }, g);
  const st = ghost ? { fill: 'none', stroke: 'var(--ink-2)', 'stroke-width': 1.2, 'stroke-dasharray': '3 2' } : { fill, stroke: 'var(--ink)', 'stroke-width': 1.2 };
  svgEl('rect', { x: 5, y: 0, width: 6, height: 3.4, rx: 0.6, ...st }, b);
  svgEl('rect', { x: 17, y: 0, width: 6, height: 3.4, rx: 0.6, ...st }, b);
  svgEl('rect', { x: 0, y: 3, width: 28, height: 19, rx: 1.4, ...st }, b);
  svgEl('rect', { x: 4, y: 22, width: 8, height: 11, rx: 1, ...(ghost ? st : { fill: 'var(--ink-2)', stroke: 'var(--ink)', 'stroke-width': 1.2 }) }, b);
  svgEl('rect', { x: 16, y: 22, width: 8, height: 11, rx: 1, ...(ghost ? st : { fill: 'var(--ink-2)', stroke: 'var(--ink)', 'stroke-width': 1.2 }) }, b);
  if (!ghost) { svgEl('rect', { x: 7, y: 9, width: 3.2, height: 3.2, fill: 'var(--ink)' }, b); svgEl('rect', { x: 18, y: 9, width: 3.2, height: 3.2, fill: 'var(--ink)' }, b); }
  if (flag) {   // a small flag on a pole, to the runner's left (not scaled, so the text stays legible)
    const f = svgEl('g', { class: 'pflag', 'aria-hidden': 'true' }, g);
    svgEl('line', { x1: -2, y1: 0, x2: -2, y2: RH * s * 0.8, stroke: 'var(--ink)', 'stroke-width': 1.2 }, f);
    svgEl('rect', { x: -2 - flag, y: 1, width: flag, height: 13, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 1 }, f);
    text(f, -2 - flag / 2, 11, DAY1, { anchor: 'middle', size: 9.5, cls: 'flag-t' });
  }
  return g;
}

// A companion drawn as a nested <svg> so the figures.js drawings can sit inside a scene.
function figure(parent, node, x, y) {
  node.removeAttribute('role'); node.removeAttribute('aria-label'); node.setAttribute('aria-hidden', 'true');
  node.setAttribute('x', x); node.setAttribute('y', y);
  parent.appendChild(node); return node;
}
const guideName = () => (state.guide && GUIDES[state.guide] ? state.guide : 'duck');

// A lane plate (the track is a baseplate seen from above, studs come from the CSS background of the world).
const plate = (parent, x, y, w, h) => svgEl('rect', { class: 'lane', x, y, width: w, height: h, rx: 6 }, parent);
const vline = (parent, x, y1, y2, cls = 'mark') => svgEl('line', { class: cls, x1: x, y1, x2: x, y2 }, parent);

// =====================================================================================
// Screen 1: the guess
// =====================================================================================
function buildGuess(svg, G) {
  const { W, startX, kX, s, lane } = G;
  const rw = RW * s, rh = RH * s, top = 36;
  const bottom = top + lane * 10;
  plate(svg, 8, top - 4, W - 16, lane * 10 + 8);
  for (let i = 1; i < 10; i++) svgEl('line', { class: 'sep', x1: 14, y1: top + i * lane, x2: W - 14, y2: top + i * lane }, svg);
  vline(svg, startX, top - 14, bottom + 4); vline(svg, kX, top - 14, bottom + 4);
  text(svg, startX, 16, L.start, { anchor: 'middle', size: G.fs, cls: 'lab' });
  text(svg, kX, 16, L.mid, { anchor: 'middle', size: G.fs + 2, cls: 'lab strong' });
  // marshals
  const my = G.name === 'wide' ? 110 : bottom + 8;
  figure(svg, detective(G.name === 'wide' ? 118 : 66), G.name === 'wide' ? 34 : 24, my);
  const comp = figure(svg, GUIDES[guideName()](G.name === 'wide' ? 96 : 56), G.name === 'wide' ? 150 : 86, G.name === 'wide' ? my + 24 : my + 8);
  const runners = [];
  for (let i = 0; i < 10; i++) {
    const y = top + i * lane + (lane - rh) / 2 + 1;
    const r = runner(svg, { x: startX - 8 - rw, y, s, flag: G.flagW, cls: 'fast' });
    r._y = y; runners.push(r);
  }
  const setN = (n) => runners.forEach((r, i) => place(r, i < n ? kX + 6 : startX - 8 - rw, r._y));
  return { setN };
}

// =====================================================================================
// Screen 2: Gate 1, the two heats
// =====================================================================================
function buildGate1(svg, G) {
  const { W, startX, kX, s, rows, cols, cp } = G;
  const rw = RW * s, rh = RH * s;
  const wide = G.name === 'wide';
  const rp = wide ? 42 : 32;                       // row pitch
  const b1 = 30, b1h = wide ? 150 : 182, b2 = b1 + b1h + (wide ? 16 : 14), b2h = wide ? 118 : 156;
  const rowsTop = wide ? 12 : 50;
  text(svg, startX, 16, L.start, { anchor: 'middle', size: G.fs, cls: 'lab' });
  text(svg, kX, 16, L.mid, { anchor: 'middle', size: G.fs + 2, cls: 'lab strong' });
  const heats = [
    { top: b1, h: b1h, label: L.heat1, val: FS.within_1_day, ghostRow: true },
    { top: b2, h: b2h, label: L.heat2, val: FS.after_14_days, ghostRow: false },
  ];
  const all = [];
  let ghostY = 0;
  heats.forEach((H, hi) => {
    plate(svg, 8, H.top, W - 16, H.h);
    vline(svg, startX, H.top, H.top + H.h); vline(svg, kX, H.top, H.top + H.h);
    const [a, b] = splitHeat(H.label);
    if (wide) {
      text(svg, 24, H.top + 24, a, { size: 15, cls: 'lab' }); text(svg, 24, H.top + 43, b || '', { size: 15, cls: 'lab strong' });
      const p = text(svg, 24, H.top + 86, pct(H.val.reach_1k), { size: 40, cls: 'big pctv' }); p.dataset.heat = hi;
      text(svg, 24, H.top + 106, `n = ${num(H.val.n)}`, { size: 14, cls: 'lab' });
    } else {
      text(svg, 16, H.top + 20, H.label, { size: 14, cls: 'lab strong' });
      const p = text(svg, W - 16, H.top + 30, pct(H.val.reach_1k), { size: 28, cls: 'big pctv', anchor: 'end' }); p.dataset.heat = hi;
      text(svg, W - 16, H.top + 46, `n = ${num(H.val.n)}`, { size: 13, cls: 'lab', anchor: 'end' });
    }
    // 10 runners. Heat 1: 9 cross and the tenth stops on the line (94.7% is about 9.5 in 10). Heat 2: all barely leave the start.
    const crossing = Math.floor(H.val.reach_1k / 10);
    for (let i = 0; i < 10; i++) {
      const row = i % rows, col = Math.floor(i / rows);
      const y = H.top + rowsTop + row * rp + (rp - rh) / 2;
      const sx = startX - 8 - rw - col * cp;
      let fx;
      if (hi === 0) fx = i < crossing ? kX + 8 + (cols - 1 - col) * cp : kX - rw / 2;
      else fx = sx + 5 + (i % 3) * 3;
      const r = runner(svg, { x: sx, y, s, cls: 'slow' });
      r._to = [fx, y]; r._i = i; r._hi = hi; all.push(r);
    }
    if (H.ghostRow) {
      const gy = H.top + rowsTop + rows * rp + (rp - rh) / 2;
      text(svg, wide ? 24 : 16, gy + rh * 0.68, L.ghost, { size: G.fs, cls: 'lab ghost-lab' });
      ghostY = gy;
    }
  });
  const ghosts = svgEl('g', { class: 'ghosts' }, svg);   // appended last so it draws over the lane plates
  const drawGhosts = (n) => {
    ghosts.replaceChildren();
    const gl = svg.querySelector('.ghost-lab'); if (gl) gl.style.opacity = n ? 1 : 0;
    for (let k = 0; k < (n || 0); k++) runner(ghosts, { x: kX - 8 - rw - k * cp * (wide ? 1 : 0.78) , y: ghostY, s, ghost: true });
  };
  return {
    all, drawGhosts,
    play(instant) {
      svg.classList.toggle('instant', !!instant);
      all.forEach((r) => { r.style.transitionDelay = instant ? '0s' : `${(r._hi ? 0.15 : 0) + (r._i % 5) * 0.12 + Math.floor(r._i / 5) * 0.06}s`; place(r, ...r._to); });
      svg.classList.add('go');
    },
  };
}

// =====================================================================================
// Screen 3: Gate 2, the photo finish
// =====================================================================================
function buildGate2(svg, G) {
  const { W, s, cp } = G;
  const wide = G.name === 'wide';
  const rw = RW * s, rh = RH * s, rp = wide ? 34 : 28;
  const startX = wide ? 260 : 150, finX = wide ? 640 : 330;
  const laneH = rp * 3 + 8;
  const A = wide ? 196 : 170, B = wide ? A + laneH + 26 : A + laneH + 26;
  const lanes = [A, B];
  const packs = [
    { key: 'rejected', fill: 'var(--red)', day: SP.median_n, offs: [-34, -26, -18, -10, -4, 4, 10, 18, 26, 34], lab: L.rejected },
    { key: 'approved', fill: 'var(--blue)', day: SP.median_a, offs: [-24, -14, -5, 5, 14, 24], lab: L.approved },
  ];
  // stopwatches
  const wr = wide ? 50 : 38, wy = wide ? 62 : 48;
  const wx = wide ? [230, 560] : [120, 360];
  const watches = packs.map((P, k) => {
    const g = svgEl('g', { class: 'watch', transform: `translate(${wx[k]} ${wy})` }, svg);
    svgEl('rect', { x: -wr * 0.18, y: -wr - 9, width: wr * 0.36, height: 9, rx: 2, fill: 'var(--ink-2)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
    svgEl('circle', { r: wr, fill: 'var(--page)', stroke: P.fill, 'stroke-width': 7 }, g);
    svgEl('circle', { r: wr + 3.5, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; svgEl('line', { x1: Math.sin(a) * (wr - 8), y1: -Math.cos(a) * (wr - 8), x2: Math.sin(a) * (wr - 13), y2: -Math.cos(a) * (wr - 13), stroke: 'var(--ink-3)', 'stroke-width': 1.5 }, g); }
    const hand = svgEl('line', { class: 'hand-l', x1: 0, y1: 0, x2: 0, y2: -(wr - 12), stroke: 'var(--ink-2)', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    const val = text(g, 0, wide ? 14 : 11, '0', { anchor: 'middle', size: wide ? 38 : 30, cls: 'big' });
    text(g, 0, wr + (wide ? 28 : 24), P.lab, { anchor: 'middle', size: G.fs + 1, cls: 'lab strong' });
    text(g, 0, wr + (wide ? 46 : 41), L.days, { anchor: 'middle', size: G.fs - 1, cls: 'lab' });
    return { val, hand, day: P.day };
  });
  // lanes + lines
  lanes.forEach((y, k) => { plate(svg, 8, y, W - 16, laneH); text(svg, 24, y - 7, packs[k].lab, { size: G.fs, cls: 'lab strong' }); });
  const topY = A - 4, botY = B + laneH + 4;
  vline(svg, startX, topY, botY); text(svg, startX, A - 8 - (wide ? 0 : 0), L.mid, { anchor: 'middle', size: G.fs + 1, cls: 'lab strong' });
  // photo-finish frame: a thin camera window across both lanes, with corner ticks and a flash
  const fr = svgEl('g', { class: 'pf' }, svg);
  svgEl('rect', { class: 'chk', x: finX - 4, y: topY, width: 8, height: botY - topY }, fr);
  svgEl('rect', { class: 'pfw', x: finX - 16, y: topY - 6, width: 32, height: botY - topY + 12, rx: 3 }, fr);
  [[-16, topY - 6, 1, 1], [16, topY - 6, -1, 1], [-16, botY + 6, 1, -1], [16, botY + 6, -1, -1]].forEach(([x, y, dx, dy]) => svgEl('path', { class: 'pfc', d: `M${finX + x} ${y + dy * 9}V${y}H${finX + x + dx * 9}` }, fr));
  text(fr, finX, topY - 14, L.end, { anchor: 'middle', size: G.fs + 2, cls: 'lab strong' });
  const flash = svgEl('rect', { class: 'flash', x: finX - 16, y: topY - 6, width: 32, height: botY - topY + 12, rx: 3 }, svg);
  // the review stand
  const sx = wide ? 830 : 292, sy = wide ? botY - 66 : botY + 36;
  const stand = svgEl('g', { class: 'stand' }, svg);
  [[0, 44, 160], [22, 22, 116], [44, 0, 72]].forEach(([dx, dy, w], i) => {
    const bw = wide ? w : w * 0.82;
    const bx = sx + (wide ? 0 : 0) + (wide ? dx : dx * 0.7);
    svgEl('rect', { x: bx, y: sy + dy, width: bw, height: 22, rx: 2, fill: ['var(--ink-2)', 'var(--green)', 'var(--yellow)'][i], stroke: 'var(--ink)', 'stroke-width': 1.2 }, stand);
    for (let k = 0; k < Math.floor(bw / 30); k++) svgEl('circle', { cx: bx + 15 + k * 30, cy: sy + dy - 1, r: 4, fill: ['var(--ink-2)', 'var(--green)', 'var(--yellow)'][i], stroke: 'var(--ink)', 'stroke-width': 0.8 }, stand);
  });
  text(stand, sx + (wide ? 80 : 60), sy - 10, L.stand, { anchor: 'middle', size: G.fs + 1, cls: 'lab strong' });
  // judges
  const judges = wide ? [[802, A + 30], [802, B + 30]] : [[236, botY + 30], [264, botY + 30]];
  judges.forEach(([x, y]) => { const p = person(wide ? 50 : 42, 'var(--purple)'); p.removeAttribute('role'); p.removeAttribute('aria-label'); p.setAttribute('aria-hidden', 'true'); p.setAttribute('x', x); p.setAttribute('y', y); svg.appendChild(p); });
  // runners
  const runners = [], medals = [];
  packs.forEach((P, k) => {
    const order = P.offs.map((o, i) => ({ c: P.day + o, i })).sort((a, b) => a.c - b.c);
    order.forEach((o, rank) => {
      const row = rank % 3, col = Math.floor(rank / 3);
      const y = lanes[k] + 4 + row * rp + (rp - rh) / 2;
      const sxr = startX - 8 - rw - col * cp;
      const fxr = finX + 24 + col * cp;
      const r = runner(svg, { x: sxr, y, s, fill: P.fill, cls: 'raw' });
      runners.push({ g: r, c: o.c, sx: sxr, fx: fxr, y, rank, k });
    });
    [0, order.length - 1].forEach((rank) => {          // medals to the front and the back of the pack
      const r = runners.find((q) => q.k === k && q.rank === rank);
      const m = svgEl('g', { class: 'medal' }, svg);
      svgEl('path', { d: 'M-5 -2 L-8 9 L-2 6 L0 11 L2 6 L8 9 L5 -2Z', fill: 'var(--red)', stroke: 'var(--ink)', 'stroke-width': 1 }, m);
      svgEl('circle', { cx: 0, cy: -5, r: 6.5, fill: 'var(--yellow)', stroke: 'var(--ink)', 'stroke-width': 1.3 }, m);
      svgEl('path', { d: 'M0 -9 L1.6 -5.6 L5 -5.4 L2.4 -3 L3.2 .5 L0 -1.4 L-3.2 .5 L-2.4 -3 L-5 -5.4 L-1.6 -5.6Z', fill: 'var(--ink)' }, m);
      m._from = [judges[k][0] + (wide ? 8 : 0), judges[k][1] + 4];
      m._to = [r.fx + rw / 2, r.y + rh * 0.42];
      place(m, ...m._from); medals.push(m);
    });
  });
  runners.sort((a, b) => a.c - b.c);
  const TEND = Math.max(...runners.map((r) => r.c)) + 10, FIRST = runners[0].c;
  let flashed = false, medalsOn = false;
  const frame = (T) => {
    runners.forEach((r) => {
      let x;
      if (T < r.c) x = lerp(r.sx, finX - rw / 2 - 2, clamp(T / r.c, 0, 1));
      else x = lerp(finX - rw / 2 - 2, r.fx, ease(clamp((T - r.c) / 9, 0, 1)));
      place(r.g, x, r.y);
    });
    watches.forEach((w) => {
      const v = Math.min(T, w.day);
      w.val.textContent = Math.round(v);
      w.hand.setAttribute('transform', `rotate(${(v * 3.1) % 360})`);
    });
    if (T >= FIRST && !flashed) { flashed = true; flash.classList.add('pop'); setTimeout(() => flash.classList.remove('pop'), 90); }
    if (T >= TEND - 2 && !medalsOn) { medalsOn = true; medals.forEach((m, i) => { m.style.transitionDelay = `${i * 0.18}s`; place(m, ...m._to); m.classList.add('on'); }); }
  };
  frame(0);
  return {
    frame, TEND,
    play(instant) {
      if (instant) { svg.classList.add('instant'); frame(TEND + 20); return; }
      let t0 = null;
      const step = (now) => { if (t0 === null) t0 = now; const T = clamp((now - t0) / 6800, 0, 1) * (TEND + 4); frame(T); if (T < TEND + 4) requestAnimationFrame(step); else frame(TEND + 20); };
      requestAnimationFrame(step);
    },
  };
}

// =====================================================================================
export function mount(app) {
  const sec = document.createElement('section');
  sec.id = id; sec.className = 'sec-pace pace';
  sec.dataset.verdict = 'yes,no';
  const dots = [L.start, L.mid, L.end];
  sec.innerHTML = `
  <div class="pace-pin">
    <div class="pace-world">
      <div class="pace-screen" data-i="0"><div class="ps-in">
        <header class="ps-head">
          <p class="kicker">${C.kicker}</p>
          ${t(C.title, 'h2', 'ps-title')}
          ${t(C.lead, 'p', 'ps-lead')}
        </header>
        <div class="pace-viz"><svg class="pace-svg" role="img"></svg></div>
        <div class="guess" role="group" aria-labelledby="pace-q">
          <div class="g-q">
            ${t(C.guessQ, 'p', 'gq').replace('<p ', '<p id="pace-q" ')}
            <div class="g-row"><input type="range" min="0" max="10" step="1" value="5" aria-labelledby="pace-q"><output class="g-out" aria-live="polite"></output></div>
          </div>
          <div class="g-btns"><button type="button" class="btn lock">${C.lock}</button><button type="button" class="link skip">${C.skip}</button></div>
        </div>
      </div></div>
      <div class="pace-screen" data-i="1"><div class="ps-in">
        <header class="ps-head two">${C.g1.map((b, i) => t(b, 'p', i ? 'ps-lead' : 'ps-big')).join('')}</header>
        <div class="pace-viz"><svg class="pace-svg" role="img"></svg></div>
      </div></div>
      <div class="pace-screen" data-i="2"><div class="ps-in">
        <header class="ps-head">${t(C.g2, 'p', 'ps-big g2')}</header>
        <div class="pace-viz"><svg class="pace-svg" role="img"></svg></div>
      </div></div>
    </div>
    <nav class="pace-dots" aria-label="${C.title.text}">${dots.map((d, i) => `<button type="button" data-i="${i}" aria-label="${d}"><i></i><span>${d}</span></button>`).join('')}</nav>
  </div>`;
  app.appendChild(sec);

  const pin = sec.querySelector('.pace-pin'), world = sec.querySelector('.pace-world');
  const screens = [...sec.querySelectorAll('.pace-screen')];
  const svgs = [...sec.querySelectorAll('.pace-svg')];
  const slider = sec.querySelector('input[type=range]'), out = sec.querySelector('.g-out');
  const dotBtns = [...sec.querySelectorAll('.pace-dots button')];

  let still = reduced(), tall = innerWidth < 900;
  let g1, g2, g3, played = [false, false, false], decided = false, cur = 0;
  let P = 0, S = 0, D2 = 0, D3 = 0, TOTAL = 0;

  // ---------- (re)build the three scenes for the current layout ----------
  const aria = () => {
    svgs[0].setAttribute('aria-label', `${unit(slider.value)}. ${L.start}, ${L.mid}.`);
    svgs[1].setAttribute('aria-label', `${L.heat1}: ${pct(FS.within_1_day.reach_1k)}, n = ${num(FS.within_1_day.n)}. ${L.heat2}: ${pct(FS.after_14_days.reach_1k)}, n = ${num(FS.after_14_days.n)}.`);
    svgs[2].setAttribute('aria-label', `${L.rejected}: ${Math.round(SP.median_n)} ${L.days}, n = ${SP.n_not}. ${L.approved}: ${Math.round(SP.median_a)} ${L.days}, n = ${SP.n_approved}. ${L.stand}.`);
  };
  const build = () => {
    const G = GEO[tall ? 'tall' : 'wide'];
    svgs.forEach((s) => { s.replaceChildren(); s.classList.remove('go', 'instant'); });
    const hs = { 0: G.name === 'wide' ? 430 : 432, 1: G.name === 'wide' ? 332 : 392, 2: G.name === 'wide' ? 460 : 494 };
    svgs.forEach((s, i) => { s.setAttribute('viewBox', `0 0 ${G.W} ${hs[i]}`); s.setAttribute('preserveAspectRatio', 'xMidYMid meet'); });
    g1 = buildGuess(svgs[0], G); g2 = buildGate1(svgs[1], G); g3 = buildGate2(svgs[2], G);
    g1.setN(+slider.value); g2.drawGhosts(state.paceGuess);
    if (still || played[1]) g2.play(true);
    if (still || played[2]) g3.play(true);
    aria();
  };

  // ---------- the guess ----------
  const syncGuess = () => { out.textContent = unit(slider.value); slider.setAttribute('aria-valuetext', unit(slider.value)); slider.style.setProperty('--p', slider.value * 10 + '%'); g1.setN(+slider.value); aria(); };
  slider.addEventListener('input', syncGuess);
  const next = () => (still ? screens[1].scrollIntoView({ behavior: 'auto', block: 'start' }) : goto(1));
  sec.querySelector('.lock').addEventListener('click', () => { decided = true; state.set('paceGuess', +slider.value); next(); });
  sec.querySelector('.skip').addEventListener('click', () => { decided = true; state.set('paceGuess', null); next(); });
  state.on('paceGuess', (n) => { g2.drawGhosts(n); sec.classList.toggle('locked', n !== null && n !== undefined); });

  // ---------- companion marshal follows the guide choice ----------
  document.addEventListener('guide', (e) => {
    const name = e.detail && GUIDES[e.detail.name] ? e.detail.name : guideName();
    const old = svgs[0].querySelector('svg:last-of-type'); // the companion is the last nested svg added
    const n = GUIDES[name](tall ? 56 : 96); n.removeAttribute('role'); n.removeAttribute('aria-label'); n.setAttribute('aria-hidden', 'true');
    if (old) { n.setAttribute('x', old.getAttribute('x')); n.setAttribute('y', old.getAttribute('y')); old.replaceWith(n); }
  });

  // ---------- scroll maths ----------
  const secTop = () => sec.getBoundingClientRect().top + scrollY;
  const offsets = () => [P * 0.35, P + S + D2 * 0.5, P + S + D2 + S + D3 * 0.5];
  const goto = (i) => scrollTo({ top: secTop() + offsets()[clamp(i, 0, 2)], behavior: reduced() ? 'auto' : 'smooth' });
  const layout = () => {
    const nowTall = innerWidth < 900, nowStill = reduced();
    const rebuild = nowTall !== tall || nowStill !== still || !g1;
    tall = nowTall; still = nowStill;
    sec.classList.toggle('still', still);
    if (rebuild) build();
    const vh = pin.clientHeight || innerHeight;
    P = vh * 0.6; S = vh * 0.7; D2 = vh * 0.4; D3 = vh * 0.5;
    TOTAL = P + S + D2 + S + D3;
    sec.style.height = still ? '' : `${vh + TOTAL}px`;
    update();
  };
  const panAt = (o) => {
    if (o <= P) return 0;
    if (o <= P + S) return ease((o - P) / S);
    if (o <= P + S + D2) return 1;
    if (o <= P + S + D2 + S) return 1 + ease((o - P - S - D2) / S);
    return 2;
  };
  let ticking = false;
  const update = () => {
    ticking = false;
    if (still) { world.style.transform = ''; return; }
    const o = clamp(scrollY - secTop(), 0, TOTAL);
    const pan = panAt(o);
    world.style.transform = `translate3d(${(-pan * 100 / 3).toFixed(4)}%,0,0)`;
    const idx = Math.round(pan);
    if (idx !== cur) { cur = idx; }
    dotBtns.forEach((b, i) => { b.setAttribute('aria-current', i === idx ? 'step' : 'false'); b.classList.toggle('on', i === idx); });
    screens.forEach((s, i) => { s.classList.toggle('here', i === idx); s.inert = Math.abs(pan - i) > 0.6; });
    // scrolling past the guess without locking in counts as a skip
    if (!decided && o > P + S * 0.15) { decided = true; state.set('paceGuess', null); }
    if (pan > 0.8 && !played[1]) { played[1] = true; g2.play(false); }
    if (pan > 1.8 && !played[2]) { played[2] = true; g3.play(false); }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', layout);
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
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    const r = sec.getBoundingClientRect();
    if (r.top > innerHeight * 0.3 || r.bottom < innerHeight * 0.7) return;     // only while the race is on screen
    e.preventDefault(); goto(cur + (e.key === 'ArrowRight' ? 1 : -1));
  });
  dotBtns.forEach((b) => b.addEventListener('click', () => goto(+b.dataset.i)));

  layout();
  syncGuess();
  if (state.paceGuess !== null && state.paceGuess !== undefined) { decided = true; slider.value = state.paceGuess; syncGuess(); }
}
