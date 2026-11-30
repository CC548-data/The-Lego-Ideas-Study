# LEGO Ideas data story

Scrollytelling data story on what happens to ideas submitted to LEGO Ideas: of 32,979 fan submissions, which
reach 100, 1,000 and 10,000 supporters, and which become sets. Four hunches (pace, 3rd party IP, category,
Staff Pick) are each tested at two gates: the crowd, then LEGO Review. 

Used Claude for building but idea and writing is all human. :)

**Live site:** https://cc548-data.github.io/lego-ideas-data-story/

Static site: plain HTML/CSS/JS built with Vite into one self-contained `dist/index.html`.

    npm install
    npm run dev      # local preview
    npm run build    # dist/index.html, hostable anywhere

## Branches

- `production` the source. Build from here.
- `gh-pages`   what GitHub Pages serves: one `index.html`, a snapshot of the approved page (30 Nov 2026).
  During review some fixes were made straight on the published page (mostly phone layouts in the Pace race and
  the rules section), so this snapshot is the reference for what was approved. A fresh `npm run build` from
  `production` is close to it but not identical until those fixes are carried back into the source.
- `main`       the older starting point.

## Layout

- `content/`          every word on the page (`medium.js` is the version that shipped; `methods.js` the methods
                      and sources; `story.js` hero and shared copy)
- `data/stats_pack/`  the numbers the charts read
- `data/workbook/`    the classification workbook (linked from Methods > Raw data)
- `src/sections/`     one module per story section, in story order in `src/main.js`
- `src/ui/`           the journey trail, roaming detective, the hand-over on The End, the drum-roll heading
- `src/lib/`          brick drawing, scroll steps, tooltip, brick-built figures
- `src/styles/`       tokens (palette, type) and base layout
- `docs/`             plan, build specs, review notes, Tina's draft, extra findings
- `prototypes/`       early funnel prototypes (kept as they were)
