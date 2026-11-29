// The fan shop: shelves of plain brick boxes labelled with franchise names, a search, a box that opens
// to one brick per idea (gold for sets), then the pull-back to a store of subjects and the bridge line.
import './fanshop.css';
import extra from '../../../data/stats_pack/story_extra.json';
import { fanshop as C } from '../../../content/medium.js';
import { svgEl, rng } from '../../lib/brick.js';
import { makeSection, t, num } from '../../lib/section.js';
import { reduced } from '../../lib/state.js';
import { sortingPopover } from './popover.js';

export const id = 'fanshop';

const FR = extra.franchises, CATS = extra.categories;
const COLOURS = ['var(--blue)', 'var(--red)', 'var(--green)', 'var(--orange)', 'var(--purple)', 'var(--yellow)'];
const norm = (s) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const find = (q) => {
  const n = norm(q);
  if (!n) return null;
  return FR.find((f) => norm(f.name) === n) || FR.find((f) => norm(f.name).includes(n)) || FR.find((f) => n.split(' ').length > 1 && n.includes(norm(f.name)))
    || FR.find((f) => norm(f.name).split(' ').some((w) => w.length > 2 && w === n)) || null;
};
const matches = (q) => { const n = norm(q); return n ? FR.filter((f) => norm(f.name).includes(n)).slice(0, 6) : []; };

