// Scroll-step driver. No library.
//  - Trigger: a step becomes active once the top of its TEXT has risen past the trigger line
//    (TRIGGER of the way down the screen), so the visual changes as the words arrive, not before.
//  - Fade: a step's text stays at full strength while any of it is inside the reading band
//    (the middle of the screen) and only dims as it leaves, over FADE of the screen height.
const TRIGGER = 0.62;         // a little below the middle, so the visual changes as the words reach the centre
const TRIGGER_PHONE = 0.92;   // on phones the text card rises from the bottom, so trigger as it appears
const BAND = [0.14, 0.86];    // reading band, as fractions of viewport height
const FADE = 0.22;            // distance (fraction of viewport) over which text dims once outside the band
const DIM = 0.25;             // lowest opacity

export function scrolly(root, onStep) {
  const steps = [...root.querySelectorAll('.step')];
  let current = -1, ticking = false;
  // The text block of a step (the card is display:contents on desktop, so measure its children).
  const textBox = (s) => {
    const kids = [...(s.querySelector('.card') || s).children];
    let top = Infinity, bottom = -Infinity;
    for (const k of kids) { const r = k.getBoundingClientRect(); if (r.height) { top = Math.min(top, r.top); bottom = Math.max(bottom, r.bottom); } }
    if (top === Infinity) { const r = s.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }
    return { top, bottom };
  };
  const set = (i) => {
    if (i === current) return;
    current = i;
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    onStep(i, steps[i]);
  };
  const update = () => {
    ticking = false;
    const vh = innerHeight;
    // phones, text-first sections (--rev:1): the card sits in a band above the visual, so a step starts as its card enters that band
    let line = vh * (innerWidth < 900 ? TRIGGER_PHONE : TRIGGER);
    if (innerWidth < 900 && getComputedStyle(root).getPropertyValue('--rev').trim() === '1') { const st = root.querySelector('.stage'); line = st ? parseFloat(getComputedStyle(st).paddingTop) || line : line; }
    const lo = vh * BAND[0], hi = vh * BAND[1], fade = vh * FADE;
    let active = 0;
    steps.forEach((s, i) => {
      const { top, bottom } = textBox(s);
      if (top < line) active = i;
      const out = bottom < lo ? lo - bottom : top > hi ? top - hi : 0;   // how far outside the band
      s.style.setProperty('--o', (1 - (1 - DIM) * Math.min(1, out / fade)).toFixed(3));
    });
    set(active);
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  update();
  return { get current() { return current; } };
}
