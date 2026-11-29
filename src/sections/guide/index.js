// Section `guide`: reading text (medium.js guide.paras), the LEGOtron machine that picks a brick-built companion,
// and the trail head: once a companion is chosen the detective and companion stand together on a dark screen
// (#trailhead). The `stage` section calls that screen back at the end of the story.
import './guide.css';
import { guide as G } from '../../../content/medium.js';
import { guide as C, GUIDE_NAMES } from '../../../content/guide.js'; // button / status UI strings only
import { makeSection, t } from '../../lib/section.js';
import { svgEl, brickSide } from '../../lib/brick.js';
import { detective, GUIDES, machine } from '../../lib/figures.js';

export const id = 'guide';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Key phrases get the highlighter stroke (plain-text matches, so the copy itself stays in content/medium.js).
const bold = (s) => s.replace(/(the competition is tough|Pick a companion)/g, '<b>$1</b>');

export function mount(app) {
  const sec = makeSection(app, { id, html: `
    <div class="prose">${G.paras.map((p, i) => t({ ...p, text: bold(p.text) }, 'p', i ? 'g-p' : 'g-lead')).join('')}</div>
    <div class="part machine-part">
      <div class="scene-wrap"><div class="scene-slot"></div></div>
      <div class="controls">
        <button type="button" class="btn drop">${C.drop.text}</button>
        <button type="button" class="btn alt again" disabled>${C.again.text}</button>
      </div>
      <p class="status" role="status" aria-live="polite">${C.idle.text}</p>
    </div>
    <div id="trailhead" class="trailhead" hidden>
      <p class="th-line"><span class="th-a"></span><span class="th-nw"><span class="th-slot th-sign"><span class="th-hang"><span class="th-cord l" aria-hidden="true"></span><span class="th-cord r" aria-hidden="true"></span>
        <span class="marquee"><span class="mq-studs" aria-hidden="true"></span><b class="th-name"></b></span></span></span></span><span class="th-b"></span></p>
      <p class="th-line th-line2"></p>
      <div class="party" role="img" aria-label="The brick-built detective and the companion stand together at the trail head."><span class="det"></span><span class="pal"></span></div>
      <div class="trail" aria-hidden="true"></div>
    </div>` });
  const head = sec.querySelector('#trailhead');
  head.querySelector('.det').appendChild(detective(150));
  const pal = head.querySelector('.pal');
  let headSeen = false;
  new IntersectionObserver(([e]) => {
    headSeen = e.isIntersecting;
    if (e.isIntersecting && !head.classList.contains('in')) setTimeout(() => head.classList.add('dropped'), reduced() ? 0 : 1500);
    if (e.isIntersecting) { cords(); head.classList.add('in'); }
    document.body.classList.toggle('on-start', e.isIntersecting);
  }, { threshold: 0.3 }).observe(head);
  // The name is the hanging sign itself, set into the sentence: "Meet [sign], your detective partner."
  // Its cords run up to the top edge of the dark screen, so it reads as hung from there.
  const sign = head.querySelector('.th-hang'), signName = head.querySelector('.th-name');
  const [beforeName, rest] = G.trailhead.text.split('{NAME}');
  const [afterName, line2] = rest.split(/<br\s*\/?>/);
  head.querySelector('.th-a').textContent = beforeName;
  // keep the comma glued to the sign so it never wraps onto its own line
  const comma = afterName.match(/^[,.;:]/);
  if (comma) head.querySelector('.th-slot').insertAdjacentHTML('afterend', `<span class="th-comma">${comma[0]}</span>`);
  head.querySelector('.th-b').textContent = comma ? afterName.slice(1) : afterName;
  head.querySelector('.th-line2').textContent = line2 || '';
  const cords = () => {   // cord length = from the sign's top up to the top of the dark screen
    const h = head.getBoundingClientRect().top, m = head.querySelector('.th-slot').getBoundingClientRect().top;   // the slot never moves, unlike the dropping sign
    head.style.setProperty('--cord', Math.max(20, m - h) + 'px');
  };
  addEventListener('resize', cords);
  const nameOf = (n) => G.names[n] || G.names.duck;
  const showTrail = (name) => {
    pal.replaceChildren(GUIDES[name] ? GUIDES[name](118) : GUIDES.duck(118));
    signName.textContent = nameOf(name);
    head.hidden = false; cords();
    // a new companion: the sign drops in again next time the screen comes into view
    head.classList.remove('in'); head.classList.remove('dropped');
    if (headSeen) requestAnimationFrame(() => requestAnimationFrame(() => {
      head.classList.add('in'); setTimeout(() => head.classList.add('dropped'), reduced() ? 0 : 1500);
    }));
  };
  // Hover (or tap) swings the hanging sign like a sign on two cords; the swing dies away.
  const swing = () => {
    if (reduced() || !head.classList.contains('dropped') || sign.getAnimations().length) return;
    sign.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-3.6deg)' }, { transform: 'rotate(2.4deg)' },
      { transform: 'rotate(-1.4deg)' }, { transform: 'rotate(.6deg)' }, { transform: 'rotate(0)' }], { duration: 1900, easing: 'ease-in-out' });
  };
  sign.addEventListener('pointerenter', swing);
  sign.addEventListener('click', swing);

  // ---------- machine scene (viewBox 300 x 130, ground at y 116) ----------
  const svg = svgEl('svg', { class: 'scene', viewBox: '0 0 310 130', role: 'img', 'aria-label': 'A brick-built machine with a hopper on top and a chute on the side. One brick waits on the ground beside it.' }, null);
  sec.querySelector('.scene-slot').appendChild(svg);
  svgEl('rect', { class: 'ground', x: 0, y: 116, width: 310, height: 8, rx: 2 }, svg);
  const mach = machine(110, G.machine); mach.setAttribute('x', 70); mach.setAttribute('y', 8);
  svg.appendChild(mach);
  const shake = mach.querySelector('.m-shake');
  const mouth = [70 + 54, 8 + 8], start = [22, 104];
  const brickOuter = svgEl('g', { transform: `translate(${start[0]} ${start[1]})` }, svg);
  const brickG = svgEl('g', {}, brickOuter);
  brickSide(brickG, 0, 0, 14, 12, 'var(--red)', 1);
  const animalHost = svgEl('g', {}, svg);

  const status = sec.querySelector('.status'), drop = sec.querySelector('.drop'), again = sec.querySelector('.again');
  let busy = false, current = null;

  const setChoice = (name) => {
    current = name; window.__guide = name; showTrail(name);
    document.dispatchEvent(new CustomEvent('guide', { detail: { name } }));
    status.textContent = '';
  };
  const placeAnimal = (name) => {
    animalHost.replaceChildren();
    const a = GUIDES[name](68);
    a.setAttribute('x', 196); a.setAttribute('y', 116 - 68);
    animalHost.appendChild(a);
  };
  if (window.__guide && GUIDES[window.__guide]) showTrail(window.__guide);

  async function run() {
    if (busy) return;
    busy = true; drop.disabled = true; again.disabled = true;
    let name; do { name = GUIDE_NAMES[Math.floor(Math.random() * GUIDE_NAMES.length)]; } while (name === current && GUIDE_NAMES.length > 1);
    animalHost.replaceChildren();
    const dx = mouth[0] - 7 - start[0], dy = mouth[1] - start[1];
    brickG.style.opacity = 1;
    if (reduced()) {
      brickG.style.opacity = 0; placeAnimal(name); setChoice(name);
    } else {
      status.textContent = '';
      await brickG.animate([
        { transform: 'translate(0,0)' },
        { transform: `translate(${dx * 0.3}px,${dy - 24}px)`, offset: 0.55 },
        { transform: `translate(${dx}px,${dy - 6}px)`, offset: 0.8 },
        { transform: `translate(${dx}px,${dy + 16}px)`, opacity: 0 },
      ], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' }).finished;
      await shake.animate([
        { transform: 'translate(0,0)' }, { transform: 'translate(-2px,1px)' }, { transform: 'translate(2px,-1px)' },
        { transform: 'translate(-2px,0)' }, { transform: 'translate(2px,1px)' }, { transform: 'translate(0,0)' },
      ], { duration: 650 }).finished;
      placeAnimal(name);
      animalHost.animate([
        { transform: 'translate(-34px,-8px) scale(.6)', opacity: 0, transformOrigin: '196px 116px' },
        { transform: 'translate(0,-12px) scale(1)', opacity: 1, offset: 0.6, transformOrigin: '196px 116px' },
        { transform: 'translate(0,0) scale(1)', opacity: 1, transformOrigin: '196px 116px' },
      ], { duration: 650, easing: 'ease-out' });
      setChoice(name);
    }
    busy = false; again.disabled = false; again.focus({ preventScroll: true });
  }
  drop.addEventListener('click', run);
  again.addEventListener('click', async () => {
    if (busy) return;
    brickG.getAnimations().forEach((a) => a.cancel());
    await run();
  });
}
