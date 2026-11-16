// "How I did this": short labelled rows, sources, disclaimer.
import './methods.css';
import { methods as C } from '../../../content/methods.js';
import { makeSection, t } from '../../lib/section.js';

export const id = 'methods';

export function mount(app) {
  const rows = C.rows.map((r) => `<div class="row"><dt>${r.label}</dt><dd>${t(r, 'span')}</dd></div>`).join('');
  const links = C.sources.map(([name, url]) => `<li><a href="${url}" target="_blank" rel="noopener">${name}</a></li>`).join('');
  makeSection(app, { id, html: `<div class="inner">
    ${t(C.title, 'h2')}
    <dl>${rows}</dl>
    ${t(C.sourcesTitle, 'h3')}
    <ul>${links}</ul>
    ${t(C.disclaimer, 'p', 'disclaimer')}
  </div>` });
}
