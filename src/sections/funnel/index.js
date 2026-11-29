// The funnel: Tina's cascade prototype K (side-on piles; pile of 78, medal marker), embedded as a section.
// The drawing code is generated from prototypes/k-cascade-pile-medal.html by scripts/embed-funnel.mjs.
import './funnel.css';
import { initCascade } from './cascade.generated.js';
import { funnel, funnelClose } from '../../../content/medium.js';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import { num, t } from '../../lib/section.js';
import { svgEl, brickSide } from '../../lib/brick.js';
import { detective } from '../../lib/figures.js';
import { state, reduced } from '../../lib/state.js';

export const id = 'funnel';

// Pacing. T = screens of scroll per stage-to-stage fall (the prototype used 1.7), CODA = screens for
// the zoom-out at the end (was 1.2), DAMP = how gently the bricks catch up with the scroll, in ms (was 130).
export const PACE = { T: 1.1, CODA: 0.55, DAMP: 240 };

// Actual approvals and base from the data pack: on shelves + approved awaiting release.
const ST = d48.base.status;
const ACTUAL = ST['On shelves'] + ST['Approved, awaiting release'];   // 78
const NEAR = 0.05;           // within 5% of the actual
const TIMES_FROM = 157;      // guesses at or above this read as "N times"
const DECIMAL_BELOW = 10;    // "N times" shows one decimal below this, a whole number from it

