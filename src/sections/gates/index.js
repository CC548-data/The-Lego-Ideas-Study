// Section `gates`: how the two gates work. Four hunch cards (Pace, Famous name, Subject, Staff Pick), each in its
// hunch accent, walk through both gates once when the section arrives. All copy from content/medium.js.
import './gates.css';
import { gates as C } from '../../../content/medium.js';
import { makeSection, t } from '../../lib/section.js';
import { turnstile } from '../../lib/figures.js';
import { reduced } from '../../lib/state.js';

export const id = 'gates';

// Hunch accents, in the order of C.cards: Pace green, Famous name blue, Subject orange, Staff Pick yellow.
const ACCENTS = ['var(--green)', 'var(--blue)', 'var(--orange)', 'var(--yellow)'];
// Gate centres as a fraction of the lane width.
const G = [0.34, 0.62];
// "Gate 1 · The Crowd" is shown as a small label over a name.
const head = (s) => { const [a, b] = s.split(' · '); return `<span class="gh-a">${a}</span><span class="gh-b">${b || ''}</span>`; };

export function mount(app) {
  const sec = makeSection(app, { id, html: `
    <div class="g-text">${t(C.kicker, 'p', 'kicker')}${t(C.body, 'p', 'g-body')}</div>
    <div class="lane" role="img" aria-label="Four hunch cards, ${C.cards.join(', ')}, each walk through two turnstile gates in turn: ${C.g1}, then ${C.g2}.">
      <div class="gate-heads" aria-hidden="true">
        <span class="gh" style="left:${G[0] * 100}%">${head(C.g1)}</span>
        <span class="gh" style="left:${G[1] * 100}%">${head(C.g2)}</span>
      </div>
      ${C.cards.map((c, i) => `<div class="row" aria-hidden="true">
        <span class="ts" style="left:${G[0] * 100}%"></span><span class="ts" style="left:${G[1] * 100}%"></span>
        <div class="chip" style="--c:${ACCENTS[i]}"><b>${c}</b></div></div>`).join('')}
    </div>` });

  const lane = sec.querySelector('.lane');
  const rows = [...lane.querySelectorAll('.row')].map((row) => {
    const arms = [...row.querySelectorAll('.ts')].map((s) => { const ts = turnstile(40); s.appendChild(ts); return ts.querySelector('.arms'); });
    return { chip: row.querySelector('.chip'), arms };
  });
  // x (px) the chip's left edge sits at when its centre is on a gate; and where it rests after both gates
  const pos = (r) => {
    const W = lane.clientWidth, cw = r.chip.offsetWidth;
    return { g1: W * G[0] - cw / 2, g2: W * G[1] - cw / 2, end: W - cw - 4 };
  };
  let done = false;
  const rest = () => rows.forEach((r) => { r.chip.style.transform = `translateX(${pos(r).end}px)`; r.arms.forEach((a) => { a.style.transform = 'rotate(120deg)'; }); });

  function play() {
    if (reduced()) { done = true; rest(); return; }
    const DUR = 3400, STAGGER = 650;
    rows.forEach((r, i) => {
      const p = pos(r), delay = i * STAGGER;
      r.chip.animate([
        { transform: 'translateX(0)', offset: 0 },
        { transform: `translateX(${p.g1}px)`, offset: 0.26, easing: 'ease-in-out' },
        { transform: `translateX(${p.g1 + 6}px)`, offset: 0.34 },
        { transform: `translateX(${p.g2}px)`, offset: 0.64, easing: 'ease-in-out' },
        { transform: `translateX(${p.g2 + 6}px)`, offset: 0.72 },
        { transform: `translateX(${p.end}px)` },
      ], { duration: DUR, delay, fill: 'both', easing: 'ease-in-out' });
      [0.26, 0.64].forEach((at, k) => r.arms[k].animate(
        [{ transform: 'rotate(0deg)' }, { transform: 'rotate(120deg)' }],
        { duration: 420, delay: delay + at * DUR - 120, fill: 'both', easing: 'ease-in-out' }));
    });
    setTimeout(() => { done = true; rows.forEach((r) => { r.chip.getAnimations().forEach((a) => a.cancel()); r.arms.forEach((a) => a.getAnimations().forEach((x) => x.cancel())); }); rest(); }, DUR + rows.length * STAGGER + 80);
  }
  addEventListener('resize', () => { if (done) rest(); });
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); play(); } }, { threshold: 0.5 });
  io.observe(lane);
}
