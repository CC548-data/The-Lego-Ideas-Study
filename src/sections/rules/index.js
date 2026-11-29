// Rules: an instruction-booklet page in two beats.
//   Beat 1: all five steps visible; hover / click / keyboard focus on a step lights its segment in the days bar.
//   Beat 2: the guess box ("parts needed" panel) on its own.
// Deliberately shows no counts (they would spoil the guess).
import './rules.css';
import { rules, pace } from '../../../content/medium.js';
import { t } from '../../lib/section.js';
import { svgEl, brickSide } from '../../lib/brick.js';
import { state, reduced } from '../../lib/state.js';

export const id = 'rules';
const COLS = ['var(--blue)', 'var(--red)', 'var(--yellow)', 'var(--green)', 'var(--orange)'];

// A tiny side-on stack of n studded bricks: step n gets n bricks, so the stack is "built" as the steps go.
function icon(n) {
  // room above the top brick for its studs, so the five-brick stack is never clipped
  const s = svgEl('svg', { viewBox: '0 -6 40 56', width: 40, height: 56, 'aria-hidden': 'true', class: 'ri' });
  for (let k = 0; k < n; k++) brickSide(s, 5 + (k % 2) * 3, 44 - k * 9 - 8, 28, 8, COLS[k % 5], 2);
  return s.outerHTML;
}
// Which bar parts each step lights: [Submit cap, segment index, Review cap]
const LIGHT = [{ start: 1 }, { seg: 0 }, { seg: 1 }, { seg: 2 }, { seg: 3, end: 1 }];
// Labels under the days-bar segments
const SEGLAB = ['60 days to reach 100', '+365 days to reach 1,000', '+182 to 5,000', '+182 to 10,000'];

