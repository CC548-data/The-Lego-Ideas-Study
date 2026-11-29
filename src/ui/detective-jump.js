// The roaming detective: from the title screen down to the LEGOtron companion machine.
// - On the title screen the big detective walks in from the right edge, waves, and stands by the shelf (hero/index.js).
// - Once the reader scrolls away, he hops off the shelf and a smaller detective takes over. He moves between
//   "perches" placed in empty space next to the copy: beside the intro heading and the circled question,
//   inside the rules card next to its title, beside the brick piles, behind the guess card (he peeks out from it),
//   and next to the "1 in 423" line.
// - While a perch stays on screen he is glued to it, so he scrolls with the copy he is standing next to.
// - Moving between perches inside one screen he walks or hops along the empty margin. Moving to a new screen he
//   walks out of the side he is standing on and walks back in from the side of his next perch, so his path never
//   crosses copy or a chart.
// - Phones have no empty margins, so there he peeks in from the screen edge instead.
// - He hands over to the journey trail's own detective as soon as the trail appears, so there is never two of him.
// Self-starting: main.js only imports this file.
import { detective } from '../lib/figures.js';
import { reduced } from '../lib/state.js';

const css = `
#djump{position:fixed;left:0;top:0;z-index:36;line-height:0;pointer-events:none;will-change:transform;visibility:hidden}
#djump.on{visibility:visible}
#djump .flip,#djump .bob,#djump .lean{display:block}
#djump .lean{transform-origin:50% 100%;transition:transform .35s cubic-bezier(.3,1.5,.5,1)}
#djump.walking .bob{animation:djbob .36s ease-in-out infinite}
#djump.land .bob{animation:djland .38s cubic-bezier(.3,1.6,.5,1)}
@keyframes djbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes djland{0%{transform:scale(1.08,.88)}100%{transform:none}}
#hero .hero-det.gone{transition:transform .5s cubic-bezier(.4,-.4,.6,1),opacity .4s .15s;transform:translate(280px,-70px) rotate(14deg)!important;opacity:0;animation:none!important}
.det-say.dj{left:var(--sx)!important;top:var(--sy)!important;bottom:auto!important}
.det-say.dj.l::after{left:auto;right:14px;transform:rotate(45deg) skew(8deg,8deg) scaleX(-1)}
@media (prefers-reduced-motion:reduce){#djump.walking .bob,#djump.land .bob{animation:none}}
`;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const vis = (el) => { if (!el || el.closest('[hidden]')) return null; const r = el.getBoundingClientRect(); return r.width || r.height ? r : null; };

