// Machine: the LEGOtron 4000 tester.
// Arrival (sign swap 3000 -> 4000, skippable) -> control panel (lever / drum / dial / Run / Randomise, all real inputs
// underneath) -> Gate 1 screen (three 20-stud bar gauges, one stud = 5%, each with an average line) and Gate 2 screen
// (needle that swings, settles on 7.6% and twitches on changes) -> a printed brick ticket (Save PNG, Share).
import './machine.css';
import d48 from '../../../data/stats_pack/beats_4_8_numbers.json';
import groupCsv from '../../../data/stats_pack/beat5_group_gates.csv?raw';
import { csvParse } from 'd3';
import { machine as C } from '../../../content/medium.js';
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

// ---- the printed ticket (pure SVG string with concrete colours so it can be drawn to a canvas) ----
const TW = 360, TH = 500;
function wrap(text, px, maxW) {
  const ctx = wrap.c || (wrap.c = document.createElement('canvas').getContext('2d'));
  ctx.font = `600 ${px}px system-ui, sans-serif`;
  const out = []; let line = '';
  text.split(' ').forEach((w) => {
    const tryLine = line ? line + ' ' + w : w;
    if (ctx.measureText(tryLine).width > maxW && line) { out.push(line); line = w; } else line = tryLine;
  });
  if (line) out.push(line);
  return out;
}
function ticketSvg(tk, texts) {
  const c = { page: cv('--page', '#F4F1EA'), ink: cv('--ink', '#1F1F1F'), ink2: cv('--ink-2', '#55524B'), blue: cv('--blue', '#2F6FB7'), red: cv('--red', '#D1493F'), yellow: cv('--yellow', '#DDA920'), green: cv('--green', '#2E8B62'), orange: cv('--orange', '#E07B39'), off: cv('--stud-off', '#DDD7C9'), offr: cv('--stud-off-ring', '#CFC8B8') };
  const fam = "Fredoka, 'Arial Rounded MT Bold', system-ui, sans-serif", body = "Figtree, system-ui, sans-serif";
  let y = 0, s = '';
  const text = (str, x, yy, size, w, fill, f = body, anchor = 'start') => `<text x="${x}" y="${yy}" font-family="${f}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${anchor}">${esc(str)}</text>`;
  const bar = (x0, yy, rate, col) => {
    let o = '';
    for (let i = 0; i < NS_STUDS; i++) {
      const x = x0 + i * 15, f = Math.max(0, Math.min(1, rate / 5 - i));
      o += `<rect x="${x + 0.5}" y="${yy}" width="14" height="14" rx="2" fill="${c.off}" stroke="${c.offr}" stroke-width=".6"/>`;
      if (f > 0) o += `<rect x="${x + 0.5}" y="${yy}" width="${(14 * f).toFixed(1)}" height="14" rx="2" fill="${col}" stroke="${c.ink}" stroke-width="1"/>` + (f > 0.55 ? `<circle cx="${x + 7.5}" cy="${yy + 7}" r="3.6" fill="#fff" fill-opacity=".38" stroke="${c.ink}" stroke-width=".8"/>` : '');
    }
    return o;
  };
  // body + notches
  s += `<rect x="2" y="12" width="${TW - 4}" height="${TH - 14}" rx="10" fill="${c.page}" stroke="${c.ink}" stroke-width="2"/>`;
  // header brick strip with studs
  s += `<rect x="2" y="12" width="${TW - 4}" height="62" rx="10" fill="${c.blue}" stroke="${c.ink}" stroke-width="2"/>`;
  for (let i = 0; i < 9; i++) s += `<rect x="${22 + i * 37}" y="3" width="26" height="12" rx="3" fill="${c.blue}" stroke="${c.ink}" stroke-width="2"/>`;
  s += text(C.sign[0], 22, 54, 30, 600, '#fff', fam) + `<rect x="${TW - 112}" y="28" width="90" height="34" rx="5" fill="${c.yellow}" stroke="${c.ink}" stroke-width="2"/>` + text(C.sign[2], TW - 67, 54, 26, 600, c.ink, fam, 'middle');
  y = 100;
  s += text(C.g1Lead, 24, y, 15, 600, c.ink2, body);
  y += 12;
  const cols = [tk.type === 'Original' ? c.red : c.blue, c.orange, c.green];
  tk.g1.forEach((v, i) => {
    const ls = wrap(texts[i], 14, 310);
    ls.forEach((l, k) => { s += text(l, 24, y + 14 + k * 17, 14, 600, c.ink, body); });
    const by = y + 14 + (ls.length - 1) * 17 + 10;
    s += bar(24, by, v, cols[i]);
    y = by + 14 + 18;
  });
  // perforation
  y += 2;
  s += `<line x1="22" x2="${TW - 22}" y1="${y}" y2="${y}" stroke="${c.ink2}" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/>`;
  s += `<circle cx="2" cy="${y}" r="11" fill="${c.page}" stroke="${c.ink}" stroke-width="2"/><circle cx="${TW - 2}" cy="${y}" r="11" fill="${c.page}" stroke="${c.ink}" stroke-width="2"/>`;
  s += `<rect x="0" y="${y - 12}" width="2" height="24" fill="${c.page}"/>`;
  y += 22;
  s += text(C.screens.g2, 24, y, 15, 600, c.ink2, body);
  y += 42;
  s += text(`${fmt(tk.g2)}%`, 24, y, 44, 600, c.ink, fam);
  s += bar(24, y + 12, tk.g2, c.ink2);
  y += 34;
  const g2l = wrap(texts[3], 13, 310);
  g2l.forEach((l, k) => { s += text(l, 24, y + 14 + k * 16, 13, 600, c.ink, body); });
  y += 14 + g2l.length * 16 + 4;
  const sm = wrap(texts[4], 11, 312);
  sm.forEach((l, k) => { s += text(l, 24, y + 14 + k * 14, 11, 600, c.ink2, body); });
  return { svg: s, h: Math.max(y + 14 + sm.length * 14 + 14, 400) };
}
function ticketMarkup(tk, texts, label) {
  const { svg, h } = ticketSvg(tk, texts);
  const H = Math.round(h);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TW} ${H}" width="${TW}" height="${H}" role="img" aria-label="${esc(label)}">${svg}</svg>`;
}

