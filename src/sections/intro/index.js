// Intro: full-width reading column, one pause per paragraph (copy: content/medium.js). No side visual.
// A small golden goose pops up beside the words "golden goose" and lays an egg; on "Spoiler" a goose shrugs.
import './intro.css';
import { intro } from '../../../content/medium.js';
import { makeSection, t } from '../../lib/section.js';
import { goose } from '../../lib/figures.js';
import { reduced } from '../../lib/state.js';

export const id = 'intro';

export function mount(app) {
  const paras = intro.paras.map((p, i) => {
    const last = i === intro.paras.length - 1;
    const b = last ? { ...p, text: p.text.replace(/^(Spoiler:)/, '<span class="spoiler-mark">$1</span>') } : p;
    return `<div class="ip" data-i="${i}">${t(b)}</div>`;
  });
  // The first three paragraphs (the 1%, CUUSOO to LEGO Ideas, the question) read together on one screen,
  // under a heading; the project paragraphs that follow keep a screen each.
  const head = `<h2 class="intro-h">${intro.heading.text}</h2>`;
  const html = `<div class="intro-col"><div class="ip-group">${head}${paras.slice(0, 3).join('')}</div><div class="ip-group ip-group2">${paras.slice(3).join('')}</div></div>`;
  const sec = makeSection(app, { id, cls: 'intro-read', html });
  sec.style.setProperty('--acc', 'var(--yellow)');
  const items = [...sec.querySelectorAll('.ip')];

  // A little goose beside a phrase. It sits just after the phrase when there is room on the line, otherwise in the right margin
  // (or in the gap under the paragraph on phones), so it never covers words. `egg` adds a golden egg laid in clear space beside it.
  function beside(markSel, size, egg, margin) {
    const mark = sec.querySelector(markSel); if (!mark) return null;
    const host = mark.closest('.ip');
    const pop = document.createElement('span'); pop.className = 'goose-pop'; pop.setAttribute('aria-hidden', 'true');
    const g = goose(size); g.removeAttribute('role'); pop.appendChild(g);
    if (egg) { const e = document.createElement('span'); e.className = 'pop-egg'; pop.appendChild(e); }
    host.appendChild(pop);
    const place = () => {
      const rects = mark.getClientRects(); if (!rects.length) return;
      const r = rects[rects.length - 1], hr = host.getBoundingClientRect();
      const col = host.querySelector('p').getBoundingClientRect();
      const need = size + (egg ? 44 : 8);
      let left = r.right - hr.left + 10, top = r.top - hr.top - 4;   // beside the last line, hanging into the clear space below
      if (margin || innerWidth >= 900 || r.right + need > col.right) {
        if (innerWidth >= 900) { left = margin ? col.left - hr.left - size * 1.2 - 14 : col.right - hr.left + 14; top = r.bottom - hr.top - size + 6; }
        else { left = Math.max(0, col.right - hr.left - need); top = col.bottom - hr.top + 10; }   // phones: in the clear space under the paragraph, never on the words
      }
      pop.style.left = left + 'px'; pop.style.top = top + 'px';
    };
    place(); addEventListener('resize', place); document.fonts && document.fonts.ready.then(place);
    pop._place = place;
    return pop;
  }
  const size = innerWidth >= 900 ? 70 : 46;
  const lay = beside('.goose-mark', size, true);
  const shrug = beside('.spoiler-mark', size, false, true);
  if (shrug) { const q = document.createElement('span'); q.className = 'shrug-q'; q.textContent = '?'; shrug.appendChild(q); }

  const rm = reduced();
  // A hand-drawn marker loop around the question ("But how many have ever become officially produced sets?").
  // Drawn in pixels around the sentence itself, so the stroke stays even; it draws itself the first time the
  // question is read, and stays.
  const qEl = items[2], qText = qEl && qEl.querySelector('p');
  if (qText) {
    qText.classList.add('q-loop-host');
    const ns = 'http://www.w3.org/2000/svg';
    const loop = document.createElementNS(ns, 'svg');
    loop.setAttribute('class', 'q-loop'); loop.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path'); loop.appendChild(path); qText.appendChild(loop);
    const draw = () => {
      const w = qText.offsetWidth, h = qText.offsetHeight, px = innerWidth < 900 ? 6 : 30, py = innerWidth < 900 ? 16 : 22;
      const W = w + px * 2, H = h + py * 2;
      loop.setAttribute('width', W); loop.setAttribute('height', H); loop.setAttribute('viewBox', `0 0 ${W} ${H}`);
      loop.style.left = -px + 'px'; loop.style.top = -py + 'px';
      const x0 = 4, y0 = 4, x1 = W - 4, y1 = H - 4, cx = W / 2, cy = H / 2;
      // lopsided loop that overshoots its start, like a quick pen stroke
      path.setAttribute('d', `M${cx + W * 0.08} ${y0 + 2} C ${x1 - W * 0.12} ${y0 - 2} ${x1 + 2} ${cy - H * 0.3} ${x1} ${cy}`
        + ` C ${x1 - 2} ${y1 - H * 0.12} ${cx + W * 0.25} ${y1 + 2} ${cx} ${y1}`
        + ` C ${x0 + W * 0.15} ${y1 - 1} ${x0 - 2} ${cy + H * 0.25} ${x0 + 2} ${cy}`
        + ` C ${x0 + 6} ${y0 + H * 0.12} ${cx - W * 0.25} ${y0 - 1} ${cx + W * 0.04} ${y0 + 1}`
        + ` C ${cx + W * 0.16} ${y0 + 2} ${cx + W * 0.24} ${y0 + 6} ${cx + W * 0.3} ${y0 + 12}`);
      const L = path.getTotalLength();
      path.style.strokeDasharray = L; path.style.setProperty('--len', L);
      if (!loop.classList.contains('drawn')) path.style.strokeDashoffset = L;
    };
    draw(); addEventListener('resize', draw);
    if (rm) { loop.classList.add('drawn'); path.style.strokeDashoffset = 0; }
    qEl._loop = loop; qEl._path = path;
  }
  let on = -1, tm = 0;
  const set = (i) => {
    if (i === on) return; on = i;
    items.forEach((el, k) => el.classList.toggle('on', k === i));
    const [g1, g2] = sec.querySelectorAll('.ip-group'); if (g1) g1.classList.toggle('on', i >= 0 && i <= 2); if (g2) g2.classList.toggle('on', i >= 3);
    if (i >= 0 && i <= 2 && qEl && qEl._loop && !qEl._loop.classList.contains('drawn')) {
      // the question rises in first, then the marker loop draws round it
      setTimeout(() => qEl.classList.add('shown'), rm ? 0 : 500);
      setTimeout(() => { qEl._loop.classList.add('drawn'); qEl._path.style.strokeDashoffset = 0; }, rm ? 0 : 1300);
    }
    clearTimeout(tm);
    if (lay) { lay._place(); lay.classList.toggle('on', i >= 3); if (i < 3) lay.classList.remove('shrug'); }   // the project paragraphs share a screen: goose first, shrug after
    if (shrug) {
      shrug._place(); shrug.classList.remove('on', 'shrug');
      if (i >= 3 && lay) {   // one goose: it pops up beside 'golden goose', lays its egg, then shrugs with a '?' (the spoiler)
        if (!lay.querySelector('.shrug-q')) { const q = document.createElement('span'); q.className = 'shrug-q'; q.textContent = '?'; lay.appendChild(q); }
        if (rm) lay.classList.add('shrug'); else tm = setTimeout(() => lay.classList.add('shrug'), 1700);
      }
    }
  };
  // The active paragraph is the one whose middle is nearest the middle of the screen.
  const update = () => {
    const mid = innerHeight * 0.5; let best = 0, bd = 1e9;
    items.forEach((el, k) => { const r = el.getBoundingClientRect(); const d = Math.abs((r.top + r.bottom) / 2 - mid); if (d < bd) { bd = d; best = k; } });
    const r0 = sec.getBoundingClientRect();
    set(r0.bottom < 0 || r0.top > innerHeight ? -1 : best);
  };
  let tick = false;
  const req = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; update(); }); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
  update();
}