function init() {
  const hero = document.getElementById('hero');
  const heroDet = hero && hero.querySelector('.hero-det');
  if (!hero || !heroDet) return;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'djump'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<span class="lean"><span class="flip"><span class="bob"></span></span></span>';
  const fig = detective(86); fig.removeAttribute('role'); fig.removeAttribute('aria-label');
  box.querySelector('.bob').appendChild(fig);
  document.body.appendChild(box);
  const lean = box.querySelector('.lean'), flip = box.querySelector('.flip');
  const $ = (s) => document.querySelector(s);

  let W = innerWidth, H = innerHeight, phone = W < 900, fw = 64.5, fh = 86;
  const size = () => {
    W = innerWidth; H = innerHeight; phone = W < 900;
    fh = phone ? 58 : 86; fw = fh * 0.75;
    fig.setAttribute('width', fw); fig.setAttribute('height', fh);
  };

  // ---- perches: each returns {x, y (feet), face (1 = looking right), lean} in screen px, or null if not usable now ----
  // `side` is the screen edge he walks out of and back in from when he changes screens.
  const desk = (fn) => (r) => { const p = fn(r); return p && p.x - fw / 2 > 6 && p.x + fw / 2 < W - 6 ? p : null; };
  const edge = (side, y) => ({ x: side === 'l' ? fw * 0.22 : W - fw * 0.22, y: y ?? H - 14, face: side === 'l' ? 1 : -1, lean: side === 'l' ? 9 : -9 });
  const PERCHES = [
    { id: 'intro-h', grp: 'intro', side: 'l', gest: 'wave', el: () => $('#intro .intro-h'),
      at: desk((r) => ({ x: r.left - 48, y: r.bottom + 4, face: 1 })), ph: () => edge('l') },
    { id: 'intro-q', grp: 'intro', side: 'l', gest: 'peer', el: () => $('#intro .q-loop-host'),
      at: desk((r) => ({ x: r.left - 48, y: r.bottom + 20, face: 1, lean: 5 })), ph: () => edge('l') },
    { id: 'intro-s', grp: 'intro', side: 'l', gest: 'wave', el: () => $('#intro .ip[data-i="4"]'),
      at: desk((r) => ({ x: r.left - 48, y: r.top + fh + 4, face: 1 })), ph: () => edge('l') },
    // inside the rules card, standing on the title's line just to its right, looking back at it
    { id: 'rules', grp: 'rules', side: 'r', gest: 'peer', el: () => $('#rules .rl-head h2'),
      at: desk((r) => ({ x: r.right + 64, y: r.bottom + 2, face: -1, lean: -5 })), ph: () => edge('r') },
    // beside the brick pile, at the edge of the copy column, at the pile's floor
    { id: 'funnel', grp: 'funnel', side: 'l', el: () => $('#funnel .fx-txt .blk.on .par'),
      key: () => { const b = $('#funnel .fx-txt .blk.on'); return b ? [...b.parentNode.children].indexOf(b) : -1; },
      at: (r, k) => { const x = (k % 2 ? r.left + 170 : r.left + 300); return desk(() => ({ x, y: clamp(Math.max(r.bottom + 116, H * 0.8), 0, H - 12), face: 1, lean: k % 2 ? 0 : 5 }))(r); },
      gestK: (k) => (k % 2 ? 'wave' : 'peer'), ph: () => edge('l') },
    // the guess card: he walks up to its left edge, then hands over to the card's own detective, who peeks out from behind it
    { id: 'card', grp: 'card', side: 'l', handoff: true, el: () => $('#funnel-close .fc-vis'),
      at: (r) => ({ x: r.left - fw * 0.32, y: r.bottom - 18, face: 1 }), ph: (r) => ({ x: r.left - fw * 0.32, y: r.bottom - 18, face: 1 }) },
    { id: 'odds', grp: 'odds', side: 'r', gest: 'wave', el: () => $('#funnel-close .fc-b .statement'),
      at: desk((r) => ({ x: Math.min(r.right + 40, W - fw), y: r.bottom - 8, face: -1 })), ph: () => edge('r') },
  ];
  const where = (p, r, k) => { const v = phone ? p.ph(r, k) : p.at(r, k); return v ? { lean: 0, ...v } : null; };

  // ---- choose the perch nearest the reading line ----
  function pick() {
    let best = null, bd = Infinity;
    for (const p of PERCHES) {
      const el = p.el(), r = vis(el); if (!r) continue;
      if (r.bottom < H * 0.08 || r.top > H * 0.9) continue;
      const k = p.key ? p.key() : 0;
      const pos = where(p, r, k); if (!pos) continue;
      const d = Math.abs((r.top + r.bottom) / 2 - H * 0.45) - (cur && cur.p === p && cur.k === k ? 60 : 0);   // a little stickiness
      if (d < bd) { bd = d; best = { p, k, pos }; }
    }
    return best;
  }
  const live = (c) => { if (!c) return null; const r = vis(c.p.el()); return r ? where(c.p, r, c.k) : null; };

  // ---- motion ----
  let out = false, cur = null, pos = null, mv = null, face = 1, gestT = 0, handed = false;
  const offX = (side) => (side === 'l' ? -fw : W + fw);
  function place(x, y, f, l) {
    box.style.transform = `translate3d(${(x - fw / 2).toFixed(1)}px,${(y - fh).toFixed(1)}px,0)`;
    if (f !== face) { face = f; flip.style.transform = f < 0 ? 'scaleX(-1)' : ''; }
    lean.style.transform = l ? `rotate(${l}deg)` : '';
    pos = { x, y };
  }
  function gesture(c) {
    const g = c.p.gestK ? c.p.gestK(c.k) : c.p.gest;
    box.classList.remove('wave', 'land'); void box.offsetWidth; box.classList.add('land');
    if (g === 'wave') box.classList.add('wave');
    clearTimeout(gestT); gestT = setTimeout(() => box.classList.remove('wave', 'land'), 1800);
  }
  function setHand(on) {
    const v = $('#funnel-close .fc-vis'); if (!v) return;
    v.classList.toggle('here', on); v.classList.toggle('peek', on); v.classList.toggle('wave', on); handed = on;
  }
  function go(next) {
    if (handed) setHand(false);
    const prev = cur; cur = next;
    if (!pos) pos = { x: offX(next.p.side), y: next.pos.y };
    const same = prev && prev.p.grp === next.p.grp && live(prev);
    const now = performance.now();
    if (reduced()) { mv = null; return; }
    if (same) {
      const d = Math.hypot(next.pos.x - pos.x, next.pos.y - pos.y);
      mv = { kind: 'direct', t0: now, dur: clamp(380 + d * 1.1, 450, 1100), from: { ...pos }, hop: Math.abs(next.pos.y - pos.y) > 24 ? 26 + Math.abs(next.pos.y - pos.y) * 0.15 : 5 };
    } else {
      // walk out of the side he is on, then in from the side of the next perch
      const exitSide = prev && live(prev) ? prev.p.side : (pos.x < W / 2 ? 'l' : 'r');
      const ex = offX(exitSide), ax = Math.abs(ex - pos.x) < 4 ? 0 : clamp(Math.abs(ex - pos.x) * 1.1, 260, 800);
      const bx = clamp(Math.abs(offX(next.p.side) - next.pos.x) * 1.1, 320, 950);
      mv = { kind: 'swap', t0: now, a: ax, gap: ax ? 140 : 0, b: bx, from: { ...pos }, ex, en: offX(next.p.side), prevC: prev };
    }
    box.classList.add('walking');
  }

  function frame(now) {
    const target = live(cur);
    if (!cur || !target) { if (pos && cur) { /* his perch scrolled away; he stays out of sight with it */ } return; }
    if (!mv) { place(target.x, target.y, target.face, target.lean); return; }
    if (mv.kind === 'direct') {
      const t = clamp((now - mv.t0) / mv.dur, 0, 1), e = ease(t);
      const x = mv.from.x + (target.x - mv.from.x) * e, y = mv.from.y + (target.y - mv.from.y) * e - Math.sin(Math.PI * e) * mv.hop;
      const f = Math.abs(target.x - mv.from.x) > 4 ? Math.sign(target.x - mv.from.x) : target.face;
      place(x, y, t < 1 ? f : target.face, t < 1 ? 0 : target.lean);
      if (t >= 1) arrive();
    } else {
      const t = now - mv.t0;
      if (t < mv.a) {                                    // walking out
        const e = t / mv.a, py = live(mv.prevC);
        place(mv.from.x + (mv.ex - mv.from.x) * e, py ? py.y : mv.from.y, Math.sign(mv.ex - mv.from.x) || 1, 0);
      } else if (t < mv.a + mv.gap) {                    // off screen
        place(mv.en, target.y, Math.sign(target.x - mv.en) || 1, 0);
      } else {                                           // walking in
        const e = clamp((t - mv.a - mv.gap) / mv.b, 0, 1), k = 1 - (1 - e) * (1 - e);
        place(mv.en + (target.x - mv.en) * k, target.y, e < 1 ? Math.sign(target.x - mv.en) || 1 : target.face, e < 1 ? 0 : target.lean);
        if (e >= 1) arrive();
      }
    }
  }
  function arrive() {
    mv = null; box.classList.remove('walking');
    if (cur.p.handoff) { setHand(true); box.classList.remove('on'); return; }
    gesture(cur);
  }

  // ---- the title screen hand-off ----
  function leaveHero() { heroDet.classList.add('gone'); pos = null; cur = null; mv = null; }
  function backToHero() {
    box.classList.remove('on', 'walking'); setHand(false); cur = null; mv = null; pos = null;
    heroDet.classList.remove('gone', 'set'); heroDet.__enter ? heroDet.__enter() : heroDet.classList.add('set');
  }

  const trailOn = () => { const j = document.getElementById('journey'); return !!(j && j.classList.contains('on')); };
  const bubble = () => document.querySelector('.det-say');
  let raf = 0;
  function loop(now) {
    raf = 0;
    const past = hero.getBoundingClientRect().top < -H * 0.18;
    if (past && !out) { out = true; leaveHero(); }
    else if (!past && out) { out = false; backToHero(); }
    if (out) {
      const nx = trailOn() ? null : pick();
      if (nx && (!cur || nx.p !== cur.p || nx.k !== cur.k)) go(nx);
      if (!nx && trailOn()) { cur = null; mv = null; setHand(false); }
      frame(now);
      const show = !!cur && !!pos && !(cur.p.handoff && handed) && !trailOn();
      box.classList.toggle('on', show);
    }
    // the rules section's "Keep scrolling" bubble follows him
    const b = bubble();
    if (b) {
      const on = box.classList.contains('on') && pos;
      b.classList.toggle('dj', !!on);
      if (on) {
        const left = pos.x > W * 0.6, bw = b.offsetWidth || 150, bh = b.offsetHeight || 40;
        b.classList.toggle('l', left);
        b.style.setProperty('--sx', (left ? pos.x - fw / 2 - bw - 4 : pos.x + fw / 2 + 4) + 'px');
        b.style.setProperty('--sy', clamp(pos.y - fh - bh * 0.4, 8, H - bh - 8) + 'px');
      }
    }
    if (out && mv) raf = requestAnimationFrame(loop);
  }
  const req = () => { if (!raf) raf = requestAnimationFrame(loop); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { size(); req(); });
  size(); req();
}
setTimeout(init, 50);
