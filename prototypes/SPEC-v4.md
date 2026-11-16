# Prototype spec v4: G = cascade motion + inventory look

The author wants the section-to-section falling animation of d-cascade.html combined
with the look of f-inventory.html. Read both files first. Reuse from F: brick drawing in
both projections (three shaded faces, stud cylinders, soft shadow), the four brick sizes,
the general make-change routine, the upright handwritten legend with wobbly arrows, the
faint stud background, the seeded colours, the Top-down / Isometric toggle. Reuse from D:
one fixed canvas drawing a tall world, with motion as a pure function of scroll progress.

Deliverable: /home/claude/lego-ideas-data-story/prototypes/g-cascade-inventory.html.
One self-contained file, vanilla JS, canvas, no network, no libraries, no web fonts.

## What changes from F and D
1. NO grey bricks anywhere. Nothing fades to grey. Bricks that do not survive a step
   simply stay where they are, in full colour, in their own section, and scroll away
   with it. Only the survivors leave.
2. Six sections stacked down the page, one per step. Each section shows ONLY the bricks
   for its number, in an ordered inventory layout (staggered tidy rows: thousands, then
   hundreds, tens, ones) that is centred and scaled to FIT that section's visual area.
3. Because each section is fitted, the scale grows as the numbers shrink: this is the
   auto-zoom the author asked for. Every section computes its own stud pitch (largest
   pitch at which its layout fits with clear air between pieces), capped at 4x the
   pitch of section 0 on desktop and 6x on phone. The final section's 78 one-bricks
   must be at least 16 px on desktop and at least 12 px on phone.
4. Between sections, survivors fall: as the reader scrolls from section n to n+1, the
   surviving bricks lift off their slots, drop down the page and land in their slots in
   section n+1's layout, changing smoothly from section n's pitch to section n+1's while
   in flight so it reads as the camera moving in. Per-brick stagger, gravity-style ease,
   one small settle bounce. Reverses exactly on scroll up.
5. Splits happen at departure, in section n: a brick that must make change lifts, breaks
   into ten of the next size down (pieces keep its colour), and the pieces that survive
   fall while the rest settle into free slots on section n's shelf for that size and
   stay there in colour. The parent's slot keeps a faint dashed footprint. In the last
   section the 7 tens land and then split into ones in place, ending on 78 one-bricks.
6. Bricks must show smooth side faces with the studs on top, facing up. Isometric is the
   default view and satisfies this. Keep the Top-down toggle (the author is undecided);
   both views use the same section layouts and the same fall.

## Pacing (D's falls were too fast)
- Each section is 100vh of layout plus a 70vh travel gap before the next section, so a
  transition is scrubbed over about 170vh of scroll.
- Within a transition's scroll progress p (0..1): 0.00-0.10 hold; 0.10-0.35 splits (give
  each split a clear share, at least 0.08 of progress, overlapping if there are many);
  0.30-0.90 the fall, staggered; 0.90-1.00 settle. Use a damped scroll value (as D does)
  so wheel jumps do not make it jerky.
- Falling bricks must stay inside the viewport while they travel (they move with the
  scroll), so the reader watches them fall.
- Back / Next buttons and arrow keys smooth-scroll one section over about 2.4 s.

## Data and bricks (unchanged from F)
1,000 = 4x8 brick, 100 = 2x4 brick (both 1.2 tall); 10 = 2x2 plate, 1 = 1x1 plate (0.4).
32,979 = 32+9+7+9. 20,366 = 20+3+6+6. 6,044 = 6+0+4+4. 1,622 = 1+6+2+2.
1,267 = 1+2+6+7. 78 = 0+0+7+8, then the 7 tens split to give 78 ones.
A section's population is exactly its number's composition PLUS, after its departure
splits, the extra pieces those splits create (they remain in that section). Assert that
the bricks present in section n before any departure sum to the table value.

## Step text (unchanged from F; use exactly)
0 "Ideas submitted" 32,979 "Since 2008 fans have submitted an accumulated 32,979 ideas. As at 25 October 2026."
1 "Reached 100 supporters" 20,366 "61.8% of submissions collect their first 100 supporters."
2 "Reached 1,000 supporters" 6,044 "From here the numbers drop sharply. Only 18.3% of everything submitted gets this far."
3 "Reached 5,000 supporters" 1,622 "Just 4.9% have ever rallied the support of 5,000 fans."
4 "Reached 10,000 supporters" 1,267 "Here the elimination lulls: 78.1% of the ideas that reach 5,000 go on to 10,000 and face review. That is 3.8% of all submissions."
5 "Approved" 78 "Only 78 ideas have ever crossed the finish line: 0.24% of everything submitted."

## Composition
- Width >= 900px: left 36% text, right 64% visual. Each section's text block (kicker,
  big number, paragraph) sits vertically centred in the left column of its own section
  and scrolls with the page. The canvas covers only the right column, so bricks never
  cross the text.
- Width < 900px: text on top, visual below, within each section: the text block takes
  the top of the section (about 30% of the viewport height) on a solid page-colour
  strip that sits above the canvas, and the layout fills the rest. Falling bricks pass
  behind the next section's text strip.
- The big number is static per section (no counting needed now that each section has
  its own).

## Legend, background, colours
- Handwritten legend as in F's second pass (upright, wobbly arrow to the first brick of
  each size, same font stack), repeated in EVERY section because the scale changes, and
  only for the sizes present in that section. Labels scroll with their section.
- Faint stud background behind the whole visual column, as in F; it can stay at a fixed
  pitch (it is texture) and scroll with the page.
- Same five placeholder colours, seeded, no same-colour neighbours in section 0.
  Survivors keep their colour all the way down. In the final section, when the 7 tens
  split, give the resulting ones a re-mixed seeded spread of all five colours so the 78
  are not mostly one colour.
- Fixed label top-left: "Prototype G: cascade + inventory. Colours are placeholders."

## Other
- Hover or tap a brick: lighter fill and a tooltip with its value.
- prefers-reduced-motion: no fall; sections show their settled layouts.
- Brand rule (hard): generic studded bricks only. No "LEGO" lettering or logo on
  bricks, no minifigures or recognisable toy characters.

## Verify before you finish
Python Playwright with chromium is installed. Write prototypes/_verify_g.py that, at
1280x800 and 390x800: scrolls to each section, waits for the damped scroll to settle and
screenshots prototypes/shots/g-<width>-step<n>.png (isometric), plus top-down at
sections 0 and 5, plus mid-transition frames at p = 0.25 (a split) and p = 0.6 (the
fall) for transitions 0->1, 2->3 and 4->5. Assert: section populations sum to the table
values; the number of bricks arriving in section n+1 matches its composition; section 5
ends on exactly 78 ones; no two brick silhouettes overlap in screen space when settled;
labels do not overlap bricks; bricks do not overlap the text; in every mid-fall frame
every falling brick is inside the viewport; final ones meet the minimum px size; no page
errors; everything is identical after scrolling to the end and back to the top. Record
draw time. Read the screenshots yourself and fix what looks wrong before reporting.

## Report back (short)
File path and size, technique, px per stud per section at both widths, anything failing
or untested, frame time. Do not paste code.
