// Section `curtains`: the final scene. Curtain call (the pair bow), the golden goose waddles across the front of the
// stage and leaves a golden egg, red brick curtains sweep closed, the footlights dim and a brick plaque reads
// "The End.". Fringe buttons: Watch again, Share your ticket, How I did it, Extra findings.
// Time-based: plays once when the stage arrives. With reduced motion the curtains are already closed.
import './curtains.css';
import { curtains as C, machine as M, funnelClose } from '../../../content/medium.js';
import b48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import b13 from '../../../data/stats_pack/beats_1_3_numbers.json';
import { detective, GUIDES, goose as gooseFig } from '../../lib/figures.js';
import { state, reduced } from '../../lib/state.js';

export const id = 'curtains';

// Feedback strings for the share button (UI only, not in content/medium.js yet; move there when Tina signs off).
const MSG = { copied: 'Copied to your clipboard.', shared: 'Shared.', fail: 'Could not share from here.' };

const odds = () => Math.round(b48.base.base / b13.beat1.ever_approved);
const strip = (h) => h.replace(/<[^>]+>/g, '');
const fmt = (v) => (typeof v === 'number' ? v.toFixed(1) : String(v));

// What gets shared: the reader's LEGOtron ticket, or a generic "1 in N" card.
function shareContent() {
  const tk = state.ticket, n = odds();
  if (!tk) return { title: `1 in ${n}`, text: `1 in ${n}. ${strip(funnelClose.close.text)}` };
  const g1 = M.g1Lines.map((l, i) => l.replace('{A}', fmt((tk.g1 || [])[0])).replace('{B}', fmt((tk.g1 || [])[1])).replace('{C}', fmt((tk.g1 || [])[2]))
    .replace('{TYPE}', tk.type ?? '').replace('{SUBJECT}', tk.subject ?? '').replace('{N}', tk.bin ?? ''));
  return { title: `${M.sign[0]} ${M.sign[2]}`, text: [M.g1Lead, ...g1, strip(M.g2Line.text), strip(M.small.text)].join('\n') };
}

async function share(say) {
  const { title, text } = shareContent();
  const data = { title, text };
  if (/^https?:/.test(location.protocol)) data.url = location.href;
  try {
    if (navigator.share) { await navigator.share(data); say(MSG.shared); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); say(MSG.copied); return; }
    const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); say(ok ? MSG.copied : MSG.fail);
  } catch { say(MSG.fail); }
}

