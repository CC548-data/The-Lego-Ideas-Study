# Prototype spec v3: "parts inventory" flat lay

The author reviewed e-topdown-grid.html (read it for the draw approach, the grey fade and
the step logic; reuse what helps) and wants the flat lay rethought. Her direction:
text on the left and the brick flat lay on the right; an orderly layout that uses
different kinds of bricks in different colours, where brick size itself is the legend
for data size; a visual, hand-annotated legend; a very faint baseplate stud pattern as
background texture behind the whole visual; slower, calmer transitions.

Deliverable: /home/claude/lego-ideas-data-story/prototypes/f-inventory.html. One
self-contained file, vanilla JS, canvas, no network requests, no libraries, no web fonts.

## Page layout
- Desktop (>= 900px): two columns. Left 36% is the text column, right 64% is a sticky
  full-height visual panel. No caption cards floating over the visual.
- Phone: the visual panel is sticky at the top (about 56vh); step text scrolls beneath it
  in a solid page-colour area so text never overlaps bricks.
- Six scroll steps. Each step is a text block about 100vh tall in the text column:
  a small step kicker, the big number (counts between values), a short paragraph. The
  active block is full opacity, the others 35%.
- Fixed label top-left: "Prototype F: parts inventory. Colours are placeholders."
- Back / Next buttons and left/right arrow keys scroll to the previous/next step.
- A view toggle, top-right of the visual panel: "Top-down" | "Isometric" (default
  Top-down). Isometric draws the same layout as low extruded blocks in a 2:1 isometric
  projection (top face = brick colour, two side faces darker, studs as ellipses), fitted
  and centred in the panel. Switching animates over about 500 ms. Everything (grey fade,
  splits, hover, legend) must work in both views.

## Step text (use exactly; it is the author's draft copy, trimmed)
| Step | Number | Kicker | Paragraph |
|---|---|---|---|
| 0 | 32,979 | Ideas submitted | Since 2008 fans have submitted an accumulated 32,979 ideas. As at 25 October 2026. |
| 1 | 20,366 | Reached 100 supporters | 61.8% of submissions collect their first 100 supporters. |
| 2 | 6,044 | Reached 1,000 supporters | From here the numbers drop sharply. Only 18.3% of everything submitted gets this far. |
| 3 | 1,622 | Reached 5,000 supporters | Just 4.9% have ever rallied the support of 5,000 fans. |
| 4 | 1,267 | Reached 10,000 supporters | Here the elimination lulls: 78.1% of the ideas that reach 5,000 go on to 10,000 and face review. That is 3.8% of all submissions. |
| 5 | 78 | Approved | Only 78 ideas have ever crossed the finish line: 0.24% of everything submitted. |

## Brick system: four denominations, size is the legend
| Value | Brick (studs, top-down) |
|---|---|
| 1,000 ideas | 4 x 8 |
| 100 ideas | 2 x 4 |
| 10 ideas | 2 x 2 |
| 1 idea | 1 x 1 |

All share one stud pitch, so the size difference is real. Colours are assigned at random
per brick from #D1493F, #E9B93B, #2F6FB7, #3E9B6B, #E07B39 (colour does not encode
anything). Flat fills, 1px darker outline, studs as circles in a slightly lighter shade.

Exact composition per step (thousands + hundreds + tens + ones):
32,979 = 32 + 9 + 7 + 9. 20,366 = 20 + 3 + 6 + 6. 6,044 = 6 + 0 + 4 + 4.
1,622 = 1 + 6 + 2 + 2. 1,267 = 1 + 2 + 6 + 7. 78 = 0 + 0 + 7 + 8, and then, still within
step 5, the 7 tens split so the reader ends on 78 one-bricks.

## Layout of the flat lay (orderly, like a parts inventory or an instruction-booklet page)
- Work in stud units on a virtual baseplate about 36 studs wide; scale it to fit the panel.
- Thousands tray: the 32 thousand-bricks in a tidy 4-across block (each 8 wide x 4 tall,
  so 32 x 32 studs) with a 0.25-stud gap between bricks.
- Below it, three shelves: hundreds, tens, ones, each a left-aligned tidy row (wrap to
  more rows when needed), with reserved room for pieces that arrive from splits
  (up to 16 hundreds, 16 tens, and 78 ones in three rows of 26).
- Nothing overlaps; everything sits on the stud grid; gaps are consistent.
- On phone, same layout scaled to the width (check the ones are still at least 8px).

## Making change (the split is a feature)
Moving to a step: for each denomination from largest to smallest, if more are live than
the target needs, the extras grey out in place; if fewer, one live brick of the next
size up splits into ten of this size. A split is a clear moment: the parent lifts
slightly (scale 1.06), breaks into ten pieces of the smaller brick that pop apart with a
small gap, and the pieces travel in a staggered arc to free slots on their shelf, where
the ones that are needed stay coloured and the rest grey out. The parent's old slot
stays empty (show a faint dashed footprint). Write this as a general routine, then
assert the live value equals the table at every step. Scrolling back reverses exactly.

## Colour to grey
Same recipe as v2: 600 ms fade per brick, staggered as a sweep in reading order;
grey = 88% #C9C5BC + 12% of the brick's own colour; outline to #B5B0A6; studs fainter.

## Pacing (the author found the earlier transitions too fast)
A step's transition should take about 2.2 to 3 seconds in total and feel calm: grey
sweep first, then splits one after another (about 700 ms each), then the survivors
settle. Number count-up runs across the same span. If the reader scrolls on before a
transition ends, finish quickly rather than queueing.

## Legend: visual and hand-annotated
No boxed legend. Annotate the actual bricks: beside the first brick of each
denomination, a short hand-drawn-looking curved arrow and a handwritten label:
"= 1,000 ideas", "= 100 ideas", "= 10 ideas", "= 1 idea". Font stack for these labels:
"Bradley Hand", "Segoe Print", "Chalkboard SE", "Comic Sans MS", cursive (a real
handwriting font gets chosen later; this is a stand-in). Labels use #1F1F1F at 80%.
Draw the arrows as slightly wobbly strokes. Labels stay put when their brick goes grey,
and never overlap bricks. On phone, shorten to "1,000", "100", "10", "1".

## Background texture
Behind the whole visual panel, a very faint baseplate: a regular grid of stud circles
aligned to the same stud pitch as the bricks, in a tone only just darker than the page
(#F4F1EA page, studs about #ECE8DF with a hairline #E6E1D7 edge). It must read as
texture, not as data: if it competes with the grey bricks it is too strong.

## Other
- Page background #F4F1EA, text #1F1F1F, system-ui for all non-legend text.
- Hover or tap a brick: lighter fill and a small tooltip with its value.
- prefers-reduced-motion: snap between states.
- Brand rule (hard): generic studded bricks only. Never write "LEGO" on a brick or draw
  its logo; no minifigures or recognisable toy characters.

## Verify before you finish
Python Playwright with chromium is installed. Write a script that loads the file via
file:// at 1280x800 and 390x800 and, for each of the 6 steps, goes to it, waits for the
transition to settle and screenshots to prototypes/shots/f-<width>-step<n>.png in
top-down view, plus f-<width>-iso-step0/2/5.png in isometric view and one mid-split
frame. Assert at both sizes: live value equals the table at every step, forward to 5 and
back to 0; step 5 ends with exactly 78 live ones and nothing else live; no brick
overlaps another brick, a label or the text column; no page errors. Record draw time.
Read the screenshots and fix what looks wrong before reporting.
If your shell commands are refused by the environment, say so plainly in the report and
leave the script ready to run.

## Report back (short)
File path and size, technique, anything that fails or was not tested, frame time.
