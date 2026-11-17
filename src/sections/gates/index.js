// Section `gates`: two turnstiles (The Crowd, Lego Review), a queue of brick people, the detective and the chosen guide join the back.
import './gates.css';
import { gates as C } from '../../../content/gates.js';
import { makeScrolly, t } from '../../lib/section.js';
import { svgEl } from '../../lib/brick.js';
import { detective, GUIDES, person, turnstile } from '../../lib/figures.js';

export const id = 'gates';

// Text hierarchy for "Gate 1 is the crowd - does it change ...?": small label (Gate 1), big name (The crowd),
// then the question. Display only: the sentence in content/gates.js is untouched; "is" and the dash are not shown.
const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const tiers = (b) => {
  const m = b.text.match(/^(Gate \d) is (.+?) - (.+)$/);
  return m ? `<p class="kicker">${m[1]}</p><h2>${cap(m[2])}</h2><p class="gate-q">${cap(m[3])}</p>` : t(b, 'h3');
};

export function mount(app) {
  const { sec, stage, start } = makeScrolly(app, { id, steps: [
    t(C.s1, 'h2'), tiers(C.s2), tiers(C.s3),
  ] });

  const W = 448, H = 200, GY = 168; // ground line
  const svg = svgEl('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img',
    'aria-label': 'A queue of brick-built people, with the detective and a guide animal at the back, waiting at two turnstiles. The first is labelled The Crowd and the second Lego Review.' }, stage);
  svgEl('rect', { class: 'ground', x: 0, y: GY, width: W, height: 14, rx: 2 }, svg);
  for (let x = 6; x < W; x += 14) svgEl('rect', { class: 'gstud', x, y: GY + 15, width: 6, height: 2.5 }, svg);

  // turnstiles (nested svgs, 76 units square)
  const TS = 76, tx = [276, 366];
  const turns = [[C.crowd, 0], [C.review, 1]].map(([lab, i]) => {
    const g = svgEl('g', { class: 'turn' }, svg);
    const ts = turnstile(TS); ts.setAttribute('x', tx[i]); ts.setAttribute('y', GY - TS + 6);
    g.appendChild(ts);
    const w = i ? 78 : 66;
    svgEl('rect', { class: 'tag', x: tx[i] + TS / 2 - w / 2, y: 22, width: w, height: 22, rx: 3 }, g);
    svgEl('text', { class: 'gate-lab', x: tx[i] + TS / 2, y: 37 }, g).textContent = lab.text;
    svgEl('line', { class: 'arrow', x1: tx[i] + TS / 2, y1: 46, x2: tx[i] + TS / 2, y2: 66 }, g);
    return g;
  });

  // queue: five people (front is nearest the first gate), then detective, then guide at the back.
  const cols = ['var(--green)', 'var(--red)', 'var(--yellow)', 'var(--blue)', 'var(--orange)'];
  const PH = 56, put = (node, x, h) => { node.setAttribute('x', x); node.setAttribute('y', GY + 4 - h); return node; };
  cols.forEach((c, k) => svg.appendChild(put(person(PH, c), 236 - k * 32, PH)));
  const joiners = [];
  const detG = svgEl('g', { class: 'joiner out' }, svg);
  detG.appendChild(put(detective(62), 58, 62));
  joiners.push(detG);
  const guideG = svgEl('g', { class: 'joiner out' }, svg);
  const drawGuide = (name) => { const probe = GUIDES[name](56), asp = probe.getAttribute('width') / 56, h = Math.min(56, 54 / asp);
    guideG.replaceChildren(put(GUIDES[name](h), 2, h)); };
  drawGuide(GUIDES[window.__guide] ? window.__guide : 'duck');
  joiners.push(guideG);
  document.addEventListener('guide', (e) => { if (GUIDES[e.detail.name]) drawGuide(e.detail.name); });

  start((i) => {
    turns.forEach((g, k) => g.classList.toggle('hi', i === k + 1));
    joiners.forEach((j, k) => setTimeout(() => j.classList.remove('out'), k * 350));
  });
}
