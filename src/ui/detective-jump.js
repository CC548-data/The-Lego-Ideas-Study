// The detective jumps down from the title screen and comes along with the reader.
// - On the title screen the big detective stands by the shelf.
// - Once the reader scrolls a little way down, he hops out of the picture: a small detective jumps in an arc
//   from where the big one stood down to the bottom-left corner, where the journey trail starts.
// - He bobs along there while the reader scrolls (intro, rules, funnel), and hands over to the journey trail's
//   own detective as soon as the trail appears (same spot, same size), so there is never two of him.
// - Scrolling back up to the title reverses it: he jumps back onto the shelf.
// Self-starting: main.js only imports this file.
import { detective } from '../lib/figures.js';
import { reduced } from '../lib/state.js';

const SIZE = 86;                       // same as the journey trail's detective
const css = `
#djump{position:fixed;left:clamp(34px,6vw,90px);bottom:24px;z-index:36;line-height:0;pointer-events:none;opacity:0;transform:translateX(-50%)}
#djump.on{opacity:1}
#djump.jump{animation:djump .75s cubic-bezier(.3,.6,.4,1) both}
#djump.walking .bob{animation:djbob .36s ease-in-out infinite}
#djump .bob{display:block}
#djump.back .bob svg{transform:scaleX(-1)}
@keyframes djump{
  0%{transform:translate(calc(-50% + var(--dx)),var(--dy)) scale(var(--s0));opacity:1}
  45%{transform:translate(calc(-50% + var(--dx) * .45),calc(var(--dy) * .45 - 90px)) scale(calc((var(--s0) + 1) / 2)) rotate(-8deg)}
  82%{transform:translate(-50%,6px) scale(1.04,.94)}
  100%{transform:translate(-50%,0) scale(1)}
}
@keyframes djbob{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-4px) rotate(-4deg)}75%{transform:translateY(-4px) rotate(4deg)}}
#hero .hero-det{transition:opacity .25s,transform .35s}
@media (max-width:899px){#djump .bob svg{width:42px;height:56px}}
#hero.det-gone .hero-det{opacity:0!important;transform:translateY(-30px)!important;animation:none!important}
@media (prefers-reduced-motion:reduce){#djump.jump{animation:none}#djump.walking .bob{animation:none}}
`;

function init() {
  const hero = document.getElementById('hero');
  const heroDet = hero && hero.querySelector('.hero-det');
  if (!hero || !heroDet) return;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'djump'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<span class="bob"></span>';
  const fig = detective(SIZE); fig.removeAttribute('role'); fig.removeAttribute('aria-label');
  box.querySelector('.bob').appendChild(fig);
  document.body.appendChild(box);

  let out = false, lastY = scrollY, walkT = 0, ticking = false;
  const trailOn = () => { const j = document.getElementById('journey'); return !!(j && j.classList.contains('on')); };

  // Jump from the big detective's spot on screen down to the corner.
  function jumpOut() {
    const a = heroDet.getBoundingClientRect();
    box.classList.add('on'); box.classList.remove('jump');
    const b = box.getBoundingClientRect();
    const dx = (a.left + a.width / 2) - (b.left + b.width / 2), dy = a.bottom - b.bottom;
    box.style.setProperty('--dx', dx.toFixed(0) + 'px'); box.style.setProperty('--dy', dy.toFixed(0) + 'px');
    box.style.setProperty('--s0', Math.max(1, a.height / b.height).toFixed(2));
    void box.offsetWidth;
    if (!reduced()) box.classList.add('jump');
    hero.classList.add('det-gone');
  }
  function jumpBack() {
    box.classList.remove('on', 'jump');
    hero.classList.remove('det-gone');
  }

  const update = () => {
    ticking = false;
    const dy = scrollY - lastY; lastY = scrollY;
    const r = hero.getBoundingClientRect();
    const past = r.top < -innerHeight * 0.18;             // the reader has started scrolling away from the title
    if (past && !out) { out = true; jumpOut(); }
    else if (!past && out) { out = false; jumpBack(); }
    // the journey trail takes over from here (its detective stands on the same spot)
    box.style.visibility = out && !trailOn() ? 'visible' : 'hidden';
    if (Math.abs(dy) > 0.5 && out) {
      box.classList.add('walking'); box.classList.toggle('back', dy < 0);
      clearTimeout(walkT); walkT = setTimeout(() => box.classList.remove('walking'), 220);
    }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
  update();
}
setTimeout(init, 50);
