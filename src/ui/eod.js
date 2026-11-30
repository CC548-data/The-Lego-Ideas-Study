import './eod.css';
// A drum-roll heading in the space before The End: "At the end of the day....." with a drum and two sticks rolling.
// Self-contained (same code runs as a patch on the published page).
export function endOfDay() {
  const stage = document.getElementById('stage');
  if (!stage || document.querySelector('.eod')) return;
  const el = document.createElement('div');
  el.className = 'eod';
  el.innerHTML = `<h2 class="eod-t">At the end of the day.....</h2>
  <svg class="eod-drum" viewBox="0 0 120 110" width="120" height="110" role="img" aria-label="A drum roll">
    <g class="eod-stick l"><line x1="18" y1="8" x2="50" y2="44" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="44" r="4.5" fill="var(--ink)"/></g>
    <g class="eod-stick r"><line x1="102" y1="8" x2="70" y2="44" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="44" r="4.5" fill="var(--ink)"/></g>
    <path d="M18 56 V90 A42 12 0 0 0 102 90 V56" fill="var(--red)" stroke="var(--ink)" stroke-width="2"/>
    <path d="M18 62 L36 92 L54 62 L72 92 L90 62 L102 80" fill="none" stroke="var(--yellow)" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="60" cy="56" rx="42" ry="12" fill="var(--page)" stroke="var(--ink)" stroke-width="2"/>
    <g class="eod-hit" stroke="var(--ink-2)" stroke-width="2" stroke-linecap="round"><line x1="40" y1="30" x2="34" y2="22"/><line x1="60" y1="26" x2="60" y2="16"/><line x1="80" y1="30" x2="86" y2="22"/></g>
  </svg>`;
  stage.before(el);
}
