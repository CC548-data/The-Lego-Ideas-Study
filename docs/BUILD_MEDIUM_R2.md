# Build brief, round 2: Tina's walkthrough (30 Nov 2026)

Read `docs/BUILD_MEDIUM.md` first. Its conventions still hold. This round fixes what Tina found when she walked through the first build, plus her decisions on each point.

## Global rules (new; apply to every section you touch)

1. **Reading layout.**
   - On desktop, the copy column scrolls and the visual stays vertically centred in its sticky stage.
   - `base.css` and `scrolly.js` now handle step spacing, the trigger point and the dimming. Don't override them per section unless a screen breaks.
   - The text must never sit far below or above the visual. Check this by screenshot at **1280x800 and 1920x1080** (Tina is on a 27" screen), as well as 390x800.
2. **Copy hierarchy.**
   - Every paragraph in `content/medium.js` is a pause. Render each one as its own `<p>`, never merged.
   - Wrap the key numbers and phrases in `<b>`: base.css gives them a highlighter stroke in the section accent.
   - Set `--acc` on your section to its accent: green for pace, blue for fame, orange for subject, yellow for staffpick. Use the hunch's accent on its transition screens.
   - The active card gets an accent bar automatically.
   - Text is now 20–21px on desktop. Don't shrink it.
3. **Sync copy and visual.** Each scroll step changes exactly one thing in the visual, the thing that step's copy talks about. Only **one thing moves at a time**: stagger the motions, never run two at once.
4. **Hunches are hypotheses.**
   - The first card of each hunch starts with `<span class="hunch-badge">Hunch N</span>`, then the title as an `<h2 class="hunch-q">` question (from `content`).
   - Drop the old small "Hunch N of 4" kicker.
5. **Label every chart.** Put a short `.viz-title` above each chart saying what it shows. Keys stay in the grey legend under the visual.
6. **One brick style.** Side views use `brickSide()` from `src/lib/brick.js`: rectangle studs on top, never circles. Top views use `brickTop()`/`stud()`. Don't hand-draw bricks with circle studs.
7. **Spacing.** Keep even gaps between sections (base.css adds `margin-top` between sections). Remove the large empty gaps inside sections that Tina flagged.
8. **Give readers time.** Leave enough scroll distance between beats to read each card before the next trigger. As a guide, about one card per 80vh.
9. **Links never strand the reader.** An info link opens its content in place, as a popover or an inline `<details>`. It never jumps down the page.

## By section

### A. `hero`, `intro`, `rules`, `funnel` (incl. funnel-close)
- **hero:** first screen less plain. Put the detective on the **right**, in front of a small shelf of brick-built "sets" with one empty gap. **Keep the existing title and dek text**: Tina will rewrite them later.
- **intro:**
  - **No side visual.** The copy runs full width (comfortable measure, about 34em, centred), with key numbers highlighted (1%, 2008, 2014, 32,979 are already `<b>` in content).
  - **Remove the jump buttons.**
  - Keep the golden goose, popping up beside the words "golden goose" and laying a golden egg; on "Spoiler" it shrugs.
  - **Redraw the goose** in `figures.js`: squarer, **shorter neck**, clearly a goose and clearly different from the duck companion. Give it a longer body, an upright posture, an orange beak and a short neck; the duck is round and squat.
  - Egg and bricks must not overlap: the egg sits in clear space.
- **rules:** split into two beats.
  1. The instruction-booklet page with **all five steps visible at once, nothing greyed out**. Hovering or clicking (or keyboard-focusing) a step **lights its segment in the days bar**: step 2 is the 60-day segment, step 3 the 365, step 4 the first 182, step 5 the second 182. Steps 1 and 5 also light "Submit" and "LEGO Review" respectively.
     - The days bar has small labels under each segment: "60 days to reach 100", "+365 days to reach 1,000", "+182 to 5,000", "+182 to 10,000". These make the timeline readable without the copy.
     - Every step icon uses `brickSide` with studs. Step 5's icon currently has none.
  2. The guess box on its own beat (booklet "parts needed" panel): number input, Lock in my guess, Skip. No "your turn" prompt. After Lock in, give clear feedback (the panel shows "Locked in: N" with a tick) and a small "Scroll on ↓" cue.
  - Experiment with the split, but both beats must read clearly at 1280x800.
- **funnel:**
  - **Remove the eyebrow** (small caps heading) on every stop.
  - Each stop leads with the **big number**, then one sentence that does not repeat the number. Strip the leading number from `funnel.lines`, or render the lines so the number shows only once, large.
  - Text must sit level with the cascade, not low on the screen.
  - Keep the cascade animation and `PACE`.
- **funnel-close:** two beats, spaced out.
  1. Two stacks ("Your guess" / "Actual" 78) with the result sentence under them.
  2. The closing line on its own, centred, with its underline accent.
  - The result must never overlap the closing line.

### B. `guide` (+ trailhead), `gates`, `pace`, companion follow
- **guide:**
  - Give the copy a clear hierarchy: the first paragraph is a lead line, larger.
  - Keep the LEGOtron.
  - After the companion is produced, the dark trailhead appears **immediately below**, with no long scroll gap. It shows the line `guide.trailhead` ("Meet your partner in crime. Let's go and test some hunches.").
- **Companion follows the reader:** add `src/ui/companion-follow.js`, imported by main.js (you may edit main.js only to add that import). After a companion is chosen, a small companion figure walks alongside the reader, fixed at the right edge of the viewport. It bobs as the reader scrolls and walks in place while scrolling.
  - It hides over the dark trailhead, the stage and the curtains (those screens show it themselves) and on phones under 900px (the journey trail already shows it there).
  - It must not cover text or controls. Stay in the right margin, and hide when the viewport is too narrow for a margin.
- **gates:** **restore the earlier version** from git commit `b0f88f6` (`git show b0f88f6:src/sections/gates/index.js` and `gates.css`): the version where the hunch lineup walks through both gates. Then adapt it:
  - **four** hunches (Pace, Famous name, Subject, Staff Pick), in their accents;
  - copy from `content/medium.js` `gates`;
  - no five-hunch references.
- **pace:**
  - **Card 1:** hunch badge plus the question title.
  - **Guess:** a **three-stop slider** (`pace.choices`: Fewer than half / About half / Most) replaces the 0–10 slider. Moving it shows that many runners up at the 1,000 line: 3, 5 or 9 of 10. Keep Lock in and Skip. `state.set('paceGuess', 0|1|2)`. The reveal compares the choice with the real answer (about 9.5 in 10, so "Most").
  - **One standard race track** that extends as you scroll. The same baseplate style continues from the start to 1,000 to 10,000 to the review stand. Don't build separate track styles per screen.
  - **Gate 2:**
    - All runners in **one lane** to the 10,000 line, then they **split at the LEGO Review stand** into an approved lane and a rejected lane.
    - **Stagger:** the runners move first, then the stopwatches count (159 rejected, 180 approved). Never both at once.
    - Fix the studs on the review stand (use `brickSide`).
  - The text must sit level with the visual, not high.
  - Keep the horizontal pan, the reduced-motion stills and the verdict.

### C. `fame`, `fanshop`, `subject`, `staffpick`
- **fame:**
  - Hunch badge and question title (`fame.title`), then the paragraphs one per beat, each a pause.
  - **Slow the triggers.** Leave enough scroll between "VIP pass stops working" and "So why do famous names…" to read each.
  - Copy hierarchy: bold the numbers.
  - Change the "47 in VIP lanyards" / "31 without" labels to "47 existing IP" / "31 original".
- **fanshop:**
  - Question is `fanshop.q` ("…what's your favourite?").
  - The reveal shows **three evenly spaced lines**, one per sentence, with the numbers bold and large.
  - The "How did we sort…" note sits **aligned with the copy** (not at the bottom). "See how it works" opens an **in-place popover** with the five sorting bullets (copy those from `src/sections/methods/index.js`), and never jumps away.
  - The store grid gets a label: `<p class="viz-title">All 25 subjects we sorted ideas into</p>`.
  - Even out the spacing before Hunch 3.
- **subject:**
  - Hunch badge and question title.
  - Copy hierarchy: numbers bold.
  - **New icons:**
    - Animation: replace the creepy bear with a clapper-free **cartoon star with big eyes**, or a pencil and paper. Simple and friendly.
    - Food & Drink: replace the blue burger with a **cup and slice of cake**, coloured by its group tint, which must not be blue. If the group tint is blue, change the Everyday & food group tint to a non-blue so the icon reads.
  - **Ghost bars** in neutral grey (`--ink-3` at low opacity), not the group colour.
  - The foot link sits with the copy as an in-place popover (same as fanshop), not under the chart.
  - Add a `.viz-title` per beat: "25 subjects", "Share of all 32,979 ideas", "Share of the 78 sets".
- **staffpick:**
  - Hunch badge and question title.
  - **Replace the perks visual with a scrapbook:** a brick-style mock-up of a LEGO Ideas project page. Use a generic made-up idea (for example "The Lighthouse Café"), **no LEGO logo, no real creator or user names**, and a simple brick-built model image.
  - As the reader scrolls, each perk is **circled in hand-drawn marker and annotated** in `--hand` font, one per step:
    1. the Staff Pick ribbon on the project card
    2. the homepage feature banner
    3. the "Staff Picks" filter chip
    4. the creator interview link
  - Use the four `staffpick.perks` labels as annotations.
  - Then the ribbons-on-supporter-line chart with a `.viz-title` ("When picks arrive, by supporters at the time") and labelled axis, then a **clear gap**, then the two 100-stud grids with a title ("Reached 10,000: picked vs not picked"), then the balance scale at the review stand.
  - Build every brick with `brickSide`/`brickTop`.
  - The copy syncs: as each perk is circled, its phrase in the copy gets the highlight (wrap the perk phrases in `<b>` in the rendered paragraph).

### D. `scorecard`, `predict`, `machine`, `stage`, `curtains`
- **scorecard:**
  - Clicking a row opens a **panel on the right**, not a jump. The panel shows the hunch question, the two verdicts and `summary` from `content` (a drawer sliding in, with a close button, Escape to close, focus trapped while open).
  - Hover states stay.
  - On phones the panel is a bottom sheet.
- **predict:**
  - Clearer copy hierarchy.
  - The Gate 2 sweep goes through the four factors **once** and stops on the last (64). **No looping.**
  - The companion's coin stays as a visual. The copy is now "Even a coin flip would get about 50."
  - Give each panel a `.viz-title`.
- **machine:**
  - Make sure the **arrival plays**: the detective and companion wheel the LEGOtron 3000 in, the companion climbs and swaps the sign to 4000 with a brick-dust puff, then the camera zooms into the panel. It triggers when the section's top reaches the middle of the screen. Test that it actually plays in a normal scroll-through.
  - Remove the meaningless half-circles at the top of the machine.
  - Type lever labels: `machine.typeLabels` ("Existing IP" / "Original idea").
  - **Add a Staff Pick on/off switch** (`machine.controls.staff`, labels `staffLabels`). Use `beat6.staff_pick.cohort_r10k` for Gate 1 (staff 50.0 / non-staff 3.6), shown as a **fourth gauge**. Its line is `g1Lines[3]`, with a small note: "Picks tend to come after an idea is already climbing."
  - **Gate 2 needle:** `approval_pooled` (picked 9.0, not picked 6.4), via `g2Line` with `{E}` and `{STAFF}`. On a switch change the needle **moves slightly** to the new value. Other controls only twitch it.
  - The panel is less crowded: more space, controls aligned to a centre line, and the subject drum centred in its console.
  - **Remove Save and Share** buttons and code (and the downloads usage).
  - **Ticket:** a plain receipt, **longer**, with generous space under the bottom text and **no blue header**. Dotted rules, monospace-ish body (`--body` is fine), torn bottom edge.
- **stage:**
  - Add **clear space** before the stage, so its "1 in 423" doesn't peek in under the LEGOtron.
  - Keep the "1 in 423" marquee.
  - On the last line, the props (race track, VIP rope, shop shelves, balance scale, LEGOtron) **walk on one at a time and stand evenly beside the detective and companion**, and the **white semicircle widens to hold them all**. Then the little brick people from the story (runners and queue figures, about 8) join the cast. Drop the overhead spotlight ellipse.
- **curtains:** remove the "Share your ticket" button and its code. Keep Watch again, How I did it, Extra findings.
