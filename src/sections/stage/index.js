// Section `stage`: the dark trail-head screen from the guide, revealed as a stage. Footlights flicker on, a spotlight
// finds the detective and the companion (same poses as #trailhead), the brick marquee lights up "1 in 423"
// (computed from the stats pack), the three stage.lines appear one per scroll step, and on the last the light
// widens: the white dome grows to hold the cast, the props from the story (race track, VIP rope, shop shelves, balance
// scale, LEGOtron) walk on one at a time, then the story's moving characters hop on beside the pair.
// Scroll drives it (sticky stage in a tall section).
import './stage.css';
import { stage as C , curtains as END } from '../../../content/medium.js';
import b48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import b13 from '../../../data/stats_pack/beats_1_3_numbers.json';
import { t } from '../../lib/section.js';
import { svgEl } from '../../lib/brick.js';
import { goose as gooseFig, detective, GUIDES, machine, person } from '../../lib/figures.js';
import { reduced } from '../../lib/state.js';

export const id = 'stage';

// "1 in N": ideas ever submitted / ideas ever approved, rounded (32,979 / 78 = 422.8 -> 423)
export const odds = () => Math.round(b48.base.base / b13.beat1.ever_approved);

// ---- small brick props (viewBox-based, ink outline, same flat style as the figures) ----
function root(vw, vh, size, label) {
  const s = svgEl('svg', { viewBox: `0 0 ${vw} ${vh}`, width: +(size * vw / vh).toFixed(1), height: size, role: 'img', 'aria-label': label });
  return [s, svgEl('g', {}, s)];
}
function brick(g, x, y, w, h, fill, studs = 0) {
  svgEl('rect', { x, y, width: w, height: h, rx: 1.2, fill, stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
  const sw = w / (studs || 1);
  for (let i = 0; i < studs; i++) svgEl('rect', { x: x + i * sw + sw * 0.22, y: y - 2.6, width: sw * 0.56, height: 2.6, fill, stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
}
const raceTrack = (size) => {
  const [s, g] = root(92, 56, size, 'A small brick race track with a start line and a finish arch');
  brick(g, 2, 36, 88, 14, 'var(--green)', 0);
  for (let x = 10; x < 84; x += 12) svgEl('rect', { x, y: 42, width: 7, height: 2, fill: 'var(--page)' }, g);
  brick(g, 8, 18, 4, 18, 'var(--ink-2)'); brick(g, 12, 18, 12, 7, 'var(--red)');       // start post and flag
  brick(g, 66, 14, 5, 22, 'var(--blue)', 1); brick(g, 82, 14, 5, 22, 'var(--blue)', 1); // finish arch
  brick(g, 64, 8, 25, 7, 'var(--yellow)', 4);
  brick(g, 30, 28, 6, 8, 'var(--orange)'); brick(g, 30, 21, 6, 7, 'var(--page)', 1);   // a runner
  return s;
};
const vipRope = (size) => {
  const [s, g] = root(76, 56, size, 'A small brick VIP rope between two posts on a red carpet');
  brick(g, 2, 46, 72, 6, 'var(--red)', 0);                                              // carpet
  [8, 56].forEach((x) => { brick(g, x, 44, 12, 4, 'var(--ink-2)'); brick(g, x + 3, 18, 6, 26, 'var(--yellow)'); svgEl('circle', { cx: x + 6, cy: 15, r: 5, fill: 'var(--yellow)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, g); });
  svgEl('path', { d: 'M15 18 Q38 44 61 18', fill: 'none', stroke: 'var(--ink)', 'stroke-width': 5.5, 'stroke-linecap': 'round' }, g);
  svgEl('path', { d: 'M15 18 Q38 44 61 18', fill: 'none', stroke: 'var(--red)', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  return s;
};
const shopShelves = (size) => {
  const [s, g] = root(72, 62, size, 'Small brick shop shelves stacked with boxes');
  brick(g, 4, 4, 5, 56, 'var(--orange)'); brick(g, 63, 4, 5, 56, 'var(--orange)');
  [18, 38, 56].forEach((y) => brick(g, 4, y, 64, 4, 'var(--orange)'));
  [['var(--blue)', 12], ['var(--red)', 26], ['var(--yellow)', 40], ['var(--green)', 52]].forEach(([c, x], i) => brick(g, x, 8 + (i % 2) * 2, 10, 10 - (i % 2) * 2, c, 0));
  [['var(--yellow)', 12], ['var(--blue)', 30], ['var(--red)', 46]].forEach(([c, x]) => brick(g, x, 26, 12, 12, c, 0));
  [['var(--green)', 14], ['var(--orange)', 28], ['var(--page)', 44]].forEach(([c, x]) => brick(g, x, 45, 12, 11, c, 0));
  return s;
};
const balanceScale = (size) => {
  const [s, g] = root(84, 62, size, 'A small brick balance scale');
  brick(g, 26, 54, 32, 6, 'var(--ink-2)'); brick(g, 38, 16, 8, 38, 'var(--yellow)');
  svgEl('circle', { cx: 42, cy: 14, r: 4, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
  const beam = svgEl('g', { transform: 'rotate(-7 42 14)' }, g);
  brick(beam, 6, 11, 72, 6, 'var(--blue)');
  [[8, 'var(--yellow)'], [76, 'var(--red)']].forEach(([x, c]) => {
    svgEl('path', { d: `M${x} 17 L${x - 7} 38 M${x} 17 L${x + 7} 38`, stroke: 'var(--ink)', 'stroke-width': 1, fill: 'none' }, beam);
    brick(beam, x - 9, 38, 18, 4, c);
  });
  brick(beam, 2, 32, 12, 6, 'var(--yellow)');
  return s;
};

export function mount(app) {
  const sec = document.createElement('section');
  sec.id = id; sec.className = 'sec-stage';
  const bulbs = Array.from({ length: 16 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
  sec.innerHTML = `<div class="rig">
    <div class="beam" aria-hidden="true"></div>
    <div class="marquee"><span class="mq-studs" aria-hidden="true"></span><b>1 in ${odds()}</b><span class="mq-sub">ideas make it onto shelves</span></div>
    <div class="lines" aria-live="polite">${C.lines.map((l) => t(l, 'p', 'line')).join('')}</div>
    <div class="cast"><div class="party" role="img" aria-label="The brick-built detective and the companion stand centre stage in the spotlight."><span class="det"></span><span class="pal"></span></div></div>
    <div class="lane" aria-hidden="true"><span class="goose"><span class="waddle"></span></span><span class="egg"></span></div>
    <div class="footlights" aria-hidden="true">${bulbs}</div>
    <div class="curtain l" aria-hidden="true"></div><div class="curtain r" aria-hidden="true"></div>
    <div class="plaque"><span class="pl-bricks" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--i:${i};--dx:${Math.round((Math.random() - 0.5) * 900)}px;--dy:${Math.round(-200 - Math.random() * 500)}px;--r:${Math.round((Math.random() - 0.5) * 120)}deg"></i>`).join('')}</span><h2>${END.end.text}</h2></div>
    <div class="fringe">
      <div class="btns">
        <button type="button" class="btn again">${END.buttons.again}</button>
        <a class="btn" href="#methods">${END.buttons.methods}</a>
        <a class="btn" href="#extra-findings">${END.buttons.extra}</a>
      </div>
    </div>
  </div>`;
  app.appendChild(sec);

  const rig = sec.querySelector('.rig');
  sec.querySelector('.det').appendChild(detective(150));
  const pal = sec.querySelector('.pal');
  const setGuide = (name) => pal.replaceChildren(GUIDES[name] ? GUIDES[name](118) : GUIDES.duck(118));
  setGuide(window.__guide); document.addEventListener('guide', (e) => setGuide(e.detail.name));
  // The cast, left to right. `k` is the order they arrive in: the five props first (one at a time), then the people.
  const cast = sec.querySelector('.cast'), party = sec.querySelector('.party');
  const big = innerWidth >= 1500, H = big ? 86 : 60, PH = big ? 64 : 44;   // bigger cast on big screens
  // The story's moving characters take the curtain call: the four hunch walkers from the gates (their hunch colours),
  // the bouncer from the 10k Creator Club door, two pace runners, and a fan holding up a sign.
  const hunch = (c) => person(PH, c);
  const bouncer = () => { const s = person(PH, 'var(--ink-2)'); const g = s.firstChild;
    svgEl('rect', { x: 7, y: 5, width: 14, height: 4, fill: 'var(--ink)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);          // cap
    svgEl('rect', { x: 12.5, y: 20, width: 3, height: 12, fill: 'var(--yellow)', stroke: 'var(--ink)', 'stroke-width': .8 }, g); return s; };  // tie
  const fan = () => { const s = person(PH, 'var(--red)'); s.setAttribute('viewBox', '0 -16 34 64'); s.setAttribute('width', (PH * 34 / 64).toFixed(1));
    const g = s.firstChild; svgEl('rect', { x: 24, y: -2, width: 2.4, height: 26, fill: 'var(--ink-2)' }, g);
    svgEl('rect', { x: 17, y: -14, width: 16, height: 13, rx: 1.5, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, g);
    svgEl('path', { d: 'M25 -5 l-4 -4 a2 2 0 0 1 4 -2 a2 2 0 0 1 4 2z', fill: 'var(--red)' }, g); return s; };
  const PEOPLE = [hunch('var(--green)'), hunch('var(--blue)'), hunch('var(--orange)'), hunch('var(--yellow)'), bouncer(), person(PH, 'var(--yellow)'), person(PH, 'var(--yellow)'), fan()];
  const bundle = [
    [PEOPLE[0], 5, -1], [raceTrack(H), 0, -1], [PEOPLE[1], 6, -1], [vipRope(H), 1, -1], [PEOPLE[2], 7, -1], [shopShelves(H), 2, -1], [PEOPLE[3], 8, -1],
    'PARTY',
    [PEOPLE[4], 9, 1], [balanceScale(H), 3, 1], [PEOPLE[5], 10, 1], [machine(H, 'LEGOtron'), 4, 1], [PEOPLE[6], 11, 1], [PEOPLE[7], 12, 1],
  ];
  bundle.forEach((it) => {
    if (it === 'PARTY') return;
    const [svg, k, dir] = it, w = document.createElement('span');
    w.className = 'walk' + (k >= 5 ? ' ppl' : ''); w.style.setProperty('--k', k); w.style.setProperty('--dir', dir);
    if (k >= 5) svg.removeAttribute('role'), svg.setAttribute('aria-hidden', 'true');
    w.appendChild(svg);
    const at = bundle.indexOf(it), pi = bundle.indexOf('PARTY');
    if (at < pi) cast.insertBefore(w, party); else cast.appendChild(w);
  });

  const lines = [...sec.querySelectorAll('.line')];
  let idx = -2, wide = null, lit = null;
  const apply = (i, w, l) => {
    if (i !== idx) { idx = i; lines.forEach((el, k) => el.classList.toggle('on', k === i)); }
    if (w !== wide) { wide = w; rig.classList.toggle('wide', w); }
    if (l !== lit) { lit = l; rig.classList.toggle('lit', l); }
  };
  if (reduced()) { sec.classList.add('still'); lines.forEach((el) => el.classList.add('on')); rig.classList.add('wide', 'lit'); }
  else {
    // One continuous ending on the same stage: lines, then the light widens and the cast comes on and dances,
    // then the golden goose waddles across and leaves an egg, then the curtains close and the bricks fly in to build "The End."
    const T = [0.05, 0.16, 0.27], WIDE = 0.3, GOOSE = 0.6, CLOSE = 0.8;
    const onScroll = () => {
      const r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / span));
      apply(T.reduce((a, x, k) => (p >= x ? k : a), -1), p >= WIDE, r.top < innerHeight * 0.35);
      ending(p);
      document.body.classList.toggle('on-curtains', p >= CLOSE && r.bottom > innerHeight * 0.5);
      document.body.classList.toggle('on-stage', r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4);
    };
    // the goose plays once each time its moment is reached; scrolling back above it resets
    let gooseOn = false, closed = false, tm = [];
    const goose = sec.querySelector('.goose'), waddle = sec.querySelector('.waddle'), egg = sec.querySelector('.egg');
    waddle.appendChild(gooseFig(72));
    egg.innerHTML = '<svg viewBox="0 0 24 30" width="24" height="30" role="img" aria-label="A golden egg"><ellipse cx="12" cy="16" rx="10" ry="13" fill="var(--yellow)" stroke="var(--ink)" stroke-width="1.4"/><ellipse cx="8.5" cy="10.5" rx="2.6" ry="4" fill="#fff" opacity=".55" transform="rotate(18 8.5 10.5)"/></svg>';
    const runGoose = () => {
      // the egg lands in a clear patch of floor: the widest gap between cast members on the front row (nearest 72% across)
      const W = rig.clientWidth, dur = 4200, rr = rig.getBoundingClientRect(), EW = 24, pad = 10;
      const items = [...cast.children].map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0);
      const floor = Math.max(...items.map((r) => r.bottom));
      const row = items.filter((r) => r.bottom > floor - 12).sort((a, b) => a.left - b.left);
      const cr = cast.getBoundingClientRect(), edges = [cr.left + 30, ...row.flatMap((r) => [r.left, r.right]), cr.right - 30];
      let best = null;
      for (let i = 0; i + 1 < edges.length; i += 2) {
        const a = edges[i], b = edges[i + 1], gap = b - a;
        if (gap < EW + pad * 2) continue;
        const mid = (a + b) / 2 - rr.left, score = gap - Math.abs(mid - W * 0.72) * 0.25;
        if (!best || score > best.score) best = { mid, score };
      }
      const eggX = best ? best.mid : W * 0.72;
      egg.style.left = (eggX - EW / 2).toFixed(1) + 'px';
      const at = (eggX - 36 + 110) / (W + 140);
      goose.animate([{ transform: 'translateX(-110px)' }, { transform: `translateX(${W + 30}px)` }], { duration: dur, easing: 'linear', fill: 'forwards' });
      waddle.animate([{ transform: 'rotate(-5deg) translateY(0)' }, { transform: 'rotate(5deg) translateY(-3px)' }], { duration: 340, direction: 'alternate', iterations: Math.ceil(dur / 340) });
      tm.push(setTimeout(() => { rig.classList.add('egg-on');
        egg.animate([{ transform: 'translateY(-46px) scale(.5)', opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 1, offset: 0.55 }, { transform: 'translateY(-9px)', offset: 0.75 }, { transform: 'translateY(0)' }], { duration: 700, easing: 'ease-in' }); }, at * dur));
    };
    const resetGoose = () => { tm.forEach(clearTimeout); tm = []; [goose, waddle, egg].forEach((el) => el.getAnimations().forEach((a) => a.cancel())); rig.classList.remove('egg-on'); };
    function ending(p) {
      if (p >= GOOSE && !gooseOn) { gooseOn = true; runGoose(); }
      if (p < GOOSE - 0.08 && gooseOn) { gooseOn = false; resetGoose(); }
      const c = p >= CLOSE;
      if (c !== closed) {
        closed = c; rig.classList.toggle('closed', c); rig.classList.toggle('dim', c);
        tm.push(setTimeout(() => rig.classList.toggle('show-end', closed), c ? 1500 : 0));
        tm.push(setTimeout(() => rig.classList.toggle('done', closed), c ? 2900 : 0));
      }
    }
    sec.querySelector('.again').addEventListener('click', () => {
      rig.classList.add('lift');
      setTimeout(() => { scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => rig.classList.remove('lift'), 1600); }, 900);
    });
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  }
}
