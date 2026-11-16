# Prototype spec v5: two versions of the cascade (H and I)

The author reviewed g-cascade-inventory.html (G) and d-cascade.html (D). She wants two
mock-ups to compare. Both share the changes in "Shared" below; each then has its own base.
Do not modify existing prototype files; copy and adapt.

## Shared changes (both H and I)

1. Units are 100, 10 and 1 only. The 1,000 brick is gone (it is not a real brick size
   and it lost the sense of volume). 100 = 2x4 brick, 10 = 2x2, 1 = 1x1.
   Compositions (hundreds + tens + ones): 32,979 = 329 + 7 + 9. 20,366 = 203 + 6 + 6.
   6,044 = 60 + 4 + 4. 1,622 = 16 + 2 + 2. 1,267 = 12 + 6 + 7. 78 = 0 + 7 + 8, then the
   7 tens split in place so the reader ends on 78 one-bricks.
   The first section must feel like a massive amount of bricks.

2. Organic falling, as in D. The author's words: in D "each brick fell along its own
   path and turned, imitating an object tipped over and free falling"; G "feels too
   artificial and shuffles down". So every falling brick gets its own path: its own
   start delay, its own sideways drift (a curved path, not a straight drop), its own
   tumble (rotation that spins during flight and comes to rest on landing), gravity
   acceleration, and one or two small bounces when it lands. Seeded, so it is the same
   every time and reverses exactly on scroll up. It should look like the section was
   tipped and the survivors poured down to the next one.

3. No grey bricks. Bricks that do not survive stay behind in full colour in their own
   section and scroll away with it. A brick that splits before leaving leaves a faint
   dashed footprint.

4. Keep G's ending exactly: the last tens split into ones and the final section shows 78
   individual one-bricks, large, in a tidy arrangement with re-mixed colours.

5. New: zoom-out coda. After the 78 have settled, a further stretch of scroll (about
   120vh, pinned) pulls the camera back: the 78 pieces shrink to the scale of section 0
   and sit beside a redrawn copy of the full original 32,979 arrangement at that same
   scale, so the reader sees the tiny remainder against the original mass. Add a
   handwritten label with an arrow at the tiny group ("78 made it") and one at the big
   group ("32,979 tried"). The text block for this coda: kicker "The whole picture",
   number "0.24%", paragraph "78 approved ideas, next to every idea ever submitted."
   Back/Next treat the coda as a seventh stop.

6. Slower transitions than D: each section-to-section transition is scrubbed over about
   170vh of scroll, with damped scrolling; splits get a clear moment before the fall;
   Next/Back smooth-scroll one stop over about 2.6 s. Falling bricks stay visible in the
   viewport while they travel.

7. Composition: width >= 900px: left 36% text, right 64% visual, bricks never cross the
   text. Narrower: text on top (solid page-colour strip, about 30% of the viewport
   height), visual below; falling bricks pass behind the strip.

8. Handwritten legend (font stack "Bradley Hand", "Segoe Print", "Chalkboard SE",
   "Comic Sans MS", cursive), upright, with wobbly arrows, labelling the brick groups in
   every section: "= 100 ideas", "= 10 ideas", "= 1 idea" (short forms on phone).

