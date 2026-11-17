// Scorecard: summary grid, predictability scale, and the "test your own idea" explorer.
import './scorecard.css';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import groupCsv from '../../../data/stats_pack/beat5_group_gates.csv?raw';
import { csvParse } from 'd3';
import { VERDICTS, ROWS, GATES, A, B, C } from '../../../content/scorecard.js';
import { makeSection, t, num } from '../../lib/section.js';
import { svgEl, brickTop } from '../../lib/brick.js';
import { hover } from '../../lib/section.js';

export const id = 'scorecard';

// Same icon drawing as stamp() in lib/section.js, as a standalone tile.
const ICON = {
  yes: '<path d="M11 23l8 8 15-18" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
  no: '<path d="M13 13l18 18M31 13L13 31" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round"/>',
  maybe: '<path d="M10 24c4-7 8-7 12-2s8 5 12-2" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round"/>',
};
const FILL = { yes: 'var(--hi)', no: 'var(--plate)', maybe: 'var(--page)' };
const tile = (state) => `<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1.5" y="1.5" width="41" height="41" rx="6" fill="${FILL[state]}" stroke="var(--ink)" stroke-width="1.5"/>${ICON[state]}</svg>`;
const cell = (c, gate) => `<td data-state="${c.state}"><span class="n sr">${gate}</span><div class="cell">${tile(c.state)}<b>${c.label || VERDICTS[c.state].label}</b></div></td>`;

const clean = (s) => s.replace(/^\d+\s+/, '');
const P = 12, NS = 20;           // stud pitch (svg units) and studs per row
let uid = 0;

// A row of 20 studs; frac(i) in 0..1 is how much of stud i is lit. Returns { svg, set(rate, colour) }.
function studRow() {
  const svg = svgEl('svg', { class: 'studs', viewBox: `0 0 ${NS * P} ${P}`, role: 'img' });
  const clips = [];
  for (let i = 0; i < NS; i++) {
    const x = i * P;
    svgEl('rect', { x: x + 0.5, y: 0.5, width: P - 1, height: P - 1, rx: 1.4, fill: 'var(--stud-off)' }, svg);
    svgEl('circle', { cx: x + P / 2, cy: P / 2, r: P * 0.29, fill: 'var(--stud-off)', stroke: 'var(--stud-off-ring)', 'stroke-width': 0.6 }, svg);
    const cid = 'scc' + (uid++);
    const cp = svgEl('clipPath', { id: cid }, svg);
    const cr = svgEl('rect', { class: 'on', x, y: 0, height: P, width: 0 }, cp);
    cr.style.setProperty('--d', i * 28 + 'ms');
    clips.push(cr);
    const g = svgEl('g', { 'clip-path': `url(#${cid})` }, svg);
    svgEl('rect', { x: x + 0.5, y: 0.5, width: P - 1, height: P - 1, rx: 1.4, fill: 'var(--c)' }, g);
    svgEl('circle', { cx: x + P / 2, cy: P / 2, r: P * 0.29, fill: 'color-mix(in srgb,var(--c) 84%,#fff)', stroke: 'color-mix(in srgb,var(--c) 70%,#000)', 'stroke-width': 0.6 }, g);
  }
  return {
    svg,
    set(rate, colour) {
      svg.style.setProperty('--c', colour);
      const studs = rate / 5;
      clips.forEach((c, i) => c.style.width = Math.max(0, Math.min(1, studs - i)) * P + 'px');
    },
  };
}

// A brick doorway. `closed` adds a turnstile bar across the opening.
function doorway(closed) {
  const Q = 8, W = 240, svg = svgEl('svg', { class: 'door', viewBox: `0 0 ${W} 58`, 'aria-hidden': 'true' });
  const dark = 'var(--ink-3)', mid = 'color-mix(in srgb,var(--ink-3) 78%,var(--page))';
  for (let x = 0; x < W / Q; x += 2) brickTop(svg, x * Q, 0, 2, 1, Q, (x / 2) % 2 ? mid : dark);
  for (let y = 1; y < 7; y++) { brickTop(svg, 0, y * Q, 2, 1, Q, y % 2 ? dark : mid); brickTop(svg, W - 2 * Q, y * Q, 2, 1, Q, y % 2 ? mid : dark); }
  const bar = svgEl('g', {}, svg);
  if (closed) { for (let x = 2; x < W / Q - 2; x += 2) brickTop(bar, x * Q, 3 * Q, 2, 1, Q, 'var(--hi)'); }
  else { for (let y = 1; y < 5; y++) brickTop(bar, 2 * Q, y * Q, 1, 1, Q, 'var(--hi)'); }
  return svg;
}

