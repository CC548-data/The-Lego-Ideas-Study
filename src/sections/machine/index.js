// Machine: the LEGOtron 4000 tester.
// Arrival (sign swap 3000 -> 4000, skippable) -> control panel (lever / drum / dial / Run / Randomise, all real inputs
// underneath) -> Gate 1 screen (four 20-stud bar gauges, one stud = 5%, each with an average line) and Gate 2 screen
// (needle that swings and settles; the Staff Pick switch moves it slightly) -> a printed receipt.
import './machine.css';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import groupCsv from '../../../data/stats_pack/beat5_group_gates.csv?raw';
import { csvParse } from 'd3';
import { machine as C, guide as G } from '../../../content/medium.js';
import { makeSection, t, hover } from '../../lib/section.js';
import { svgEl } from '../../lib/brick.js';
import { detective, GUIDES, machine as machineFig } from '../../lib/figures.js';
import { state, reduced } from '../../lib/state.js';

export const id = 'machine';

const NS_STUDS = 20, P = 14;                     // 20 studs per gauge, one stud = 5%
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const cv = (n, d) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d;
const fmt = (v) => Number(v).toFixed(1);
let uid = 0;

// ---- a stud bar gauge. set(rate) fills studs left to right (rate in %, one stud = 5%). ----
function gauge(colour, avg) {
  const svg = svgEl('svg', { class: 'gz-svg', viewBox: `0 -3 ${NS_STUDS * P} ${P + 8}`, role: 'img' });
  const clips = [];
  for (let i = 0; i < NS_STUDS; i++) {
    const x = i * P;
    svgEl('rect', { x: x + 0.5, y: 0.5, width: P - 1, height: P - 1, rx: 1.6, class: 'off' }, svg);
    svgEl('circle', { cx: x + P / 2, cy: P / 2, r: P * 0.29, class: 'off-k' }, svg);
    const cid = 'ltc' + (uid++);
    const cp = svgEl('clipPath', { id: cid }, svg);
    const cr = svgEl('rect', { x, y: 0, height: P, width: 0 }, cp);
    cr.style.setProperty('--d', i * 26 + 'ms');
    clips.push(cr);
    const g = svgEl('g', { 'clip-path': `url(#${cid})` }, svg);
    svgEl('rect', { x: x + 0.5, y: 0.5, width: P - 1, height: P - 1, rx: 1.6, fill: colour, stroke: 'rgba(0,0,0,.45)', 'stroke-width': 0.6 }, g);
    svgEl('circle', { cx: x + P / 2, cy: P / 2, r: P * 0.29, fill: 'rgba(255,255,255,.4)', stroke: 'rgba(0,0,0,.4)', 'stroke-width': 0.6 }, g);
  }
  const ax = (avg / 100) * NS_STUDS * P;
  svgEl('line', { x1: ax, x2: ax, y1: -3, y2: P + 5, class: 'avg' }, svg);
  return {
    svg,
    set(rate) { const s = rate / 5; clips.forEach((c, i) => { c.style.width = Math.max(0, Math.min(1, s - i)) * P + 'px'; }); },
  };
}

// ---- the printed ticket: a plain receipt (HTML, so the text wraps by itself). 20 small cells per bar, one cell = 5%. ----
const rbar = (rate, col) => `<span class="rc-bar" style="--c:${col}">${Array.from({ length: NS_STUDS }, (_, i) => `<i style="--f:${Math.max(0, Math.min(1, rate / 5 - i)).toFixed(2)}"></i>`).join('')}</span>`;
function receipt(tk, texts, label, cols) {
  return `<div class="rc" role="img" aria-label="${esc(label)}">
    <p class="rc-name">${esc(C.sign[0])} ${esc(C.sign[2])}</p>
    <hr class="rc-dot">
    <p class="rc-lab">${esc(C.screens.g1)}</p>
    ${tk.g1.map((v, i) => `<div class="rc-row"><p>${esc(texts[i])}</p>${rbar(v, cols[i])}</div>`).join('')}
    <hr class="rc-dot">
    <p class="rc-lab">${esc(C.screens.g2)}</p>
    <p class="rc-big">${fmt(tk.g2)}%</p>${rbar(tk.g2, 'var(--ink-2)')}
    <p class="rc-g2">${esc(texts[tk.g1.length])}</p>
    <hr class="rc-dot">
    <p class="rc-small">${esc(texts[tk.g1.length + 1])}</p>
  </div>`;
}

