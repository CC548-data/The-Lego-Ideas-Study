# Build brief: the Medium storyboard

Source: Tina's storyboard sheet "LEGO Ideas story: storyboards by length", Medium tab (29 Nov 2026). All on-screen copy is already in `content/medium.js`. Use it from there. **Never type copy into a section file**, and never rewrite Tina's words (`src: 'tina'`).

## Conventions (read before writing code)

- **Stack:** Vite + vanilla JS + D3 (installed) + SVG. Output is one self-contained HTML file (vite-plugin-singlefile). There are no external requests at runtime, so no web fonts, images or CDNs beyond what's bundled.
- **Sections:** each section is `src/sections/<id>/index.js` exporting `id` and `mount(app)`, plus an optional `<id>.css` imported at the top. `src/main.js` mounts them in `ORDER`. Use `?only=<id>` in the URL to mount one section.
- **Helpers** in `src/lib/`:
  - `section.js`:
    - `makeScrolly(app, {id, steps, legends})` gives a sticky stage plus step cards, and returns `{sec, stage, legend, start(onStep)}`. Call `start((i) => ...)` to react to steps.
    - `makeSection(app, {id, html, cls})` for plain sections.
    - `t(block, tag, cls)` renders a copy block. Placeholder copy gets the `.ph` draft marker.
    - `pct`, `num` (en-AU), `hover(node, html)` for tooltips, `stamp(state, gate, verdict)`, `notes(s)`.
  - `brick.js`: `svgEl`, `rng(seed)`, `stud`, `brickTop` (top-down brick), `brickSide` (side-on brick).
  - `figures.js` (all original, brick-built, never minifigures):
    - `detective(size)`
    - `GUIDES = {duck, dog, giraffe, frog}` (companion animals, square bricks only)
    - `person(size, colour)`
    - `machine(size, name)` (the LEGOtron)
    - `turnstile(size)`
  - `state.js`:
    - `state.guide` (the companion name), `state.guess` (funnel guess), `state.paceGuess`, `state.ticket`
    - `state.set(key, v)` and `state.on(key, fn)`
    - `reduced()`, which is true when the reader asked for reduced motion
    - The guide machine already fires `document` event `guide` with `{detail: {name}}`.
- **Look:** tokens are in `src/styles/tokens.css`.
  - Page `--page`; ink `--ink`, `--ink-2`, `--ink-3`; plate `--plate`.
  - Brick colours `--blue`, `--red`, `--yellow`, `--green`, `--orange`, `--purple`.
  - Fonts `--display` (Fredoka, headings), `--body` (Figtree), `--hand` (Caveat, small annotations).
  - Style is flat, chunky, toy-like brick illustration with a 1.2px ink outline, like the detective.
  - Chart keys (what one stud stands for) go in light grey under the visual via `legend()`, never inside the caption.
- **Hunch accents** (one each): Pace green, Famous name blue (famous) and red (original), Subject orange, Staff Pick yellow.
- **Numbers:** read every figure from `data/stats_pack/*.json` / `.csv` (`beats_1_3_numbers.json`, `beats_4_8_numbers.json`, `story_extra.json`, `beat5_group_gates.csv`), not literals, wherever the data has it. The copy already contains the rounded figures.
- **Accessibility:**
  - Every visual gets `role="img"` and an `aria-label` that states the numbers.
  - Every control is reachable by keyboard and has a visible focus ring.
  - With `reduced()`, skip motion: show end states, and give stacked stills for pinned or horizontal sections.
  - Text contrast must be at least 4.5:1.
