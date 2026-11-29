// The chosen companion walks alongside the reader, fixed at the right edge of the viewport.
// - Appears only after a companion is chosen AND the reader has scrolled past the dark trailhead.
// - Hides over the trailhead, the stage and the curtains (those screens draw the companion themselves),
//   on phones (the journey trail shows it there) and whenever the right margin is too narrow to hold it
//   without touching text or controls.
// - Bobs while the page is moving, and turns round when the reader scrolls back up.
// Self-starting: main.js only imports this file.
import { GUIDES } from '../lib/figures.js';

const FIG = 38;                       // figure height in px
const BOTTOM = 104;                   // clear of the journey trail
const HIDE_OVER = ['trailhead', 'stage', 'curtains'];
const css = `
#cfollow{position:fixed;right:6px;bottom:${BOTTOM}px;z-index:34;line-height:0;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .35s,transform .35s}
#cfollow.on{opacity:1;transform:none}
#cfollow svg{display:block;overflow:visible;transition:transform .2s}
#cfollow.back svg{transform:scaleX(-1)}
#cfollow.walking .bob{animation:cfbob .34s ease-in-out infinite}
.cf-shadow{position:absolute;left:10%;right:10%;bottom:-3px;height:4px;border-radius:50%;background:color-mix(in srgb,var(--ink) 18%,transparent)}
@keyframes cfbob{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-4px) rotate(-5deg)}75%{transform:translateY(-4px) rotate(5deg)}}
@media (prefers-reduced-motion:reduce){#cfollow.walking .bob{animation:none}}
@media (max-width:899px){#cfollow{display:none}}
`;

function init() {
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'cfollow'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<span class="bob" style="display:block"></span><i class="cf-shadow"></i>';
  document.body.appendChild(box);
  const bob = box.querySelector('.bob');
  let name = null, lastY = scrollY, walkT = 0, ticking = false;

  const set = (n) => {
    if (!GUIDES[n]) return;
    name = n; bob.replaceChildren(GUIDES[n](FIG));
    const s = bob.firstChild, w = +s.getAttribute('width'), h = +s.getAttribute('height');
    if (w > FIG) { s.setAttribute('width', FIG); s.setAttribute('height', +(FIG * h / w).toFixed(1)); }
    s.removeAttribute('role'); s.removeAttribute('aria-label');
    req();
  };
  // Right margin of the page content (sections are centred, max 1320px, with fluid side padding).
  const margin = () => {
    const pad = Math.min(56, Math.max(20, innerWidth * 0.04));
    return Math.max(0, (innerWidth - Math.min(1320, innerWidth)) / 2) + pad;
  };
  const update = () => {
    ticking = false;
    const dy = scrollY - lastY; lastY = scrollY;
    if (Math.abs(dy) > 0.5) {
      box.classList.add('walking'); box.classList.toggle('back', dy < 0);
      clearTimeout(walkT); walkT = setTimeout(() => box.classList.remove('walking'), 220);
    }
    let show = !!name && innerWidth >= 900 && margin() >= box.getBoundingClientRect().width + 6 + 2;
    if (show) {
      const head = document.getElementById('trailhead');
      if (!head || head.hidden || head.getBoundingClientRect().bottom > innerHeight * 0.55) show = false;   // not past the trailhead yet
      const top = innerHeight - BOTTOM - FIG, bot = innerHeight - BOTTOM;                                      // where the figure stands
      for (const id of HIDE_OVER) {
        const el = document.getElementById(id); if (!el || el.hidden) continue;
        const r = el.getBoundingClientRect();
        if (r.top < bot && r.bottom > top) show = false;
      }
    }
    box.classList.toggle('on', show);
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
  document.addEventListener('guide', (e) => set(e.detail && e.detail.name));
  if (window.__guide) set(window.__guide);
  update();
}
setTimeout(init, 0);
