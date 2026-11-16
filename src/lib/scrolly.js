// Minimal scroll-step driver: whichever .step crosses the middle of the
// viewport becomes active. No library.
export function scrolly(root, onStep) {
  const steps = [...root.querySelectorAll('.step')];
  let current = -1;
  const set = (i) => {
    if (i === current) return;
    current = i;
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    onStep(i, steps[i]);
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) set(steps.indexOf(e.target));
  }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
  steps.forEach((s) => io.observe(s));
  set(0);
  return { get current() { return current; } };
}
