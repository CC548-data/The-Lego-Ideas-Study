import { hero } from '../../../content/story.js';
import { makeSection, t } from '../../lib/section.js';
export const id = 'hero';
export function mount(app) {
  makeSection(app, { id, cls: 'hero', html: `${t(hero.title, 'h1')}${t(hero.sub, 'p', 'sub')}<p class="hand">scroll ↓</p>` });
}
