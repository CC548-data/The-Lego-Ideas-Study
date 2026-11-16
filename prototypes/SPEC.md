# Prototype spec: "the brick pile funnel" scene

Purpose: let the author choose a RENDERING STYLE by looking. Three prototypes show the
same scene with the same data, the same steps and the same placeholder colours, and differ
only in how bricks are drawn and move. This is a style test, not final design.

## Deliverable
One self-contained HTML file (path given in your task). No network requests at runtime:
no CDN scripts, no web fonts, no external images. Inline everything. Vanilla JS unless
your task says otherwise. Must work at 1280x800 and at 390x800 (phone), and must hold
a smooth frame rate.

## The scene
A box of bricks is tipped out. Each scroll step removes the ideas that did not reach the
next milestone, until almost nothing is left.

Unit: 1 brick = 10 ideas, so the full pile is 3,298 bricks. At the last step the 8
surviving bricks split into 78 single small pieces (1 piece = 1 idea).

| Step | Bricks that remain "alive" | Headline number | Caption |
|---|---|---|---|
| 0 | 3,298 (all tip out of a box labelled "25 October 2026") | 32,979 ideas | Every idea fans have submitted. |
| 1 | 2,037 | 20,366 | reached 100 supporters (61.8%) |
| 2 | 604 | 6,044 | reached 1,000 supporters (18.3%) |
| 3 | 162 | 1,622 | reached 5,000 supporters (4.9%) |
| 4 | 127 | 1,267 | reached 10,000 and went to review (3.8%) |
| 5 | 8 bricks -> 78 pieces | 78 | approved. 0.24% of everything submitted. |

Bricks that drop out at a step must visibly leave the live group (fall away, slide to a
discard heap, sink, whatever suits your style) and turn the "dropped" grey. They stay
visible as a dim mass so the reader feels how much was lost. Transitions must be
reversible when scrolling back up.

## Interaction
- Scroll-driven: a sticky full-viewport stage with 6 scroll steps (about 100vh each)
  overlaid by a caption card per step. Use IntersectionObserver or scroll position.
- Also provide small "Back" / "Next" buttons fixed at the bottom, and left/right arrow
  keys, that jump between steps (they scrollTo the step). This is the fallback if scroll
  is awkward in an embedded preview.
- Animate the headline number counting between values.
- One hands-on moment: hovering or tapping a live brick highlights it and shows a tiny
  tooltip "1 brick = 10 ideas".
- Respect prefers-reduced-motion (snap between states, no physics).

## Placeholder look (identical in all three prototypes: do not redesign)
- Page background #F4F1EA, text #1F1F1F, system-ui font stack.
- Live brick colours, assigned at random: #D1493F, #E9B93B, #2F6FB7, #3E9B6B, #E07B39.
- Dropped bricks: #C9C5BC. Box: #8A6B4A.
- Caption card: white, 1px #1F1F1F border, no shadow, max-width 320px, on the left on
  desktop and at the bottom on phone.
- A small fixed label top-left: "Style prototype <A|B|C>: <style name>. Colours are placeholders."

## Brand rule (hard)
Generic studded building bricks only. Do not write "LEGO" on any brick or draw the LEGO
logo, and do not draw minifigures or any recognisable toy character. The word may appear
in caption text only.

## Verify before you finish
Use Python Playwright (already installed, chromium works: `from playwright.sync_api
import sync_playwright`). Load the file via file://, at 1280x800 and 390x800. For each of
the 6 steps, jump to it (press ArrowRight), wait for the transition to settle, and save a
screenshot into prototypes/shots/<letter>-<width>-step<n>.png. Look at the screenshots
with the Read tool and fix what is broken: blank canvas, bricks off-screen, caption
covering the pile, wrong headline numbers, console errors (capture page errors and print
them). Check the count of live bricks at each step matches the table.

## Report back (short)
File path, file size, what technique you used, anything that does not work, and the
measured frame time if you measured it. Do not paste code.
