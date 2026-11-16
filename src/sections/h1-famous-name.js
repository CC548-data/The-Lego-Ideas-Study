// Hypothesis 1: A famous name helps. Tested at Gate 1 (the crowd) and Gate 2 (LEGO Review).
import d48 from '../../data/stats_pack/beats_4_8_numbers.json';
import { h1 as C, hypotheses } from '../../content/story.js';
import { svgEl, stud, rng } from '../lib/brick.js';
import { scrolly } from '../lib/scrolly.js';
import { tip } from '../lib/tip.js';
import { detective } from '../lib/figures.js';

const B = d48.beat4;
const TYPES = [['Original', 's1', 'Original ideas'], ['Third-party IP', 's2', "Third-party IP (someone else's name)"]];
const MILES = [['r100', '100'], ['r1k', '1,000'], ['r5k', '5,000'], ['r10k', '10,000 supporters']];
const t = (b, tag = 'p', cls = '') => `<${tag} class="${cls} ${b.src === 'placeholder' ? 'ph' : ''}">${b.text}</${tag}>`;
const pct = (v) => v.toFixed(1) + '%';

export function mountH1(app) {
  const g1 = B.gate1_cohort, g2 = B.gate2_approval_among_decided;
  const sec = document.createElement('section');
  sec.className = 'h1 scrolly wrap';
  const pair = (a, b, note) => `<div class="pair">
      <div class="num">${a}<small><i class="sw" style="background:var(--s1)"></i>Original</small></div>
      <div class="num">${b}<small><i class="sw" style="background:var(--s2)"></i>Third-party IP</small></div>
    </div>${note}`;
  const steps = [
    `<p class="kicker">Five hunches to test</p>
     <ol class="checklist">${hypotheses.map((h) => `<li class="${h.n === 1 ? 'active' : ''}"><i class="dot">${h.n}</i><div><b>${h.title}</b><span>${h.line}</span></div></li>`).join('')}</ol>
     <div class="guide" id="guide"><p class="hand">"I have a few ideas<br>that need testing"</p></div>`,
    `<p class="kicker">Hunch 1 of 5</p><h2>${hypotheses[0].title}</h2><p>${hypotheses[0].line}</p>
     ${t(C.gate1Kicker, 'p', 'kicker')}${t(C.gate1Q, 'h3')}${t(C.cohort, 'p', 'cap')}`,
    pair(pct(g1.Original.r100.rate), pct(g1['Third-party IP'].r100.rate), t(C.m100)),
    pair(pct(g1.Original.r1k.rate), pct(g1['Third-party IP'].r1k.rate), t(C.m1k)),
    pair(pct(g1.Original.r10k.rate), pct(g1['Third-party IP'].r10k.rate), t(C.m10k) + t(C.ratio, 'p', 'cap')),
    `${t(C.gate2Kicker, 'p', 'kicker')}${t(C.gate2Q, 'h3')}
     ${pair(pct(g2.Original.rate), pct(g2['Third-party IP'].rate), t(C.gate2) + t(C.gate2Range, 'p', 'cap'))}`,
    `<p class="kicker">Hunch 1 · verdict</p><div class="stamps">
       ${stamp(true, C.gate1Kicker.text, C.verdict1)}${stamp(false, C.gate2Kicker.text, C.verdict2)}</div>`,
  ];
  sec.innerHTML = `<div class="stage"></div>
    <div class="steps">${steps.map((s) => `<div class="step"><div class="card">${s}</div></div>`).join('')}</div>`;
  app.appendChild(sec);
  sec.querySelector('#guide').prepend(detective(84));

  // ---------- visual ----------
  const P = 10, W = 448, H = 314;
  const svg = svgEl('svg', { class: 'viz', viewBox: `0 0 ${W} ${H}`, role: 'img',
    'aria-label': `Share of ideas reaching each supporter milestone. Original: ${MILES.map(([k, l]) => `${l} ${g1.Original[k].rate}%`).join(', ')}. Third-party IP: ${MILES.map(([k, l]) => `${l} ${g1['Third-party IP'][k].rate}%`).join(', ')}. Approval among decided ideas: Original ${g2.Original.rate}%, Third-party IP ${g2['Third-party IP'].rate}%.` },
    sec.querySelector('.stage'));
  const T = tip();
  const hover = (node, html) => {
    node.addEventListener('pointermove', (e) => T.show(html, e.clientX, e.clientY));
    node.addEventListener('pointerleave', () => T.hide());
  };

  // Gate 1: 2 rows x 4 plates of 100 studs, filled from the bottom up.
  const v1 = svgEl('g', { class: 'view' }, svg);
  const cols = []; // cols[m] = {studs:[], pcts:[]}
  MILES.forEach(([, lab], m) => {
    const x0 = m * (100 + 16);
    svgEl('text', { class: 'colhead', x: x0 + 50, y: 12 }, v1).textContent = lab;
    cols.push({ studs: [], pcts: [] });
  });
  TYPES.forEach(([type, sc, rowlab], r) => {
    const y0 = 40 + r * 150;
    svgEl('text', { class: 'rowlab', x: 0, y: y0 - 7 }, v1).textContent = rowlab;
    MILES.forEach(([key, lab], m) => {
      const x0 = m * (100 + 16), d = g1[type][key], n = Math.round(d.rate);
      svgEl('rect', { class: 'plate', x: x0 - 2, y: y0 - 2, width: 104, height: 104, rx: 3 }, v1);
      for (let i = 0; i < 100; i++) {
        const row = Math.floor(i / 10), col = i % 10;
        const s = stud(v1, x0 + col * P, y0 + (9 - row) * P, P);
        if (i < n) { s.dataset.on = sc; s.style.setProperty('--d', (i * 9) + 'ms'); cols[m].studs.push(s); }
      }
      const p = svgEl('text', { class: 'pct', x: x0 + 50, y: y0 + 117 }, v1); p.textContent = pct(d.rate); cols[m].pcts.push(p);
      hover(svgEl('rect', { class: 'hit', x: x0 - 2, y: y0 - 2, width: 104, height: 104, rx: 3 }, v1),
        `${type} · reached ${lab.replace(' supporters', '')}<br>${d.k.toLocaleString()} of ${g1[type].n.toLocaleString()} ideas (${pct(d.rate)})<br>likely range ${d.wilson[0]}% to ${d.wilson[1]}%`);
    });
  });

  // Gate 2: every decided idea is a stud; approved ones are filled.
  const v2 = svgEl('g', { class: 'view off' }, svg);
  const g2studs = [];
  const rand = rng(20261117);
  const WIDE = 44;
  let y = 24;
  TYPES.forEach(([type, sc, rowlab]) => {
    const d = g2[type], rows = Math.ceil(d.decided / WIDE);
    svgEl('text', { class: 'rowlab', x: 0, y: y - 7 }, v2).textContent = rowlab;
    svgEl('text', { class: 'g2lab', x: WIDE * P, y: y - 7 }, v2).textContent = `${d.approved} approved of ${d.decided} decided`;
    const pick = new Set(); while (pick.size < d.approved) pick.add(Math.floor(rand() * d.decided));
    const g = svgEl('g', {}, v2);
    for (let i = 0; i < d.decided; i++) {
      const s = stud(g, (i % WIDE) * P, y + Math.floor(i / WIDE) * P, P);
      if (pick.has(i)) { s.dataset.on = sc; s.style.setProperty('--d', Math.round(rand() * 700) + 'ms'); g2studs.push(s); }
    }
    hover(svgEl('rect', { class: 'hit', x: -2, y: y - 2, width: WIDE * P + 4, height: rows * P + 4, rx: 3 }, v2),
      `${type}<br>${d.approved} approved of ${d.decided} decided (${pct(d.rate)})<br>likely range ${d.wilson[0]}% to ${d.wilson[1]}%`);
    y += rows * P + 36;
  });

  const light = (list, on) => list.forEach((s) => { s.classList.toggle('lit', on); s.classList.toggle(s.dataset.on, on); });
  scrolly(sec, (i) => {
    const lit = [0, 0, 1, 2, 4, 4, 4][i]; // how many milestone columns are filled
    cols.forEach((c, m) => { light(c.studs, m < lit); c.pcts.forEach((p) => p.classList.toggle('on', m < lit)); });
    const gate2 = i >= 5;
    v1.classList.toggle('off', gate2); v2.classList.toggle('off', !gate2);
    light(g2studs, gate2);
  });
}

function stamp(yes, gate, verdict) {
  const icon = yes
    ? '<path d="M11 23l8 8 15-18" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
    : '<path d="M13 13l18 18M31 13L13 31" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round"/>';
  return `<div class="stamp"><svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1.5" y="1.5" width="41" height="41" rx="6" fill="${yes ? 'var(--yellow)' : 'var(--plate)'}" stroke="var(--ink)" stroke-width="1.5"/>${icon}</svg>
    <div><p class="kicker">${gate}</p><b class="${verdict.src === 'placeholder' ? 'ph' : ''}">${verdict.text}</b></div></div>`;
}