9. Faint stud-pattern background behind the visual column, only just darker than the
   page (#F4F1EA). Placeholder brick colours #D1493F, #E9B93B, #2F6FB7, #3E9B6B,
   #E07B39, seeded, mixed; when a brick splits, give the pieces a re-mixed spread of
   colours so no section is mostly one colour.

10. Step text (use exactly):
   0 "Ideas submitted" 32,979 "Since 2008 fans have submitted an accumulated 32,979 ideas. As at 25 October 2026."
   1 "Reached 100 supporters" 20,366 "61.8% of submissions collect their first 100 supporters."
   2 "Reached 1,000 supporters" 6,044 "From here the numbers drop sharply. Only 18.3% of everything submitted gets this far."
   3 "Reached 5,000 supporters" 1,622 "Just 4.9% have ever rallied the support of 5,000 fans."
   4 "Reached 10,000 supporters" 1,267 "Here the elimination lulls: 78.1% of the ideas that reach 5,000 go on to 10,000 and face review. That is 3.8% of all submissions."
   5 "Approved" 78 "Only 78 ideas have ever crossed the finish line: 0.24% of everything submitted."

11. Hover/tap tooltip with the brick's value; prefers-reduced-motion shows settled
    layouts with no fall; one self-contained HTML file, vanilla JS, canvas, no network,
    no libraries, no web fonts. Brand rule (hard): generic studded bricks only, no
    "LEGO" lettering or logo on bricks, no minifigures or recognisable toy characters.

## Version H: G as the base (isometric inventory) -> prototypes/h-cascade-inventory.html
- Start from g-cascade-inventory.html: isometric bricks with smooth side faces and studs
  on top, an ordered inventory layout per section fitted to the visual area (so bricks
  grow as numbers shrink), Top-down / Isometric toggle (isometric default).
- Section 0 now holds 329 hundred-bricks plus 7 tens and 9 ones in orderly staggered
  rows filling the panel: dense but tidy, with a small consistent gap. It should read as
  a huge, neat field of bricks.
- Organic fall in isometric: you cannot cheaply rotate the 3D drawing, so render each
  flying brick to an offscreen sprite (or draw under a canvas rotation) and rotate that
  2D image about its centre for the tumble, easing back to upright before it lands;
  add the per-brick drift, delay and bounce from the shared rules. Draw flying bricks
  sorted so nearer/lower ones are in front.
- Label text: "Prototype H: inventory + organic cascade. Colours are placeholders."

## Version I: D as the base (side-on piles) -> prototypes/i-cascade-piles.html
- Start from d-cascade.html: side-on view, bricks settle as a pile on each section's
  floor line, D's fall physics (keep its character; it is what the author liked).
- Change how bricks are drawn and how they lie: a true side profile. Each brick is a
  smooth-sided rectangle (no stud circles on the face) with its studs as small bumps
  along the TOP edge, and every brick at rest lies flat with studs pointing up
  (rotation 0). The pile is therefore a loose stack of upright bricks: rows of bricks
  resting on the floor and on each other, heap-shaped, with small horizontal offsets
  like an untidy stack, not random angles. Side profile sizes: 100 = 4 studs wide,
  full height; 10 = 2 studs wide, plate height (one third of brick height); 1 = 1 stud
  wide, plate height. Flat fill, slightly darker 1px outline, optional subtle darker
  band along the bottom edge; no shadows.
- Tens and ones sit in their own small tidy stacks beside the main pile so they stay
  visible, each with its handwritten label.
- During the fall bricks tumble freely (any angle), then land studs-up.
- Scale may grow in later sections as in D so small groups stay legible; the final 78
  ones at least 16 px wide on desktop, 12 px on phone.
- No view toggle. Label text: "Prototype I: side-on piles cascade. Colours are placeholders."

## Verify before you finish
Python Playwright with chromium is installed. Write prototypes/_verify_<h|i>.py that, at
1280x800 and 390x800, visits all seven stops, waits for the damped scroll to settle and
screenshots prototypes/shots/<letter>-<width>-stop<n>.png, plus mid-fall frames (about
60% through) for transitions 0->1, 2->3 and 4->5, and a mid-coda frame. Assert: each
section's bricks sum to its table value; arrivals match the next composition; section 5
ends on exactly 78 ones; at the coda the big group sums to 32,979 and the small group is
78 ones at the same scale; settled bricks do not overlap text or labels (H: no settled
silhouettes overlap each other; I: stacked bricks may touch but not interpenetrate);
every falling brick is inside the viewport in the mid-fall frames; state is identical
after scrolling to the end and back; no page errors. Record draw time at full count.
Read your screenshots with the Read tool and fix what looks wrong before reporting.
Delete scratch files other than the verify script and screenshots.

## Report back (short)
File path and size, technique, anything failing or untested, frame time. No code.
