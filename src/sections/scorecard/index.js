// Scorecard: a 4x2 verdict grid. One row per hunch (in its accent), Gate 1 and Gate 2 verdict pills.
// Tapping a row scrolls to that hunch's section. (The predictability scale lives in `predict`, the tester in `machine`.)
import './scorecard.css';
import { scorecard as C } from '../../../content/medium.js';
import { makeSection, t } from '../../lib/section.js';
import { reduced } from '../../lib/state.js';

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
    <div class="sc-grid" role="list">
      <div class="sc-head" aria-hidden="true"><span></span><span>${C.g1}</span><span>${C.g2}</span></div>
      ${C.rows.map((r) => `<a class="sc-row" role="listitem" href="#${r.target}" data-target="${r.target}" style="--acc:${r.accent}">
        <span class="hn">${r.hunch}</span>${pill(r.g1, C.g1)}${pill(r.g2, C.g2)}
        <svg class="go" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3l8 7-8 7" fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`).join('')}
    </div>`,
  });
  sec.querySelectorAll('.sc-row').forEach((a) => a.addEventListener('click', (e) => {
    const el = document.getElementById(a.dataset.target);
    if (!el) return;                       // target section not mounted: let the browser do its default
    e.preventDefault();
    el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + a.dataset.target);
  }));
}
