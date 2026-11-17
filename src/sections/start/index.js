// Start screen: a full-screen title card, like the screen before an adventure begins.
// Shows the detective and whichever companion the machine produced.
import './start.css';
import { start as C } from '../../../content/start.js';
import { makeSection, t } from '../../lib/section.js';
import { detective, GUIDES } from '../../lib/figures.js';

export const id = 'start';
export function mount(app) {
  const sec = makeSection(app, { id, html: `<div class="card">
      ${t(C.kicker, 'p', 'kicker')}
      ${t(C.title, 'h2')}
      <div class="party" aria-hidden="true"><span class="det"></span><span class="pal"></span></div>
      <p class="who ph"></p>
      <p class="go ph"><span>${C.go.text}</span> <b>▼</b></p>
      <div class="studs" aria-hidden="true"></div>
    </div>` });
  sec.querySelector('.det').appendChild(detective(150));
  const pal = sec.querySelector('.pal'), who = sec.querySelector('.who');
  const set = (name) => {
    const n = GUIDES[name] ? name : 'duck';
    pal.replaceChildren(GUIDES[n](118)); who.textContent = C.party.text.replace('{name}', n);
  };
  set(window.__guide); document.addEventListener('guide', (e) => set(e.detail.name));
  // the pair hop in when the screen comes into view
  new IntersectionObserver(([e]) => { sec.classList.toggle('in', e.isIntersecting); document.body.classList.toggle('on-start', e.isIntersecting); }, { threshold: 0.45 }).observe(sec);
}
