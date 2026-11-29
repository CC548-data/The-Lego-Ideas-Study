// Intro: one sticky brick visual on the right that builds paragraph by paragraph (copy: content/medium.js).
import './intro.css';
import { intro } from '../../../content/medium.js';
import { makeScrolly, t } from '../../lib/section.js';
import { svgEl, brickSide } from '../../lib/brick.js';
import { goose, GOLD } from '../../lib/figures.js';
import { reduced } from '../../lib/state.js';

export const id = 'intro';

const W = 448, H = 360, GROUND = 312, BW = 42, BH = 24, CX = W / 2;
// Mound of grey bricks: rows of 10, 8, 6, 4, 2. The "tower" is the central pair of the lowest three rows.
const ROWS = [10, 8, 6, 4, 2];

export function mount(app) {
  const steps = intro.paras.map((p, i) => {
    const last = i === intro.paras.length - 1;
    return t(p) + (last ? `<nav class="jump" aria-label="Jump to"><a href="#pace">${intro.jump.hunches}</a><a href="#machine">${intro.jump.tester}</a><a href="#methods">${intro.jump.methods}</a></nav>` : '');
  });
  const { sec, stage, start } = makeScrolly(app, { id, steps });
  const svg = svgEl('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img',
    'aria-label': 'A stack of grey bricks stands for LEGO sales, and one gold brick drops on top of it for the 1% that fan ideas earn. Then a much bigger pile of grey bricks, with one gold brick hidden inside and a question mark above, stands for every fan idea. Finally a golden goose lays an egg marked with a question mark, shrugs and waddles off.' }, stage);
  stage.insertBefore(svg, stage.firstChild);

  svgEl('line', { x1: 20, x2: W - 20, y1: GROUND + 0.8, y2: GROUND + 0.8, class: 'axis-line' }, svg);

  // The pile: tower bricks always there, extras fade in at step 2.
  const pile = svgEl('g', { class: 'pile' }, svg);
  ROWS.forEach((n, r) => {
    const y = GROUND - (r + 1) * BH;
    for (let i = 0; i < n; i++) {
      const x = CX - (n * BW) / 2 + i * BW;
      const central = i === n / 2 - 1 || i === n / 2;
      const tower = r < 3 && central;
      const buried = r === 3 && central;          // the gold brick takes these two places
      if (buried) continue;
      const g = svgEl('g', { class: 'pb ' + (tower ? 'tower' : 'extra') }, pile);
      g.style.setProperty('--d', (r * 60 + Math.abs(i - n / 2) * 25) + 'ms');
      brickSide(g, x + 0.6, y + 0.6, BW - 1.2, BH - 1.2, `color-mix(in srgb,var(--ink-3) ${44 + (r % 2) * 10}%,var(--plate))`, 2);
    }
  });
  // Gold brick (a 2-wide brick): drops onto the tower at step 0, ends up buried in the pile.
  const goldY = GROUND - 4 * BH;
  const gold = svgEl('g', { class: 'gold' }, svg);
  brickSide(gold, CX - BW + 0.6, goldY + 0.6, BW * 2 - 1.2, BH - 1.2, GOLD, 4);
  const glint = svgEl('g', { class: 'glint' }, svg);
  [[CX - 30, goldY + 4, 7], [CX + 34, goldY + 17, 5], [CX + 4, goldY - 2, 4]].forEach(([x, y, r], k) => {
    const p = svgEl('path', { d: `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z`, fill: '#fff', stroke: 'var(--ink)', 'stroke-width': 0.8 }, glint);
    p.style.setProperty('--k', k);
  });
  // "1%" tag beside the gold brick
  const tag = svgEl('text', { x: CX + BW + 14, y: goldY + 17, class: 'hand-lab tag1' }, svg); tag.textContent = '1%';

  // Step 1: two-stop timeline
  const tl = svgEl('g', { class: 'tl' }, svg);
  svgEl('line', { x1: 70, x2: W - 70, y1: 70, y2: 70, stroke: 'var(--ink)', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, tl);
  [[70, 'CUUSOO', '2008', 'start'], [W - 70, 'LEGO Ideas', '2014', 'end']].forEach(([x, a, b, anchor]) => {
    svgEl('circle', { cx: x, cy: 70, r: 8, fill: GOLD, stroke: 'var(--ink)', 'stroke-width': 1.6 }, tl);
    const y1 = svgEl('text', { x: x + (anchor === 'start' ? -8 : 8), y: 40, 'text-anchor': anchor, class: 'val tl-year' }, tl); y1.textContent = b;
    const y2 = svgEl('text', { x: x + (anchor === 'start' ? -8 : 8), y: 104, 'text-anchor': anchor, class: 'tl-name' }, tl); y2.textContent = a;
  });

  // Step 2: the big question mark
  const q = svgEl('text', { x: CX, y: 140, 'text-anchor': 'middle', class: 'val bigq' }, svg); q.textContent = '?';

  // Step 3: the golden egg; step 4: egg + goose
  const eggPos = svgEl('g', { transform: `translate(${CX + 70} ${GROUND - 26})` }, svg);
  const egg = svgEl('g', { class: 'egg' }, eggPos);
  svgEl('path', { d: 'M0 -26C14 -26 22 -8 22 6C22 18 12 26 0 26C-12 26 -22 18 -22 6C-22 -8 -14 -26 0 -26Z', fill: GOLD, stroke: 'var(--ink)', 'stroke-width': 1.6 }, egg);
  svgEl('path', { d: 'M-12 -2Q-12 -12 -6 -17', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.8 }, egg);
  const eq = svgEl('text', { x: CX + 70, y: GROUND - 110, 'text-anchor': 'middle', class: 'val eggq' }, svg); eq.textContent = '?';

  const gooseG = svgEl('g', { class: 'goose-stage' }, svg);
  const gooseInner = svgEl('g', { class: 'gs-in' }, gooseG);
  const gs = goose(150);
  gs.setAttribute('x', CX - 190); gs.setAttribute('y', GROUND - 150); gs.removeAttribute('role'); gs.setAttribute('aria-hidden', 'true');
  gooseInner.appendChild(gs);

  // The small goose beside the words "golden goose" in the text (step 3). Positioned from the phrase's last line box.
  const mark = sec.querySelector('.goose-mark');
  const popHost = mark && mark.closest('p');
  let pop = null;
  if (mark && popHost) {
    popHost.style.position = 'relative';
    pop = document.createElement('span'); pop.className = 'goose-pop'; pop.setAttribute('aria-hidden', 'true');
    const sm = goose(36); sm.removeAttribute('role'); pop.appendChild(sm);
    const e = document.createElement('span'); e.className = 'pop-egg'; pop.appendChild(e);
    popHost.appendChild(pop);
    const place = () => {
      const rects = mark.getClientRects(); if (!rects.length) return;
      const r = rects[rects.length - 1], hr = popHost.getBoundingClientRect();
      const size = 36 * 54 / 50;
      let left = r.right - hr.left + 6;
      let top = r.bottom - hr.top - 36 + 3;
      if (left + size + 30 > hr.width + (innerWidth >= 900 ? 40 : 0)) { left = Math.max(0, hr.width - size - 30); top = r.top - hr.top - 36 + 2; }
      pop.style.left = left + 'px'; pop.style.top = top + 'px';
    };
    place(); addEventListener('resize', place); document.fonts && document.fonts.ready.then(place);
    pop._place = place;
  }

  let timer = 0, timer2 = 0;
  const rm = reduced();
  start((i) => {
    sec.dataset.step = i;
    svg.classList.toggle('s0', i === 0); svg.classList.toggle('s1', i === 1);
    svg.classList.toggle('s2', i === 2); svg.classList.toggle('s3', i === 3); svg.classList.toggle('s4', i === 4);
    svg.dataset.step = i;
    if (pop) { pop._place(); pop.classList.toggle('on', i === 3); }
    clearTimeout(timer); clearTimeout(timer2);
    gooseG.classList.remove('shrug', 'leave');
    if (i === 4 && !rm) {
      timer = setTimeout(() => gooseG.classList.add('shrug'), 900);
      timer2 = setTimeout(() => gooseG.classList.add('leave'), 3600);
    } else if (i === 4) gooseG.classList.add('shrug');
  });
}
