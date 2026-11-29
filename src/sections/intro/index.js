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
  }).join('');
  const sec = makeSection(app, { id, cls: 'intro-read', html: `<div class="intro-col">${paras}</div>` });
  sec.style.setProperty('--acc', 'var(--yellow)');
  const items = [...sec.querySelectorAll('.ip')];

  // A little goose beside a phrase. It sits just after the phrase when there is room on the line, otherwise in the right margin
  // (or just above the line on phones), so it never covers words. `egg` adds a golden egg laid in clear space beside it.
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
      if (margin || r.right + need > col.right) {
        if (innerWidth >= 900) { left = margin ? col.left - hr.left - size * 1.2 - 14 : col.right - hr.left + 14; top = r.bottom - hr.top - size + 6; }
        else { left = Math.max(0, col.right - hr.left - need); top = r.top - hr.top - size - 2; }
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
  let on = -1, tm = 0;
  const set = (i) => {
    if (i === on) return; on = i;
    items.forEach((el, k) => el.classList.toggle('on', k === i));
    clearTimeout(tm);
    if (lay) { lay._place(); lay.classList.toggle('on', i === 3); }
    if (shrug) {
      shrug._place(); shrug.classList.remove('on', 'shrug');
      if (i === items.length - 1) { shrug.classList.add('on'); if (rm) shrug.classList.add('shrug'); else tm = setTimeout(() => shrug.classList.add('shrug'), 700); }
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
