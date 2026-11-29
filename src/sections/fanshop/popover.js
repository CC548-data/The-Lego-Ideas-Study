// In-place "How the ideas were sorted" popover, shared by the fan shop and Hunch 3 (subject).
// The link never jumps down the page: it opens the five sorting bullets right beside the copy. Escape, the close
// button and a click outside all close it, and focus goes back to the link.
import './popover.css';

// The five bullets, copied from src/sections/methods/index.js (SORTING.bullets).
const BULLETS = [
  '25 subject categories, grouped into the eight groups used in Hunch 3.',
  "I trained a model on ideas I labelled by hand. It reads each idea's title (and the page tags for expired ideas), plus scores from a keyword list of franchise names and subject words.",
  'Rules on top of the model. For example, a franchise with both a book and a screen version counts as screen-inspired if a film or show came out up to 18 months before the idea (or 6 months after).',
  'Low-confidence picks were flagged for a human check, and a human label always wins over the model.',
  "Famous name and original come from the idea's own page, not the model. Franchise counts on the favourite-IP screen come from title matches, checked by hand.",
];
let uid = 0;

// Turn every <a href="#methods-sorting"> inside `host` into a button that opens the popover. `host` should be
// the copy block the link sits in; the popover opens under it.
export function sortingPopover(host) {
  const a = host.querySelector('a[href="#methods-sorting"]');
  if (!a) return;
  const id = 'sort-pop-' + (++uid);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'pop-link'; btn.innerHTML = a.innerHTML;
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id);
  a.replaceWith(btn);
  const pop = document.createElement('div');
  pop.id = id; pop.className = 'sort-pop'; pop.hidden = true; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'How the ideas were sorted');
  pop.innerHTML = `<p class="sp-h">How the ideas were sorted</p><ul>${BULLETS.map((b) => `<li>${b}</li>`).join('')}</ul><button type="button" class="sp-x">Close</button>`;
  host.style.position = host.style.position || 'relative';
  host.appendChild(pop);
  const set = (on) => {
    pop.hidden = !on; btn.setAttribute('aria-expanded', on);
    pop.classList.remove('up');
    if (on) { const r = pop.getBoundingClientRect(); if (r.bottom > innerHeight - 70 && host.getBoundingClientRect().top > r.height + 20) pop.classList.add('up'); }
    if (on) pop.querySelector('.sp-x').focus({ preventScroll: true });
  };
  btn.addEventListener('click', (e) => { e.stopPropagation(); set(pop.hidden); });
  pop.querySelector('.sp-x').addEventListener('click', () => { set(false); btn.focus({ preventScroll: true }); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) { set(false); btn.focus({ preventScroll: true }); } });
  document.addEventListener('click', (e) => { if (!pop.hidden && !pop.contains(e.target)) set(false); });
}

// Wrap the key numbers in <b> (copy hierarchy). Leaves tags alone.
export const boldNums = (html) => html.replace(/(<[^>]+>)|(\d(?:[\d,]*\d)?(?:\.\d+)?%?(?: times)?)/g, (m, tag, n) => (tag ? tag : `<b>${n}</b>`));
