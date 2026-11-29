import { svgEl, brickSide } from './lib/brick.js';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/figtree/latin-400.css';
import '@fontsource/figtree/latin-600.css';
import '@fontsource/caveat/latin-600.css';
import './styles/tokens.css';
import './styles/base.css';
import { journey } from './ui/journey.js';
import './ui/companion-follow.js';
import './ui/detective-jump.js';

// Each folder in src/sections/ exports { id, mount(app) }. ORDER is the story order;
// a section that does not exist yet is skipped. Add ?only=<id> to the URL to mount one.
const ORDER = ['hero', 'intro', 'rules', 'funnel', 'guide', 'gates', 'pace', 'fame', 'fanshop', 'subject', 'staffpick', 'scorecard', 'predict', 'machine', 'stage', 'curtains', 'methods'];
const mods = import.meta.glob('./sections/*/index.js', { eager: true });
const byId = {};
for (const k in mods) byId[mods[k].id] = mods[k];

const app = document.getElementById('app');
const only = new URLSearchParams(location.search).get('only');
for (const id of ORDER) {
  if (only && !only.split(',').includes(id)) continue;
  if (byId[id]) byId[id].mount(app);
}

// Chapter dividers: a small studded plate between chapters, so each change of topic reads as a clean break.
// Placed before these sections (sections that continue the one above, like fanshop after fame, get none).
const DIVIDE_BEFORE = ['rules', 'funnel', 'guide', 'pace', 'fame', 'subject', 'staffpick', 'scorecard', 'predict', 'machine', 'methods'];   // none before the stage: it follows the LEGOtron straight on
const PLATE = ['var(--blue)', 'var(--red)', 'var(--green)', 'var(--orange)'];   // no yellow: it clashes with the yellow highlighter on the copy
DIVIDE_BEFORE.forEach((id, i) => {
  const sec = document.getElementById(id);
  if (!sec || !sec.previousElementSibling) return;
  const d = document.createElement('div');
  d.className = 'sec-div'; d.setAttribute('aria-hidden', 'true');
  const svg = svgEl('svg', { viewBox: '0 -5 140 18', width: 140, height: 18 });
  brickSide(svg, 1, 2, 138, 10, PLATE[i % PLATE.length], 8);
  d.innerHTML = '<i></i>' + svg.outerHTML + '<i></i>';
  sec.before(d);
});

journey();

// Draft markers on/off (outlines placeholder copy).
const btn = document.createElement('button');
btn.id = 'draft-toggle'; btn.type = 'button';
const sync = () => { btn.textContent = 'Draft markers: ' + document.body.dataset.draft; };
btn.onclick = () => { document.body.dataset.draft = document.body.dataset.draft === 'on' ? 'off' : 'on'; sync(); };
sync(); document.body.appendChild(btn);
