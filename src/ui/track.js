// Analytics events for GTM (dataLayer) and Clarity. Self-contained and read-only: it only listens to what the story
// already does (clicks, classes, the 'guide' event), so the same code runs in the repo build and on the published page.
// Every push is {event: 'lis_<name>', ...params}. GTM picks them up with Custom Event triggers on /^lis_/ or by name.
export function track() {
  if (window.__lisTrack) return; window.__lisTrack = true;
  const dl = (window.dataLayer = window.dataLayer || []);
  // Clarity now loads through GTM: a queue stub keeps events sent before it arrives (Clarity's own snippet reuses it)
  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  const send = (name, params = {}) => {
    dl.push({ event: 'lis_' + name, ...params });
    try { { window.clarity('event', name); Object.entries(params).forEach(([k, v]) => v != null && window.clarity('set', k, String(v))); } } catch (e) { /* tracking never breaks the page */ }
  };
  const once = new Set();
  const sendOnce = (key, name, params) => { if (once.has(key)) return; once.add(key); send(name, params); };
  const $ = (s, r = document) => r.querySelector(s);

  // section_view: when a section reaches the middle of the screen, once per visit, with its order in the story
  const order = ['hero', 'intro', 'rules', 'funnel', 'guide', 'gates', 'pace', 'fame', 'fanshop', 'subject', 'staffpick', 'scorecard', 'predict', 'stage', 'methods'];
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return;
    const id = e.target.id;
    sendOnce('sec:' + id, 'section_view', { section: id, section_index: order.indexOf(id) + 1, sections_total: order.length });
  }), { rootMargin: '-50% 0px -50% 0px' });
  order.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });

  // story_complete: The End is up (the stage reaches its last state)
  const rig = $('#stage .rig');
  if (rig) new MutationObserver(() => { if (rig.classList.contains('done')) sendOnce('done', 'story_complete', {}); }).observe(rig, { attributes: true, attributeFilter: ['class'] });

  // companion_pick
  document.addEventListener('guide', (e) => { const n = e.detail && e.detail.name; if (n) send('companion_pick', { companion: n }); });

  // fanshop_lookup from the search box (typed or picked from the list); shelf boxes are handled in the click listener
  const fq = document.getElementById('fs-q');
  if (fq) {
    const look = () => { const v = fq.value.trim(); if (v) send('fanshop_lookup', { franchise: v.slice(0, 60), via: 'search' }); };
    fq.form && fq.form.addEventListener('submit', look, true);
    fq.addEventListener('change', look);
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target : e.target.parentElement;
    if (!t) return;
    // funnel_guess: the rules guess box (sent once the guess is accepted)
    if (t.closest('.rl-lock')) {
      setTimeout(() => {
        const g = $('.rl-guess'), v = Math.round(Number(($('.rl-in') || {}).value));
        if (g && g.dataset.state === 'locked' && isFinite(v)) send('funnel_guess', { guess: v, guess_bucket: v <= 50 ? '0-50' : v <= 100 ? '51-100' : v <= 500 ? '101-500' : v <= 2000 ? '501-2000' : '2000+' });
      }, 0);
      return;
    }
    const tag = t.closest('#predict .tag');
    if (tag) return send('predict_factor_tap', { factor: tag.textContent.trim() });
    if (t.closest('.ho-go')) return send('legotron_open', {});
    if (t.closest('.ho-x')) return send('legotron_close', {});
    if (t.closest('.sec-machine .run')) {
      const v = (n) => { const r = document.querySelector(`input[name="${n}"]:checked`); return r ? r.value : null; };
      return send('legotron_run', { idea_type: v('lt-type'), staff_pick: v('lt-staff') });
    }
    if (t.closest('.sec-machine .rnd')) return send('legotron_randomise', {});
    const box = t.closest('.sec-fanshop [data-name]');
    if (box) return send('fanshop_lookup', { franchise: box.dataset.name, via: 'shelf' });
    const row = t.closest('.sc-row');
    if (row) return send('scorecard_row_open', { row: (row.querySelector('h3, .sc-name, b') || row).textContent.trim().slice(0, 60) });
    if (t.closest('#stage .again')) return send('replay_click', {});
    const a = t.closest('a[href]');
    if (a) {
      const u = new URL(a.href, location.href);
      if (u.host && u.host !== location.host) send('outbound_click', { link_url: u.href, link_domain: u.host, link_text: a.textContent.trim().slice(0, 80) });
    }
  }, true);
}