export function mount(app) {
  const sec = document.createElement('section');
  sec.id = id; sec.className = 'sec-funnel';
  sec.innerHTML = `<div class="fx-stage">
      <canvas class="fx-cv" role="img" aria-label="Piles of bricks, one pile per stage. 32,979 ideas submitted; 20,366 reached 100 supporters; 6,044 reached 1,000; 1,622 reached 5,000; 1,267 reached 10,000; 78 approved."></canvas>
      <div class="fx-txt"></div>
      <div class="fx-tip"></div>
      <div class="fx-nav" hidden><button class="fx-back" type="button">Back</button><span class="fx-pos"></span><button class="fx-next" type="button">Next</button></div>
    </div>
    <div class="fx-spacer"></div>
    <div class="fx-dwell"></div>`;
  app.appendChild(sec);
  initCascade(sec, PACE);

  // Copy: funnel.lines for stops 0 to 5 (the zoom-out stop keeps the prototype's line). The footnote sits on stop 0.
  // Each stop leads with the big number (from the cascade), so the sentence under it must not repeat it: the leading
  // number is stripped here. Every <br><br> in a line is a pause and becomes its own paragraph.
  const lead = (l) => l
    .replace(/the <b>32,979<\/b>\*( ideas)/, 'all the$1*')
    .replace(/^<b>[\d,.]+%?<\/b>\s*/, '')
    .replace(/^\((\d[\d.]*%)\)\s*/, '$1 ')
    .replace(/(\d[\d.]*%)/g, '<b>$1</b>')
    .replace(/^(\s*)(?!ideas)([a-z])/, (m, a, c) => a + c.toUpperCase());   // '78' / 'ideas ever have been approved…' reads on from the big number
  const pars = sec.querySelectorAll('.fx-txt .blk .par');
  funnel.lines.forEach((l, i) => {
    const p = pars[i]; if (!p) return;
    const parts = lead(l).split(/<br\s*\/?>\s*<br\s*\/?>/);
    // The 78 stop reads: lead-in line above the big number, then "78 ideas", then "made it into production".
    if (/^<b>78<\/b>/.test(parts[1] || '')) {
      const pre = document.createElement('p'); pre.className = 'pre'; pre.innerHTML = parts.shift();
      p.parentElement.insertBefore(pre, p.parentElement.querySelector('.num'));
      parts[0] = parts[0].replace(/^<b>78<\/b>\s*ideas\s*/, '').replace('into production', '<b>into production</b>');
      p.classList.add('after78');
    }
    p.innerHTML = parts.map((x) => `<span class="pp">${x}</span>`).join('') + (i === 0 ? `<span class="fn">${funnel.footnote}</span>` : '');
    if (l.length > 160) p.classList.add('long');
  });
  if (pars[6]) pars[6].innerHTML = t(funnel.whole, 'span', 'pp');
  sec.querySelectorAll('.fx-txt .kick').forEach((k) => k.remove());

  // ---- Funnel close: guess stack vs actual stack, result line, closing line ----
  const close = document.createElement('section');
  close.id = 'funnel-close'; close.className = 'sec-funnel-close wrap';
  close.style.setProperty('--acc', 'var(--yellow)');
  close.innerHTML = `<div class="fc-beat fc-a"><div class="fc-vis" hidden>
      <span class="fc-det" aria-hidden="true"></span>
      <h3 class="fc-title">${funnelClose.title}</h3>
      <svg class="fc-svg" viewBox="0 0 360 330" role="img"></svg>
      <div class="fc-labels"><p><b class="fc-gnum"></b><span>${funnelClose.yourGuess}</span></p><p><b>${num(ACTUAL)}</b><span>${funnelClose.actual}</span></p></div>
      <p class="fc-result" role="status" aria-live="polite"></p>
    </div></div>
    <div class="fc-beat fc-b"><p class="statement">${funnelClose.close.text.split(/<br\s*\/?>/).map((x) => `<span class="accent">${x}</span>`).join('<span class="fc-gap"></span>')}</p></div>`;
  app.appendChild(close);

  close.querySelector('.fc-det').appendChild(detective(120));
  const vis = close.querySelector('.fc-vis'), svg = close.querySelector('.fc-svg'), result = close.querySelector('.fc-result'), gnum = close.querySelector('.fc-gnum');
  const GROUND = 312, TOPY = 18, H78 = 104, BH = 8, BW = 78, GX = 40, AX = 242;
  const gold = 'color-mix(in srgb,var(--yellow) 82%,#fff)', grey = 'color-mix(in srgb,var(--ink-3) 55%,var(--plate))';
  // Same height scale for both stacks: ACTUAL ideas = H78 px. Stacks are drawn bottom-up in bricks of BH px (last one partial).
  function stack(parent, x, ideas, fill, cls) {
    const g = svgEl('g', { class: 'fc-stack ' + cls }, parent);
    const full = ideas * H78 / ACTUAL, h = Math.min(full, GROUND - TOPY);
    let y = GROUND;
    for (let k = 0, rem = h; rem > 0.5; k++) {
      const bh = Math.min(BH, rem); y -= bh; rem -= bh;
      const b = brickSide(g, x + (k % 2) * 3, y + 0.5, BW - 6, Math.max(1.5, bh - 1), fill, bh >= BH ? 2 : 0);
      b.style.setProperty('--d', (k * 25) + 'ms');
    }
    return { g, over: full > GROUND - TOPY + 1, h };
  }
  const word = (g, x, y, txt) => { const e = svgEl('text', { x, y, 'text-anchor': 'middle', class: 'fc-more' }, g); e.textContent = txt; return e; };
  function render() {
    const g = state.guess;
    const hide = skipped || g == null || !isFinite(g);
    vis.hidden = hide; close.classList.toggle('no-guess', hide);
    if (hide) return;
    svg.innerHTML = '';
    svgEl('line', { x1: 10, x2: 350, y1: GROUND + 0.8, y2: GROUND + 0.8, class: 'axis-line' }, svg);
    const a = stack(svg, AX, ACTUAL, gold, 'actual');
    const b = stack(svg, GX, g, grey, 'guess');
    if (b.over) { word(svg, GX + BW / 2 - 3, 12, funnelClose.more); b.g.classList.add('over'); }
    const diff = g - ACTUAL;
    let line;
    if (Math.abs(diff) <= ACTUAL * NEAR) line = funnelClose.near;
    else if (g >= TIMES_FROM) { const n = g / ACTUAL; line = funnelClose.times.replace('{N}', n < DECIMAL_BELOW ? n.toFixed(1) : String(Math.round(n))); }
    else line = funnelClose.pct.replace('{Y}', String(Math.round(Math.abs(diff) / ACTUAL * 100))).replace('{D}', diff > 0 ? 'higher' : 'lower');
    line = line.replace('{X}', num(g));
    result.innerHTML = line.replace(/(\d[\d.,]* times|\d+% (?:higher|lower)|almost spot on)/, '<b>$1</b>'); gnum.textContent = num(g);
    svg.setAttribute('aria-label', `Two stacks of bricks on the same scale: your guess of ${num(g)}${b.over ? ', which runs off the top' : ''}, and the actual ${ACTUAL}.`);
    svg.classList.toggle('in', seen || reduced()); vis.classList.toggle('peek', seen || reduced());
    void a;
  }
  let skipped = false, seen = false;
  state.on('guessSkipped', (v) => { skipped = !!v; render(); });
  state.on('guess', () => render());
  new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting) && !seen) { seen = true; svg.classList.add('in'); vis.classList.add('peek'); } }, { threshold: 0.3 }).observe(close);
  render();
}