export function mount(app) {
  const sec = document.createElement('section');
  sec.id = id; sec.className = 'sec-rules'; sec.dataset.beat = '0';
  sec.style.setProperty('--acc', 'var(--yellow)');
  const days = [60, 365, 182, 182];
  const total = days.reduce((a, b) => a + b, 0);
  sec.innerHTML = `<div class="rl-pin"><div class="rl-page wrap">
    <header class="rl-head">${t(rules.title, 'h2')}</header>
    <div class="rl-body">
      <div class="rl-beat rl-b0">
        <ol class="rl-steps">${rules.steps.map((s, i) => `<li class="rl-step" data-i="${i}">
          <button type="button" class="rl-btn" aria-expanded="false" aria-controls="rl-note-${i}">
            <span class="rl-n">${i + 1}</span><span class="rl-ic">${icon(i + 1)}</span>
            <span class="rl-tx">${s.text}</span><span class="rl-when">${s.when}</span></button>
          <p class="rl-note" id="rl-note-${i}" hidden>${s.note}</p></li>`).join('')}</ol>
      </div>
      <div class="rl-beat rl-b1">
        <div class="rl-guess" role="group" aria-labelledby="rl-q">
          ${t(rules.guessTitle, 'h3', 'rl-gt')}
          ${t(rules.guessQ, 'p', 'rl-q').replace('<p ', '<p id="rl-q" ')}
          <div class="rl-row"><input class="rl-in" id="rl-in" type="number" inputmode="numeric" min="0" step="1" aria-labelledby="rl-q" autocomplete="off">
            <button type="button" class="rl-lock">${rules.lock}</button></div>
          <p class="rl-status" role="status" aria-live="polite"></p>
          <button type="button" class="rl-skip">${rules.skip}</button>
          <p class="rl-cue" aria-hidden="true">Scroll on ↓</p>
        </div>
      </div>
    </div>
    <div class="rl-clock" role="img" aria-label="Days left: ${days.join(', then ')} days, ${total} days at most from submission to 10,000, ending at ${pace.labels.stand}.">
      <div class="rl-bar"><div class="rl-cap rl-start"><span>Submit</span></div>${days.map((d, i) => `<div class="rl-seg" style="flex:${d} 0 0"><i></i><em>${SEGLAB[i]}</em></div>`).join('')}<div class="rl-cap rl-end"><span>${pace.labels.stand}</span></div></div>
    </div>
    <div class="rl-after">${t(rules.after, 'p', 'rl-after-t')}</div>
    ${t(rules.foot, 'p', 'rl-foot')}
  </div></div>`;
  app.appendChild(sec);

  const steps = [...sec.querySelectorAll('.rl-step')];
  const segEls = [...sec.querySelectorAll('.rl-seg')];
  const startEl = sec.querySelector('.rl-start'), endEl = sec.querySelector('.rl-end');
  const pin = sec.querySelector('.rl-pin'), page = sec.querySelector('.rl-page');

  // Light a step's part of the days bar. Hover / focus is temporary; a click keeps it lit until another is chosen.
  let hovered = -1, picked = -1;
  const light = () => {
    const i = hovered >= 0 ? hovered : picked;
    const L = i >= 0 ? LIGHT[i] : {};
    segEls.forEach((el, k) => el.classList.toggle('lit', L.seg === k));
    startEl.classList.toggle('lit', !!L.start); endEl.classList.toggle('lit', !!L.end);
    steps.forEach((el, k) => el.classList.toggle('lit', k === i));
    sec.querySelector('.rl-clock').classList.toggle('has-lit', i >= 0);
  };
  steps.forEach((li, i) => {
    const b = li.querySelector('.rl-btn');
    b.addEventListener('pointerenter', () => { hovered = i; light(); });
    b.addEventListener('pointerleave', () => { hovered = -1; light(); });
    b.addEventListener('focus', () => { hovered = i; light(); });
    b.addEventListener('blur', () => { hovered = -1; light(); });
    // Click: keep the segment lit and reveal the step's note (one open at a time).
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      sec.querySelectorAll('.rl-btn').forEach((o) => { o.setAttribute('aria-expanded', 'false'); sec.querySelector('#' + o.getAttribute('aria-controls')).hidden = true; });
      if (!open) { b.setAttribute('aria-expanded', 'true'); sec.querySelector('#' + b.getAttribute('aria-controls')).hidden = false; picked = i; } else picked = -1;
      light();
      seen.add(i); if (i === 4 || seen.size === 5) cue(true);
    });
  });
  // Once the reader has clicked through the steps, the little detective (bottom left) says "Keep scrolling".
  const seen = new Set();
  const bubble = document.createElement('div'); bubble.className = 'det-say'; bubble.setAttribute('role', 'status');
  bubble.textContent = 'Keep scrolling ↓'; document.body.appendChild(bubble);
  let cueOn = false, cueT = 0;
  // shows for a few seconds (it sits over the page corner, so it doesn't linger)
  const cue = (on) => { cueOn = on; bubble.classList.toggle('on', on && sec.dataset.beat === '0' && inView());
    if (on) { clearTimeout(cueT); cueT = setTimeout(() => { cueOn = false; bubble.classList.remove('on'); }, 4000); } };
  const inView = () => { const r = sec.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5; };

  // Guess box
  const input = sec.querySelector('.rl-in'), status = sec.querySelector('.rl-status'), guess = sec.querySelector('.rl-guess');
  const done = (txt, ok) => { status.innerHTML = (ok ? '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="var(--green)"/><path d="M5.5 10.5l3 3 6-7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '') + '<span></span>'; status.lastChild.textContent = txt; };
  sec.querySelector('.rl-lock').addEventListener('click', () => {
    const n = Math.round(Number(input.value));
    if (input.value === '' || !isFinite(n) || n < 0) { status.textContent = ''; input.focus(); input.setAttribute('aria-invalid', 'true'); return; }
    input.removeAttribute('aria-invalid');
    state.set('guessSkipped', false); state.set('guess', n);
    guess.dataset.state = 'locked'; done('Locked in: ' + n.toLocaleString('en-AU'), true);
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sec.querySelector('.rl-lock').click(); });
  sec.querySelector('.rl-skip').addEventListener('click', () => {
    state.set('guessSkipped', true); state.set('guess', null);
    input.value = ''; guess.dataset.state = 'skipped'; done('Skipped', false);
  });

  // Beats. Sticky mode: scroll progress through the tall section picks beat 1 or 2.
  // Flow mode (phones, very short screens, reduced motion): both beats stack and nothing is pinned.
  const flowMode = () => reduced() || innerWidth < 900 || innerHeight < 560 || page.scrollHeight > innerHeight + 4;
  const update = () => {
    const flow = flowMode();
    sec.classList.toggle('flow', flow);
    if (flow) { sec.dataset.beat = 'all'; bubble.classList.toggle('on', cueOn && inView()); return; }
    const r = sec.getBoundingClientRect(), span = r.height - innerHeight;
    const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    sec.dataset.beat = p > 0.5 ? '1' : '0';
    if (cueOn) cue(sec.dataset.beat === '0');
  };
  let tick = false;
  const req = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; update(); }); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
  void pin; update();
}
