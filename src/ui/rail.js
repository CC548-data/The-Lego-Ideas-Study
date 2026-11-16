// Hunch tracker: five numbered tiles on the left edge while the hypotheses are on screen.
// The current hunch is highlighted; passed hunches show their two gate verdicts.
import './rail.css';
const ICON = { yes: '✓', no: '✕', maybe: '~' };
export function rail() {
  const secs = [...document.querySelectorAll('section[data-hunch]')].sort((a, b) => a.dataset.hunch - b.dataset.hunch);
  if (!secs.length) return;
  const el = document.createElement('nav'); el.id = 'rail'; el.setAttribute('aria-label', 'Hunches');
  el.innerHTML = secs.map((s) => `<a href="#${s.id}" data-n="${s.dataset.hunch}" title="Hunch ${s.dataset.hunch}"><i>${s.dataset.hunch}</i><span></span></a>`).join('');
  document.body.appendChild(el);
  const links = [...el.querySelectorAll('a')];
  links.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); document.getElementById(a.getAttribute('href').slice(1)).scrollIntoView({ behavior: 'smooth' }); }));
  const update = () => {
    const mid = innerHeight / 2; let cur = -1, inside = false;
    secs.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= mid) cur = i; if (r.top <= mid && r.bottom >= mid) inside = true; });
    el.classList.toggle('on', inside);
    links.forEach((a, i) => {
      a.classList.toggle('cur', i === cur); a.classList.toggle('done', i < cur);
      const v = (secs[i].dataset.verdict || '').split(',');
      a.querySelector('span').textContent = i < cur && v.length === 2 ? v.map((x) => ICON[x] || '').join(' ') : '';
    });
  };
  addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
}
