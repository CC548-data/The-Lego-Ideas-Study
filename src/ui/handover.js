// After "The End": the detective and the companion roll the LEGOtron out on a dolly and hand it over, and the
// "Test your own idea" section (#machine) follows straight after. Self-contained on purpose: it builds its scene
// from figures already on the page (the detective and companion from the stage, the machine from #machine), so the
// same code runs in the repo build and as a patch on the published page.
import './handover.css';
export function handover() {
  const stage = document.getElementById('stage'), mach = document.getElementById('machine');
  if (!stage || !mach || document.getElementById('handover')) return;
  const LINE = 'Thanks for getting to the end of the project. We tinkered with the machine so you can use it to test your idea as a token of our appreciation.';
  // On The End screen itself: once "The End." is up, the pair roll the machine onto the stage in front of the
  // closed curtains. (Without the stage rig, it falls back to a scene of its own after the stage.)
  const rig = stage.querySelector('.rig');
  const sec = document.createElement('div');
  sec.id = 'handover'; sec.className = 'sec-handover' + (rig ? ' on-rig' : '');
  sec.setAttribute('aria-label', 'The detective and the companion roll out the LEGOtron');
  sec.innerHTML = `<div class="ho-stage">
      <div class="ho-say" role="status"><p>${LINE}</p><button type="button" class="btn ho-go">Give it a whirl</button></div>
      <div class="ho-train"><span class="ho-pal"></span><span class="ho-det"></span>
        <span class="ho-cart"><span class="ho-mach"></span><span class="ho-dolly"><i></i><i></i></span></span></div>
      <div class="ho-ground"></div>
    </div>`;
  if (rig) rig.appendChild(sec); else stage.after(sec);
  // the testing machine is kept off the page and opens in a pop-up from the button
  stage.after(mach);
  const modal = document.createElement('div');
  modal.className = 'ho-modal'; modal.hidden = true;
  modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', 'Test your own idea');
  modal.innerHTML = '<div class="ho-panel"><div class="ho-bar"><b>LEGOtron 4000</b><button type="button" class="ho-x" aria-label="Close">Close ×</button></div><div class="ho-body"></div></div>';
  document.body.appendChild(modal);
  const body = modal.querySelector('.ho-body'), go = sec.querySelector('.ho-go'), x = modal.querySelector('.ho-x');
  const open = () => {
    body.appendChild(mach); modal.hidden = false; document.documentElement.classList.add('ho-open');
    modal.querySelector('.ho-panel').scrollTop = 0; x.focus();
    dispatchEvent(new Event('resize'));   // the machine measures itself on resize
  };
  const close = () => { modal.hidden = true; document.documentElement.classList.remove('ho-open'); stage.after(mach); go.focus(); };
  go.addEventListener('click', open);
  x.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) close(); });

  const clone = (sel) => { const el = document.querySelector(sel); return el ? el.cloneNode(true) : null; };
  const fill = () => {
    const d = clone('#stage .det svg'), p = clone('#stage .pal svg'), m = clone('#machine .mach-fig svg') || clone('#machine .arr-mach svg');
    const sd = sec.querySelector('.ho-det'), sp = sec.querySelector('.ho-pal'), sm = sec.querySelector('.ho-mach');
    if (d) sd.replaceChildren(d); if (p) sp.replaceChildren(p); if (m) sm.replaceChildren(m);
    [d, p, m].forEach((s) => s && (s.removeAttribute('role'), s.setAttribute('aria-hidden', 'true')));
  };
  fill();
  document.addEventListener('guide', () => setTimeout(fill, 50));   // a new companion picked later

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const train = sec.querySelector('.ho-train'), say = sec.querySelector('.ho-say');
  if (still) { sec.classList.add('in', 'said'); return; }
  let played = false, anims = [];
  // sit just above the stage's buttons, however many rows they wrap to
  const seat = () => { const f = rig && rig.querySelector('.fringe'); if (f) sec.style.bottom = Math.max(0, rig.getBoundingClientRect().bottom - f.getBoundingClientRect().top + 14) + 'px'; };
  addEventListener('resize', seat);
  const play = () => {
    played = true;
    fill(); seat();
    const from = -((rig || sec).clientWidth * 0.5 + train.offsetWidth);
    anims.push(train.animate([{ transform: `translateX(${from}px)` }, { transform: 'translateX(0)' }], { duration: 2600, easing: 'cubic-bezier(.25,.6,.35,1)', fill: 'both' }));
    sec.classList.add('in', 'rolling');
    setTimeout(() => sec.classList.remove('rolling'), 2600);
    setTimeout(() => sec.classList.add('said'), 2800);
  };
  const reset = () => { played = false; anims.forEach((a) => a.cancel()); anims = []; sec.classList.remove('in', 'rolling', 'said'); };
  if (rig) {
    // play when the stage reaches its last state ("done": The End is up and its buttons show); undo when it leaves it
    const sync = () => { const on = rig.classList.contains('done'); if (on && !played) setTimeout(() => rig.classList.contains('done') && !played && play(), 400); else if (!on && played) reset(); };
    new MutationObserver(sync).observe(rig, { attributes: true, attributeFilter: ['class'] }); sync();
  } else {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !played) play();
      else if (!e.isIntersecting && e.boundingClientRect.top > 0 && played) reset();   // scrolled back up above it: play again next time
    }, { threshold: 0.45 }).observe(sec);
  }
  void say;
}
