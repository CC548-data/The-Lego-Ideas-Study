// "How I did this": collapsible sections (<details>): the labelled rows, how the ideas were sorted (#methods-sorting),
// the extra findings (#extra-findings, rendered from docs/extra-findings.md) and the sources.
import './methods.css';
import { methods as C } from '../../../content/methods.js';
import extraMd from '../../../docs/extra-findings.md?raw';
import { makeSection, t } from '../../lib/section.js';

export const id = 'methods';

// Copy for "How the ideas were sorted": the five bullets from docs/BUILD_MEDIUM.md (methods spec), 29 Nov 2026.
// TODO: move into content/methods.js (src 'new') so all copy lives in content/.
const SORTING = {
  title: { src: 'new', text: 'How the ideas were sorted' },
  bullets: [
    '25 subject categories, grouped into the eight groups used in Hunch 3.',
    "I trained a model on ideas I labelled by hand. It reads each idea's title (and the page tags for expired ideas), plus scores from a keyword list of franchise names and subject words.",
    'Rules on top of the model. For example, a franchise with both a book and a screen version counts as screen-inspired if a film or show came out up to 18 months before the idea (or 6 months after).',
    'Low-confidence picks were flagged for a human check, and a human label always wins over the model.',
    "Famous name and original come from the idea's own page, not the model. Franchise counts on the favourite-IP screen come from title matches, checked by hand.",
  ],
};
const EXTRA_TITLE = { src: 'new', text: 'Extra findings' };

// ---- tiny markdown to HTML: headings, paragraphs, lists (one nested level), tables, rules, bold, italic, inline code ----
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) => esc(s)
  .replace(/\\\*/g, '&#42;')
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>');
export function md(src, headingOffset = 1) {
  const lines = src.replace(/\r/g, '').split('\n'), out = [];
  let i = 0;
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{1,6})\s+(.*)$/))) { const n = Math.min(6, m[1].length + headingOffset); out.push(`<h${n}>${inline(m[2])}</h${n}>`); i++; continue; }
    if (/^-{3,}\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (l.trim().startsWith('|') && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1] || '')) {
      const head = cells(l); i += 2; const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]));
      out.push(`<div class="tbl"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, k) => (k ? `<td>${inline(c)}</td>` : `<th scope="row">${inline(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^\s*[-*]\s+/.test(l)) {
      const items = [];
      while (i < lines.length && (/^\s*[-*]\s+/.test(lines[i]) || (/^\s+\S/.test(lines[i]) && items.length))) {
        const ln = lines[i], mm = ln.match(/^(\s*)[-*]\s+(.*)$/);
        if (mm && mm[1].length >= 2 && items.length) items[items.length - 1].sub.push(mm[2]);
        else if (mm) items.push({ t: mm[2], sub: [] });
        else items[items.length - 1].t += ' ' + ln.trim();
        i++;
      }
      out.push(`<ul>${items.map((it) => `<li>${inline(it.t)}${it.sub.length ? `<ul>${it.sub.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ul>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|-{3,}\s*$|\s*[-*]\s+)/.test(lines[i]) && !lines[i].trim().startsWith('|')) para.push(lines[i++].trim());
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}

const section = (id, title, body, open) => `<details class="msec"${id ? ` id="${id}"` : ''}${open ? ' open' : ''}>
  <summary><h3 class="${title.src === 'placeholder' ? 'ph' : ''}">${title.text}</h3></summary><div class="mbody">${body}</div></details>`;

export function mount(app) {
  const rows = C.rows.map((r) => `<div class="row"><dt>${r.label}</dt><dd>${t(r, 'span')}</dd></div>`).join('');
  const links = C.sources.map(([name, url]) => `<li><a href="${url}" target="_blank" rel="noopener">${name}</a></li>`).join('');
  // the first heading of the markdown ("Extra findings: the cutting room floor") is the section's own title, so drop it
  const extraBody = md(extraMd.replace(/^#\s+.*\n/, ''), 1);
  const sec = makeSection(app, { id, html: `<div class="inner">
    <details class="msec" open><summary>${t(C.title, 'h2')}</summary><div class="mbody"><dl>${rows}</dl></div></details>
    ${section('methods-sorting', SORTING.title, `<ul>${SORTING.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`)}
    ${section('extra-findings', EXTRA_TITLE, `<div class="md">${extraBody}</div>`)}
    ${section('', C.sourcesTitle, `<ul>${links}</ul>`, true)}
    ${t(C.disclaimer, 'p', 'disclaimer')}
  </div>` });

  // Open the <details> that a link or the address points at, then bring it into view.
  const ids = ['methods-sorting', 'extra-findings'];
  const openFor = (hash, scroll) => {
    const el = hash && ids.includes(hash.slice(1)) ? sec.querySelector(hash) : null;
    if (!el) return false;
    el.open = true;
    if (scroll) requestAnimationFrame(() => el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
    return true;
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && ids.includes(a.getAttribute('href').slice(1))) openFor(a.getAttribute('href'), false);
  });
  addEventListener('hashchange', () => openFor(location.hash, true));
  openFor(location.hash, true);
}