export function mount(app) {
  // ---------- data ----------
  const g1c = d48.beat4.gate1_cohort;
  const curve = d48.beat6.curves.step1_days_to_100__reach_1k;
  const groups = csvParse(groupCsv).map((r) => ({ name: r.group.replace(/^\d+\s+/, ''), n: +r.cohort_n, k: +r.reach_10k_k, pct: +r.reach_10k_pct, ci: r.reach_10k_ci.replace('-', ' to ') }));
  const approval = d48.beat5.approval_overall_pct;                        // 7.6
  const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
  const avgType = 100 * (g1c.Original.r10k.k + g1c['Third-party IP'].r10k.k) / (g1c.Original.n + g1c['Third-party IP'].n);
  const avgGroup = 100 * sum(groups, (g) => g.k) / sum(groups, (g) => g.n);
  const avgBin = 100 * sum(curve, (b) => b.k) / sum(curve, (b) => b.n);
  const [famLabel, orgLabel] = C.controls.type.split(' / ');
  const TYPES = [{ key: 'Third-party IP', label: famLabel, col: cv('--blue', '#2F6FB7') }, { key: 'Original', label: orgLabel, col: cv('--red', '#D1493F') }];

  const sec = makeSection(app, {
    id,
    html: `<div class="lt-head">${t(C.title, 'h2')}${t(C.lead, 'p', 'lead')}</div>
    <div class="lt-arr" aria-hidden="false">
      <div class="arr-scene"><div class="arr-all">
        <div class="arr-actor det"></div><div class="arr-actor comp"></div>
        <div class="arr-mach"><span class="mach-fig"></span>
          <div class="arr-sign"><span class="sg-w">${C.sign[0]}</span><b class="sg-n">${C.sign[1]}</b></div>
          <div class="dust"></div></div>
      </div></div>
      <button type="button" class="arr-skip">Skip</button>
    </div>
    <div class="lt-main">
      <div class="lt-cab" data-run="0">
        <div class="lt-plaque"><span>${C.sign[0]}</span><b>${C.sign[2]}</b></div>
        <div class="lt-screens">
          <section class="scr g1" aria-labelledby="lt-t1"><h3 id="lt-t1">${C.screens.g1}</h3><p class="scr-lead">${C.g1Lead}</p>
            <div class="gzs"></div><p class="viz-legend lt-key">One stud = 5%</p></section>
          <section class="scr g2" aria-labelledby="lt-t2"><h3 id="lt-t2">${C.screens.g2}</h3>
            <div class="g2-body"><div class="needle-box"></div><div class="g2-tx"><b class="g2-num">${fmt(approval)}%</b><p class="g2-line">${C.g2Line.text}</p></div></div></section>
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
          <div class="ctl acts"><button type="button" class="run">${C.run}</button><button type="button" class="rnd"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="8.5" cy="8.5" r="1.7"/><circle cx="15.5" cy="15.5" r="1.7"/><circle cx="12" cy="12" r="1.7"/></svg>${C.random}</button></div>
        </div>
      </div>
      <div class="lt-out">
        <div class="slot" aria-hidden="true"><i></i></div>
        <div class="tk-hold"><div class="tk" hidden></div></div>
        <div class="tk-btns"><button type="button" class="save" disabled>${C.save}</button><button type="button" class="share" disabled>${C.share}</button><span class="toast" role="status"></span></div>
        <div class="buddy" hidden><span class="b-comp"></span><div class="bubble">${t(C.companion, 'p')}</div></div>
      </div>
    </div>`,
  });
  const $ = (q) => sec.querySelector(q);

  // ---------- companion + detective figures ----------
  const compEls = sec.querySelectorAll('.arr-actor.comp, .b-comp');
  const mkComp = (name) => { compEls.forEach((el) => el.replaceChildren((GUIDES[name] || GUIDES.duck)(el.classList.contains('b-comp') ? 70 : 84))); };
  mkComp(window.__guide);
  document.addEventListener('guide', (e) => mkComp(e.detail && e.detail.name));
  $('.arr-actor.det').appendChild(detective(112));
  $('.mach-fig').appendChild(machineFig(210, ''));

  // ---------- state ----------
  const S = { type: 'Original', subject: 0, bin: curve.findIndex((b) => b.bin === '2-3'), ran: false, rot: 0 };
  const cab = $('.lt-cab');

  // ---------- gauges ----------
  const gzs = $('.gzs');
  const GZ = [
    { col: () => TYPES.find((x) => x.key === S.type).col, avg: avgType },
    { col: () => cv('--orange', '#E07B39'), avg: avgGroup },
    { col: () => cv('--green', '#2E8B62'), avg: avgBin },
  ].map((d, i) => {
    const el = document.createElement('div'); el.className = 'gz';
    el.innerHTML = '<p class="gz-t"></p><div class="gz-bar"></div>';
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
    return { a: ty.rate, b: gr.pct, c: bn.pct };
  };
  const texts = () => {
    const v = vals(), ty = TYPES.find((x) => x.key === S.type).label.toLowerCase();
    return [
      C.g1Lines[0].replace('{A}', fmt(v.a)).replace('{TYPE}', ty),
      C.g1Lines[1].replace('{B}', fmt(v.b)).replace('{SUBJECT}', groups[S.subject].name),
      C.g1Lines[2].replace('{C}', fmt(v.c)).replace('{N}', ({ '0': 'same-day', '1': 'one-day', '2-3': 'two-to-three-day', '4-7': 'four-to-seven-day', '8-14': 'one-to-two-week', '15-30': 'two-to-four-week', '31+': 'month-plus' })[curve[S.bin].bin] || `${curve[S.bin].bin}-day`),
    ];
  };
  const avgs = [avgType, avgGroup, avgBin];
  function paintGauges(fill) {
    const v = vals(), arr = [v.a, v.b, v.c], tx = texts();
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
  const NSVG = svgEl('svg', { class: 'needle-svg', viewBox: '0 0 200 118', role: 'img', 'aria-label': `${C.screens.g2}: ${approval}% of ideas LEGO decided on were approved.` });
  const ang = (pct) => -80 + (pct / 100) * 160;
  const pt = (a, r) => [100 + r * Math.sin(a * Math.PI / 180), 104 - r * Math.cos(a * Math.PI / 180)];
  { const [x0, y0] = pt(-80, 82), [x1, y1] = pt(80, 82);
    svgEl('path', { d: `M${x0} ${y0} A82 82 0 0 1 ${x1} ${y1}`, class: 'arc' }, NSVG);
    [0, 25, 50, 75, 100].forEach((p) => {
      const a = ang(p), [ax, ay] = pt(a, 82), [bx, by] = pt(a, 72), [tx, ty] = pt(a, 61);
      svgEl('line', { x1: ax, y1: ay, x2: bx, y2: by, class: 'tk-l' }, NSVG);
      svgEl('text', { x: tx, y: ty + 3, class: 'tk-n', 'text-anchor': 'middle' }, NSVG).textContent = p;
    });
    const [sx0, sy0] = pt(ang(0), 82), [sx1, sy1] = pt(ang(approval), 82), [ix1, iy1] = pt(ang(approval), 70), [ix0, iy0] = pt(ang(0), 70);
    svgEl('path', { d: `M${sx0} ${sy0} A82 82 0 0 1 ${sx1} ${sy1} L${ix1} ${iy1} A70 70 0 0 0 ${ix0} ${iy0}Z`, class: 'zone' }, NSVG); }
  const needle = svgEl('g', { class: 'needle' }, NSVG);
  needle.style.transformOrigin = '100px 104px';
  svgEl('line', { x1: 100, y1: 104, x2: 100, y2: 30, class: 'nd' }, needle);
  svgEl('circle', { cx: 100, cy: 104, r: 8, class: 'hub' }, NSVG);
  nb.appendChild(NSVG);
  const REST = ang(0), SETTLE = ang(approval);
  needle.style.transform = `rotate(${REST}deg)`;
  const g2num = $('.g2-num'), g2line = $('.g2-line');
  let nAnim = null;
  const setNeedle = (a) => { needle.style.transform = `rotate(${a}deg)`; };
  function swing() {
    nAnim && nAnim.cancel();
    if (reduced()) { setNeedle(SETTLE); return; }
    const k = [REST, 72, -52, 60, -30, 38, -12, 20, SETTLE + 4, SETTLE - 2, SETTLE];
    nAnim = needle.animate(k.map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 2200, easing: 'ease-in-out', fill: 'forwards' });
    nAnim.onfinish = () => { setNeedle(SETTLE); nAnim.cancel(); nAnim = null; };
  }
  function twitch() {
    if (reduced() || nAnim) return;
    const a = SETTLE;
    needle.animate([a, a + 11, a - 7, a + 4, a - 2, a].map((x) => ({ transform: `rotate(${x}deg)` })), { duration: 520, easing: 'ease-out' });
  }
  let rot = 0;
  const nextLine = () => { rot++; g2line.textContent = C.g2Rotate[(rot - 1) % C.g2Rotate.length]; g2line.classList.remove('flash'); void g2line.offsetWidth; g2line.classList.add('flash'); };

  // ---------- ticket ----------
  const tkEl = $('.tk'), saveB = $('.save'), shareB = $('.share'), buddy = $('.buddy');
  let tkData = null, tkTexts = null;
  const ticketData = () => { const v = vals(); return { type: S.type, subject: groups[S.subject].name, bin: curve[S.bin].bin, g1: [v.a, v.b, v.c], g2: approval }; };
  const ticketTexts = (tx) => [...tx, C.g2Line.text, C.small.text];
  function ticketLabel(tx) { return `${C.sign[0]} ${C.sign[2]}. ${tx.join(' ')} ${C.screens.g2}: ${C.g2Line.text}`; }
  function buildTicket(first) {
    const tx = texts();
    tkData = ticketData(); tkTexts = ticketTexts(tx);
    tkEl.innerHTML = ticketMarkup(tkData, tkTexts, ticketLabel(tx));
    state.set('ticket', tkData);
    if (first) {
      tkEl.hidden = false; saveB.disabled = false; shareB.disabled = false; buddy.hidden = false;
      if (!reduced()) tkEl.animate([{ transform: 'translateY(-102%)' }, { transform: 'translateY(0)' }], { duration: 1100, easing: 'steps(14,end)', fill: 'backwards' });
    } else if (!reduced()) tkEl.animate([{ transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  }
  const toast = $('.toast'); let toastT = 0;
  const say = (m) => { toast.textContent = m; clearTimeout(toastT); toastT = setTimeout(() => { toast.textContent = ''; }, 2400); };
  async function ticketBlob() {
    const svgStr = tkEl.querySelector('svg').outerHTML;
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr); });
    const w = img.naturalWidth || TW, h = img.naturalHeight || TH, k = 2;
    const cnv = document.createElement('canvas'); cnv.width = w * k; cnv.height = h * k;
    const ctx = cnv.getContext('2d');
    ctx.fillStyle = cv('--page', '#F4F1EA'); ctx.fillRect(0, 0, cnv.width, cnv.height);
    ctx.drawImage(img, 0, 0, cnv.width, cnv.height);
    return new Promise((res) => cnv.toBlob(res, 'image/png'));
  }
  saveB.addEventListener('click', async () => {
    if (!tkData) return;
    try {
      const blob = await ticketBlob();
      // Inside the claude.ai artifact viewer, files go through the downloads capability; elsewhere, a plain link.
      const dl = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('downloads') : null;
      if (dl) { try { await dl.save({ filename: 'legotron-4000-ticket.png', data: blob }); } catch (e) { console.warn('save', e && e.code); } return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'legotron-4000-ticket.png';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch (e) { console.warn('save failed', e); }
  });
  const shareText = () => `${C.sign[0]} ${C.sign[2]}\n${tkTexts.slice(0, 3).join('\n')}\n${C.g2Line.text}\n${C.small.text}`;
  async function copyText(s) {
    try { await navigator.clipboard.writeText(s); return true; } catch (e) { /* fall through */ }
    const ta = document.createElement('textarea'); ta.value = s; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* ignore */ } ta.remove(); return ok;
  }
  shareB.addEventListener('click', async () => {
    if (!tkData) return;
    const text = shareText();
    if (navigator.share) {
      try {
        const blob = await ticketBlob(), file = new File([blob], 'legotron-4000-ticket.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text, title: `${C.sign[0]} ${C.sign[2]}` });
        else await navigator.share({ text, title: `${C.sign[0]} ${C.sign[2]}` });
        return;
      } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    say((await copyText(text)) ? 'Copied' : '');
  });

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
    swing();
    g2line.textContent = C.g2Line.text;
    setTimeout(() => g2num.classList.add('on'), reduced() ? 0 : 2100);
    buildTicket(!tkData || tkEl.hidden);
    if (tkData && !tkEl.hidden && !reduced()) tkEl.animate([{ transform: 'translateY(-102%)' }, { transform: 'none' }], { duration: 900, easing: 'steps(12,end)' });
    status.textContent = tx.join(' ') + ' ' + C.g2Line.text;
    rot = 0;
  }
  function changed() {
    if (!S.ran) return;
    const tx = paintGauges(true);
    twitch(); nextLine();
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
  $('.rnd').addEventListener('click', () => {
    S.type = TYPES[Math.floor(Math.random() * 2)].key; syncLever();
    S.subject = Math.floor(Math.random() * groups.length); syncDrum();
    S.bin = Math.floor(Math.random() * curve.length); syncDial();
    changed();
    if (!reduced()) { box.animate([{ transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 200 }); }
  });

  syncLever(); syncDrum(); syncDial(); paintGauges(false);
  window.addEventListener('resize', syncDrum);

  // ---------- arrival ----------
  const arr = $('.lt-arr'), skipB = $('.arr-skip'), all = $('.arr-all'), compA = $('.arr-actor.comp'), mach = $('.arr-mach'), sign = $('.arr-sign'), sgN = $('.sg-n'), dust = $('.dust');
  let arrDone = false, timers = [];
  const finishArr = (animate) => {
    if (arrDone) return; arrDone = true; timers.forEach(clearTimeout);
    sgN.textContent = C.sign[2];
    cab.classList.remove('playing');
    arr.classList.add(animate ? 'zoom' : 'gone');
    if (animate) timers.push(setTimeout(() => arr.classList.add('gone'), 650));
    skipB.hidden = true;
  };
  function puff() {
    dust.innerHTML = '';
    const cols = ['--red', '--yellow', '--blue', '--green', '--orange'];
    for (let i = 0; i < 12; i++) {
      const b = document.createElement('i'); b.style.background = cv(cols[i % cols.length], '#999'); dust.appendChild(b);
      const a = (i / 12) * Math.PI * 2, d = 40 + (i % 3) * 18;
      b.animate([{ transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 10}px) scale(.4) rotate(${i * 50}deg)`, opacity: 0 }], { duration: 750, easing: 'ease-out', fill: 'forwards' });
    }
  }
  function playArr() {
    if (arrDone) return;
    if (reduced()) { finishArr(false); return; }
    cab.classList.add('playing');
    // enter: all slides in from the left
    all.animate([{ transform: 'translateX(-90vw)' }, { transform: 'translateX(0)' }], { duration: 750, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'backwards' });
    timers.push(setTimeout(() => {                         // companion climbs the machine
      const m = mach.getBoundingClientRect(), c = compA.getBoundingClientRect();
      const sg = sign.getBoundingClientRect(), dx = sg.left - 10 - c.width - c.left, dy = sg.bottom + 4 - c.bottom;
      compA.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.5}px,${dy - 36}px)` }, { transform: `translate(${dx}px,${dy}px)` }], { duration: 480, easing: 'ease-out', fill: 'forwards' });
    }, 800));
    timers.push(setTimeout(() => {                         // sign swap + brick dust
      sign.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12) rotate(-3deg)' }, { transform: 'scale(1)' }], { duration: 420 });
      sgN.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 110, fill: 'forwards' }).onfinish = () => {
        sgN.textContent = C.sign[2]; sgN.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 150, fill: 'forwards' });
      };
      puff();
    }, 1350));
    timers.push(setTimeout(() => finishArr(true), 2050));  // camera zooms into the panel
  }
  skipB.addEventListener('click', () => finishArr(false));
  // start when the scene scrolls into view (once)
  if (reduced()) finishArr(false);
  const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io.disconnect(); playArr(); } }, { threshold: 0.6 });
  io.observe(arr);
}