export function mount(app) {
  const sec = makeSection(app, { id: 'fanshop', cls: 'fanshop', html: `
    <div class="fs-head">${t(C.q, 'h2')}
      <p class="note fs-note"><svg viewBox="0 0 16 16" aria-hidden="true" width="14" height="14"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="7.2" y="7" width="1.6" height="5" fill="currentColor"/><circle cx="8" cy="4.6" r="1" fill="currentColor"/></svg><span>${C.note.text}</span></p></div>
    <div class="fs-shop">
      <div class="fs-shelves" role="group" aria-label="Franchise shelves">
        ${[0, 1, 2].map((r) => `<div class="fs-shelf">${C.grid.slice(r * 4, r * 4 + 4).map((n, k) => `<button type="button" class="fs-box" data-name="${esc(n)}" aria-pressed="false" style="--c:${COLOURS[(r * 4 + k) % COLOURS.length]}"><span class="fs-lid"></span><span class="fs-label">${esc(n)}</span></button>`).join('')}</div>`).join('')}
      </div>
      <form class="fs-search" role="search" autocomplete="off">
        <label class="sr" for="fs-q">${C.search}</label>
        <input id="fs-q" type="search" placeholder="${C.search}" list="fs-list" enterkeyhint="search">
        <datalist id="fs-list">${FR.map((f) => `<option value="${esc(f.name)}"></option>`).join('')}</datalist>
        <button type="submit" class="fs-go">Find</button>
      </form>
    </div>
    <div class="fs-out" aria-live="polite">
      <div class="fs-open" hidden>
        <svg class="fs-pile" viewBox="0 0 400 230" role="img"></svg>
        <div class="fs-text"><div class="fs-reveal"></div><p class="fs-licence"></p></div>
      </div>
      <p class="fs-none" hidden>${C.noMatch.text}</p>
      <p class="viz-legend fs-key"></p>
    </div>
    <div class="fs-store">
      <p class="viz-title">All 25 subjects we sorted ideas into</p>
      <svg class="fs-map viz" viewBox="0 0 600 340" role="img" aria-label="A store floor plan with 25 aisles, one per subject. The fan shop is one aisle among them."></svg>
      <p class="fs-bridge statement">${C.bridge.text}</p>
    </div>` });
  sortingPopover(sec.querySelector('.fs-note'));
  sec.querySelector('.fs-bridge').className = 'fs-bridge statement ' + (C.bridge.src === 'placeholder' ? 'ph' : '');

  const boxes = [...sec.querySelectorAll('.fs-box')];
  const open = sec.querySelector('.fs-open'), none = sec.querySelector('.fs-none'), pile = sec.querySelector('.fs-pile');
  const reveal = sec.querySelector('.fs-reveal'), licence = sec.querySelector('.fs-licence'), key = sec.querySelector('.fs-key');
  const input = sec.querySelector('#fs-q');
  // three lines, one per sentence; the counts are the big bold numbers
  const fmt = (tpl, f) => tpl.split(/(?<=\.)\s+/).map((ln) => `<p class="fs-line">${ln.replace('{N}', `<b class="n">${num(f.ideas)}</b>`).replace('{IP}', `<b>${esc(f.name)}</b>`).replace('{K}', `<b class="n">${num(f.reached10k)}</b>`).replace('{A}', `<b class="n">${num(f.sets)}</b>`)}</p>`).join('');

  // one brick per idea: gold for sets, blue for ideas that reached 10,000, grey for the rest
  function drawPile(f) {
    pile.replaceChildren();
    const N = f.ideas;
    let B = 1; const cap = (b) => { let s = 0; for (let r = 0; b - 2 * r > 0; r++) s += b - 2 * r; return s; };
    while (cap(B) < N) B++;
    const bw = Math.min(22, 380 / B), bh = bw * 0.62, floor = 218;
    const kinds = Array.from({ length: N }, (_, i) => (i < f.sets ? 'gold' : i < f.reached10k ? 'mid' : 'grey'));
    const r = rng(7 + N); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
    const bg = svgEl('rect', { x: 8, y: floor, width: 384, height: 5, rx: 2, fill: 'var(--plate)', stroke: 'var(--ink)', 'stroke-width': 1 }, pile);
    let k = 0;
    for (let row = 0; k < N; row++) {
      const n = Math.min(B - 2 * row, N - k);
      const x0 = 200 - (B - 2 * row) * bw / 2;
      for (let c = 0; c < n; c++, k++) {
        const kind = kinds[k], g = svgEl('g', { class: 'pb ' + kind, style: `--d:${Math.min(1100, k * (reduced() ? 0 : 900 / N))}ms` }, pile);
        const x = x0 + c * bw + (r() - .5) * 1.5, y = floor - (row + 1) * bh;
        svgEl('rect', { x, y, width: bw - 1, height: bh - 1, rx: 1.4, class: 'pbr' }, g);
        if (bw > 7) svgEl('rect', { x: x + bw * .22, y: y - 2, width: bw * .5, height: 2.2, class: 'pbr' }, g);
      }
    }
    pile.setAttribute('aria-label', `${f.ideas} bricks, one for each ${f.name} idea. ${f.reached10k} reached 10,000 supporters. ${f.sets ? f.sets + ' gold ' + (f.sets === 1 ? 'brick is a set' : 'bricks are sets') + '.' : 'None are sets.'}`);
  }

  function show(f, fromBox) {
    none.hidden = true; open.hidden = false;
    boxes.forEach((b) => { const on = b === fromBox; b.classList.toggle('out', on); b.setAttribute('aria-pressed', on); });
    open.classList.remove('go'); void open.offsetWidth;
    drawPile(f);
    // grammar for single counts: '1 fan has pitched'
    let tpl = f.sets ? C.reveal.text : C.revealNone.text;
    if (f.ideas === 1) tpl = tpl.replace('fans have pitched', 'fan has pitched');
    reveal.innerHTML = fmt(tpl, f);
    licence.innerHTML = f.legoMakes ? C.licence.text : '';
    licence.hidden = !f.legoMakes;
    key.textContent = 'One brick = one idea | Gold = became a set | Blue = reached 10,000 supporters | Grey = the rest';
    open.classList.add('go');
    sec.querySelector('.fs-out').scrollIntoView({ block: 'end', behavior: reduced() ? 'auto' : 'smooth' });
  }
  function noMatch() {
    open.hidden = true; none.hidden = false; key.textContent = '';
    boxes.forEach((b) => { b.classList.remove('out'); b.setAttribute('aria-pressed', 'false'); });
  }
  boxes.forEach((b) => b.addEventListener('click', () => { input.value = ''; show(find(b.dataset.name), b); }));
  const run = () => {
    const f = find(input.value);
    if (!input.value.trim()) return;
    if (!f) return noMatch();
    show(f, boxes.find((b) => b.dataset.name === f.name));
  };
  sec.querySelector('.fs-search').addEventListener('submit', (e) => { e.preventDefault(); run(); });
  input.addEventListener('input', () => { if (FR.some((f) => f.name === input.value)) run(); });

  // ---------- the pull-back: the shop is one aisle in a store of subjects ----------
  const map = sec.querySelector('.fs-map');
  const COLS = 5, CW = 112, CH = 58, GX = 8, GY = 8, MX = (600 - (COLS * CW + (COLS - 1) * GX)) / 2, MY = 8;
  const SHOP = 7;   // grid index of the fan shop aisle
  const cells = CATS.slice(0, 25).map((c, i) => {
    const x = MX + (i % COLS) * (CW + GX), y = MY + Math.floor(i / COLS) * (CH + GY);
    const g = svgEl('g', { class: 'aisle' + (i === SHOP ? ' shop' : '') }, map);
    svgEl('rect', { x, y, width: CW, height: CH, rx: 4, class: 'ar' }, g);
    if (i === SHOP) {
      // little shelves of plain boxes inside the fan shop aisle
      [0, 1, 2].forEach((r) => { for (let k = 0; k < 4; k++) svgEl('rect', { x: x + 8 + k * 25, y: y + 6 + r * 17, width: 21, height: 12, rx: 1.5, fill: COLOURS[(r * 4 + k) % COLOURS.length], stroke: 'var(--ink)', 'stroke-width': .8 }, g); });
    } else {
      svgEl('text', { x: x + CW / 2, y: y + CH / 2 + 4, 'text-anchor': 'middle', class: 'al' }, g).textContent = c.name.length > 22 ? c.name.split(/[,&]/)[0].trim() : c.name;
    }
    return { x, y };
  });
  const shop = cells[SHOP];
  const full = [0, 0, 600, 340], zoom = [shop.x - 2, shop.y - 2, CW + 4, CH + 4];
  const vb = (a) => map.setAttribute('viewBox', a.map((v) => v.toFixed(1)).join(' '));
  vb(reduced() ? full : zoom);
  let played = false;
  new IntersectionObserver((es, ob) => {
    if (played || !es.some((e) => e.isIntersecting)) return; played = true; ob.disconnect();
    if (reduced()) return vb(full);
    const t0 = performance.now(), D = 1700, ease = (x) => 1 - Math.pow(1 - x, 3);
    const step = (now) => { const p = Math.min(1, (now - t0) / D), e = ease(p); vb(zoom.map((z, i) => z + (full[i] - z) * e)); if (p < 1) requestAnimationFrame(step); };
    setTimeout(() => requestAnimationFrame(step), 250);
  }, { threshold: 0.6 }).observe(map);
}
