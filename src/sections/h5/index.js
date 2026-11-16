// Hypothesis 5: Effort shows (tags and comments). Gate 1 and Gate 2.
import './h5.css';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import { h5 as C } from '../../../content/h5.js';
import { svgEl, stud } from '../../lib/brick.js';
import { makeScrolly, t, pct, num, pair, stamp, hover } from '../../lib/section.js';

export const id = 'h5';
const TG = d48.beat6.tags, CM = d48.beat6.comments;

export function mount(app) {
  const rev = TG.reviewed_2020plus, rho = CM.spearman_comments_supporters;
  const bins = Object.entries(TG.reach_by_tag_bin).sort((a, b) => parseInt(a[0]) - parseInt(b[0]));
  const bands = Object.entries(CM.by_band);
  const steps = [
    `<p class="kicker">${C.kicker.text}</p>${t(C.title, 'h2')}${t(C.line)}`,
    `${t(C.gate1Kicker, 'p', 'kicker')}${t(C.gate1Q, 'h3')}${t(C.tagsHead, 'p', 'kicker')}<p class="num">+${TG.year_adjusted_9plus_vs_fewer_pp.r1k} points<small>reach 1,000, 9 or 10 tags vs fewer</small></p>${t(C.tagsCap, 'p', 'cap')}`,
    `${t(C.gate2Kicker, 'p', 'kicker')}${t(C.gate2Q, 'h3')}
     <div class="pair"><div class="num">${rev.approved_mean}<small><i class="sw" style="background:var(--s3)"></i>${C.tagsApproved.text}</small></div>
     <div class="num">${rev.not_mean}<small><i class="sw" style="background:var(--s4)"></i>${C.tagsNot.text}</small></div></div>${t(C.tags2Cap, 'p', 'cap')}`,
    `<p class="num">${rho.rho.toFixed(2)}<small>${C.commentsLabel.text}</small></p>${t(C.commentsCap, 'p', 'cap')}`,
    `${t(C.neither, 'h3')}`,
    `<p class="kicker">Hunch 5 · verdict</p><div class="stamps">
       ${stamp('maybe', C.gate1Kicker.text, C.verdict1)}${stamp('no', C.gate2Kicker.text, C.verdict2)}</div>`,
  ];
  const { sec, stage, start } = makeScrolly(app, { id, steps });
  sec.dataset.hunch = '5'; sec.dataset.verdict = 'maybe,no';

  const W = 448, H = 300;
  const svg = svgEl('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img',
    'aria-label': `Tags and comments. Share reaching 1,000 supporters by tag count: ${bins.map(([k, d]) => `${k} tags ${d.r1k}%`).join(', ')}. Approved ideas average ${rev.approved_mean} tags and not approved ${rev.not_mean}. Mean comments by final supporter band: ${bands.map(([k, d]) => `${k} ${d.mean}`).join(', ')}. Correlation between comments and supporters ${rho.rho}.` }, stage);

  // A column of side-on bricks; full bricks carry studs, the remainder is a shorter plain brick.
  function stack(parent, cx, base, value, unit, bw, bh, fill, label) {
    const g = svgEl('g', {}, parent);
    const full = Math.floor(value / unit), rem = value / unit - full;
    for (let i = 0; i < full; i++) {
      const b = svgEl('g', { class: 'rise' }, g); b.style.setProperty('--d', i * 70 + 'ms');
      const y = base - (i + 1) * (bh + 1);
      svgEl('rect', { x: cx - bw / 2, y, width: bw, height: bh, rx: 1.5, fill, stroke: 'var(--ink)', 'stroke-width': 1.1 }, b);
      [0.27, 0.73].forEach((f) => svgEl('rect', { x: cx - bw / 2 + bw * f - 4, y: y - 2.6, width: 8, height: 2.6, fill, stroke: 'var(--ink)', 'stroke-width': 1.1 }, b));
    }
    if (rem > 0.04) {
      const b = svgEl('g', { class: 'rise' }, g); b.style.setProperty('--d', full * 70 + 'ms');
      const h = Math.max(2, rem * bh), y = base - full * (bh + 1) - h - 1;
      svgEl('rect', { x: cx - bw / 2, y, width: bw, height: h, rx: 1.2, fill, stroke: 'var(--ink)', 'stroke-width': 1.1 }, b);
    }
    const top = base - full * (bh + 1) - (rem > 0.04 ? Math.max(2, rem * bh) + 1 : 0);
    const l = svgEl('text', { class: 'pct rise', x: cx, y: top - 8 }, g); l.style.setProperty('--d', (full + 1) * 70 + 'ms'); l.textContent = label;
    return g;
  }

  // ---- View A: tags, Gate 1
  const vA = svgEl('g', { class: 'view' }, svg);
  const base = 262, step = 72, x0 = 38;
  svgEl('line', { class: 'axis-line', x1: 6, y1: base + 2, x2: 442, y2: base + 2 }, vA);
  const stacksA = svgEl('g', {}, vA);
  bins.forEach(([k, d], i) => {
    const cx = x0 + i * step, hot = k === '9' || k === '10';
    const g = stack(stacksA, cx, base, d.r1k, 5, 44, 18, hot ? 'var(--hi)' : 'var(--stud-off)', pct(d.r1k));
    svgEl('text', { class: 'tlab', x: cx, y: base + 18 }, vA).textContent = k;
    hover(svgEl('rect', { class: 'hit', x: cx - 24, y: base - 150, width: 48, height: 152, rx: 3 }, vA),
      `${k} tags<br>${pct(d.r1k)} reached 1,000 supporters<br>${num(d.n)} ideas`);
  });
  svgEl('text', { class: 'tnote', x: 6, y: 20 }, vA).textContent = 'Share reaching 1,000 supporters, by number of tags';
  svgEl('text', { class: 'axis-lab', x: 224, y: base + 36, 'text-anchor': 'middle' }, vA).textContent = 'tags on the idea';

  // ---- View B: tags, Gate 2 (average tag slots filled out of 10)
  const vB = svgEl('g', { class: 'view off' }, svg);
  const Q = 30, bx = 74;
  const slots = [];
  [[C.tagsApproved.text, rev.approved_mean, 's3', rev.n_approved], [C.tagsNot.text, rev.not_mean, 's4', rev.n_not]].forEach(([lab, v, sc, n], r) => {
    const y = 70 + r * 100;
    svgEl('text', { class: 'rowlab', x: bx, y: y - 10 }, vB).textContent = `${v} ${lab}`;
    for (let i = 0; i < 10; i++) {
      const s = stud(vB, bx + i * Q, y, Q);
      const f = Math.max(0, Math.min(1, v - i));
      if (f > 0) { s.dataset.on = sc; s.style.setProperty('--d', i * 60 + 'ms'); if (f < 1) s.style.opacity = 0.35 + 0.65 * f; slots.push(s); }
    }
    hover(svgEl('rect', { class: 'hit', x: bx - 2, y: y - 2, width: 10 * Q + 4, height: Q + 4, rx: 3 }, vB),
      `${lab}<br>average ${v} of 10 tags<br>${num(n)} ideas reviewed since 2020 (p = ${rev.mw_p})`);
  });
  svgEl('text', { class: 'tnote', x: bx, y: 24 }, vB).textContent = 'Each stud is one tag slot, out of a maximum of 10';

  // ---- View C: comments by final supporter band
  const vC = svgEl('g', { class: 'view off' }, svg);
  const cb = 262, cs = 84, cx0 = 52, maxMean = Math.max(...bands.map(([, d]) => d.mean));
  svgEl('line', { class: 'axis-line', x1: 6, y1: cb + 2, x2: 442, y2: cb + 2 }, vC);
  const stacksC = svgEl('g', {}, vC);
  const bh = Math.min(18, 190 / (maxMean / 50 + 1) - 1);
  bands.forEach(([k, d], i) => {
    const cx = cx0 + i * cs;
    stack(stacksC, cx, cb, d.mean, 50, 52, bh, 'var(--s4)', String(Math.round(d.mean)));
    svgEl('text', { class: 'tlab', x: cx, y: cb + 18 }, vC).textContent = k;
    hover(svgEl('rect', { class: 'hit', x: cx - 28, y: cb - 200, width: 56, height: 202, rx: 3 }, vC),
      `Final supporters ${k}<br>mean ${d.mean} comments, median ${d.median}<br>${num(d.n)} ideas`);
  });
  svgEl('text', { class: 'axis-lab', x: 224, y: cb + 36, 'text-anchor': 'middle' }, vC).textContent = 'final supporter band';
  svgEl('text', { class: 'bigcorr', x: 6, y: 34 }, vC).textContent = `${rho.rho.toFixed(2)} correlation`;
  svgEl('text', { class: 'tnote', x: 6, y: 52 }, vC).textContent = `Mean comments per idea, ${num(rho.n)} ideas`;
  const neither = svgEl('text', { class: 'hand-svg appear', x: 6, y: 84 }, vC);
  neither.textContent = C.neither.text;

  const light = (list, on) => list.forEach((s) => { s.classList.toggle('lit', on); s.classList.toggle(s.dataset.on, on); });
  start((i) => {
    vA.classList.toggle('off', i > 1);
    vA.classList.toggle('on', i === 1);
    vB.classList.toggle('off', i !== 2);
    vC.classList.toggle('off', i < 3);
    stacksC.classList.toggle('on', i >= 3);
    stacksC.classList.toggle('dim', i >= 4);
    neither.classList.toggle('on', i >= 4);
    light(slots, i === 2);
  });
}