export function mount(app) {
  // ---------- data ----------
  const g1c = d48.beat4.gate1_cohort;
  const curve = d48.beat6.curves.step1_days_to_100__reach_1k;
  const groups = csvParse(groupCsv).map((r) => ({ name: r.group.replace(/^\d+\s+/, ''), n: +r.cohort_n, k: +r.reach_10k_k, pct: +r.reach_10k_pct, ci: r.reach_10k_ci.replace('-', ' to ') }));
  const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
  const avgType = 100 * (g1c.Original.r10k.k + g1c['Third-party IP'].r10k.k) / (g1c.Original.n + g1c['Third-party IP'].n);
  const avgGroup = 100 * sum(groups, (g) => g.k) / sum(groups, (g) => g.n);
  const avgBin = 100 * sum(curve, (b) => b.k) / sum(curve, (b) => b.n);
  const TYPES = [{ key: 'Third-party IP', label: C.typeLabels[0], col: cv('--blue', '#2F6FB7') }, { key: 'Original', label: C.typeLabels[1], col: cv('--red', '#D1493F') }];
  // Staff Pick: Gate 1 from the picked / not-picked cohorts, Gate 2 from the pooled approval rates
  const sp = d48.beat6.staff_pick;
  const STAFF = [{ key: 'picked', label: C.staffLabels[0], r10k: sp.cohort_r10k.staff, g2: sp.approval_pooled.picked.rate }, { key: 'not', label: C.staffLabels[1], r10k: sp.cohort_r10k.non_staff, g2: sp.approval_pooled.not_picked.rate }];
  const PICK_NOTE = 'Picks tend to come after an idea is already climbing.';   // wording from Tina's R2 brief; move to content/medium.js

  const sec = makeSection(app, {
    id,
    html: `<div class="lt-intro"><div class="lt-pin"><div class="lt-head">${t(C.title, 'h2')}${t(C.lead, 'p', 'lead')}</div>
    <div class="lt-arr" aria-hidden="false">
      <div class="arr-scene"><div class="arr-all">
        <div class="arr-actor comp"></div><div class="arr-actor det"></div>
        <div class="arr-mach"><span class="mach-fig"></span>
          <div class="arr-sign"><span class="sg-w">${C.sign[0]}</span><b class="sg-n">${C.sign[1]}</b></div>
          <div class="dust"></div></div>
      </div></div>
    </div>
    <div class="arr-wash" aria-hidden="true"></div>
    </div></div>
    <div class="lt-main">
      <ol class="lt-how" aria-label="How to test your idea">${C.how.map((h) => `<li>${t(h, 'span')}</li>`).join('')}</ol>
      <div class="lt-cab" data-run="0">
        <div class="lt-plaque"><span>${C.sign[0]}</span><b>${C.sign[2]}</b></div>
        <div class="lt-screens">
          <section class="scr g1" aria-labelledby="lt-t1"><h3 id="lt-t1">${C.screens.g1}</h3><p class="scr-lead">${C.g1Lead}</p>
            <div class="gzs"></div><p class="viz-legend lt-key">One stud = 5%</p></section>
          <section class="scr g2" aria-labelledby="lt-t2"><h3 id="lt-t2">${C.screens.g2}</h3>
            <div class="g2-body"><div class="needle-box"></div><div class="g2-tx"><b class="g2-num"></b><p class="g2-line"></p></div></div></section>
        </div>
        <p class="sr" id="lt-status" aria-live="polite"></p>
        <div class="lt-panel">
          <fieldset class="ctl lever"><legend>${C.controls.type}</legend>
            <div class="lv-wrap"><div class="lv-svg" aria-hidden="true"></div>
              <div class="lv-opts">${TYPES.map((ty, i) => `<label class="lv-o" data-i="${i}"><input class="vh" type="radio" name="lt-type" value="${ty.key}"><span class="lv-t">${ty.label}</span></label>`).join('')}</div></div>
          </fieldset>
          <div class="ctl drum"><span class="lab" id="lt-l-sub">${C.controls.subject}</span>
            <div class="dr-wrap"><div class="dr-win"><div class="dr-box" role="listbox" tabindex="0" aria-labelledby="lt-l-sub" aria-orientation="vertical">
              <div class="dr-track">${groups.map((g, i) => `<div class="dr-i" role="option" id="lt-o${i}" data-i="${i}" aria-selected="false"><span>${esc(g.name)}</span></div>`).join('')}</div></div><i class="dr-shade top"></i><i class="dr-shade bot"></i><i class="dr-mark"></i></div>
              <div class="dr-btns" aria-hidden="true"><button type="button" tabindex="-1" data-d="-1"><svg viewBox="0 0 20 12"><path d="M3 10l7-8 7 8z"/></svg></button><button type="button" tabindex="-1" data-d="1"><svg viewBox="0 0 20 12"><path d="M3 2l7 8 7-8z"/></svg></button></div></div>
          </div>
          <div class="ctl dial"><label class="lab" for="lt-dial">${C.controls.days}</label>
            <div class="dl-wrap"><input class="vh" id="lt-dial" type="range" min="0" max="${curve.length - 1}" step="1"><div class="dl-svg"></div></div>
            <output class="dl-out" for="lt-dial"></output>
          </div>
          <fieldset class="ctl staff"><legend>${C.controls.staff}</legend>
            <div class="lt-sw" data-v="1">${STAFF.map((x) => `<label class="lt-sw-o"><input class="vh" type="radio" name="lt-staff" value="${x.key}"><span>${x.label}</span></label>`).join('')}<i class="lt-sw-knob" aria-hidden="true"></i></div>
          </fieldset>
          <div class="ctl acts"><button type="button" class="run">${C.run}</button><button type="button" class="rnd"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="8.5" cy="8.5" r="1.7"/><circle cx="15.5" cy="15.5" r="1.7"/><circle cx="12" cy="12" r="1.7"/></svg>${C.random}</button></div>
        </div>
      </div>
      <div class="lt-out">
        <div class="slot" aria-hidden="true"><i></i></div>
        <div class="tk-hold"><div class="tk" hidden></div></div>
        <div class="buddy" hidden><span class="b-comp"></span><div class="bubble">${t(C.companion, 'p')}</div></div>
      </div>
    </div>`,
  });
  const $ = (q) => sec.querySelector(q);

  // ---------- companion + detective figures ----------
  const compEls = sec.querySelectorAll('.arr-actor.comp, .b-comp');
  const bubble = $('.bubble p');
  const mkComp = (name) => {
    compEls.forEach((el) => el.replaceChildren((GUIDES[name] || GUIDES.duck)(el.classList.contains('b-comp') ? 70 : 84)));
    bubble.textContent = C.companion.text.replace('{NAME}', G.names[name] || G.names.duck);
  };
  mkComp(window.__guide);
  document.addEventListener('guide', (e) => mkComp(e.detail && e.detail.name));
  $('.arr-actor.det').appendChild(detective(112));
  $('.mach-fig').appendChild(machineFig(210, ''));

  // ---------- state ----------
  const S = { type: 'Original', subject: 0, bin: curve.findIndex((b) => b.bin === '2-3'), staff: 1, ran: false, rot: 0 };   // staff: index into STAFF (1 = not picked)
  const cab = $('.lt-cab');

  // ---------- gauges ----------
  const gzs = $('.gzs');
  const GZ = [
    { col: () => TYPES.find((x) => x.key === S.type).col, avg: avgType },
    { col: () => cv('--orange', '#E07B39'), avg: avgGroup },
    { col: () => cv('--green', '#2E8B62'), avg: avgBin },
    { col: () => cv('--yellow', '#DDA920'), avg: avgType, note: PICK_NOTE },
  ].map((d, i) => {
    const el = document.createElement('div'); el.className = 'gz';
    el.innerHTML = '<p class="gz-t"></p><div class="gz-bar"></div>' + (d.note ? `<p class="gz-n">${d.note}</p>` : '');
    const g = gauge(d.col(), d.avg);
    el.querySelector('.gz-bar').appendChild(g.svg);
    gzs.appendChild(el);
    hover(el, () => `avg ${fmt(d.avg)}%`);
    return { ...d, el, g, t: el.querySelector('.gz-t') };
  });
  // gauge colours follow the type; rebuild the first gauge when the type changes
  const recolour = () => { const g = GZ[0]; const col = g.col(); g.g.svg.querySelectorAll('g[clip-path] > rect').forEach((r) => r.setAttribute('fill', col)); };

  const vals = () => {
    const ty = g1c[S.type].r10k, gr = groups[S.subject], bn = curve[S.bin];
    return { a: ty.rate, b: gr.pct, c: bn.pct, d: STAFF[S.staff].r10k };
  };
  const g2rate = () => STAFF[S.staff].g2;
  const staffWord = () => STAFF[S.staff].label.toLowerCase();
  const g2text = () => C.g2Line.text.replace('{E}', fmt(g2rate())).replace('{STAFF}', staffWord());
  const texts = () => {
    const v = vals(), tyL = TYPES.find((x) => x.key === S.type).label, ty = (/^[A-Z][a-z]/.test(tyL) ? tyL[0].toLowerCase() + tyL.slice(1) : tyL).replace(/ idea$/, '');
    return [
      C.g1Lines[0].replace('{A}', fmt(v.a)).replace('{TYPE}', ty),
      C.g1Lines[1].replace('{B}', fmt(v.b)).replace('{SUBJECT}', groups[S.subject].name),
      C.g1Lines[2].replace('{C}', fmt(v.c)).replace('{N}', ({ '0': 'same-day', '1': 'one-day', '2-3': 'two-to-three-day', '4-7': 'four-to-seven-day', '8-14': 'one-to-two-week', '15-30': 'two-to-four-week', '31+': 'month-plus' })[curve[S.bin].bin] || `${curve[S.bin].bin}-day`),
      C.g1Lines[3].replace('{D}', fmt(v.d)).replace('{STAFF}', staffWord()),
    ];
  };
  const avgs = [avgType, avgGroup, avgBin, avgType];
  function paintGauges(fill) {
    const v = vals(), arr = [v.a, v.b, v.c, v.d], tx = texts();
    recolour();
    GZ.forEach((z, i) => {
      z.t.innerHTML = `${esc(tx[i])} <small>avg ${fmt(avgs[i])}%</small>`;
      z.g.svg.setAttribute('aria-label', `${tx[i]} Average ${fmt(avgs[i])}%. One stud is 5%.`);
      if (fill) z.g.set(arr[i]);
    });
    return tx;
  }
  GZ.forEach((z) => z.g.set(0));

  // ---------- Gate 2 needle ----------
  const nb = $('.needle-box');
  const NSVG = svgEl('svg', { class: 'needle-svg', viewBox: '0 0 200 118', role: 'img', 'aria-label': `${C.screens.g2}: share of ideas LEGO decided on that were approved.` });
  const ang = (pct) => -80 + (pct / 100) * 160;
  const pt = (a, r) => [100 + r * Math.sin(a * Math.PI / 180), 104 - r * Math.cos(a * Math.PI / 180)];
  { const [x0, y0] = pt(-80, 82), [x1, y1] = pt(80, 82);
    svgEl('path', { d: `M${x0} ${y0} A82 82 0 0 1 ${x1} ${y1}`, class: 'arc' }, NSVG);
    [0, 25, 50, 75, 100].forEach((p) => {
      const a = ang(p), [ax, ay] = pt(a, 82), [bx, by] = pt(a, 72), [tx, ty] = pt(a, 61);
      svgEl('line', { x1: ax, y1: ay, x2: bx, y2: by, class: 'tk-l' }, NSVG);
      svgEl('text', { x: tx, y: ty + 3, class: 'tk-n', 'text-anchor': 'middle' }, NSVG).textContent = p;
    }); }
  const zoneEl = svgEl('path', { class: 'zone', d: '' }, NSVG);
  const setZone = (pct) => {
    const [sx0, sy0] = pt(ang(0), 82), [sx1, sy1] = pt(ang(pct), 82), [ix1, iy1] = pt(ang(pct), 70), [ix0, iy0] = pt(ang(0), 70);
    zoneEl.setAttribute('d', `M${sx0} ${sy0} A82 82 0 0 1 ${sx1} ${sy1} L${ix1} ${iy1} A70 70 0 0 0 ${ix0} ${iy0}Z`);
  };
  const needle = svgEl('g', { class: 'needle' }, NSVG);
  needle.style.transformOrigin = '100px 104px';
  svgEl('line', { x1: 100, y1: 104, x2: 100, y2: 30, class: 'nd' }, needle);
  svgEl('circle', { cx: 100, cy: 104, r: 8, class: 'hub' }, NSVG);
  nb.appendChild(NSVG);
  const REST = ang(0);
  let curAng = REST;                                   // where the needle currently rests
  needle.style.transform = `rotate(${REST}deg)`;
  setZone(g2rate());
  const g2num = $('.g2-num'), g2line = $('.g2-line');
  g2num.textContent = fmt(g2rate()) + '%'; g2line.textContent = g2text();
  let nAnim = null;
  const setNeedle = (a) => { curAng = a; needle.style.transform = `rotate(${a}deg)`; };
  const settleAng = () => ang(g2rate());
  function swing() {                                   // first Run: swings wildly, then settles on this idea's value
    nAnim && nAnim.cancel();
    const T = settleAng();
    if (reduced()) { setNeedle(T); return; }
    const k = [curAng, 72, -52, 60, -30, 38, -12, 20, T + 4, T - 2, T];
    nAnim = needle.animate(k.map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 2200, easing: 'ease-in-out', fill: 'forwards' });
    nAnim.onfinish = () => { setNeedle(T); nAnim.cancel(); nAnim = null; };
  }
  function twitch() {                                  // other controls: a little shiver on the spot
    if (reduced() || nAnim) return;
    const a = curAng;
    needle.animate([a, a + 11, a - 7, a + 4, a - 2, a].map((x) => ({ transform: `rotate(${x}deg)` })), { duration: 520, easing: 'ease-out' });
  }
  function moveNeedle() {                              // Staff Pick switch: moves slightly to the new value
    const from = curAng, to = settleAng(), over = to + Math.sign(to - from) * 2.5;
    setZone(g2rate());
    if (reduced() || nAnim) { setNeedle(to); return; }
    setNeedle(to);
    needle.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${over}deg)`, offset: 0.7 }, { transform: `rotate(${to}deg)` }], { duration: 750, easing: 'cubic-bezier(.3,1.3,.5,1)' });
  }
  let rot = 0;
  const flashLine = (txt) => { g2line.textContent = txt; g2line.classList.remove('flash'); void g2line.offsetWidth; g2line.classList.add('flash'); };
  const nextLine = () => { rot++; flashLine(C.g2Rotate[(rot - 1) % C.g2Rotate.length]); };

  // ---------- ticket ----------
  const tkEl = $('.tk'), buddy = $('.buddy');
  let tkData = null, tkTexts = null;
  const ticketData = () => { const v = vals(); return { type: S.type, subject: groups[S.subject].name, bin: curve[S.bin].bin, staff: STAFF[S.staff].key, g1: [v.a, v.b, v.c, v.d], g2: g2rate() }; };
  const ticketTexts = (tx) => [...tx, g2text(), C.small.text];
  const ticketCols = () => [TYPES.find((x) => x.key === S.type).col, cv('--orange', '#E07B39'), cv('--green', '#2E8B62'), cv('--yellow', '#DDA920')];
  function ticketLabel(tx) { return `${C.sign[0]} ${C.sign[2]}. ${tx.join(' ')} ${C.screens.g2}: ${g2text()}`; }
  function buildTicket(first) {
    const tx = texts();
    tkData = ticketData(); tkTexts = ticketTexts(tx);
    tkEl.innerHTML = receipt(tkData, tkTexts, ticketLabel(tx), ticketCols());
    state.set('ticket', tkData);
    if (first) {
      tkEl.hidden = false; buddy.hidden = false;
      if (!reduced()) tkEl.animate([{ transform: 'translateY(-102%)' }, { transform: 'translateY(0)' }], { duration: 1100, easing: 'steps(14,end)', fill: 'backwards' });
    } else if (!reduced()) tkEl.animate([{ transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  }

  // ---------- run / live update ----------
  const status = $('#lt-status');
  function run() {
    S.ran = true; cab.dataset.run = '1';
    $('.run').textContent = C.again;
    GZ.forEach((z) => z.g.set(0));
    g2num.classList.remove('on');
    const tx = paintGauges(false);
    void gzs.offsetWidth;
    requestAnimationFrame(() => { const v = vals(); [v.a, v.b, v.c].forEach((x, i) => GZ[i].g.set(x)); });
    setZone(g2rate());
    swing();
    g2num.textContent = fmt(g2rate()) + '%'; g2line.textContent = g2text(); g2line.classList.remove('flash');
    setTimeout(() => g2num.classList.add('on'), reduced() ? 0 : 2100);
    buildTicket(!tkData || tkEl.hidden);
    if (tkData && !tkEl.hidden && !reduced()) tkEl.animate([{ transform: 'translateY(-102%)' }, { transform: 'none' }], { duration: 900, easing: 'steps(12,end)' });
    status.textContent = tx.join(' ') + ' ' + g2text();
    rot = 0;
  }
  function changed(kind) {
    if (!S.ran) return;
    const tx = paintGauges(true);
    if (kind === 'staff') { moveNeedle(); g2num.textContent = fmt(g2rate()) + '%'; flashLine(g2text()); rot = 0; }
    else { twitch(); nextLine(); }
    buildTicket(false);
    status.textContent = tx.join(' ') + ' ' + g2line.textContent;
  }

  // ---------- controls: lever ----------
  const radios = [...sec.querySelectorAll('input[name="lt-type"]')];
  const lv = $('.lv-svg');
  lv.innerHTML = `<svg viewBox="0 0 90 150"><rect x="30" y="8" width="30" height="134" rx="15" class="lv-slot"/><g class="lv-arm"><line x1="45" y1="75" x2="45" y2="22" class="lv-bar"/><circle cx="45" cy="20" r="13" class="lv-knob"/><circle cx="45" cy="75" r="9" class="lv-hub"/></g></svg>`;
  const arm = lv.querySelector('.lv-arm'); arm.style.transformOrigin = '45px 75px';
  const syncLever = () => { radios.forEach((r) => { r.checked = r.value === S.type; r.closest('.lv-o').classList.toggle('on', r.checked); }); arm.style.transform = S.type === 'Original' ? 'rotate(180deg)' : 'none'; };
  radios.forEach((r) => r.addEventListener('change', () => { if (r.checked) { S.type = r.value; syncLever(); changed(); } }));
  lv.addEventListener('click', (e) => { const r = lv.getBoundingClientRect(); S.type = e.clientY - r.top < r.height / 2 ? TYPES[0].key : TYPES[1].key; syncLever(); changed(); });
  lv.addEventListener('pointerdown', (e) => { lv.style.cursor = 'grabbing'; });
  lv.addEventListener('pointerup', () => { lv.style.cursor = ''; });

  // ---------- controls: Staff Pick switch ----------
  const sw = $('.lt-sw'), swRadios = [...sec.querySelectorAll('input[name="lt-staff"]')];
  const syncStaff = () => { swRadios.forEach((r, i) => { r.checked = i === S.staff; r.closest('.lt-sw-o').classList.toggle('on', i === S.staff); }); sw.dataset.v = S.staff ? '1' : '0'; };
  swRadios.forEach((r, i) => r.addEventListener('change', () => { if (r.checked && S.staff !== i) { S.staff = i; syncStaff(); changed('staff'); } }));

  // ---------- controls: drum ----------
  const box = $('.dr-box'), track = $('.dr-track'), items = [...sec.querySelectorAll('.dr-i')];
  const rowH = () => items[0].offsetHeight || 44;
  function syncDrum() {
    track.style.transform = `translateY(${(1 - S.subject) * rowH()}px)`;
    items.forEach((it, i) => { const d = Math.abs(i - S.subject); it.dataset.d = Math.min(d, 3); it.setAttribute('aria-selected', i === S.subject); });
    box.setAttribute('aria-activedescendant', 'lt-o' + S.subject);
  }
  const setSubject = (i) => { i = Math.max(0, Math.min(groups.length - 1, i)); if (i === S.subject) return false; S.subject = i; syncDrum(); changed(); return true; };
  box.addEventListener('keydown', (e) => {
    const k = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1, PageUp: -3, PageDown: 3 }[e.key];
    if (k) { e.preventDefault(); setSubject(S.subject + k); }
    else if (e.key === 'Home') { e.preventDefault(); setSubject(0); }
    else if (e.key === 'End') { e.preventDefault(); setSubject(groups.length - 1); }
  });
  items.forEach((it, i) => it.addEventListener('click', () => { setSubject(i); }));
  sec.querySelectorAll('.dr-btns button').forEach((b) => b.addEventListener('click', () => setSubject(S.subject + +b.dataset.d)));
  let wheelT = 0;
  $('.dr-win').addEventListener('wheel', (e) => {
    const d = e.deltaY > 0 ? 1 : -1, nxt = S.subject + d;
    if (nxt < 0 || nxt >= groups.length) return;               // at the ends let the page scroll
    e.preventDefault();
    const now = performance.now(); if (now - wheelT < 130) return; wheelT = now;
    setSubject(nxt);
  }, { passive: false });
  { let y0 = null, base = 0;                                   // drag the drum with a pointer / finger
    const win = $('.dr-win');
    win.addEventListener('pointerdown', (e) => { y0 = e.clientY; base = S.subject; });
    win.addEventListener('pointermove', (e) => { if (y0 === null) return; const d = Math.round(-(e.clientY - y0) / (rowH() * 0.8)); if (Math.abs(e.clientY - y0) > 6) setSubject(base + d); });
    const up = () => { y0 = null; };
    win.addEventListener('pointerup', up); win.addEventListener('pointercancel', up); win.addEventListener('pointerleave', up); }

  // ---------- controls: dial ----------
  const range = $('#lt-dial'), dlOut = $('.dl-out'), dlHost = $('.dl-svg');
  const dang = (i) => -120 + i * 40;
  { const sv = svgEl('svg', { viewBox: '-30 0 260 172', class: 'dl' }, dlHost);
    const cx = 100, cy = 98;
    const at = (a, r) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
    curve.forEach((b, i) => {
      const [x, y] = at(dang(i), 62), sn = Math.sin(dang(i) * Math.PI / 180);
      svgEl('circle', { cx: x, cy: y, r: 4.5, class: 'stop', 'data-i': i }, sv);
      const side = Math.abs(sn) > 0.35, [lx, ly] = side ? [x + Math.sign(sn) * 10, y + 4] : [at(dang(i), 79)[0], at(dang(i), 79)[1] + 4];
      svgEl('text', { x: lx, y: ly, 'text-anchor': side ? (sn > 0 ? 'start' : 'end') : 'middle', class: 'sl', 'data-i': i }, sv).textContent = b.bin;
    });
    svgEl('circle', { cx, cy, r: 44, class: 'knob' }, sv);
    svgEl('circle', { cx, cy, r: 33, class: 'knob2' }, sv);
    const pg = svgEl('g', { class: 'ptr' }, sv); pg.style.transformOrigin = `${cx}px ${cy}px`;
    svgEl('path', { d: `M${cx - 6} ${cy} L${cx} ${cy - 40} L${cx + 6} ${cy}Z`, class: 'pt' }, pg);
    svgEl('circle', { cx, cy, r: 7, class: 'cap' }, sv);
    const toStop = (e) => { const r = sv.getBoundingClientRect(), sc = r.width / 260, dx = e.clientX - (r.left + (cx + 30) * sc), dy = e.clientY - (r.top + cy * sc); const a = Math.atan2(dx, -dy) * 180 / Math.PI; return Math.max(0, Math.min(curve.length - 1, Math.round((Math.max(-120, Math.min(120, a)) + 120) / 40))); };
    let drag = false;
    sv.addEventListener('pointerdown', (e) => { drag = true; sv.setPointerCapture(e.pointerId); setBin(toStop(e)); range.focus({ preventScroll: true }); });
    sv.addEventListener('pointermove', (e) => { if (drag) setBin(toStop(e)); });
    sv.addEventListener('pointerup', () => { drag = false; });
    sv.addEventListener('pointercancel', () => { drag = false; });
    dlHost._ptr = pg; dlHost._sv = sv; }
  function syncDial() {
    range.value = S.bin; range.setAttribute('aria-valuetext', `${curve[S.bin].bin} days`);
    const pg = dlHost._ptr; pg.style.transform = `rotate(${dang(S.bin)}deg)`;
    dlHost._sv.querySelectorAll('.stop,.sl').forEach((n) => n.classList.toggle('on', +n.dataset.i === S.bin));
    dlOut.textContent = `${curve[S.bin].bin} ${curve[S.bin].bin === '1' ? 'day' : 'days'}`;
  }
  function setBin(i) { if (i === S.bin) return; S.bin = i; syncDial(); changed(); }
  range.addEventListener('input', () => setBin(+range.value));

  // ---------- Run / Randomise ----------
  $('.run').addEventListener('click', run);
  // phones have no results screens on the cabinet, so after Run the page scrolls down to the ticket as it prints
  $('.run').addEventListener('click', () => {
    if (innerWidth >= 900) return;
    setTimeout(() => sec.querySelector('.tk-hold').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }), 250);
  });
  $('.rnd').addEventListener('click', () => {
    S.type = TYPES[Math.floor(Math.random() * 2)].key; syncLever();
    S.subject = Math.floor(Math.random() * groups.length); syncDrum();
    S.bin = Math.floor(Math.random() * curve.length); syncDial();
    const sNew = Math.floor(Math.random() * 2), sChg = sNew !== S.staff; S.staff = sNew; syncStaff();
    changed(); if (sChg && S.ran) { moveNeedle(); g2num.textContent = fmt(g2rate()) + '%'; flashLine(g2text()); rot = 0; }
    if (!reduced()) { box.animate([{ transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 200 }); }
  });

  syncLever(); syncStaff(); syncDrum(); syncDial(); paintGauges(false);
  window.addEventListener('resize', syncDrum);

  // ---------- arrival (scroll-driven, on its own pinned screen) ----------
  // 0.00-0.34  the detective pushes the LEGOtron 3000 on from the left (it slides; legs walk)
  // 0.34-0.56  the companion hops straight up, clear of everyone, across, then down onto the '3000'
  //            (a rounded right angle, so it never passes over the detective or the machine)
  // 0.56       its landing knocks 3000 off and 4000 on, with a puff of brick dust; it stays perched on the sign
  // 0.66-0.90  the camera pushes in a little towards the control panel (the scene stays whole and on screen)
  // then the pin lets go and the scene scrolls up like the rest of the page, with the real panel right behind it
  const intro = $('.lt-intro'), pin = $('.lt-pin'), head = $('.lt-head'), arr = $('.lt-arr');
  const all = $('.arr-all'), compA = $('.arr-actor.comp'), detA = $('.arr-actor.det'), mach = $('.arr-mach'), sign = $('.arr-sign');
  const sgN = $('.sg-n'), dust = $('.dust'), wash = $('.arr-wash');
  cab.classList.remove('playing');
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const seg = (p, a, b) => clamp01((p - a) / (b - a));
  const ease = (x) => x * x * (3 - 2 * x);
  let climb = null, swapped = false, puffed = false;
  function puff() {
    dust.innerHTML = '';
    const cols = ['--red', '--yellow', '--blue', '--green', '--orange'];
    for (let i = 0; i < 12; i++) {
      const b = document.createElement('i'); b.style.background = cv(cols[i % cols.length], '#999'); dust.appendChild(b);
      const a = (i / 12) * Math.PI * 2, d = 40 + (i % 3) * 18;
      b.animate([{ transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 10}px) scale(.4) rotate(${i * 50}deg)`, opacity: 0 }], { duration: 750, easing: 'ease-out', fill: 'forwards' });
    }
  }
  const measure = () => {                       // where the companion has to climb to, and where the camera zooms to
    all.style.setProperty('--x', '0px'); compA.style.transform = 'none';
    const c = compA.getBoundingClientRect(), n = sgN.getBoundingClientRect(), m = mach.getBoundingClientRect(), a = arr.getBoundingClientRect();
    // the companion lands on top of the '3000' part of the sign, and stays perched there
    // the scene can be scaled down on small screens: convert screen pixels to the scene's own pixels
    const k = c.width / (compA.offsetWidth || c.width) || 1;
    climb = { dx: (n.left + n.width / 2 - (c.left + c.width / 2)) / k, dy: (n.top + 2 - c.bottom) / k };
    // zoom target: the machine's nameplate / buttons (about 57% across, 70% down the machine)
    arr.style.transformOrigin = `${m.left - a.left + m.width * 0.57}px ${m.top - a.top + m.height * 0.72}px`;
  };
  let lastX = null;
  function frame(p) {
    if (!climb) measure();
    const w = innerWidth;
    // A: wheel on
    const a = ease(seg(p, 0.02, 0.34)), x = (1 - a) * -0.75 * w;
    all.style.setProperty('--x', x.toFixed(1) + 'px');
    detA.classList.toggle('walking', lastX !== null && Math.abs(x - lastX) > 0.5 && a < 1);
    lastX = x;
    // B: climb (a little hop arc)
    const b = seg(p, 0.34, 0.56);
    if (b > 0) {
      const peak = climb.dy - 46;                                   // above the sign, clear of every other figure
      // strictly straight lines, one after the other: straight up, straight across above everyone, straight down
      const up = ease(seg(b, 0, 0.3)), across = ease(seg(b, 0.3, 0.72)), down = ease(seg(b, 0.72, 1));
      const ty = peak * up + (climb.dy - peak) * down;
      compA.style.transform = `translate(${(climb.dx * across).toFixed(1)}px,${ty.toFixed(1)}px)`;
    } else compA.style.transform = 'none';
    // C: swap and dust
    const sw = p >= 0.57;
    if (sw !== swapped) {
      swapped = sw;
      // the stomp: the number flips straight down like a split-flap (hinged on its top edge), and the sign dips straight down
      sgN.animate([{ transform: 'perspective(240px) rotateX(0deg)' }, { transform: 'perspective(240px) rotateX(-90deg)' }], { duration: 130, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
        sgN.textContent = swapped ? C.sign[2] : C.sign[1];
        sgN.animate([{ transform: 'perspective(240px) rotateX(90deg)' }, { transform: 'perspective(240px) rotateX(-12deg)', offset: 0.75 }, { transform: 'perspective(240px) rotateX(0deg)' }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
      };
      sign.animate([{ transform: 'translateX(-50%) translateY(0)' }, { transform: 'translateX(-50%) translateY(6px)' }, { transform: 'translateX(-50%) translateY(0)' }], { duration: 320 });
      compA.animate([{ scale: '1 1' }, { scale: '1.15 .8' }, { scale: '1 1' }], { duration: 260, composite: 'add' });
    }
    if (sw && !puffed) { puffed = true; puff(); }
    if (p < 0.5) puffed = false;
    // D: zoom into the panel, then its blue fills the screen
    intro.classList.toggle('done', p >= 0.6);
  }
  const progress = () => { const r = intro.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight); return clamp01(-r.top / span); };
  const onScroll = () => frame(reduced() ? 0.62 : progress());
  if (reduced()) intro.classList.add('still');
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { climb = null; onScroll(); });
  document.fonts && document.fonts.ready.then(() => { climb = null; onScroll(); });   // the sign's width depends on the display font
  requestAnimationFrame(onScroll);
}
