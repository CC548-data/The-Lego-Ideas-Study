// Scorecard: a 4x2 verdict grid. One row per hunch (in its accent), Gate 1 and Gate 2 verdict pills.
// Clicking a row opens a drawer on the right (a bottom sheet on phones) with the hunch question, both verdicts and a
// summary. Escape or the close button closes it; focus is trapped while it is open.
import './scorecard.css';
import { scorecard as C } from '../../../content/medium.js';
import { makeSection, t } from '../../lib/section.js';

export const id = 'scorecard';

// Same tile drawing as stamp() in lib/section.js, as a small standalone icon.
const ICON = {
  yes: '<path d="M11 23l8 8 15-18" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
  no: '<path d="M13 13l18 18M31 13L13 31" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round"/>',
  maybe: '<path d="M10 24c4-7 8-7 12-2s8 5 12-2" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round"/>',
};
const FILL = { yes: 'var(--acc)', no: 'var(--plate)', maybe: 'var(--page)' };
const pill = (v, gate) => `<span class="pill" data-state="${v[0]}" data-g="${gate}"><span class="sr">${gate}: </span>
  <svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1.5" y="1.5" width="41" height="41" rx="6" fill="${FILL[v[0]]}" stroke="var(--ink)" stroke-width="1.5"/>${ICON[v[0]]}</svg><b>${v[1]}</b></span>`;

export function mount(app) {
  const sec = makeSection(app, {
    id,
    html: `${t(C.title, 'h2')}
    <div class="sc-grid">
      <div class="sc-head" aria-hidden="true"><span></span><span>${C.g1}</span><span>${C.g2}</span></div>
      ${C.rows.map((r, i) => `<button type="button" class="sc-row" data-i="${i}" aria-haspopup="dialog" style="--acc:${r.accent}">
        <span class="hn">${r.hunch}</span>${pill(r.g1, C.g1)}${pill(r.g2, C.g2)}
        <svg class="go" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3l8 7-8 7" fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}
    </div>
    <div class="sc-scrim" hidden></div>
    <aside class="sc-drawer" role="dialog" aria-modal="true" aria-labelledby="sc-q" hidden tabindex="-1">
      <button type="button" class="sc-close" aria-label="Close">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" fill="none" stroke="var(--ink)" stroke-width="2.8" stroke-linecap="round"/></svg></button>
      <div class="sc-body"></div>
    </aside>`,
  });
  const drawer = sec.querySelector('.sc-drawer'), scrim = sec.querySelector('.sc-scrim'), body = sec.querySelector('.sc-body');
  const closeB = sec.querySelector('.sc-close'), rows = [...sec.querySelectorAll('.sc-row')];
  let opener = null, hideT = 0;

  const fill = (i) => {
    const r = C.rows[i];
    drawer.style.setProperty('--acc', r.accent);
    body.innerHTML = `<h3 id="sc-q" class="hunch-q">${r.hunch}</h3>
      <div class="sc-verdicts">
        <div class="vd"><span class="kicker">${C.g1}</span>${pill(r.g1, C.g1)}</div>
        <div class="vd"><span class="kicker">${C.g2}</span>${pill(r.g2, C.g2)}</div>
      </div>
      ${t(r.summary, 'p', 'sc-sum')}`;
  };
  const focusables = () => [...drawer.querySelectorAll('button,a[href],[tabindex]:not([tabindex="-1"])')].filter((el) => !el.disabled && el.offsetParent !== null);
  function open(i, from) {
    clearTimeout(hideT);
    opener = from; fill(i);
    rows.forEach((r) => r.classList.toggle('sel', r === from));
    drawer.hidden = false; scrim.hidden = false;
    void drawer.offsetWidth;
    drawer.classList.add('open'); scrim.classList.add('open');
    document.body.classList.add('sc-lock');
    closeB.focus({ preventScroll: true });
  }
  function close() {
    if (drawer.hidden) return;
    drawer.classList.remove('open'); scrim.classList.remove('open');
    rows.forEach((r) => r.classList.remove('sel'));
    document.body.classList.remove('sc-lock');
    hideT = setTimeout(() => { drawer.hidden = true; scrim.hidden = true; }, 320);
    if (opener) opener.focus({ preventScroll: true });
  }
  rows.forEach((r) => r.addEventListener('click', () => open(+r.dataset.i, r)));
  closeB.addEventListener('click', close);
  scrim.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (drawer.hidden || !drawer.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables(); if (!f.length) { e.preventDefault(); drawer.focus(); return; }
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === drawer)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!drawer.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
  });
}
