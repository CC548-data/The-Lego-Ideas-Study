// After "The End": the detective and the companion roll the LEGOtron out on a dolly and hand it over, and the
// "Test your own idea" section (#machine) follows straight after. Self-contained on purpose: it builds its scene
// from figures already on the page (the detective and companion from the stage, the machine from #machine), so the
// same code runs in the repo build and as a patch on the published page.
import './handover.css';
export function handover() {
  const stage = document.getElementById('stage'), mach = document.getElementById('machine');
  if (!stage || !mach || document.getElementById('handover')) return;
  const LINE = 'Thanks for getting to the end of the project. We tinkered with the machine so you can use it to test your idea as a token of our appreciation.';
  const sec = document.createElement('section');
  sec.id = 'handover'; sec.className = 'sec-handover';
  sec.setAttribute('aria-label', 'The detective and the companion roll out the LEGOtron');
  sec.innerHTML = `<div class="ho-stage">
      <p class="ho-say" role="status"><span>${LINE}</span></p>
      <div class="ho-train"><span class="ho-pal"></span><span class="ho-det"></span>
        <span class="ho-cart"><span class="ho-mach"></span><span class="ho-dolly"><i></i><i></i></span></span></div>
      <div class="ho-ground"></div>
    </div>`;
  // the stage, then this scene, then the testing machine
  stage.after(sec); sec.after(mach);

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
  const play = () => {
    played = true;
    fill();
    const from = -(sec.clientWidth * 0.5 + train.offsetWidth);
    anims.push(train.animate([{ transform: `translateX(${from}px)` }, { transform: 'translateX(0)' }], { duration: 2600, easing: 'cubic-bezier(.25,.6,.35,1)', fill: 'both' }));
    sec.classList.add('in', 'rolling');
    setTimeout(() => sec.classList.remove('rolling'), 2600);
    setTimeout(() => sec.classList.add('said'), 2800);
  };
  const reset = () => { played = false; anims.forEach((a) => a.cancel()); anims = []; sec.classList.remove('in', 'rolling', 'said'); };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !played) play();
    else if (!e.isIntersecting && e.boundingClientRect.top > 0 && played) reset();   // scrolled back up above it: play again next time
  }, { threshold: 0.45 }).observe(sec);
  void say;
}
