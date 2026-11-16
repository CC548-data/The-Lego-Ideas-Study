# LEGO Ideas data story

Scrollytelling data story on what happens to ideas submitted to LEGO Ideas.
Static site: plain HTML/CSS/JS built with Vite into one self-contained `dist/index.html`.

    npm install
    npm run dev      # local preview
    npm run build    # dist/index.html, hostable anywhere

- `content/story.js`  every word on the page; `src: 'tina'` (v1.0 draft) or `src: 'placeholder'` (to rewrite)
- `data/stats_pack/`  numbers, copied from `analysis/stats_pack` in the project folder; charts read from here
- `src/sections/`     one module per story section
- `src/lib/`          brick drawing, scroll steps, tooltip, brick-built figures
- `src/styles/`       tokens (palette, type) and base layout
- `docs/PLAN.md`      section plan and decisions
- `prototypes/`       funnel prototypes A to G (kept as they were)