export function mount(app) {
  const M = d48.beat6.models, g1c = d48.beat4.gate1_cohort;
  const curve = d48.beat6.curves.step1_days_to_100__reach_1k;
  const groups = csvParse(groupCsv).map((r) => ({
    name: clean(r.group), n: +r.cohort_n, k: +r.reach_10k_k, pct: +r.reach_10k_pct, ci: r.reach_10k_ci.replace('-', ' to '),
  }));
  const approval = d48.beat5.approval_overall_pct;
  const aucs = Object.keys(M).filter((k) => k.startsWith('step3')).map((k) => M[k].auc);
  const lo = Math.min(...aucs), hi = Math.max(...aucs), g1auc = M.step1_speed.auc;
  const A0 = 0.3, A1 = 1, pos = (v) => ((v - A0) / (A1 - A0) * 100).toFixed(2) + '%';
  const f2 = (v) => v.toFixed(2);

  const sec = makeSection(app, {
    id,
    html: `
    <div class="part" id="sc-a">
      ${t(A.title, 'h2')}${t(A.sub, 'p', 'sub')}
      <table class="score"><thead><tr><th scope="col"><span class="sr">${A.hunch.text}</span></th><th scope="col">${GATES.g1}</th><th scope="col">${GATES.g2}</th></tr></thead>
      <tbody>${ROWS.map((r) => `<tr><th scope="row" class="rt">${t(r.title, 'span')}</th>${cell(r.g1, GATES.g1)}${cell(r.g2, GATES.g2)}</tr>`).join("")}</tbody></table>
    </div>
    <div class="part" id="sc-b">
      ${t(B.title, 'h2')}
      <div class="scale" role="img" aria-label="Prediction score from ${A0} to ${A1}, where 0.5 is a coin flip. Gate 1: ${f2(g1auc)}. Gate 2: ${f2(lo)} to ${f2(hi)}, which straddles the coin flip.">
        <div class="srow"><p class="lab">${GATES.g1}</p>
          <div class="track"><i class="coin" style="left:${pos(0.5)}"></i>
            <div class="mark" id="sc-m1" style="left:${pos(g1auc)}"><span class="vlab">${f2(g1auc)}</span></div></div></div>
        <div class="srow"><p class="lab">${GATES.g2}</p>
          <div class="track"><i class="coin" style="left:${pos(0.5)}"></i>
            <div class="band" id="sc-band" style="left:${pos(lo)};width:calc(${pos(hi)} - ${pos(lo)})"><span class="vlab" style="left:50%;transform:translateX(-50%)">${f2(lo)} to ${f2(hi)}</span></div></div></div>
        <div class="ticks">${[0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map((v) => `<i style="left:${pos(v)}">${v.toFixed(1)}</i>`).join('')}
          <i class="w" style="left:${pos(0.5)}">${B.coin.text}</i><i class="w" style="left:${pos(1)};transform:translateX(-80%)">${B.perfect.text}</i></div>
        ${t(B.axis, 'p', 'axis-t')}
      </div>
      ${t(B.cap, 'p', 'big-cap')}${t(B.small, 'p', 'cap')}
    </div>
    <div class="part" id="sc-c">
      ${t(C.title, 'h2')}${t(C.sub, 'p', 'sub')}
      <div class="ctrls">
        <div class="grp"><span class="lab" id="sc-l-type">${C.type.text}</span><div class="chips" role="group" aria-labelledby="sc-l-type" id="sc-type">
          ${['Original', 'Third-party IP'].map((ty) => `<button type="button" class="chip" data-t="${ty}" aria-pressed="false">${ty}</button>`).join('')}</div></div>
        <div class="grp"><label class="lab" for="sc-subject">${C.subject.text}</label>
          <select id="sc-subject">${groups.map((g, i) => `<option value="${i}">${g.name}</option>`).join('')}</select></div>
        <div class="grp wide"><span class="lab" id="sc-l-days">${C.days.text}</span><div class="chips" role="group" aria-labelledby="sc-l-days" id="sc-days">
          ${curve.map((b, i) => `<button type="button" class="chip" data-i="${i}" aria-pressed="false">${b.bin}${b.bin === '1' ? ' day' : ' days'}</button>`).join('')}</div></div>
      </div>
      <div class="out" aria-live="polite">
        <div class="gate" id="sc-g1"><div class="top"><h3>${C.g1.text}</h3></div><div id="sc-door1"></div>
          <div id="sc-rows"></div>${t(C.g1cap, 'p', 'cap')}<p class="viz-legend">${C.unit.text}</p></div>
        <div class="gate g2shrug" id="sc-g2"><div class="top"><h3>${C.g2.text}</h3></div><div id="sc-door2"></div>
          <div class="r"><div class="line"><span class="fig" id="sc-g2fig"></span></div><div id="sc-g2studs"></div>
            <p class="cap">${C.g2lab.text}</p><p class="g2line" id="sc-g2line"></p></div></div>
      </div>
    </div>`,
  });


  // ---- Part B markers ----
  const m1 = sec.querySelector('#sc-m1'), msvg = svgEl('svg', { viewBox: '0 0 44 22', 'aria-hidden': 'true' });
  brickTop(msvg, 0, 0, 2, 1, 22, 'var(--hi)'); m1.appendChild(msvg);
  hover(m1, `Gate 1 · first 10,000 supporters<br>score ${f2(g1auc)} on ${num(M.step1_speed.n)} ideas`);
  hover(sec.querySelector('#sc-band'), `Gate 2 · review result<br>scores ${f2(lo)} to ${f2(hi)} across ${aucs.length} models<br>${num(M.step3_type_group_year.events)} approvals in that window`);

  // ---- Part C ----
  sec.querySelector('#sc-door1').appendChild(doorway(false));
  sec.querySelector('#sc-door2').appendChild(doorway(true));
  const rowsHost = sec.querySelector('#sc-rows');
  const rows = C.g1rows.map((q, i) => {
    const el = document.createElement('div'); el.className = 'r';
    el.innerHTML = `<p class="q ${q.src === 'placeholder' ? 'ph' : ''}">${q.text}</p><div class="line"><div class="sr-host"></div><div class="fig"></div></div>`;
    const sr = studRow(); el.querySelector('.sr-host').replaceWith(sr.svg);
    rowsHost.appendChild(el);
    return { el, sr, fig: el.querySelector('.fig'), svg: sr.svg };
  });
  const g2row = studRow(); sec.querySelector('#sc-g2studs').appendChild(g2row.svg);
  g2row.set(approval, 'var(--ink-2)');
  const fig2 = sec.querySelector('#sc-g2fig');
  fig2.innerHTML = `${approval.toFixed(1)}%<small>about 1 in ${Math.round(100 / approval)}</small>`;
  g2row.svg.setAttribute('aria-label', `${approval}% of decided ideas were approved, whatever is picked. 20 studs, one stud is 5%.`);
  hover(sec.querySelector('#sc-g2'), `Approved ${approval}% of the time among decided ideas.<br>Same for every choice.`);
  const g2line = sec.querySelector('#sc-g2line'), g2box = sec.querySelector('#sc-g2');

  const state = { type: 'Original', subject: 0, bin: curve.findIndex((b) => b.bin === '2-3') };
  const typeBtns = [...sec.querySelectorAll('#sc-type button')], dayBtns = [...sec.querySelectorAll('#sc-days button')], sel = sec.querySelector('#sc-subject');
  let changes = 0;
  const colour = { Original: 'var(--s1)', 'Third-party IP': 'var(--s2)' };

  function render(user) {
    typeBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === state.type));
    dayBtns.forEach((b) => b.setAttribute('aria-pressed', +b.dataset.i === state.bin));
    const ty = g1c[state.type].r10k, g = groups[state.subject], bn = curve[state.bin];
    const defs = [
      { rate: ty.rate, k: ty.k, n: g1c[state.type].n, range: `${ty.wilson[0]}% to ${ty.wilson[1]}%`, col: colour[state.type], who: state.type },
      { rate: g.pct, k: g.k, n: g.n, range: g.ci + '%', col: 'var(--s4)', who: g.name },
      { rate: bn.pct, k: bn.k, n: bn.n, range: `${bn.wilson[0]}% to ${bn.wilson[1]}%`, col: 'var(--s3)', who: `${bn.bin} days to 100` },
    ];
    defs.forEach((d, i) => {
      const r = rows[i];
      r.sr.set(d.rate, d.col);
      r.fig.innerHTML = `${d.rate.toFixed(1)}%<small>${num(d.k)} of ${num(d.n)} ideas</small>`;
      r.svg.setAttribute('aria-label', `${C.g1rows[i].text}: ${d.rate}%, ${d.k} of ${d.n}. One stud is 5%.`);
      r.tip = `${d.who}<br>${num(d.k)} of ${num(d.n)} ideas (${d.rate.toFixed(1)}%)<br>likely range ${d.range}`;
    });
    if (user) {
      changes++;
      g2line.textContent = C.g2lines[changes % C.g2lines.length].text;
      g2box.classList.remove('wobble'); void g2box.offsetWidth; g2box.classList.add('wobble');
    }
  }
  rows.forEach((r) => hover(r.el, () => r.tip));
  g2line.textContent = C.g2lines[0].text;
  typeBtns.forEach((b) => b.addEventListener('click', () => { state.type = b.dataset.t; render(true); }));
  dayBtns.forEach((b) => b.addEventListener('click', () => { state.bin = +b.dataset.i; render(true); }));
  sel.addEventListener('change', () => { state.subject = +sel.value; render(true); });
  render(false);
  // let the first fill animate in
  requestAnimationFrame(() => requestAnimationFrame(() => render(false)));
}
