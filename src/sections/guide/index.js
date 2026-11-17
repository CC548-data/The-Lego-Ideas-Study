// Section `guide`: reading text, the LEGOtron machine (pick a random brick-built animal guide), the five-hunch checklist.
import './guide.css';
import { guide as C, GUIDE_NAMES } from '../../../content/guide.js';
import { hypotheses } from '../../../content/story.js';
import { makeSection, t } from '../../lib/section.js';
import { svgEl, brickSide } from '../../lib/brick.js';
import { detective, GUIDES, machine } from '../../lib/figures.js';

export const id = 'guide';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Display-only emphasis on two phrases of Tina's sentence (wording untouched in content/guide.js):
// the yellow underline accent on the first, a colour change on the question.
const EMPH = [['Lego fans are in no shortage of imagination and creativity, the competition is fierce', 'accent'],
  ['are there elements that increase the likelihood of being one of the chosen ones?', 'pop']];
const emph = (html) => EMPH.reduce((h, [phrase, cls]) => h.replace(phrase, `<span class="${cls}">${phrase}</span>`), html);

export function mount(app) {
  const sec = makeSection(app, { id, html: `
    <div class="prose">
      ${emph(t(C.read1, 'p', 'big'))}
      ${t(C.read2, 'p', 'big')}
    </div>
    <div class="part machine-part">
      <div class="says"><span class="detective-slot"></span>${t(C.blendIn, 'p', 'hand')}</div>
      <div class="scene-wrap"><div class="scene-slot"></div></div>
      <div class="how">${t(C.howHead, 'h3')}${t(C.how, 'p')}</div>
      <div class="controls">
        <button type="button" class="btn drop">${C.drop.text}</button>
        <button type="button" class="btn alt again" disabled>${C.again.text}</button>
      </div>
      <p class="status" role="status" aria-live="polite">${C.idle.text}</p>
    </div>
    <div class="part list-part">
      <div class="says"><span class="detective-slot"></span>${t(C.ideas, 'p', 'hand')}</div>
      <ol class="checklist">${hypotheses.map((h) => `<li><span class="dot" aria-hidden="true">${h.n}</span><div><b>${h.title}</b><span>${h.line}</span></div></li>`).join('')}</ol>
      <div class="foot"><span class="detective-slot"></span><span class="guide-slot"></span></div>
    </div>` });
  // Order: the detective's ideas (the five hunches) come first, then "but first we need to blend in" and the machine.
  // The detective and the new guide stand together under the machine.
  const listPart = sec.querySelector('.list-part'), machPart = sec.querySelector('.machine-part');
  sec.insertBefore(listPart, machPart); machPart.appendChild(sec.querySelector('.foot'));
  sec.querySelectorAll('.detective-slot').forEach((n) => n.appendChild(detective(86)));
  const quote = (n) => { n.innerHTML = '&ldquo;' + n.innerHTML + '&rdquo;'; };
  sec.querySelectorAll('.hand').forEach(quote);

  // ---------- machine scene (viewBox 300 x 130, ground at y 116) ----------
  const svg = svgEl('svg', { class: 'scene', viewBox: '0 0 310 130', role: 'img', 'aria-label': 'A brick-built machine with a hopper on top and a chute on the side. One brick waits on the ground beside it.' }, null);
  sec.querySelector('.scene-slot').appendChild(svg);
  svgEl('rect', { class: 'ground', x: 0, y: 116, width: 310, height: 8, rx: 2 }, svg);
  const mach = machine(110, C.machineName.text); mach.setAttribute('x', 70); mach.setAttribute('y', 8);
  svg.appendChild(mach);
  const shake = mach.querySelector('.m-shake');
  const mouth = [70 + 54, 8 + 8], start = [22, 104];
  const brickOuter = svgEl('g', { transform: `translate(${start[0]} ${start[1]})` }, svg);
  const brickG = svgEl('g', {}, brickOuter);
  brickSide(brickG, 0, 0, 14, 12, 'var(--red)', 1);
  const animalHost = svgEl('g', {}, svg);

  const status = sec.querySelector('.status'), drop = sec.querySelector('.drop'), again = sec.querySelector('.again');
  const slot = sec.querySelector('.guide-slot');
  let busy = false, current = null;

  const showFoot = (name) => { slot.replaceChildren(GUIDES[name](78)); };
  const setChoice = (name) => {
    current = name; window.__guide = name; showFoot(name);
    document.dispatchEvent(new CustomEvent('guide', { detail: { name } }));
    status.textContent = C.caption.text.replace('{name}', name);
  };
  const placeAnimal = (name) => {
    animalHost.replaceChildren();
    const a = GUIDES[name](68);
    a.setAttribute('x', 196); a.setAttribute('y', 116 - 68);
    animalHost.appendChild(a);
  };
  showFoot(window.__guide && GUIDES[window.__guide] ? window.__guide : 'duck');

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
