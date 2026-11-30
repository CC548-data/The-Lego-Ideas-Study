// Section `gates` (restored from the scroll-driven line-up of b0f88f6 and adapted): four hunches (Pace, Famous name,
// Subject, Staff Pick), each a little brick person in its hunch accent, queue up and walk through both turnstile gates
// as the reader scrolls. Every hypothesis is tested at both gates, so all four go through (nobody is turned away).
// The detective and the chosen companion join the back of the queue and go through too.
// All copy from content/medium.js `gates`. The one body paragraph is split into its three sentences, one per scroll beat.
import './gates.css';
import { gates as C } from '../../../content/medium.js';
import { makeScrolly, t } from '../../lib/section.js';
import { svgEl } from '../../lib/brick.js';
import { person, turnstile, detective, GUIDES } from '../../lib/figures.js';
import { reduced } from '../../lib/state.js';

export const id = 'gates';

// Hunch accents, in the order of C.cards: Pace green, Famous name blue, Subject orange, Staff Pick yellow.
const ACCENTS = ['var(--green)', 'var(--blue)', 'var(--orange)', 'var(--yellow)'];
const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
// "Gate 1 is the crowd - the 10k fans ..." is shown as a small label (Gate 1), a big name (The crowd), then the rest.
const tiers = (text) => {
  const m = text.match(/^(Gate \d) is (.+?) - (.+)$/);
  return m ? `<p class="kicker">${m[1]}</p><h2>${cap(m[2])}</h2><p class="gate-q">${cap(m[3])}</p>` : `<p class="gate-q">${text}</p>`;
};
const bold = (s) => s.replace(/(both gates|the 10k fans|Lego's own team)/g, '<b>$1</b>');

export function mount(app) {
  const parts = C.body.text.split(/(?<=\.)\s+(?=Gate \d)/);          // [hypothesis line, Gate 1 sentence, Gate 2 sentence]
  const cards = [
    `${t(C.kicker, 'p', 'kicker')}<h2 class="g-h">${bold(parts[0])}</h2>`,
    tiers(bold(parts[1] || '')), tiers(bold(parts[2] || '')),
  ];
  const { sec, stage, start } = makeScrolly(app, { id, steps: cards });
  sec.style.setProperty('--acc', 'var(--yellow)');

  const W = 880, H = 226, GY = 196;                                  // ground line
  const svg = svgEl('svg', { class: 'viz', viewBox: `-100 12 1045 ${H - 12}`, role: 'img',
    'aria-label': `Four hunches, ${C.cards.join(', ')}, queue up with the detective and the companion at the back, and each walk through two turnstiles as you scroll: ${C.g1}, then ${C.g2}.` }, stage);
  svgEl('rect', { class: 'ground', x: -96, y: GY, width: 1036, height: 14, rx: 2 }, svg);
  for (let x = -90; x < 936; x += 14) svgEl('rect', { class: 'gstud', x, y: GY + 15, width: 6, height: 2.5 }, svg);

  // turnstiles
  const TS = 76, tx = [230, 560];
  const turns = [C.g1, C.g2].map((lab, i) => {
    const g = svgEl('g', { class: 'turn' }, svg);
    const ts = turnstile(TS); ts.setAttribute('x', tx[i]); ts.setAttribute('y', GY - TS + 6);
    g.appendChild(ts);
    const [a, b] = lab.split(' · '), w = 128;
    svgEl('rect', { class: 'tag', x: tx[i] + TS / 2 - w / 2, y: 18, width: w, height: 38, rx: 3 }, g);
    svgEl('text', { class: 'gate-small', x: tx[i] + TS / 2, y: 32 }, g).textContent = a;
    svgEl('text', { class: 'gate-lab', x: tx[i] + TS / 2, y: 49 }, g).textContent = b || '';
    svgEl('line', { class: 'arrow', x1: tx[i] + TS / 2, y1: 60, x2: tx[i] + TS / 2, y2: 82 }, g);
    return { g, arms: ts.querySelector('.arms') };
  });
  // ---- the line-up: every position is a pure function of the section's scroll progress p (0 to 1), so it plays backwards too.
  const PH = 62, FW = 42;                                            // person height and nominal width
  const STOP1 = tx[0] - FW / 2 + TS / 2 - 26, STOP2 = tx[1] - FW / 2 + TS / 2 - 26;   // standing spots just before each turnstile
  const THRU = 62;                                                   // distance walked through a gate
  const N = C.cards.length + 2;                                      // four hunches, then the detective and the companion
  const QSP = 47, WSP = 44;                                          // spacing in the first queue, and between the gates
  const A = [...Array(N).keys()].map((k) => 0.29 + 0.045 * k);       // when walker k walks into gate 1
  const B = [...Array(N).keys()].map((k) => 0.67 + 0.044 * k);       // ... gate 2
  const ENDX = [232, 186, 140, 94, 46, 0];                           // where they stop after gate 2: first out goes furthest
  const END = (k) => tx[1] + TS + 24 + ENDX[k];
  const WAIT = (k) => STOP2 - 8 - WSP * k;                          // between the gates: first through waits nearest gate 2
  const QUEUE = (k) => STOP1 - 10 - QSP * (k + 1);                  // before gate 1, in order
  const sm = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const lerp = (a, b, f) => a + (b - a) * f;

  const walkers = C.cards.map((name, k) => {
    const g = svgEl('g', { class: 'walker' }, svg);
    const body = person(PH, ACCENTS[k]); body.removeAttribute('role'); body.removeAttribute('aria-label'); body.setAttribute('aria-hidden', 'true');
    body.setAttribute('x', 0); body.setAttribute('y', -PH); g.appendChild(body);
    const lw = name.length * 6.8 + 14, ly = -PH - (k % 2 ? 42 : 20);          // names alternate in height so neighbours never touch
    svgEl('rect', { class: 'tagbg', x: FW / 2 - lw / 2, y: ly - 13, width: lw, height: 19, rx: 3, style: `fill:${ACCENTS[k]}` }, g);
    svgEl('text', { class: 'wname', x: FW / 2, y: ly + 1, 'text-anchor': 'middle' }, g).textContent = name;
    return { g };
  });
  // the detective and the companion join the back of the queue (no name tags)
  const detW = svgEl('g', { class: 'walker' }, svg);
  const det = detective(PH); det.setAttribute('x', 0); det.setAttribute('y', -PH); det.setAttribute('aria-hidden', 'true'); detW.appendChild(det);
  walkers.push({ g: detW });
  const palW = svgEl('g', { class: 'walker' }, svg); walkers.push({ g: palW });
  const drawGuide = (name) => {
    const probe = GUIDES[name](PH), asp = probe.getAttribute('width') / PH, h = Math.min(PH * 0.8, 40 / asp);
    const node = GUIDES[name](h); node.setAttribute('x', 4); node.setAttribute('y', -h); node.setAttribute('aria-hidden', 'true');
    palW.replaceChildren(node);
  };
  drawGuide(GUIDES[window.__guide] ? window.__guide : 'duck');
  document.addEventListener('guide', (e) => { if (GUIDES[e.detail.name]) { drawGuide(e.detail.name); draw(); } });
  const pose = (k, p) => {
    const bob = (x) => Math.sin(x / 5) * 1.2;
    // walking up to gate 1 (the queue shuffles forward as the person ahead goes through)
    let x = lerp(QUEUE(k), STOP1, sm((p - (A[k] - 0.045)) / 0.045));
    if (p >= A[k]) x = STOP1 + sm((p - A[k]) / 0.04) * THRU;                                       // through gate 1
    if (p >= A[k] + 0.04) x = lerp(STOP1 + THRU, WAIT(k), sm((p - A[k] - 0.04) / 0.07));           // on to the waiting spot
    if (p >= B[k] - 0.044) x = lerp(WAIT(k), STOP2, sm((p - (B[k] - 0.044)) / 0.044));               // up to gate 2
    if (p >= B[k]) x = STOP2 + sm((p - B[k]) / 0.04) * THRU;                                       // through gate 2
    if (p >= B[k] + 0.04) x = lerp(STOP2 + THRU, END(k), sm((p - B[k] - 0.04) / 0.07));           // and out the far side
    return { x, y: bob(x) };
  };
  let prog = 0;
  // phones: the scene is drawn about 1.9x wider than the screen (so the walkers and labels are readable)
  // and pans across as you scroll: the queue at Gate 1, the stretch between the gates, then past Gate 2
  const ZOOM = 1.9;
  // the camera follows the middle of the walking group, so nobody gets cut off at the screen edge
  const pan = (p) => {
    if (innerWidth >= 900) { svg.style.width = ''; svg.style.maxWidth = ''; svg.style.transform = ''; return; }
    const w = stage.clientWidth, k = w * ZOOM / 1045;
    svg.style.width = (w * ZOOM) + 'px'; svg.style.maxWidth = 'none';
    const xs = walkers.map((_, j) => pose(j, p).x).sort((a, b) => a - b);
    const mid = xs[Math.floor(xs.length / 2)] + 14;                   // centre on the middle of the group (+14: half a walker)
    let tx = w / 2 - (mid + 100) * k;
    tx = Math.min(tx, w - 10 - (xs[xs.length - 1] + 28 + 100) * k);   // but always keep the leader on screen
    tx = Math.max(w - w * ZOOM, Math.min(0, tx));
    svg.style.transform = `translateX(${tx.toFixed(1)}px)`;
  };
  function draw() {
    const p = prog;
    pan(p);
    walkers.forEach((w, k) => { const o = pose(k, p); w.g.setAttribute('transform', `translate(${o.x.toFixed(1)} ${(GY + 4 + o.y).toFixed(1)})`); });
    // each turnstile turns a third of a turn for every person it lets through
    const turn = (ts) => ts.reduce((d, t0) => d + 120 * sm((p - t0) / 0.04), 0);
    turns[0].arms.style.transform = `rotate(${turn(A)}deg)`;
    turns[1].arms.style.transform = `rotate(${turn(B)}deg)`;
  }
  // Tie the action to the words: gate 1 starts working when the "Gate 1" text arrives, gate 2 when "Gate 2" arrives.
  // Scroll progress is remapped so those moments land on 0.30 and 0.69 of the timeline.
  const stepEls = [...sec.querySelectorAll('.step')];
  const arriveAt = (el, secTop, span) => {                 // scroll progress at which a step's text reaches the trigger line
    const phone = innerWidth < 900, r = el.getBoundingClientRect(), kids = [...(el.querySelector('.card') || el).children];
    const hText = kids.length ? kids[kids.length - 1].getBoundingClientRect().bottom - kids[0].getBoundingClientRect().top : 0;
    const textTop = r.top + scrollY + (phone ? 0 : (r.height - hText) / 2);
    return Math.max(0.05, Math.min(0.95, (textTop - innerHeight * (phone ? 0.92 : 0.62) - secTop) / span));
  };
  const svgEl0 = stage.querySelector('svg.viz');
  const placeCards = () => {                               // park the copy just below the line-up on desktop
    if (innerWidth < 900) { sec.style.removeProperty('--gcard'); return; }
    // centre the line-up + copy block on the screen: equal space above the scene and below the tallest beat's copy
    const gap = Math.max(20, innerHeight * 0.035);
    const cardH = Math.max(...[...sec.querySelectorAll('.step>.card')].map((c) => {
      const k = [...c.children]; return k.length ? k[k.length - 1].getBoundingClientRect().bottom - k[0].getBoundingClientRect().top : 0; }));
    const svgH = svgEl0.getBoundingClientRect().height;
    const top = Math.max(innerHeight * 0.05, (innerHeight - svgH - gap - cardH) / 2);
    sec.style.setProperty('--gtop', Math.round(top) + 'px');
    const sr = svgEl0.getBoundingClientRect(), st = stage.getBoundingClientRect();
    sec.style.setProperty('--gcard', Math.round(sr.bottom - st.top + gap) + 'px');
  };
  addEventListener('resize', placeCards); placeCards(); setTimeout(placeCards, 300); document.fonts && document.fonts.ready.then(placeCards);
  const onScroll = () => {
    if (reduced()) { if (prog !== 1) { prog = 1; draw(); } return; }
    const r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight), secTop = r.top + scrollY;
    const raw = Math.max(0, Math.min(1, -r.top / span));
    const p1 = arriveAt(stepEls[1], secTop, span), p2 = Math.max(p1 + 0.05, arriveAt(stepEls[2], secTop, span));
    const seg = (x, x0, x1, y0, y1) => y0 + (y1 - y0) * (x - x0) / Math.max(1e-6, x1 - x0);
    const p = raw < p1 ? seg(raw, 0, p1, 0, 0.29) : raw < p2 ? seg(raw, p1, p2, 0.29, 0.69) : seg(Math.min(raw, p2 + (1 - p2) * 0.55), p2, p2 + (1 - p2) * 0.55, 0.69, 1.02);
    const q = Math.min(1, p);
    if (Math.abs(q - prog) > 0.0005 || raw === 0 || raw === 1) { prog = q; draw(); }
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  onScroll(); draw();

  start((i) => { turns.forEach((tn, k) => tn.g.classList.toggle('hi', i === k + 1)); });
}
