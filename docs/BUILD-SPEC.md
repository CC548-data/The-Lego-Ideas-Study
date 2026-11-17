# Build spec for section agents

You are building ONE section of a scrollytelling data story about LEGO Ideas.
The design system and one finished section exist. Match them; do not redesign.

## Read first (all short)
- `src/sections/h1/index.js` + `h1.css` and `content/story.js`: the reference section. Copy its patterns.
- `src/lib/section.js` (makeScrolly, makeSection, t, pct, num, pair, stamp, hover), `src/lib/brick.js`
  (svgEl, stud, brickTop, brickSide, rng), `src/lib/figures.js`, `src/styles/tokens.css`, `src/styles/base.css`.
- `docs/draft-source.md` lines 1-143: the full draft. Use it ONLY to find which numbers and claims
  belong in your section. Do not copy its prose.
- Your data files in `data/stats_pack/` (named in your brief).

## Files you may create or edit (nothing else)
- `src/sections/<id>/index.js` (must `export const id = '<id>'` and `export function mount(app)`),
  plus css/js files in that folder (import the css from index.js; prefix every selector with `.sec-<id>`).
- `content/<id>.js` for every word shown.
If you need a shared helper that does not exist, write it inside your folder and say so in your report.
Do NOT edit main.js, base.css, tokens.css, lib/*, other sections, package.json. Do NOT git commit.

## Hard rules
1. Numbers come from `data/stats_pack/` at runtime (import the JSON; import CSV with `?raw` and
   `d3.csvParse`). Never type a data value into chart code. Numbers inside sentences in the content
   file are fine but must match the stats pack exactly.
2. Copy is MINIMAL: per step a kicker, a headline or one big number, and one short caption
   (max ~20 words). No paragraphs. Every block in the content file is `{ src: 'placeholder', text }`
   unless your brief gives you Tina's own words (`src: 'tina'`, verbatim, never edited).
   Plain words. No em dashes. Say "likely range" not "confidence interval".
3. Layout comes from makeScrolly: desktop text 36% left, sticky visual 64% right; phone = sticky
   visual in the top ~54% of the screen with step cards scrolling over the bottom. One `svg.viz`
   in the stage with a viewBox about 448 wide by up to 320 tall; switch views with `.view` / `.view.off`.
   Text inside the SVG must stay legible on a 390px phone (min ~9 viewBox units).
4. Visual language: brick-built where it stays readable. Counts and shares as studs / stud plates
   (`stud()`; one stud = a stated unit, always say the unit in a caption). Bars as rows or stacks of
   bricks (`brickTop`). Curves, ranges and time series as plain clean charts (2px lines, thin range
   whiskers, recessive gridlines `.gridline`, direct labels, no legend box for <= 2 series).
   Handwritten annotations with class `rowlab` or `.hand` (use sparingly, 1-3 per view).
5. Accent per hunch (set in base.css): H1 blue+red, H2 orange, H3 green, H4 yellow, H5 purple. Colour: series 1 `var(--s1)` blue, series 2 `var(--s2)` red, then `--s3`, `--s4`, fixed order.
   One highlight `var(--hi)`. Everything not emphasised is neutral (`--stud-off`, `--plate`, `--ink-3`).
   Text is always ink (`--ink`, `--ink-2`), never a series colour. Original = s1, Third-party IP = s2
   everywhere. Never encode meaning by colour alone: direct-label it.
6. Interaction: every mark or plate has a hover/tap tooltip (`hover(node, html)`) giving count, base
   and likely range where one exists. The svg gets `role="img"` and an `aria-label` that states the
   numbers. Animations are CSS transitions triggered by the step; respect prefers-reduced-motion.
7. A hypothesis section ends with a verdict step: `<p class="kicker">Hunch N · verdict</p>` and
   `<div class="stamps">` with `stamp(state, 'Gate 1 · The Crowd', block)` and
   `stamp(state, 'Gate 2 · Lego Review', block)`; state is 'yes' | 'no' | 'maybe'. Set
   `sec.dataset.hunch = 'N'` and `sec.dataset.verdict = 'yes,no'` (gate 1, gate 2) on the section.
8. Brand rule: generic studded bricks only. No "LEGO" logo or lettering on drawings, no minifigures,
   no recognisable toy characters or licensed characters. Figures are blocky stacks of bricks.
9. Honesty guardrails: patterns, not causes. Gate 2 samples are small (78 approvals); show ranges.
   Still-gathering ideas stay out of outcome comparisons. Category labels for expired ideas are
   model estimates: say so in a caption where they appear.

## Verify (required before you report)
    npx vite build --outDir /tmp/dist-<id> --emptyOutDir
    python3 scripts/shots.py /tmp/dist-<id>/index.html <id> /tmp/shots-<id>
Read the screenshots (1280 and 390 wide, every step) and fix: overlaps, clipped text, text under
9px on phone, visual hidden behind the phone card, horizontal overflow, console errors. Repeat until clean.

## Report (under 150 words)
Files written, the steps and what each shows, any number you could not source from the stats pack,
anything unverified. No code.

## Chart keys (added 17 Nov)
What one stud, brick, slab or dot stands for is a chart key, not an insight. Keys never go in a step
caption or inside the SVG. Pass `legends: [...]` (one string per step) to makeScrolly; they render in
light grey under the visual (`.viz-legend`). Step captions carry the insight only.
