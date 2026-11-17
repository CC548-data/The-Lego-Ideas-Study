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
    'aria-label': 'A line of brick-built people, with the detective and a guide animal at the back, walks through two turnstiles as you scroll. At the first, The Crowd, three of five people are turned away. At the second, Lego Review, one more is turned away and one gets through. The detective and the guide pass both and stand with the one who made it.' }, stage);
  svgEl('rect', { class: 'ground', x: 0, y: GY, width: W, height: 14, rx: 2 }, svg);
  for (let x = 6; x < W; x += 14) svgEl('rect', { class: 'gstud', x, y: GY + 15, width: 6, height: 2.5 }, svg);

  // turnstiles
  const TS = 70, tx = [120, 280];
  const turns = [[C.crowd, 0], [C.review, 1]].map(([lab, i]) => {
    const g = svgEl('g', { class: 'turn' }, svg);
    const ts = turnstile(TS); ts.setAttribute('x', tx[i]); ts.setAttribute('y', GY - TS + 6);
    g.appendChild(ts);
    const w = i ? 78 : 66;
    svgEl('rect', { class: 'tag', x: tx[i] + TS / 2 - w / 2, y: 22, width: w, height: 22, rx: 3 }, g);
    svgEl('text', { class: 'gate-lab', x: tx[i] + TS / 2, y: 37 }, g).textContent = lab.text;
    svgEl('line', { class: 'arrow', x1: tx[i] + TS / 2, y1: 46, x2: tx[i] + TS / 2, y2: 66 }, g);
    return { g, arms: ts.querySelector('.arms') };
  });

  // The line-up walks through both gates as the reader scrolls. Everything is a pure function of the
  // section's scroll progress p (0 to 1), so it plays backwards on scroll up.
  //   walkers 0-4: brick people. At gate 1 two get through; at gate 2 one of those gets through.
  //   walkers 5-6: the detective and the guide, who go through both gates and carry on.
  const cols = ['var(--green)', 'var(--red)', 'var(--yellow)', 'var(--blue)', 'var(--orange)'];
  const PH = 44, FW = 30;                                   // figure height and nominal width
  const G1 = tx[0], G2 = tx[1], THRU = TS + 6;              // gate x positions; distance walked through a gate
  const SPEED = 560;                                        // approach speed, in units per 1.0 of progress
  const A = [0.30, 0.355, 0.41, 0.465, 0.52, 0.60, 0.66];   // when each walker reaches gate 1
  const PASS1 = [false, true, false, true, false, true, true];
  const B = { 1: 0.70, 3: 0.78, 5: 0.86, 6: 0.92 };         // when gate-1 passers reach gate 2
  const PASS2 = { 1: false, 3: true, 5: true, 6: true };
  const passers = Object.keys(B).map(Number);
  const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

  const walkers = [];
  const mkWalker = (node, h) => {
    const g = svgEl('g', { class: 'walker' }, svg);
    node.setAttribute('x', 0); node.setAttribute('y', -h); g.appendChild(node);
    const mark = svgEl('text', { class: 'mark', x: FW / 2, y: -h - 5, 'text-anchor': 'middle' }, g);
    const w = { g, mark, h }; walkers.push(w); return w;
  };
  cols.forEach((c) => mkWalker(person(PH, c), PH));
  mkWalker(detective(50), 50);
  const guideW = mkWalker(svgEl('svg'), PH);
  const drawGuide = (name) => {
    const probe = GUIDES[name](PH), asp = probe.getAttribute('width') / PH, h = Math.min(PH, 42 / asp);
    const node = GUIDES[name](h); node.setAttribute('x', 0); node.setAttribute('y', -h);
    guideW.g.replaceChild(node, guideW.g.firstChild); guideW.h = h; guideW.mark.setAttribute('y', -h - 5);
  };
  drawGuide(GUIDES[window.__guide] ? window.__guide : 'duck');
  document.addEventListener('guide', (e) => { if (GUIDES[e.detail.name]) { drawGuide(e.detail.name); draw(); } });

  // where the k-th gate-1 passer waits between the gates: behind any earlier passer still waiting
  const waitX = (k, p) => {
    let ahead = 0; for (const i of passers) if (i < k) ahead += 1 - sm((p - B[i]) / 0.04);
    return G2 - FW - 2 - 26 * ahead;
  };
  // a walker turned away at a gate: bump twice, then tip off the baseplate
  const barred = (w, x, t) => {      // t: progress since reaching the gate
    const bump = t < 0.02 ? -Math.abs(Math.sin((t / 0.02) * Math.PI * 2)) * 6 : -4;
    const fall = sm((t - 0.02) / 0.035);
    return { x: x + bump - fall * 10, y: fall * 34, rot: -fall * 55, op: 1 - sm((t - 0.035) / 0.02), mark: '✕', mop: sm(t / 0.01) * (1 - fall) };
  };
  function pose(k, p) {
    const stop1 = G1 - FW + 4, stop2 = G2 - FW + 4, bob = (x) => Math.sin(x / 5) * 1.2;
    if (p < A[k]) { const x = stop1 - (A[k] - p) * SPEED; return { x, y: bob(x), rot: 0, op: 1 }; }
    if (!PASS1[k]) return barred(walkers[k], stop1, p - A[k]);
    const t1 = p - A[k];
    if (t1 < 0.05) { const x = stop1 + sm(t1 / 0.05) * THRU; return { x, y: bob(x), rot: 0, op: 1 }; }
    const b = B[k];
    if (p < b) { const from = stop1 + THRU, x = from + (waitX(k, p) - from) * sm((t1 - 0.05) / 0.06); return { x, y: 0, rot: 0, op: 1 }; }
    if (!PASS2[k]) return barred(walkers[k], stop2, p - b);
    const t2 = p - b, thru = stop2 + sm(t2 / 0.05) * THRU;
    // through gate 2: the one idea-maker who made it stands at the far end, ticked, with a little hop;
    // the detective and the guide come through after and line up behind
    const END = { 3: W - 36, 5: W - 66, 6: W - 96 }[k], from = stop2 + THRU, u = sm((t2 - 0.05) / 0.05);
    const x = t2 < 0.05 ? thru : from + (END - from) * u;
    const hop = k < 5 ? -Math.abs(Math.sin(Math.max(0, t2 - 0.1) * 60)) * 5 * (1 - sm((t2 - 0.1) / 0.1)) : 0;
    return { x, y: t2 < 0.1 ? bob(x) : hop, rot: 0, op: 1, mark: k < 5 ? '✓' : '', mop: sm((t2 - 0.04) / 0.03), win: k < 5 ? sm((t2 - 0.04) / 0.03) : 0 };
  }
  let prog = 0;
  function draw() {
    const p = prog;
    walkers.forEach((w, k) => {
      const o = pose(k, p);
      w.g.setAttribute('transform', `translate(${o.x.toFixed(1)} ${(GY + 4 + o.y).toFixed(1)}) rotate(${(o.rot || 0).toFixed(1)} ${FW / 2} ${-w.h / 2})`);
      w.g.style.opacity = Math.max(0, Math.min(1, o.op)).toFixed(2);
      w.mark.textContent = o.mark || ''; w.mark.style.opacity = (o.mop || 0).toFixed(2);
      w.g.classList.toggle('win', (o.win || 0) > 0.5);
    });
    // each turnstile turns a third of a turn for every walker it lets through
    const turn = (times) => times.reduce((d, t0) => d + 120 * sm((p - t0) / 0.05), 0);
    turns[0].arms.style.transform = `rotate(${turn(A.filter((_, k) => PASS1[k]))}deg)`;
    turns[1].arms.style.transform = `rotate(${turn(passers.filter((k) => PASS2[k]).map((k) => B[k]))}deg)`;
  }
  // Tie the action to the words: gate 1 starts working when the "Gate 1" text arrives, gate 2 when the
  // "Gate 2" text arrives. Scroll progress is remapped so those two moments land on 0.29 and 0.69 of the timeline.
  const stepEls = [...sec.querySelectorAll('.step')];
  const arriveAt = (el, secTop, span) => {          // scroll progress at which a step's text reaches the trigger line
    const phone = innerWidth < 900, r = el.getBoundingClientRect(), kids = [...(el.querySelector('.card') || el).children];
    const hText = kids.length ? kids[kids.length - 1].getBoundingClientRect().bottom - kids[0].getBoundingClientRect().top : 0;
    const textTop = r.top + scrollY + (phone ? 0 : (r.height - hText) / 2);
    return Math.max(0.05, Math.min(0.95, (textTop - innerHeight * (phone ? 0.92 : 0.7) - secTop) / span));
  };
  const onScroll = () => {
    const r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight), secTop = r.top + scrollY;
    const raw = Math.max(0, Math.min(1, -r.top / span));
    const p1 = arriveAt(stepEls[1], secTop, span), p2 = Math.max(p1 + 0.05, arriveAt(stepEls[2], secTop, span));
    const seg = (x, x0, x1, y0, y1) => y0 + (y1 - y0) * (x - x0) / Math.max(1e-6, x1 - x0);
    const p = raw < p1 ? seg(raw, 0, p1, 0, 0.29) : raw < p2 ? seg(raw, p1, p2, 0.29, 0.69) : seg(raw, p2, 1, 0.69, 1);
    if (Math.abs(p - prog) > 0.0005 || raw === 0 || raw === 1) { prog = p; draw(); }
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  onScroll(); draw();

  start((i) => { turns.forEach((tn, k) => tn.g.classList.toggle('hi', i === k + 1)); });
}
