// Funnel slot. Tina is prototyping the cascade separately (see prototypes/); this holds her copy
// and a marked space so the story reads end to end.
import './funnel.css';
import { lines, flagIndex, slot } from '../../../content/funnel.js';
import { makeSection } from '../../lib/section.js';
import { notes } from '../intro/index.js';
export const id = 'funnel';
export function mount(app) {
  makeSection(app, { id, html: `<div class="slot ph"><p class="hand">${slot.text}</p></div>
    <div class="prose">${lines.map((l, i) => `<p class="${i === flagIndex ? 'flag' : ''}">${notes(l)}</p>`).join('')}</div>` });
}
