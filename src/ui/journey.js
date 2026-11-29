// The journey: the detective and the guide animal walk a trail along the bottom of the screen,
// from the machine to the close, moving with the scroll from one section to the next.
// Each stop on the trail is a section; hunch stops show their two gate verdicts once passed.
import './journey.css';
import { detective, GUIDES } from '../lib/figures.js';
import { stops as STOPS } from '../../content/journey.js';

const ICON = { yes: '✓', no: '✕', maybe: '~' };

export function journey() {
  const pts = STOPS.map((s) => ({ ...s, el: document.getElementById(s.id) })).filter((s) => s.el);
  if (pts.length < 2) return;
  const bar = document.createElement('nav'); bar.id = 'journey'; bar.setAttribute('aria-label', 'The journey');
  bar.innerHTML = `<div class="trail"><div class="done"></div>${pts.map((s, i) => `<a class="stop" href="#${s.id}" data-i="${i}" style="left:${(i / (pts.length - 1)) * 100}%" title="${s.label}"><i></i><b>${s.label}</b><span class="short">${s.short}</span><em></em></a>`).join('')}
    <div class="duo" aria-hidden="true"><span class="who det"></span><span class="who pal"></span></div></div>`;
  document.body.appendChild(bar);
  document.body.classList.add('has-journey');
  const duo = bar.querySelector('.duo'), done = bar.querySelector('.done'), links = [...bar.querySelectorAll('.stop')];
  duo.querySelector('.det').appendChild(detective(86));
  const pal = duo.querySelector('.pal');
  // The companion joins the trail only once the machine has produced one; until then the detective walks alone.
  const setPal = (name) => {
    pal.innerHTML = '';
    if (!GUIDES[name]) { pal.hidden = true; return; }
    pal.appendChild(GUIDES[name](46)); pal.hidden = false;
    pal.classList.remove('joined'); void pal.offsetWidth; pal.classList.add('joined');
  };
  setPal(window.__guide); document.addEventListener('guide', (e) => setPal(e.detail.name));
  links.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); pts[+a.dataset.i].el.scrollIntoView({ behavior: 'smooth' }); }));

  let lastY = scrollY, walkT = 0, ticking = false;
  const update = () => {
    ticking = false;
    const mid = scrollY + innerHeight * 0.5;
    const tops = pts.map((s) => s.el.getBoundingClientRect().top + scrollY);
    const end = pts[pts.length - 1].el.getBoundingClientRect().bottom + scrollY;
    // progress along the trail: even spacing between stops, linear within a section
    let p = 0;
    for (let i = 0; i < pts.length - 1; i++) if (mid >= tops[i]) p = i + Math.min(1, (mid - tops[i]) / Math.max(1, tops[i + 1] - tops[i]));
    if (mid >= tops[pts.length - 1]) p = pts.length - 1;
    const frac = p / (pts.length - 1);
    bar.classList.toggle('on', mid >= tops[0] + innerHeight * 0.35 && scrollY < end);
    duo.style.left = frac * 100 + '%'; done.style.width = frac * 100 + '%';
    const cur = Math.floor(p + 0.001);
    links.forEach((a, i) => {
      a.classList.toggle('cur', i === cur); a.classList.toggle('past', i < cur);
      const v = (pts[i].el.dataset.verdict || '').split(',');
      a.querySelector('em').textContent = i < cur && v.length === 2 ? v.map((x) => ICON[x] || '').join(' ') : '';
    });
    // walking: bob while the page is moving, face the way we are going
    const dy = scrollY - lastY; lastY = scrollY;
    if (Math.abs(dy) > 0.5) {
      duo.classList.add('walking'); duo.classList.toggle('back', dy < 0);
      clearTimeout(walkT); walkT = setTimeout(() => duo.classList.remove('walking'), 220);
    }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); update();
}
