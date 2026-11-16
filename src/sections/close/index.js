// Closing panel: the two gates side by side, the odds, and an empty slot for Tina's personal line.
import './close.css';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import d13 from '../../../data/stats_pack/beats_1_3_numbers.json';
import { close as C } from '../../../content/close.js';
import { svgEl, brickTop } from '../../lib/brick.js';
import { makeSection, t, num } from '../../lib/section.js';

export const id = 'close';

// Brick-tile art: gate 1 is a tidy blue stack (readable), gate 2 is scattered grey bricks with a question gap.
function art(kind) {
  const svg = svgEl('svg', { viewBox: '0 0 160 64', role: 'img', 'aria-label': kind === 1 ? 'A tidy stack of blue bricks' : 'Scattered grey bricks' });
  const P = 10;
  if (kind === 1) {
    [[0, 5, 6], [0, 4, 5], [10, 3, 4], [10, 2, 3], [20, 1, 2], [20, 0, 1]].forEach(([r, row, w], i) => brickTop(svg, 8 + r * 0.5 + (i % 2) * 0, 4 + row * 10, Math.max(w, 2), 1, P, 'var(--s1)'));
  } else {
    [[6, 40, 3], [48, 30, 2], [76, 44, 4], [30, 8, 2], [112, 22, 3], [96, 4, 2]].forEach(([x, y, w]) => brickTop(svg, x, y, w, 1, P, 'var(--ink-3)'));
  }
  return svg.outerHTML;
}

export function mount(app) {
  const odds = Math.round(d48.base.base / d13.beat1.ever_approved); // 32,979 / 78
  const html = `<div class="panel">
    ${t(C.kicker, 'p', 'kicker')}
    ${t(C.head, 'h2')}
    <div class="cards">
      <div class="card">${art(1)}${t(C.gate1, 'p', 'kicker')}${t(C.gate1Verdict, 'h3')}${t(C.gate1Cap, 'p', 'cap')}</div>
      <div class="card">${art(2)}${t(C.gate2, 'p', 'kicker')}${t(C.gate2Verdict, 'h3')}${t(C.gate2Cap, 'p', 'cap')}</div>
    </div>
    <p class="display">${C.display.text}</p>
    <div class="odds"><p class="num">1 in ${num(odds)}</p>${t(C.oddsCap, 'p', 'cap')}</div>
    <div class="slot"><p class="ph">${C.personal}</p></div>
  </div>`;
  makeSection(app, { id, html });
}
