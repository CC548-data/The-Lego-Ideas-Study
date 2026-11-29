// Shared reader state across sections: the companion (guide), the funnel guess, the Pace guess and the
// LEGOtron ticket. Each setter fires a document event of the same name so later sections can react.
// window.__guide is kept for the existing guide/journey code.
const S = { guess: null, paceGuess: null, ticket: null };

export const state = {
  get guide() { return window.__guide || null; },
  get guess() { return S.guess; },            // number, or null if skipped / not yet locked in
  get paceGuess() { return S.paceGuess; },    // 0-10 runners, or null
  get ticket() { return S.ticket; },          // { type, subject, bin, g1:[a,b,c], g2 } or null
  set(key, value) {
    S[key] = value;
    document.dispatchEvent(new CustomEvent('state:' + key, { detail: value }));
  },
  on(key, fn) { document.addEventListener('state:' + key, (e) => fn(e.detail)); },
};

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
