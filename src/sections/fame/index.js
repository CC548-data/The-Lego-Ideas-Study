// Hunch 2: a famous name helps. The VIP line: two queues of 100 tiny brick figures at the 10,000 door.
import { reduced } from '../../lib/state.js';
import './fame.css';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import { fame as C } from '../../../content/medium.js';
import { svgEl, rng } from '../../lib/brick.js';
import { makeScrolly, t } from '../../lib/section.js';
import { boldNums } from '../fanshop/popover.js';

export const id = 'fame';

const G1 = d48.beat4.gate1_cohort, G2 = d48.beat4.gate2_approval_among_decided;
const FAM = G1['Third-party IP'], ORG = G1.Original;
const A_FAM = G2['Third-party IP'], A_ORG = G2.Original;
const N_FAM = Math.round(FAM.r10k.rate), N_ORG = Math.round(ORG.r10k.rate);   // 9 and 6 figures reach the door
const fix = (v) => Number(v).toFixed(1);

const W = 640, H = 470;
const CELL_W = 16, CELL_H = 17, SC = 0.7;           // queue figure cell and scale (figure is 14 x 22 units)
const FAM_X = 72, ORG_X = 412, Q_Y = 226;

export function mount(app) {
  // one paragraph per beat; key numbers bold
  const para = (b) => t({ ...b, text: boldNums(b.text) });
  const steps = [
    `<span class="hunch-badge">${C.kicker}</span>${t(C.title, 'h2', 'hunch-q')}${para(C.paras[0])}`,
    ...C.paras.slice(1).map(para),
  ];
  const legends = [
    'One figure = one idea | 100 per queue',
    'One figure = one idea | 100 per queue',
    'One figure = one idea | 100 per queue | Door = 10,000 supporters',
    'One figure = one idea | 100 per queue | Door = LEGO review',
    'One figure = one set | Gold lanyard = 3rd party IP | No lanyard = original',
  ];
  const { sec, stage, start } = makeScrolly(app, { id: 'fame', steps, legends });
  sec.dataset.hunch = '2'; sec.dataset.verdict = 'yes,no';

  const svg = svgEl('svg', { class: 'viz fame-viz', viewBox: `0 -44 ${W} ${H + 44}`, role: 'img',
    'aria-label': `Two queues of 100 idea figures at the ${C.labels.door} door (10,000 supporters), famous names in blue and originals in red. About ${N_FAM} famous-name ideas reach 10,000 supporters against ${N_ORG} originals. At LEGO review ${fix(A_FAM.rate)}% of famous-name ideas and ${fix(A_ORG.rate)}% of originals are approved. Inside are the ${A_FAM.approved + A_ORG.approved} sets: ${A_FAM.approved} famous-name ideas with VIP lanyards (existing IP) and ${A_ORG.approved} originals (without).` }, stage);
  svg.dataset.step = '0';

  // ---- reusable figures: 14 x 22 units ----
  const defs = svgEl('defs', {}, svg);
  const mkFig = (idn, colour, lanyard) => {
    const g = svgEl('g', { id: idn }, defs);
    const o = { stroke: 'var(--ink)', 'stroke-width': 1 };
    svgEl('rect', { x: 2.5, y: 15, width: 3.8, height: 7, fill: 'var(--ink-2)', ...o }, g);
    svgEl('rect', { x: 7.7, y: 15, width: 3.8, height: 7, fill: 'var(--ink-2)', ...o }, g);
    svgEl('rect', { x: 1, y: 7.5, width: 12, height: 8.5, fill: colour, ...o }, g);
    svgEl('rect', { x: 3, y: 0.5, width: 8, height: 7, fill: 'var(--page)', ...o }, g);
    svgEl('rect', { x: 4.6, y: 3, width: 1.5, height: 1.5, fill: 'var(--ink)' }, g);
    svgEl('rect', { x: 8, y: 3, width: 1.5, height: 1.5, fill: 'var(--ink)' }, g);
    if (lanyard) {
      svgEl('path', { d: 'M4.6 7.6 L7 12.4 L9.4 7.6', fill: 'none', stroke: 'var(--yellow)', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, g);
      svgEl('rect', { x: 5.6, y: 11.8, width: 2.8, height: 3, fill: 'var(--yellow)', stroke: 'var(--ink)', 'stroke-width': .7 }, g);
    }
  };
  mkFig('fm-fam', 'var(--blue)', true);
  mkFig('fm-org', 'var(--red)', false);
  mkFig('fm-fam-nl', 'currentColor', false);

  const place = (n, x, y, s) => { n.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
  const use = (parent, href, cls) => svgEl('use', { href: '#' + href, class: cls }, parent);

  // ---- scene furniture ----
  const scene = svgEl('g', { class: 'scene' }, svg);
  // carpet for the famous queue, plain baseplate for the originals
  svgEl('rect', { class: 'plate', x: ORG_X - 14, y: Q_Y - 24, width: 10 * CELL_W + 22, height: 10 * CELL_H + 36, rx: 6 }, scene);
  const carpet = svgEl('g', { class: 'carpet' }, scene);
  svgEl('rect', { x: FAM_X - 12, y: Q_Y - 30, width: 10 * CELL_W + 20, height: 10 * CELL_H + 44, fill: 'var(--red)', stroke: 'var(--ink)', 'stroke-width': 1.2, rx: 3 }, carpet);
  svgEl('rect', { x: FAM_X - 7, y: Q_Y - 25, width: 10 * CELL_W + 10, height: 10 * CELL_H + 34, fill: 'none', stroke: 'var(--yellow)', 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, carpet);
  // velvet rope on the carpet's door side
  const rope = svgEl('g', { class: 'rope' }, scene);
  const rx = FAM_X + 10 * CELL_W + 14, posts = [Q_Y - 30, Q_Y + 30, Q_Y + 90, Q_Y + 150, Q_Y + 214];
  posts.forEach((py, k) => {
    if (k) svgEl('path', { d: `M${rx} ${posts[k - 1] + 6} Q${rx + 9} ${(posts[k - 1] + py) / 2 + 12} ${rx} ${py + 6}`, fill: 'none', stroke: 'var(--red)', 'stroke-width': 3.4, 'stroke-linecap': 'round' }, rope);
    svgEl('rect', { x: rx - 2, y: py + 6, width: 4, height: 14, fill: 'var(--ink-2)' }, rope);
    svgEl('rect', { x: rx - 6, y: py + 18, width: 12, height: 4, rx: 1, fill: 'var(--ink-2)', stroke: 'var(--ink)', 'stroke-width': 1 }, rope);
    svgEl('circle', { cx: rx, cy: py + 4, r: 4.6, fill: 'var(--yellow)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, rope);
  });
  // fans with signs (blank signs with a star or heart, no names)
  const fans = svgEl('g', { class: 'fans' }, scene);
  [[8, 232, 'var(--orange)', 0], [24, 262, 'var(--green)', 1], [8, 292, 'var(--purple)', 2], [26, 322, 'var(--yellow)', 3]].forEach(([x, y, c, k]) => {
    const f = svgEl('g', { class: 'fan', style: `--k:${k}` }, fans);
    const u = use(f, 'fm-fam-nl'); place(u, x, y, 1.1);
    u.style.color = c;
    svgEl('rect', { x: x - 1, y: y - 20, width: 3, height: 22, fill: 'var(--ink-2)' }, f);
    const sign = svgEl('g', {}, f);
    svgEl('rect', { x: x - 8, y: y - 36, width: 20, height: 17, rx: 2, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, sign);
    svgEl('path', { d: k % 2 ? `M${x + 2} ${y - 22} l-4.5 -4.5 a2.6 2.6 0 0 1 4.5 -3.4 a2.6 2.6 0 0 1 4.5 3.4z` : `M${x + 2} ${y - 33} l1.6 3.4 3.6 .4 -2.7 2.4 .8 3.6 -3.3 -1.9 -3.3 1.9 .8 -3.6 -2.7 -2.4 3.6 -.4z`, fill: 'var(--red)' }, sign);
  });
  // the door
  const door = svgEl('g', { class: 'door' }, scene);
  svgEl('rect', { x: 262, y: 28, width: 116, height: 112, rx: 4, fill: 'var(--plate)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, door);
  svgEl('rect', { x: 272, y: 40, width: 96, height: 100, fill: 'var(--ink)' }, door);
  svgEl('rect', { class: 'leaf l', x: 272, y: 40, width: 48, height: 100, fill: 'var(--blue)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, door);
  svgEl('rect', { class: 'leaf r', x: 320, y: 40, width: 48, height: 100, fill: 'var(--blue)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, door);
  svgEl('circle', { cx: 314, cy: 94, r: 3, fill: 'var(--yellow)' }, door);
  svgEl('circle', { cx: 326, cy: 94, r: 3, fill: 'var(--yellow)' }, door);
  // the club sign over the door: a black-and-gold plaque ringed with marquee bulbs that chase
  const sign = svgEl('g', { class: 'club-sign' }, door);
  const SX = 206, SY = -38, SW = 228, SH = 56;
  svgEl('line', { x1: 280, y1: SY + SH, x2: 280, y2: 28, class: 'sign-rod' }, sign);
  svgEl('line', { x1: 360, y1: SY + SH, x2: 360, y2: 28, class: 'sign-rod' }, sign);
  svgEl('rect', { x: SX, y: SY, width: SW, height: SH, rx: 7, class: 'sign-plate' }, sign);
  svgEl('rect', { x: SX + 5, y: SY + 5, width: SW - 10, height: SH - 10, rx: 4, class: 'sign-inner' }, sign);
  const bulbs = svgEl('g', { class: 'bulbs' }, sign);
  let bi = 0;
  const bulb = (x, y) => svgEl('circle', { cx: x, cy: y, r: 2.3, class: 'bulb ' + (bi++ % 2 ? 'b' : 'a') }, bulbs);
  for (let x = SX + 10; x <= SX + SW - 10; x += 12) bulb(x, SY + 2.6);
  for (let y = SY + 12; y <= SY + SH - 12; y += 11) bulb(SX + SW - 2.6, y);
  for (let x = SX + SW - 10; x >= SX + 10; x -= 12) bulb(x, SY + SH - 2.6);
  for (let y = SY + SH - 12; y >= SY + 12; y -= 11) bulb(SX + 2.6, y);
  svgEl('text', { class: 'doorlab club', x: 320, y: SY + SH / 2 + 8, 'text-anchor': 'middle' }, sign).textContent = C.labels.door;
  // two little sparkles
  [[SX - 10, SY + 6, 6], [SX + SW + 9, SY + SH - 8, 5]].forEach(([x, y, r]) =>
    svgEl('path', { class: 'spark', d: `M${x} ${y - r}L${x + r * 0.3} ${y - r * 0.3}L${x + r} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r}L${x - r * 0.3} ${y + r * 0.3}L${x - r} ${y}L${x - r * 0.3} ${y - r * 0.3}Z` }, sign));

  // ---- the two queues ----
  const mk = (href, x0, order) => Array.from({ length: 100 }, (_, i) => {
    const row = Math.floor(i / 10), col = i % 10;
    const n = use(scene, href, 'q');
    n.dataset.i = i;
    const p = { x: x0 + col * CELL_W, y: Q_Y + row * CELL_H };
    return { n, ...p, row, col, pass: order.indexOf(i) };
  });
  // the front row figures nearest the door go through: famous reads right to left, originals left to right
  const famQ = mk('fm-fam', FAM_X, Array.from({ length: N_FAM }, (_, k) => 9 - k));
  const orgQ = mk('fm-org', ORG_X, Array.from({ length: N_ORG }, (_, k) => k));
  // door waiting area: two short rows either side of the door
  const wait = (side, k) => {
    const row = k < 5 ? 0 : 1, c = k % 5;
    return side === 'f' ? { x: 244 - c * 17, y: 148 + row * 22 } : { x: 380 + c * 17, y: 148 + row * 22 };
  };
  const shown = { f: new Set(), o: new Set() };
  const apply = (q, side, step) => q.forEach((f) => {
    const passer = f.pass >= 0;
    let x = f.x, y = f.y, op = step >= 0 ? 1 : 0, s = SC;
    if (step >= 1 && !passer) y -= CELL_H;
    if (step >= 1 && passer) { const w = wait(side, f.pass); x = w.x; y = w.y; s = 0.85; }
    if (step >= 3) { op = 0; }
    f.n.style.opacity = op;
    f.n.style.transitionDelay = step === 0 ? `${(f.row * 10 + f.col) * 6}ms` : step === 1 ? `${(f.pass >= 0 ? f.pass : f.col) * 40}ms` : '0ms';
    place(f.n, x, y, s);
    f.n.classList.toggle('pass', step >= 1 && passer);
  });

  // 'Right?' beat: a question mark over the famous queue
  const pq = svgEl('g', { class: 'pausemark' }, scene);
  svgEl('rect', { x: FAM_X + 60, y: 150, width: 40, height: 34, rx: 8, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 1.4 }, pq);
  svgEl('path', { d: `M${FAM_X + 74} 184 l-6 12 l16 -12z`, fill: 'var(--page)', stroke: 'var(--ink)', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, pq);
  svgEl('text', { x: FAM_X + 80, y: 176, 'text-anchor': 'middle', class: 'pq' }, pq).textContent = '?';

  // labels under the queues
  const lab = (x, txt, cls) => svgEl('text', { class: cls, x, y: Q_Y + 10 * CELL_H + 30, 'text-anchor': 'middle' }, scene);
  lab(FAM_X + 80, '', 'qlab').textContent = C.labels.famous;
  lab(ORG_X + 80, '', 'qlab').textContent = C.labels.original;
  const val = (x) => svgEl('text', { class: 'qval', x, y: Q_Y + 10 * CELL_H + 52, 'text-anchor': 'middle' }, scene);
  const vF = val(FAM_X + 80), vO = val(ORG_X + 80);
  const setVals = (step) => {
    const txt = step === 1 ? [`${fix(FAM.r10k.rate)}% reach the door`, `${fix(ORG.r10k.rate)}% reach the door`]
      : step === 2 ? [`${fix(A_FAM.rate)}% approved`, `${fix(A_ORG.rate)}% approved`] : ['', ''];
    vF.textContent = txt[0]; vO.textContent = txt[1];
  };

  // bouncer, VIP pass and the shrug
  const bouncer = svgEl('g', { class: 'bouncer' }, scene);
  // stands beside the door on the famous side (on the page, not in front of the blue doors)
  const bg = svgEl('g', { transform: 'translate(234 100) scale(1.8)' }, bouncer);
  const o = { stroke: 'var(--ink)', 'stroke-width': 1 };
  svgEl('rect', { x: 2.5, y: 15, width: 3.8, height: 7, fill: 'var(--ink)', ...o }, bg);
  svgEl('rect', { x: 7.7, y: 15, width: 3.8, height: 7, fill: 'var(--ink)', ...o }, bg);
  svgEl('rect', { x: 0, y: 7.5, width: 14, height: 8.5, fill: 'var(--ink-2)', ...o }, bg);
  svgEl('rect', { x: 4, y: 7.5, width: 6, height: 8.5, fill: 'var(--yellow)', ...o }, bg);
  const arms = svgEl('g', { class: 'arms' }, bg);
  svgEl('rect', { x: -2.4, y: 8.4, width: 2.6, height: 6.5, fill: 'var(--ink-2)', ...o }, arms);
  svgEl('rect', { x: 13.8, y: 8.4, width: 2.6, height: 6.5, fill: 'var(--ink-2)', ...o }, arms);
  svgEl('rect', { x: 3, y: 0.5, width: 8, height: 7, fill: 'var(--page)', ...o }, bg);
  svgEl('rect', { x: 3, y: 0.5, width: 8, height: 2.6, fill: 'var(--ink)', ...o }, bg);   // cap
  svgEl('rect', { x: 4.6, y: 4, width: 1.5, height: 1.5, fill: 'var(--ink)' }, bg);
  svgEl('rect', { x: 8, y: 4, width: 1.5, height: 1.5, fill: 'var(--ink)' }, bg);
  const q = svgEl('text', { class: 'qmark', x: 247, y: 92, 'text-anchor': 'middle' }, bouncer); q.textContent = '?';
  const pass = svgEl('g', { class: 'vip' }, scene);
  svgEl('rect', { x: -9, y: -6, width: 18, height: 12, rx: 2, fill: 'var(--yellow)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, pass);
  svgEl('path', { d: 'M0 -3.4 l1.3 2.7 2.9 .4 -2.1 2 .5 2.9 -2.6 -1.4 -2.6 1.4 .5 -2.9 -2.1 -2 2.9 -.4z', fill: 'var(--ink)' }, pass);

  // ---- inside: the 78 sets ----
  const inside = svgEl('g', { class: 'inside' }, svg);
  svgEl('rect', { class: 'plate', x: 36, y: 44, width: 568, height: 340, rx: 8 }, inside);
  svgEl('text', { class: 'inlab', x: 320, y: 78, 'text-anchor': 'middle' }, inside).textContent = C.labels.inside;
  const nF = A_FAM.approved, nO = A_ORG.approved, total = nF + nO;
  const COLS = 13, IW = 40, IH = 40, IX = 320 - (COLS * IW) / 2, IY = 98;
  const inFigs = [];
  for (let i = 0; i < total; i++) {
    const row = Math.floor(i / COLS), col = i % COLS;
    const n = use(inside, i < nF ? 'fm-fam' : 'fm-org', 'ifig');
    place(n, IX + col * IW + 8, IY + row * IH, 1.3);
    n.style.transitionDelay = `${i * 14}ms`;
    inFigs.push(n);
  }
  const brace = (txt, x, cls) => { const e = svgEl('text', { class: 'incount ' + cls, x, y: 366, 'text-anchor': 'middle' }, inside); e.textContent = txt; };
  brace(`${nF} existing IP`, 190, 'f'); brace(`${nO} original`, 450, 'o');

  // ---- step states ----
  const set = (step) => {
    svg.dataset.step = step;
    apply(famQ, 'f', step); apply(orgQ, 'o', step);
    setVals(step);
    // VIP pass hovers between the famous waiting area and the bouncer at step 2
    place(pass, step >= 2 ? 214 : 244, step >= 2 ? 122 : 148, 1);
    inside.classList.toggle('on', step >= 3);
  };
  set(0);
  // Start with the queue empty for the first reveal, then let step 0 fade it in.
  [...famQ, ...orgQ].forEach((f) => { f.n.style.opacity = 0; });
  // five cards, four visual states: the 'Right?' card is a pause with a question mark over the famous queue
  const VIZ = [0, 0, 1, 2, 3];
  start((i) => { set(VIZ[i] ?? 3); svg.dataset.pause = i === 1 ? '1' : '0'; });
  // the answer to the last question waits: it appears after a little more scrolling, once the question has had time to land
  const ans = sec.querySelector('.reveal-ans');
  if (ans) {
    const q = ans.closest('.step');
    let onY = null;
    const check = () => {
      const on = q.classList.contains('on');
      if (on && onY === null) onY = scrollY;
      if (!on) onY = null;
      ans.classList.toggle('in', reduced() || (on && scrollY - onY > (innerWidth < 900 ? 45 : 100)));
    };
    addEventListener('scroll', check, { passive: true }); addEventListener('resize', check); check();
  }
}
