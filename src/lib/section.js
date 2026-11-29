// Shared helpers for story sections.
import { scrolly } from './scrolly.js';

// Render a content block {src, text}. Placeholder copy gets the .ph marker.
export const t = (b, tag = 'p', cls = '') =>
  `<${tag} class="${cls} ${b.src === 'placeholder' ? 'ph' : ''}${b.flag ? ' flag' : ''}">${b.text}</${tag}>`;

// Strip [stage directions] (Tina's working notes, wrapped in <i>[...]</i>) from copy before display.
export const notes = (s) => s.replace(/\s*<i>\s*\[(.+?)\]\s*<\/i>/g, '');

export const pct = (v, d = 1) => Number(v).toFixed(d) + '%';
export const num = (v) => Number(v).toLocaleString('en-AU');

// Build a scrolly section: sticky stage + step cards. `steps` is an array of HTML strings.
// Returns { sec, stage, start(onStep) }. onStep(i) fires when step i reaches mid-viewport.
// `legends` (optional): one string per step. It is the chart key (what one stud / brick / dot stands for),
// shown in light grey under the visual, never inside the insight caption.
export function makeScrolly(app, { id, steps, legends }) {
  const sec = document.createElement('section');
  sec.id = id; sec.className = `sec-${id} scrolly wrap`;
  sec.innerHTML = `<div class="stage"></div>
    <div class="steps">${steps.map((s) => `<div class="step"><div class="card">${s}</div></div>`).join('')}</div>`;
  app.appendChild(sec);
  const stage = sec.querySelector('.stage');
  const key = document.createElement('p'); key.className = 'viz-legend'; stage.appendChild(key);
  const legend = (text) => { key.textContent = text || ''; key.classList.toggle('empty', !text); };
  return { sec, stage, legend, start: (onStep) => scrolly(sec, (i, el) => { if (legends) legend(legends[i]); onStep(i, el); }) };
}

// A plain (non-scrolly) section.
export function makeSection(app, { id, html, cls = '' }) {
  const sec = document.createElement('section');
  sec.id = id; sec.className = `sec-${id} wrap ${cls}`; sec.innerHTML = html;
  app.appendChild(sec);
  return sec;
}

// Two-number comparison used in step cards. a, b are strings; labels default to the two idea types.
export const pair = (a, b, la = 'Original', lb = 'Third-party IP') => `<div class="pair">
  <div class="num">${a}<small><i class="sw" style="background:var(--s1)"></i>${la}</small></div>
  <div class="num">${b}<small><i class="sw" style="background:var(--s2)"></i>${lb}</small></div></div>`;

// Verdict stamp. state: 'yes' | 'no' | 'maybe'. gate: label string. verdict: content block.
export function stamp(state, gate, verdict) {
  const icon = {
    yes: '<path d="M11 23l8 8 15-18" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
    no: '<path d="M13 13l18 18M31 13L13 31" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round"/>',
    maybe: '<path d="M10 24c4-7 8-7 12-2s8 5 12-2" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round"/>',
  }[state];
  const fill = { yes: 'var(--hi)', no: 'var(--plate)', maybe: 'var(--page)' }[state];
  return `<div class="stamp" data-state="${state}"><svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1.5" y="1.5" width="41" height="41" rx="6" fill="${fill}" stroke="var(--ink)" stroke-width="1.5"/>${icon}</svg>
    <div><p class="kicker">${gate}</p><b class="${verdict.src === 'placeholder' ? 'ph' : ''}">${verdict.text}</b></div></div>`;
}

// Attach a hover/tap tooltip to an element.
import { tip } from './tip.js';
export function hover(node, html) {
  const T = tip();
  const text = typeof html === 'function' ? html : () => html;
  node.addEventListener('pointermove', (e) => T.show(text(), e.clientX, e.clientY));
  node.addEventListener('pointerleave', () => T.hide());
}
