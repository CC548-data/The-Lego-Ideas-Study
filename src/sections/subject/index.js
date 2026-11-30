// Hunch 3: the subject matters. A 5x5 grid of subject icons flies into a sorted column of bars (share of all ideas),
// then the bars re-measure to share of the 78 sets, with the ideas length left as a faint ghost bar.
import './subject.css';
import { select } from 'd3-selection';
import 'd3-transition';
import { easeCubicInOut } from 'd3-ease';
import extra from '../../../data/stats_pack/story_extra.json';
import { subject as C } from '../../../content/medium.js';
import { svgEl } from '../../lib/brick.js';
import { makeScrolly, t, num, hover } from '../../lib/section.js';
import { tip } from '../../lib/tip.js';
import { reduced } from '../../lib/state.js';
import { icon, stackIcon } from './icons.js';
import { sortingPopover, boldNums } from '../fanshop/popover.js';

export const id = 'subject';

// 8 group tints, orange leads (Screen & media is the biggest group and the one the story is about).
const GROUPS = [
  ['Screen & media', 'var(--orange)'], ['Places & buildings', 'var(--blue)'], ['Vehicles & machines', 'var(--red)'],
  ['History, science & nature', 'var(--green)'], ['Fantasy, sci-fi & festive', 'var(--purple)'], ['Everyday & food', '#D9A21E'],
  ['Original & LEGO', '#D9709A'], ['Brands & sport', '#8B6B4A'],
];
const TINT = Object.fromEntries(GROUPS);
const SHORT = {
  'Towns, Buildings & Modular Scenes': 'Towns & Modular', 'Film & TV': 'Film & TV', 'Real-World Vehicles & Transport': 'Vehicles',
  'Nature, Animals & Plants': 'Nature', 'Animation, Anime & Cartoons': 'Animation', 'Fantasy, Medieval & Castles': 'Fantasy & Castles',
  'Space & Science': 'Space & Science', 'Video Games': 'Video Games', 'Landmarks & Real Places': 'Landmarks',
  'Sci-Fi, Steampunk & Mechs': 'Sci-Fi & Mechs', 'Vintage & Everyday Objects': 'Vintage Objects', 'Working Mechanisms & Machines': 'Mechanisms',
  'Pirates, Western & Adventure': 'Pirates & Western', 'History, Art & Culture': 'History & Art', 'LEGO & Brick Culture': 'Brick Culture',
  'Board Games & Puzzles': 'Board Games', 'Books & Literature': 'Books', 'Music & Performing Arts': 'Music & Arts',
  'Seasonal & Holiday': 'Seasonal', 'Comics & Superheroes': 'Comics', 'Brands & Consumer Products': 'Brands', 'Sports & Motorsport': 'Sports',
  'Food & Drink': 'Food & Drink', 'Original Stories & Characters': 'Original Stories', 'Book Nooks & Bookends': 'Book Nooks',
};

const TOTAL = extra.base;
const cats = extra.categories;
const SETS = cats.reduce((a, c) => a + c.sets, 0);
const fmt = (v) => (v >= 0.095 ? Math.round(v * 100) : (v * 100).toFixed(1).replace(/\.0$/, '')) + '%';
const setsWord = (n) => `${num(n)} ${n === 1 ? 'set' : 'sets'}`;
const tipHtml = (c) => `${c.name}: ${num(c.ideas)} ideas, ${setsWord(c.sets)}`;