export function mount(app) {
  const sec = document.createElement('section');
  sec.id = id; sec.className = 'sec-curtains';
  const bulbs = Array.from({ length: 16 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
  sec.innerHTML = `<div class="rig lit">
    <div class="beam" aria-hidden="true"></div>
    <div class="marquee" aria-hidden="true"><b>1 in ${odds()}</b></div>
    <div class="party" role="img" aria-label="The brick-built detective and the companion take a bow."><span class="det"></span><span class="pal"></span></div>
    <div class="lane" aria-hidden="true"><span class="goose"><span class="waddle"></span></span><span class="egg"></span></div>
    <div class="footlights" aria-hidden="true">${bulbs}</div>
    <div class="curtain l" aria-hidden="true"></div><div class="curtain r" aria-hidden="true"></div>
    <div class="plaque"><span class="pl-studs" aria-hidden="true"></span><h2>${C.end.text}</h2></div>
    <div class="fringe">
      <div class="btns">
        <button type="button" class="btn again">${C.buttons.again}</button>
        <button type="button" class="btn share">${C.buttons.share}</button>
        <a class="btn" href="#methods">${C.buttons.methods}</a>
        <a class="btn" href="#extra-findings">${C.buttons.extra}</a>
      </div>
      <p class="say" role="status" aria-live="polite"></p>
    </div>
  </div>`;
  app.appendChild(sec);

  const rig = sec.querySelector('.rig'), lane = sec.querySelector('.lane');
  const det = sec.querySelector('.det'), pal = sec.querySelector('.pal');
  det.appendChild(detective(150));
  const setGuide = (name) => pal.replaceChildren(GUIDES[name] ? GUIDES[name](118) : GUIDES.duck(118));
  setGuide(window.__guide); document.addEventListener('guide', (e) => setGuide(e.detail.name));
  const goose = sec.querySelector('.goose'), waddle = sec.querySelector('.waddle'), egg = sec.querySelector('.egg');
  waddle.appendChild(gooseFig(72));
  egg.innerHTML = `<svg viewBox="0 0 24 30" width="24" height="30" role="img" aria-label="A golden egg"><ellipse cx="12" cy="16" rx="10" ry="13" fill="var(--yellow)" stroke="var(--ink)" stroke-width="1.4"/><ellipse cx="8.5" cy="10.5" rx="2.6" ry="4" fill="#fff" opacity=".55" transform="rotate(18 8.5 10.5)"/></svg>`;
  const say = sec.querySelector('.say');
  sec.querySelector('.share').addEventListener('click', () => share((m) => { say.textContent = m; }));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let token = 0, armed = true, busy = false, rearm = false;

  function reset(closed) {
    token++;
    [det, pal, goose, waddle, egg].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    rig.classList.add('nt');
    rig.classList.remove('lift', 'dim', 'show-end', 'done', 'egg-on');
    rig.classList.toggle('closed', closed);
    if (closed) rig.classList.add('dim', 'show-end', 'done');
    void rig.offsetWidth; rig.classList.remove('nt');
    say.textContent = '';
  }

  async function play() {
    const my = ++token, live = () => my === token;
    armed = false; busy = true;
    // 1. the bow
    const bow = [{ transform: 'rotate(0)' }, { transform: 'rotate(24deg)', offset: 0.3 }, { transform: 'rotate(0)', offset: 0.55 }, { transform: 'rotate(24deg)', offset: 0.8 }, { transform: 'rotate(0)' }];
    [det, pal].forEach((el, k) => el.animate(bow, { duration: 2000, delay: k * 120, easing: 'ease-in-out' }));
    await wait(2300); if (!live()) return;
    // 2. the goose waddles across and leaves a golden egg
    const W = rig.clientWidth, dur = 4600, cx = 0.72;
    goose.animate([{ transform: 'translateX(-110px)' }, { transform: `translateX(${W + 30}px)` }], { duration: dur, easing: 'linear', fill: 'forwards' });
    waddle.animate([{ transform: 'rotate(-5deg) translateY(0)' }, { transform: 'rotate(5deg) translateY(-3px)' }], { duration: 340, direction: 'alternate', iterations: Math.ceil(dur / 340) });
    await wait(((cx * W + 75) / (W + 140)) * dur); if (!live()) return;
    rig.classList.add('egg-on');
    egg.animate([{ transform: 'translateY(-46px) scale(.5)', opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 1, offset: 0.55 }, { transform: 'translateY(-9px)', offset: 0.75 }, { transform: 'translateY(0)' }], { duration: 700, easing: 'ease-in' });
    await wait(dur * (1 - (cx * W + 75) / (W + 140)) + 500); if (!live()) return;
    // 3. curtains sweep closed, footlights dim, plaque drops, buttons arrive
    rig.classList.add('closed', 'dim');
    await wait(1900); if (!live()) return;
    rig.classList.add('show-end');
    await wait(800); if (!live()) return;
    rig.classList.add('done'); busy = false;
  }

  async function again() {
    if (busy) return;
    busy = true;
    const my = ++token;
    rig.classList.remove('done', 'show-end', 'dim'); rig.classList.add('lift');   // the curtains lift
    await wait(reduced() ? 50 : 1000); if (my !== token) return;
    scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
    await wait(reduced() ? 50 : 1200);
    reset(reduced()); armed = false; rearm = true; busy = false;
  }
  sec.querySelector('.again').addEventListener('click', again);

  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) { if (rearm) { armed = true; rearm = false; } return; }
    if (armed && !busy && !reduced()) play();
  }, { threshold: 0.6 });
  io.observe(sec);
  // keeps the journey trail out of the way while the stage is up
  new IntersectionObserver(([e]) => document.body.classList.toggle('on-curtains', e.isIntersecting), { threshold: 0.3 }).observe(sec);

  if (reduced()) reset(true);
}
