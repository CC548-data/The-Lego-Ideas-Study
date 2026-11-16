# Prototype spec v2: flat 2D funnel, two motion concepts

The author picked the flat 2D style (see a-flat-2d.html for the look she chose; you may
read it for reference and reuse its canvas/draw approach). She wants two alternative
motion concepts built so she can choose between them. Same data, same placeholder
colours, same brick system in both. Only the motion concept differs.

## Deliverable
One self-contained HTML file (path in your task). No network requests at runtime, no
libraries, vanilla JS, one or more <canvas>. Must work at 1280x800 and 390x800 and hold
a smooth frame rate. Respect prefers-reduced-motion (snap between states).

## Data (exact, do not round)
| Step | Ideas | Caption |
|---|---|---|
| 0 | 32,979 | Every idea fans have submitted. |
| 1 | 20,366 | reached 100 supporters (61.8%) |
| 2 | 6,044 | reached 1,000 supporters (18.3%) |
| 3 | 1,622 | reached 5,000 supporters (4.9%) |
| 4 | 1,267 | reached 10,000 and went to review (3.8%) |
| 5 | 78 | approved. 0.24% of everything submitted. |

## Brick system: place-value bricks (changed from v1)
Bricks are bigger and fewer than in v1, and come in three denominations, like base-ten
blocks, so every number is shown exactly:
- **Hundred brick** = 100 ideas. A 2x4-stud rectangular brick. The big, legible one.
- **Ten brick** = 10 ideas. A 1x2-stud brick, same stud size as the hundred brick.
- **One brick** = 1 idea. A single 1x1 stud piece.

Composition per step: 32,979 = 329 hundreds + 7 tens + 9 ones. 20,366 = 203 + 6 + 6.
6,044 = 60 + 4 + 4. 1,622 = 16 + 2 + 2. 1,267 = 12 + 6 + 7. 78 = 7 tens + 8 ones, and at
step 5 the 7 tens then split into ones so the reader ends on 78 individual one bricks.

The total of live value must always equal the step's number. When going from one step to
the next, live bricks that cannot stay whole "make change": a hundred brick visibly
splits into ten bricks, or a ten brick into ones, and only the part that survives stays
coloured. The author specifically likes big rectangular bricks splitting into smaller
single bricks as the numbers get small, so make the split a clear, satisfying moment
(pieces separate with a small gap and a short pop), not an instant swap.

Show a small persistent legend: the three brick shapes with "= 100 ideas", "= 10 ideas",
"= 1 idea".

## Colour-to-grey treatment (the author said v1's needs refinement)
- Dropped bricks do not snap to one flat grey. Each fades over about 600 ms, and the
  fades are staggered as a sweep across the group (not all at once, not random noise).
- A dropped brick keeps a trace of its own hue: mix 88% of #C9C5BC with 12% of its
  original colour, so the grey mass reads as ghosts of specific ideas.
- Dropped bricks also lose contrast: outline goes from a darker shade of the brick
  colour to a faint #B5B0A6, and stud detail is drawn fainter.
- Live bricks stay fully saturated with a crisp outline, so live versus dropped is
  readable without relying on hue alone.
- Scrolling back up reverses all of it.

## Shared look (placeholders, do not redesign)
- Page background #F4F1EA, text #1F1F1F, system-ui font stack.
- Live brick colours assigned at random: #D1493F, #E9B93B, #2F6FB7, #3E9B6B, #E07B39.
- Flat fills, 1px outline, no gradients, no shadows. No box: bricks do not pour from a box.
- Caption card per step: white, 1px #1F1F1F border, no shadow, max-width 320px; headline
  number counts between values; caption text from the table.
- Fixed label top-left: "Motion prototype <letter>: <name>. Colours are placeholders."
- Small "Back" / "Next" buttons fixed at the bottom plus left/right arrow keys that
  scroll to the previous/next step.
- Hover or tap a live brick: highlight with a lighter fill (not a dark outline) and a
  tooltip saying "100 ideas", "10 ideas" or "1 idea".
- A small "as at 25 October 2026" note near the first caption.

## Brand rule (hard)
Generic studded building bricks only. Never write "LEGO" on a brick or draw its logo; no
minifigures or recognisable toy characters. The word may appear in caption text only.

## Verify before you finish
Python Playwright is installed and chromium works. Load via file:// at 1280x800 and
390x800. For each of the 6 steps, go to it, wait for the transition to settle, and save a
screenshot to prototypes/shots/<letter>-<width>-step<n>.png, plus one mid-transition
frame showing a split. Read the screenshots and fix what is broken (blank canvas, bricks
off-screen or overlapping the caption, wrong numbers, page errors). Assert in code that
the live value (100 x hundreds + 10 x tens + ones that are live) equals the table value
at every step, at both sizes, and after going forward to step 5 and back to step 0.

## Report back (short)
File path, size, technique, what does not work or was not tested, measured frame time.
Do not paste code.
