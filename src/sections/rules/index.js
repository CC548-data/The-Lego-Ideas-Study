// Rules: one sticky "instruction booklet" page. Steps fill in on scroll; the guess box is the booklet's empty "parts needed" panel.
// Deliberately shows no counts (they would spoil the guess).
import './rules.css';
import { rules, pace } from '../../../content/medium.js';
import { t } from '../../lib/section.js';
import { svgEl } from '../../lib/brick.js';
import { state, reduced } from '../../lib/state.js';

export const id = 'rules';
const COLS = ['var(--blue)', 'var(--red)', 'var(--yellow)', 'var(--green)', 'var(--orange)'];

// A tiny side-on stack of n bricks: step n gets n bricks, so the stack is "built" as the steps go.
function icon(n) {
  const s = svgEl('svg', { viewBox: '0 0 34 40', width: 34, height: 40, 'aria-hidden': 'true', class: 'ri' });
  for (let k = 0; k < n; k++) {
    const y = 34 - k * 7;
    svgEl('rect', { x: 7 + (k % 2) * 2, y: y - 6, width: 20, height: 6.4, rx: 1, fill: COLS[k % 5], stroke: 'var(--ink)', 'stroke-width': 1.1 }, s);
    svgEl('rect', { x: 11 + (k % 2) * 2, y: y - 8, width: 4.5, height: 2.4, fill: COLS[k % 5], stroke: 'var(--ink)', 'stroke-width': 1 }, s);
    svgEl('rect', { x: 18.5 + (k % 2) * 2, y: y - 8, width: 4.5, height: 2.4, fill: COLS[k % 5], stroke: 'var(--ink)', 'stroke-width': 1 }, s);
  }
  return s.outerHTML;
}

export function mount(app) {
  const sec = document.createElement('section');
  sec.id = id; sec.className = 'sec-rules';
  // clock bar: the four deadline segments, widths proportional to their days
  const segs = rules.steps.slice(1).map((s) => ({ label: s.when.replace(/\s*days?$/, ''), days: parseInt(s.when.replace(/\D/g, ''), 10) }));
  const total = segs.reduce((a, s) => a + s.days, 0);
  sec.innerHTML = `<div class="rl-pin"><div class="rl-page wrap">
    <header class="rl-head">${t(rules.title, 'h2')}
      <aside class="rl-house" aria-label="${rules.house.title}"><b>${rules.house.title}</b><ul>${rules.house.lines.map((l) => `<li>${l}</li>`).join('')}</ul></aside></header>
    <div class="rl-main">
      <ol class="rl-steps">${rules.steps.map((s, i) => `<li class="rl-step" data-i="${i}">
        <button type="button" class="rl-btn" aria-expanded="false" aria-controls="rl-note-${i}">
          <span class="rl-n">${i + 1}</span><span class="rl-ic">${icon(i + 1)}</span>
          <span class="rl-tx">${s.text}</span><span class="rl-when">${s.when}</span></button>
        <p class="rl-note" id="rl-note-${i}" hidden>${s.note}</p></li>`).join('')}</ol>
      <div class="rl-guess" role="group" aria-labelledby="rl-q">
        <div class="rl-studs" aria-hidden="true">${'<i></i>'.repeat(24)}</div>
        ${t(rules.guessQ, 'p', 'rl-q').replace('<p ', '<p id="rl-q" ')}
        <div class="rl-row"><input class="rl-in" id="rl-in" type="number" inputmode="numeric" min="0" step="1" aria-labelledby="rl-q" autocomplete="off">
          <button type="button" class="rl-lock">${rules.lock}</button></div>
        <p class="rl-status" role="status" aria-live="polite"></p>
        <button type="button" class="rl-skip">${rules.skip}</button>
      </div>
    </div>
    <div class="rl-clock" role="img" aria-label="Days left: ${segs.map((s) => s.days).join(', then ')} days, ${total} days at most from submission to 10,000, ending at ${pace.labels.stand}.">
      <div class="rl-bar">${segs.map((s) => `<div class="rl-seg" style="flex:${s.days} 0 0"><i></i><span>${s.label}</span></div>`).join('')}<div class="rl-end"><span>${pace.labels.stand}</span></div></div>
    </div>
    <div class="rl-after">${t(rules.after, 'p', 'rl-after-t')}</div>
    ${t(rules.foot, 'p', 'rl-foot')}
  </div></div>`;
  app.appendChild(sec);

  const items = [...sec.querySelectorAll('.rl-step')];
  const segEls = [...sec.querySelectorAll('.rl-seg')];
  const clock = sec.querySelector('.rl-clock'), after = sec.querySelector('.rl-after');
  const pin = sec.querySelector('.rl-pin'), page = sec.querySelector('.rl-page');
  let shown = -1;
  const show = (n) => {                 // n = number of steps filled in (0..5)
    if (n === shown) return; shown = n;
    items.forEach((el, i) => el.classList.toggle('on', i < n));
    segEls.forEach((el, i) => el.classList.toggle('on', i + 2 <= n));
    clock.classList.toggle('on', n >= 2);
    after.classList.toggle('on', n >= items.length);
  };

  // Tap a step to reveal its note (one open at a time).
  sec.querySelectorAll('.rl-btn').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    sec.querySelectorAll('.rl-btn').forEach((o) => { o.setAttribute('aria-expanded', 'false'); sec.querySelector('#' + o.getAttribute('aria-controls')).hidden = true; });
    if (!open) { b.setAttribute('aria-expanded', 'true'); sec.querySelector('#' + b.getAttribute('aria-controls')).hidden = false; }
  }));

  // Guess box
  const input = sec.querySelector('.rl-in'), status = sec.querySelector('.rl-status'), guess = sec.querySelector('.rl-guess');
  sec.querySelector('.rl-lock').addEventListener('click', () => {
    const n = Math.round(Number(input.value));
    if (input.value === '' || !isFinite(n) || n < 0) { status.textContent = ''; input.focus(); input.setAttribute('aria-invalid', 'true'); return; }
    input.removeAttribute('aria-invalid');
    state.set('guessSkipped', false); state.set('guess', n);
    guess.dataset.state = 'locked'; status.textContent = 'Locked in: ' + n.toLocaleString('en-AU');
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sec.querySelector('.rl-lock').click(); });
  sec.querySelector('.rl-skip').addEventListener('click', () => {
    state.set('guessSkipped', true); state.set('guess', null);
    input.value = ''; guess.dataset.state = 'skipped'; status.textContent = 'Skipped';
  });

  // Fill-in driver. Sticky mode: scroll progress through the tall section. Flow mode (phones, short screens, reduced motion): each step as it scrolls into view.
  const flowMode = () => reduced() || innerWidth < 900 || page.scrollHeight > innerHeight + 4;
  const update = () => {
    const flow = flowMode();
    sec.classList.toggle('flow', flow);
    if (reduced()) { show(items.length); return; }
    if (flow) {
      const line = innerHeight * 0.82;
      let n = 0; items.forEach((el, i) => { if (el.getBoundingClientRect().top < line) n = i + 1; });
      show(n);
    } else {
      const r = sec.getBoundingClientRect(), span = r.height - innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
      show(r.top > innerHeight * 0.4 ? 0 : Math.min(items.length, 1 + Math.floor(p * 5.2)));
    }
  };
  let tick = false;
  const req = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; update(); }); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
  update();
}