export function mount(app) {
  // An insight with a <br> is a lead line (slightly bigger), a paragraph break, then the detail.
  const para = (b) => {
    const [lead, ...rest] = boldNums(b.text).split(/<br\s*\/?>/);
    if (!rest.length) return t({ ...b, text: lead });
    return t({ ...b, text: lead }, 'p', 'sub-lead') + rest.map((r) => t({ ...b, text: r.trim() })).join('');
  };
  const steps = [
    `<span class="hunch-badge">${C.kicker}</span>${t(C.title, 'h2', 'hunch-q')}${para(C.paras[0])}<div class="sub-foot">${t(C.foot, 'p', 'foot')}</div>`,
    ...C.paras.slice(1).map(para),
  ];
  const { sec, stage, start } = makeScrolly(app, { id, steps, legends: C.legends });
  sec.dataset.hunch = '3'; sec.dataset.verdict = C.verdict.join(',');

  const top5 = [...cats].sort((a, b) => b.ideas - a.ideas).slice(0, 3).map((c) => `${c.name} ${fmt(c.ideas / TOTAL)} of ideas, ${fmt(c.sets / SETS)} of sets`).join('; ');
  const vt = document.createElement('p'); vt.className = 'viz-title'; stage.insertBefore(vt, stage.firstChild);
  const VT = ['25 categories', `Share of all ${num(TOTAL)} ideas`, `Share of the ${SETS} produced sets`, `Share of the ${SETS} produced sets`];
  const box = document.createElement('div'); box.className = 'sbox'; stage.insertBefore(box, vt.nextSibling);
  const svg = svgEl('svg', { class: 'viz', role: 'img',
    'aria-label': `25 categories, shown first as a grid, then as bars of each subject's share of all ${num(TOTAL)} ideas, then as its share of the ${SETS} sets. ${top5}. Full counts in the table below.` }, box);
  const key = document.createElement('div'); key.className = 'gkey'; key.setAttribute('aria-hidden', 'true');
  key.innerHTML = GROUPS.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('');
  stage.insertBefore(key, box.nextSibling);
  const more = document.createElement('button'); more.type = 'button'; more.className = 'more'; more.hidden = true;
  stage.insertBefore(more, key.nextSibling);
  sortingPopover(sec.querySelector('.sub-foot'));
  const tbl = document.createElement('table'); tbl.className = 'sr';
  tbl.innerHTML = `<caption>Ideas and sets by subject</caption><tr><th>Subject</th><th>Ideas</th><th>Sets</th></tr>` +
    cats.map((c) => `<tr><td>${c.name}</td><td>${num(c.ideas)}</td><td>${c.sets}</td></tr>`).join('');
  stage.appendChild(tbl);

  sec.classList.add('at0');
  const mq = matchMedia('(max-width:899px)');
  let M = mq.matches, expanded = false, step = 0, beat = 0, G, items = [], E;
  const animOK = () => !reduced();

  // ---------- build all marks once per layout (desktop / phone) ----------
  function build() {
    M = mq.matches;
    svg.replaceChildren();
    const mobCollapsed = M && !expanded;
    const mp = expanded ? 23 : 25;
    G = M
      ? { W: 390, H: expanded ? 25 * mp + 14 : 318, gw: 78, gh: 60, gx: 39, gy: 24, gs: 0.85, ly: 28, is: 0.46, ix: 12, lx: 28, bx: 136, barMax: 218, bh: 11, pitch: mp,
          rowY: (i) => 14 + i * mp }
      : { W: 700, H: 620, gw: 140, gh: 118, gx: 70, gy: 56, gs: 1.15, ly: 36, is: 0.56, ix: 22, lx: 46, bx: 176, barMax: 420, bh: 13, pitch: 23.6,
          rowY: (i) => 16 + i * 23.6 };
    svg.setAttribute('viewBox', `0 0 ${G.W} ${G.H}`);
    box.classList.toggle('open', M && expanded);
    svg.style.maxHeight = M && expanded ? 'none' : '';
    if (M && expanded) { svg.style.width = '100%'; svg.style.height = 'auto'; } else { svg.style.height = ''; }

    // grid order: grouped by tint, biggest first inside a group
    const order = [...cats].sort((a, b) => GROUPS.findIndex((g) => g[0] === a.group) - GROUPS.findIndex((g) => g[0] === b.group) || b.ideas - a.ideas);
    const mk = (c, k, isElse) => {
      const g = svgEl('g', { class: 'item' }, svg);
      const tint = isElse ? 'var(--ink-3)' : TINT[c.group];
      const o = { c, k, g, isElse };
      o.bars = svgEl('g', { class: 'bars' }, g);
      o.ghost = svgEl('rect', { class: 'ghost', x: G.bx, y: -G.bh / 2, width: 0, height: G.bh, rx: 2 }, o.bars);
      o.bar = svgEl('rect', { class: 'bar', x: G.bx, y: -G.bh / 2, width: 0, height: G.bh, rx: 2, fill: tint }, o.bars);
      o.val = svgEl('text', { class: 'val', x: 0, y: G.bh / 2 - 1.5 }, o.bars);
      o.gl = svgEl('g', { class: 'glab' }, g);
      const label = isElse ? 'Everything else' : SHORT[c.name];
      const tx = svgEl('text', { class: 'lab', 'text-anchor': 'middle', y: 0 }, o.gl);
      if (M) {   // two lines on phones
        const w = label.split(' '); let a = label, b = '';
        if (label.length > 12 && w.length > 1) { let best = 1; for (let i = 1; i < w.length; i++) if (Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length) < Math.abs(w.slice(0, best).join(' ').length - w.slice(best).join(' ').length)) best = i; a = w.slice(0, best).join(' '); b = w.slice(best).join(' '); }
        const s1 = svgEl('tspan', { x: 0, dy: 0 }, tx); s1.textContent = a;
        if (b) { const s2 = svgEl('tspan', { x: 0, dy: 11.5 }, tx); s2.textContent = b; }
      } else tx.textContent = label;
      o.rl = svgEl('text', { class: 'lab row', 'text-anchor': 'start', y: 0 }, g); o.rl.textContent = label;
      o.ig = isElse ? stackIcon(g, tint) : icon(g, c.name, tint);
      o.hit = svgEl('rect', { class: 'hit', tabindex: 0, role: 'img', 'aria-label': tipHtml(c) }, g);
      hover(o.hit, () => tipHtml(o.c));
      o.hit.addEventListener('click', (e) => { const T = tip(); T.show(tipHtml(o.c), e.clientX, e.clientY); clearTimeout(o.hit._t); o.hit._t = setTimeout(() => T.hide(), 2600); });
      o.hit.addEventListener('focus', () => { const r = o.hit.getBoundingClientRect(); tip().show(tipHtml(o.c), r.left + r.width / 2, r.top); });
      o.hit.addEventListener('blur', () => tip().hide());
      if (c.group === 'Screen & media') g.classList.add('screen');
      return o;
    };
    items = order.map((c, k) => mk(c, k, false));
    E = mk({ name: 'Everything else', ideas: 0, sets: 0, group: '' }, 99, true);
    items.push(E);
    E.g.style.display = mobCollapsed ? '' : 'none';
    more.hidden = !(M && step >= 1);
    more.textContent = expanded ? 'Show top 10' : 'Show all 25 categories';
  }

  // ---------- one function places every mark for a beat ----------
  const T = (sel, delay, dur, animate) => (animate ? sel.transition().delay(delay).duration(dur).ease(easeCubicInOut) : sel.interrupt());
  function apply(b, from, animate) {
    const real = items.filter((o) => !o.isElse);
    let rows = [];
    if (b > 0) {
      const sorted = [...real].sort(b === 1 ? (x, y) => y.c.ideas - x.c.ideas : (x, y) => y.c.sets - x.c.sets || y.c.ideas - x.c.ideas);
      if (M && !expanded) {
        const rest = sorted.slice(10);
        E.c.ideas = rest.reduce((a, o) => a + o.c.ideas, 0); E.c.sets = rest.reduce((a, o) => a + o.c.sets, 0);
        E.c.name = 'Everything else'; E.restSet = new Set(rest);
        rows = [...sorted.slice(0, 10), E];
      } else rows = sorted;
      if (!(M && !expanded)) E.restSet = new Set();
    }
    const idx = new Map(rows.map((o, i) => [o, i]));
    const share = (o) => o.c.ideas / TOTAL, sShare = (o) => o.c.sets / SETS;
    const dom = Math.max(...rows.map((o) => Math.max(b === 1 ? share(o) : sShare(o), b === 2 ? share(o) : 0)), 0.01) * 1.02;
    const px = (v) => (v / dom) * G.barMax;
    const fly = from === 0 && b > 0, swap = from === 1 && b === 2;
    const nr = rows.length;

    items.forEach((o) => {
      if (o.isElse && !(M && !expanded)) return;
      const inRow = idx.has(o);
      const hiddenInElse = M && !expanded && !inRow && !o.isElse && b > 0;
      const ri = inRow ? idx.get(o) : (hiddenInElse ? nr - 1 : 0);
      const y = G.rowY(ri);
      const col = o.k % 5, row = Math.floor(o.k / 5);
      const gx = G.gx + col * G.gw, gy = G.gy + row * G.gh;
      const sel = (n) => select(n);
      const order = inRow ? ri : (o.k % 8);
      const moveDelay = swap ? 900 + order * 18 : fly ? order * 26 : order * 8;
      const moveDur = swap || fly ? 900 : 500;
      let ix, iy, is, iop = 1;
      if (b === 0) { ix = gx; iy = gy; is = G.gs; } else { ix = G.ix; iy = y; is = G.is; iop = hiddenInElse ? 0 : 1; }
      if (hiddenInElse) { is = 0.25; }
      T(sel(o.ig), moveDelay, moveDur, animate).attr('transform', `translate(${ix} ${iy}) scale(${is})`).style('opacity', o.isElse && b === 0 ? 0 : iop);
      T(sel(o.gl), 0, 250, animate).style('opacity', b === 0 ? 1 : 0);
      sel(o.gl).attr('transform', `translate(${gx} ${gy + G.ly})`);
      // row label: sits at the row start (phone: above the bar)
      const lx = G.lx, ly = y + 4.2;
      T(sel(o.rl), b === 0 ? 0 : fly ? 500 : moveDelay, b === 0 ? 150 : moveDur, animate)
        .attr('transform', b === 0 ? `translate(${gx} ${gy})` : `translate(${lx} ${ly})`).style('opacity', b === 0 || hiddenInElse ? 0 : 1);
      // bars
      const barY = y;
      T(sel(o.bars), moveDelay, moveDur, animate).attr('transform', `translate(0 ${barY})`);
      const iw = b > 0 ? px(share(o)) : 0;
      const bw = b === 0 ? 0 : b === 1 ? iw : px(sShare(o));
      const growDelay = fly ? 800 + order * 20 : swap ? 0 : 0;
      const growDur = animate ? (swap ? 800 : 650) : 0;
      T(sel(o.bar), growDelay, growDur, animate).attr('width', bw);
      T(sel(o.ghost), growDelay, growDur, animate).attr('width', iw).style('opacity', b === 2 ? 1 : 0);
      const v = b === 1 ? share(o) : sShare(o);
      const vx = G.bx + Math.max(bw, b === 2 ? iw : 0) + 6;
      o.val.textContent = b === 0 ? '' : fmt(v);
      T(sel(o.val), growDelay, growDur, animate).attr('transform', `translate(${vx} 0)`).style('opacity', b === 0 || hiddenInElse ? 0 : 1);
      // hit area
      const hit = o.hit;
      if (b === 0) {
        // the hover box wraps the icon and its name with even padding above and below
        const pad = G.gh > 80 ? 12 : 5, top = gy - 19 * G.gs - pad, bot = gy + G.ly + 4 + pad;
        hit.setAttribute('x', gx - G.gw / 2 + 4); hit.setAttribute('y', top); hit.setAttribute('width', G.gw - 8); hit.setAttribute('height', bot - top);
      }
      else { hit.setAttribute('x', 0); hit.setAttribute('y', y - G.pitch / 2); hit.setAttribute('width', G.W); hit.setAttribute('height', G.pitch); }
      hit.style.pointerEvents = hiddenInElse ? 'none' : '';
      hit.setAttribute('tabindex', hiddenInElse ? -1 : 0);
      hit.setAttribute('aria-label', tipHtml(o.c));
      // bold outline for growers, fade for shrinkers (CSS transitions do the easing)
      const grew = b === 2 && sShare(o) > share(o) && (o.c.sets > 0);
      const shrank = b === 2 && sShare(o) < share(o);
      o.bar.classList.toggle('grow', grew);
      o.g.classList.toggle('shrink', shrank);
      o.g.classList.toggle('grew', grew);
    });
    if (!animOK()) svg.classList.add('still'); else svg.classList.remove('still');
  }

  more.addEventListener('click', () => {
    expanded = !expanded; build(); apply(beat, beat, false);
    more.textContent = expanded ? 'Show top 10' : 'Show all 25 categories'; more.hidden = false;
    if (!expanded) box.scrollTop = 0;
  });
  mq.addEventListener('change', () => { expanded = false; build(); apply(beat, beat, false); });

  build();
  vt.textContent = VT[0];
  let first = true;
  start((i) => {
    const nb = Math.min(i, 2), from = beat;
    step = i; vt.textContent = VT[i] || VT[2];
    sec.classList.toggle('hl', i === 3); sec.classList.toggle('at0', i === 0);
    more.hidden = !(M && nb >= 1);
    if (first) { first = false; beat = nb; apply(nb, nb, false); return; }
    beat = nb;
    apply(nb, from, animOK());
  });
}
