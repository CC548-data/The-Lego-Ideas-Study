# Production plan

## Decisions (17 Nov 2026)
- Format: scrollytelling, static single page. Desktop: text 36% left, sticky visual 64% right. Phone: sticky visual, text cards over it.
- Script: Tina's v1.0 words verbatim where they exist; everything else is minimal placeholder copy (numbers and captions only), marked in draft mode.
- Characters: original brick-built figures (no minifigures).
- Charts: brick-built where it stays readable; plain line charts for curves and ranges.
- All-time set count: 23,486 (64.9% since 2008), per v1.0.
- Palette: prototype brights or muted (to pick). Fonts: four pairings to pick from.
- Check-ins: after the first section, then at the end.

## Page order
1. Intro (v1.0)                         2. Platform history (placeholder)
3. Funnel (slot only; Tina prototyping) 4. Guide, checklist, the machine (v1.0)
5. Two gates (v1.0)                     6. H1 A famous name helps  [built]
7. H2 The subject matters               8. H3 Pace predicts the outcome
9. H4 Lego's own signal (staff pick)    10. H5 Effort shows (tags, comments)
11. Scorecard + "test your own idea"    12. Right now (pipeline snapshot)
13. Close                               14. How I did this

## To check in Tina's v1.0
- "93.8% ... being 'Not Approved'": 955 of 1,267 (75.4%) were not approved; 234 (18.5%) are still waiting.

## Status (17 Nov 2026, full draft)
All sections built except the funnel (slot only). Style locked: prototype brights, Fredoka + Figtree.
Section code in `src/sections/<id>/`, words in `content/<id>.js` (story.js for hero + H1).

## Polish list for Tina
- Every dashed-outline block is placeholder copy (numbers and captions only). Toggle bottom right.
- Funnel copy: "93.8% ... Not Approved" is flagged (75.4% not approved, 18.5% still waiting).
- Methods: the 67 vs 99 sets note accounts for 14 of the 32-set gap; flagged.
- Hunch 2: the Claude draft says "about 10 points either way" on 52.6%; the stats pack range is 41% to 64%.
- Hunch 5: approved ideas have more comments (median 598 vs 457) before adjusting for page age; caption says so.
- Hero title and subtitle are placeholders ([Title] in v1.0).
- Personal hook / personal close slots are empty.

## Known rough edges
- Phone: in-chart labels render at about 8px in history, H3 and "right now"; turnstile figures are small.
- Hover tooltips and the history crosshair were not exercised by the screenshot tests.
- Guide animal scales down in the turnstile queue.
- Hosting not chosen. The repo is private, so GitHub Pages needs a paid plan or a public repo;
  Netlify or Cloudflare Pages can deploy `dist/` from a private repo for free.

## Funnel (17 Nov, later)
The funnel slot now runs cascade prototype I (side-on piles). `scripts/embed-funnel.mjs` converts
`prototypes/i-cascade-piles.html` into `src/sections/funnel/cascade.generated.js`; re-run it after editing the
prototype. Pacing lives in `PACE` in `src/sections/funnel/index.js` (2.8 screens per fall, was 1.7).
The longer v1.0 funnel paragraphs (including the flagged "93.8% ... Not Approved" line) are no longer on the page.

## Staff Pick definition (sources)
- LEGO help: https://lego.com/en-us/service/help-topics/article/what-are-lego-ideas-staff-picks-and-how-are-they-chosen
- LEGO Ideas knowledge base: https://legoideas.uservoice.com/knowledgebase/articles/368228-what-are-staff-picks-and-how-are-they-chosen