- **Phones (width under 900px):** text cards rise over the sticky visual (that's how makeScrolly already behaves). Test at 390x800 and 1280x800.
- **Verify:** `npx vite build --outDir /tmp/build-<your-id>`, then load `file:///tmp/build-<your-id>/index.html?only=<ids>` in Playwright (python, chromium is installed), screenshot desktop and phone, scroll through every step, and check the console has no errors. **Do not run `npm run build`** (other agents share `dist/`). Do not commit; the lead integrates.
- **Copyright:** no logos, no franchise characters, no LEGO minifigures, no real set images. Franchise names appear as plain text labels only.

## Sections, in story order

Rows refer to the storyboard. ✱ = new section folder.

### `intro` (row 4): rewrite `src/sections/intro/`
- Copy goes on the left, with a sticky visual on the right that builds paragraph by paragraph (one scroll step per `intro.paras` item):
  1. "1% of net sales": one gold brick drops onto a stack of grey bricks (the sales pile).
  2. CUUSOO 2008 to LEGO Ideas 2014: a small two-stop timeline label.
  3. "how many have ever become sets?": a grey brick pile with one gold brick glinting inside it and a big question mark over the pile. **No count is shown.**
  4. "golden goose": a small brick-built golden goose (square bricks, same style as the companion animals) pops up **right beside the words** `.goose-mark` in the text (quick bounce), then lays a golden egg.
  5. "Spoiler": the goose shrugs and the egg gets a question mark. On the last paragraph the goose waddles off towards the next section.
- Jump links sit under the last paragraph: The hunches → `#pace`, Test your idea → `#machine`, Methods → `#methods`.
- The old intro-lead, patent and history screens are cut. The current intro has lead and industries steps; remove them.
- Add `goose(size)` to `src/lib/figures.js` (export it) so the curtains section can reuse it.

### `rules` ✱ (row 8)
- A single sticky screen styled as a LEGO instruction-booklet page.
  - Left: numbered steps 1–5 (`rules.steps`), each with a small brick icon and its deadline (`when`). The steps fill in one by one as the reader scrolls.
  - Bottom: a "days left" clock bar that grows at each milestone (60, then +365, +182, +182, ending at "LEGO Review"). The bar's segment lengths are proportional to the days.
  - Corner: a small "house rules" box.
  - Right: the guess box, styled as the empty "parts needed" panel of a booklet page. It has one number input, a **Lock in my guess** button and a **Skip** link.
- Tapping a step reveals its `note` (when that rule came in).
- Locking in calls `state.set('guess', n)`. Skip calls `state.set('guess', null)` and also marks it as skipped (`state.set('guessSkipped', true)`).
- Show **no counts** here (they would spoil the guess).
- `rules.foot` is a small grey footnote.

### `funnel` (rows 9–15): update `src/sections/funnel/index.js` only
- Keep the cascade (`cascade.generated.js`) as it is, and keep `PACE`.
- Replace the copy with `content/medium.js` `funnel.lines` (stops 0–5). Show `funnel.footnote` as a light grey, italic side note on stop 0 (`.fn`).
- Funnel close (`#funnel-close`):
  - Two brick stacks side by side, "Your guess" and "Actual" (78, gold), using the same stack height scale. If the guess is far bigger, its stack runs off the top with a small "keeps going..." tag.
  - Below them, the result line from `funnelClose`:
    - within 5% of 78 → `near`
    - 157 or more → `times`, with N to one decimal under 10x and a whole number above
    - otherwise → `pct` (rounded, higher/lower)
    - skipped or no guess → hide the stacks and the line
  - Then `funnelClose.close` centred, with the yellow underline accent (keep the existing `.statement .accent` styling).
  - It must react live to `state.on('guess', ...)`.

### `guide` (row 16): update `src/sections/guide/index.js`
- Keep the machine and companion picker. Swap in the copy from `guide.paras`.
- Fold in what `start` did: once a companion is chosen, the detective and the companion stand together at the trail head on a dark screen (this dark screen is called back at the very end as a stage).
- Remove `start` from the story (its folder can be deleted by the lead).

### `gates` (row 17): update copy
- Kicker "How this works" and the `gates.body` paragraph.
- **Four** hunch cards walk through the two gates once on arrival (`gates.cards`), each in its hunch accent.

### `pace` ✱ (rows 18–20): Hunch 1, the horizontal race
- One pinned section about 3 screens tall. Vertical scroll pans a race track sideways (left to right): start line (100 supporters), then 1,000, then 10,000, then the LEGO review stand.
- The track is a baseplate seen from above, in the green accent. There are progress dots along the bottom. Trackpad and touch side-swipes and the arrow keys also move it. With reduced motion, show three still frames stacked vertically.
- **Guess** (screen 1):
  - Ten brick idea runners line up at the start, each with a "Day 1" flag. The detective and the chosen companion stand at the side as marshals.
  - A slider (0–10) moves that many runners up to the 1,000 line, labelled "I think 6 in 10 make it".
  - The pan pauses at the guess until **Lock in** or **Skip** is pressed. Store the guess with `state.set('paceGuess', n)`.
- **Gate 1** (screen 2): the real race.
  - Heat 1, the Day 1 runners: about 9.5 in 10 cross 1,000 (`fast_start.within_1_day.reach_1k` = 94.7).
  - Heat 2, the "after two weeks" runners: they barely leave the start (0.9).
  - The reader's guess stays as ghost runners beside Heat 1.
  - Show n under each heat (`n` from `beat6.fast_start`).
- **Gate 2** (screen 3):
  - The track extends to a 10,000 finish with a photo-finish frame and the review stand. Two packs cross close together: rejected ideas (median 159 days) and approved ideas (180 days), each shown on a big stopwatch (`beat6.speed_to_10k_approved_vs_not`).
  - The judges hand medals to runners at both the front and the back of the pack.
- Copy: `pace.*`, in step cards over the visual (positioned so they don't cover the runners).
- Set `sec.dataset.verdict = 'yes,no'` for the journey trail.

### `fame` ✱ (row 21): Hunch 2, the VIP line
- A VIP line at the gates. Two queues of 100 tiny brick figures each: blue for famous names, red for originals. The famous-name queue has a velvet rope, a red carpet and a little crowd of fans waving signs.
- Scroll beats, one per paragraph:
  1. The queues appear.
  2. Gate 1: both queues shuffle forward, and about 9 famous-name figures reach the "10,000" door against 6 originals (from `beat4.gate1_cohort` r10k 8.7 vs 5.6).
  3. Gate 2: a LEGO bouncer at the door checks lanyards and shrugs at the VIP pass. 7 or 8 in 100 of each queue are let in (7.6 vs 7.5).
  4. The doors open on the 78 sets as figures inside: 47 in VIP lanyards and 31 without (`gate2_approval_among_decided` approved counts).
- `dataset.verdict = 'yes,no'`.

### `fanshop` ✱ (row 22): the transition to Hunch 3
- A brick-built fan shop: shelves of plain brick "boxes", each labelled in text with a franchise name from `fanshop.grid`, plus a search box ("Something else?") that matches any franchise in `story_extra.json`.
- Picking one slides its box off the shelf. It opens to show a pile of bricks, one per idea submitted for that franchise, with gold bricks for any that became sets. The reveal sentence fills in from `story_extra.json` `franchises` (use `revealNone` when sets = 0). The `licence` line shows only when `legoMakes` is true. If the search finds no match, show `noMatch`.
- Then the camera pulls back: the shop is one aisle in a bigger store of subjects. The `bridge` line leads into Hunch 3.
- `note` is a small grey line with an info icon. It links to `#methods-sorting`.
- **Text labels only: no logos or characters.**

### `subject` ✱ (row 23): Hunch 3, grid to bars
- One sticky screen with three beats, in the orange accent; each icon is tinted by its group (8 tints).
  1. **Grid:** a 5x5 grid of simple brick-built icons, one per subject (25 categories in `story_extra.json` `categories`), with short labels. Use generic icons, for example a house for Towns, a clapperboard for Film & TV, a train for Vehicles, a tree for Nature. No franchise characters.
  2. **Sort:** the icons fly into a single column on the left, ordered highest to lowest, and a bar grows from each to show its share of all ideas.
  3. **Swap:** the bars re-measure to each subject's share of the 78 sets, with the "all ideas" length left as a faint ghost bar. Bars that grow past their ghost glow gold; bars that shrink fade. The column re-sorts by share of sets.
- Hover or tap a bar for its counts, for example "Film & TV: 4,476 ideas, 21 sets".
- On phones, show the top 10 plus "Everything else" with an expand button.
- `subject.foot` is a small grey line under the chart. `dataset.verdict = 'yes,no'`.

### `staffpick` ✱ (row 24): Hunch 4, the balance scale
- One sticky screen in the yellow accent, with beats driven by the paragraphs:
  1. **Perks** (paragraphs 1–2): a brick idea card gets dressed up as each perk is named: the ribbon pinned on, a homepage spotlight beam, a "Staff Picks" filter tag, a little microphone for the creator interview. A brick balance scale rises behind it with the ribbon on one pan.
  2. **Timing** (paragraphs 3–4): the scale slides aside. A supporter line climbs from 0 to 10,000, and 1,717 tiny ribbons rain onto it at the supporter count each idea had when picked. They pile up just past 1,000. A shaded band up to 5,000 is labelled "86% of picks". Use the distribution from `beat6.staff_pick` where it exists. If only the summary exists (median 4 days after 1,000; 86% before 5,000), place the ribbons with a seeded rng to match those two facts, and say so in a code comment.
  3. **Gate 1** (still paragraph 4): two stud grids of 100 ideas, picked and not picked. 50 studs turn gold in the picked grid against 4 in the other, with a small tag "picked after the climb began".
  4. **Gate 2** (paragraph 5): the scale returns at the review stand and tips slightly towards "picked", with a wobbly bracket showing the likely range (odds 1.69, 1.02–2.79).
- Tap the ribbon to open `whatIs`. `dataset.verdict = 'maybe,maybe'`.

### `scorecard` (row 25): update `src/sections/scorecard/`
- A 4x2 grid of verdict pills, one row per hunch in its accent (`scorecard.rows`). Tapping a row scrolls to its `target` section.
- Title is `scorecard.title`. Remove the old five-row card, the predictability scale and the tester from this folder (they move to `predict` and `machine`).

### `predict` ✱ (row 26): spot the winner
- Two panels side by side, each a 10x10 grid of brick pairs (one idea that made it, one that didn't).
  - **Gate 1:** the detective's magnifying glass sweeps the grid, and 92 of the 100 pairs light green with a tick.
  - **Gate 2:** the same sweep, but the lit count wobbles as each factor in `predict.factors` is added, with a small tag naming each one. It never settles, swinging between 38 and 64.
  - Beside it, the reader's companion flips a brick coin and its tally lands on about 50.
- Read the AUCs from `beat6.models`.
- Tapping a factor tag shows its own score. `predict.small` is a small grey line.

### `machine` ✱ (rows 27–28): the LEGOtron 4000 tester
- **Arrival:** the detective and companion wheel the LEGOtron (`figures.machine`) on screen. The companion climbs up and swaps the sign from 3000 to 4000 with a puff of brick dust (about 2 seconds, skippable). The camera then zooms into the control panel.
- **Panel:** brick-built and chunky.
  - **Lever** (up/down): Famous name / Original.
  - **Scroll wheel**, a drum like a combination lock: the 8 subject groups, from `beat5_group_gates.csv`.
  - **Dial** with 7 click stops: days to 100 (`beat6.curves.step1_days_to_100__reach_1k` bins: 0, 1, 2-3, 4-7, 8-14, 15-30, 31+).
  - A big **Run** button, plus **Randomise**.
  - All controls are real inputs underneath (a radio pair, a listbox, a 7-step range), so they work with a keyboard and a screen reader.
- **Screens above the panel:**
  - Gate 1 has three brick bar gauges (one stud = 5%), each with a faint average line: type reaching 10K (`beat4.gate1_cohort`), subject group reaching 10K (csv `reach_10k_pct`), and start bin reaching 1,000 (curve `pct`).
  - Gate 2 has a needle that swings wildly, then settles on 7.6% and stays there. After Run, changing any control moves the Gate 1 bars live, while the Gate 2 needle twitches and shows the next `g2Rotate` line.
- **Result:** the machine prints a little brick ticket (the share card) showing the three Gate 1 numbers and Gate 2 at 7.6%, with `machine.small` on it.
  - **Save** downloads the ticket as a PNG, drawn to a canvas from the SVG.
  - **Share** uses `navigator.share` if it's available, else copies text to the clipboard.
  - Store `state.set('ticket', {...})`.
- On phones the panel stacks (lever, wheel, dial in a column), with the screens sticky above it.

### `stage` ✱ (row 32): the close as a stage
- The screen drops back to the dark of the guide's trail-head screen, now revealed as a stage. Brick footlights flicker on along the front edge, and a spotlight finds the detective and the companion (same poses as the trail head) centre stage. A brick marquee above them lights up "1 in 423" (32,979 / 78, rounded; compute it).
- Each of `stage.lines` appears in the spotlight in turn as the reader scrolls. On the last line the spotlight widens to show the stage full of small brick props from the story: the race track, the VIP rope, the shop shelves, the balance scale and the LEGOtron.

### `curtains` ✱ (row 33): the final scene
- Curtain call: the detective and companion take a bow. The golden goose (`figures.goose`) waddles across the front of the stage and leaves a golden egg. Red brick curtains (same red as the VIP rope) sweep in from both sides and meet, the footlights dim, and a brick plaque drops in reading "The End."
- Buttons on the curtain fringe:
  - **Watch again:** the curtains lift and the page scrolls to the top.
  - **Share your ticket:** reuses `state.ticket`, or a generic "1 in 423" card if there's no ticket.
  - **How I did it:** goes to `#methods`.
  - **Extra findings:** goes to `#extra-findings`.
- With reduced motion, the curtains appear already closed.

### `methods` (row 34): update `src/sections/methods/`
- Keep the sources list. Make the sections collapsible (`<details>`).
- Add **"How the ideas were sorted"** with `id="methods-sorting"`. The `<details>` opens when its anchor is followed. Content:
  - 25 subject categories, grouped into the eight groups used in Hunch 3.
  - A model trained on ideas Tina labelled by hand. It reads each title (and the page tags for expired ideas), plus scores from a keyword list of franchise names and subject words.
  - Rules on top of the model. For example, a franchise with both a book and a screen version counts as screen-inspired if a film or show came out up to 18 months before the idea (or 6 months after).
  - Low-confidence picks were flagged for a human check, and a human label always wins over the model.
  - Famous-name and original come from the idea's own page, not the model. Franchise counts on the favourite-IP screen come from title matches, checked by hand.
- Add **"Extra findings"** with `id="extra-findings"`. Render `docs/extra-findings.md`, imported with `?raw` and turned into HTML by a tiny local markdown converter (headings, paragraphs, lists, tables, bold and italic only). No new dependency.
