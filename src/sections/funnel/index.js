// The funnel: Tina's cascade prototype K (side-on piles; pile of 78, medal marker), embedded as a section.
// The drawing code is generated from prototypes/k-cascade-pile-medal.html by scripts/embed-funnel.mjs.
import './funnel.css';
import { initCascade } from './cascade.generated.js';
import { lines, flagIndex } from '../../../content/funnel.js';
import { notes } from '../../lib/section.js';

export const id = 'funnel';

// Pacing. T = screens of scroll per stage-to-stage fall (the prototype used 1.7), CODA = screens for
// the zoom-out at the end (was 1.2), DAMP = how gently the bricks catch up with the scroll, in ms (was 130).
export const PACE = { T: 2.8, CODA: 1.8, DAMP: 240 };

export function mount(app) {
  const sec = document.createElement('section');
  sec.id = id; sec.className = 'sec-funnel';
  sec.innerHTML = `<div class="fx-stage">
      <canvas class="fx-cv" role="img" aria-label="Piles of bricks, one pile per stage. 32,979 ideas submitted; 20,366 reached 100 supporters; 6,044 reached 1,000; 1,622 reached 5,000; 1,267 reached 10,000; 78 approved."></canvas>
      <div class="fx-txt"></div>
      <div class="fx-tip"></div>
      <div class="fx-nav" hidden><button class="fx-back" type="button">Back</button><span class="fx-pos"></span><button class="fx-next" type="button">Next</button></div>
    </div>
    <div class="fx-spacer"></div>
    <div class="fx-dwell"></div>`;
  app.appendChild(sec);
  initCascade(sec, PACE);

  // Tina's v1.0 funnel copy, one paragraph per stop (stops 0 to 5). The zoom-out stop keeps the prototype's line.
  // Display-only tidying: stage directions dropped, the "* excludes ..." footnote set small.
  const pars = sec.querySelectorAll('.fx-txt .blk .par');
  lines.slice(0, 6).forEach((l, i) => {
    const p = pars[i]; if (!p) return;
    p.innerHTML = notes(l).replace(/\*\s*(excludes[^<]*)$/, '<span class="fn">* $1</span>');
    if (l.length > 300) p.classList.add('long');
    if (i === flagIndex) p.classList.add('flag');
  });

  // Her closing line for the funnel: centred, with the yellow underline accent, straight after the cascade.
  const close = document.createElement('section');
  close.id = 'funnel-close'; close.className = 'sec-funnel-close wrap';
  close.innerHTML = `<p class="statement"><span class="accent">${notes(lines[6])}</span></p>`;
  app.appendChild(close);
}
