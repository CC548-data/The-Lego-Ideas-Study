from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

H = ["#", "Section", "Hunch / gate", "Visual", "On-screen copy", "Copy source",
     "Interaction", "Key numbers", "Change vs current draft", "Notes / risks"]
W = [5, 14, 16, 38, 52, 16, 26, 26, 34, 34]

T, TT, PH, NEW = "Tina", "Tina (trimmed)", "Placeholder", "New"

# ---------------- MEDIUM (~30) ----------------
medium = [
 ["Hero", "-", "Title over a brick shelf, detective at the edge", "Title + dek (existing hero, ~30 words)", PH, "Scroll cue", "-", "Kept", "-"],
 ["TL;DR", "All", "Three brick stat tiles: 32,979 to 78 / Speed / Coin toss", "32,979 fan ideas. 78 became sets. Starting fast is the best sign an idea will reach 10,000 supporters. Once Lego reviews it, nothing I measured beats a coin toss.", NEW, "Jump links: Test your idea / The hunches / Methods", "32,979; 78; 0.92; 0.38-0.64", "New screen", "Skimmers get the answer now; everyone else is told what the story will prove."],
 ["Intro", "-", "Full-width lead line, shelf of sets fades in behind", "Have you ever stood in front of a shelf and wondered who decided that particular thing deserved to exist?", T, "-", "-", "Kept (intro lead)", "-"],
 ["Intro", "-", "Patent drawing beside the brick side view (stud and tube)", "The Lego brick, patented 28 January 1958. 23,486 sets since 1949. (Paras 2-3 merged, max 45 words)", TT, "-", "23,486 sets; 28 Jan 1958", "Merges intro paras 1-4; drops the industries list and kūsō paragraph", "Patent image still to be supplied."],
 ["Intro + history", "-", "Stud plate: 15,248 of 23,486 sets since 2008 (64.9%), then a small monthly-submissions line with 3-year averages and rule-change flags", "Para 5 trimmed, plus one new line: since 2008 fans have been able to pitch their own sets, and the rules have changed six times.", TT + " + " + NEW, "Hover a flag for its rule-change one-liner", "15,248; 64.9%; averages 98 > 150 > 150 > 234 > 210 > 337", "History section (5.3 screens, 6 steps) folded into one screen; one-liners move to hover", "Largest cut outside the funnel. Hover does not exist on phone: use tap."],
 ["Funnel", "Funnel", "Cascade starts: the 32,979-brick pile", "32,979 ideas... (Tina's line, with footnote)", T, "Guess first: How many became sets? (number input) before the cascade runs", "32,979", "Adds a guess; cascade pace cut", "Guess is revealed at screen 11."],
 ["Funnel", "Funnel", "Cascade stop: 100 supporters", "20,366 (61.8%) reached 100", T, "Scroll", "20,366; 61.8%", "Pace: about 1 screen per stop (PACE.T 2.8 to ~1.0)", "-"],
 ["Funnel", "Funnel", "Cascade stop: 1,000", "6,044 reached 1,000 (28.7% of those at 100; 18.3% overall)", T, "Scroll", "6,044; 28.7%; 18.3%", "As above", "-"],
 ["Funnel", "Funnel", "Cascade stop: 5,000", "1,622 reached 5,000 (26.8%; 4.9% overall)", T, "Scroll", "1,622; 26.8%; 4.9%", "As above", "-"],
 ["Funnel", "Funnel", "Cascade stop: 10,000", "1,267 reached 10,000 (78.1%; 3.8% overall)", T, "Scroll", "1,267; 78.1%; 3.8%", "As above", "-"],
 ["Funnel", "Funnel", "78 approved: medal marker, 7 tens + 8 ones; reader's guess shown beside it", "78 approved. Status split: 75.4% not approved, 18.5% still waiting", T, "Guess reveal", "78; 75.4%; 18.5%", "Fixes the 93.8% figure", "Confirm the corrected split before build."],
 ["Funnel close", "Funnel", "Centred line with underline accent, big 1 in 423", "It truly is no small feat to transform from a Lego Idea to an on-shelf Lego Set. 1 in 423.", T + " + derived", "-", "1 in 423", "Pulls 1 in 423 up from the close", "Close echoes it rather than introducing it."],
 ["Guide + start", "-", "LEGOtron 3000 with label, detective, row of companion animals", "So the data has proven... are there elements that increase the likelihood of being one of the chosen ones? Let's head to Lego Land (aka LegoIdeas.com). Choose a companion to come along with you.", TT, "Pick a companion", "-", "Merges guide (2.2 screens) and start (1.0)", "Keep the companion: the cheapest delight in the piece."],
 ["Gates", "Gate 1 + Gate 2", "Two gates side by side; five hunch cards walk through once", "Every hypothesis we come across gets tested at both gates. Gate 1 is the crowd... Gate 2 is Lego Review... Five hunches. Two gates.", T + " + " + PH, "Animation plays once on arrival", "-", "Gates (4.4 screens, 3 steps) to 1 screen", "-"],
 ["Hunch 3", "H3 · guess", "Detective with stopwatch, two empty brick columns (green accent)", "Pace predicts the outcome. Ideas that start fast keep going. Guess: of ideas that hit 100 supporters within a day, how many reached 1,000?", T + " + " + NEW, "Slider guess 0-100%", "-", "New guess-first screen; H3 leads the hunches", "H3 goes first because it is the only strong Gate 1 effect."],
 ["Hunch 3", "H3 · Gate 1", "Brick columns 94.7% vs 0.9%, reader's guess marker", "94.7% of ideas with their first 100 within a day reached 1,000. After two weeks: 0.9%.", NEW + " (Tina's numbers)", "Guess marker reveals", "94.7%; 0.9%; AUC 0.92", "Collapses H3 steps 1-6", "Keep the n under each column."],
 ["Hunch 3", "H3 · Gate 2", "Two bars, days to 10K: approved 180 vs not 159", "At review, speed stops mattering: approved and rejected ideas took about the same time to reach 10,000.", NEW, "-", "180 vs 159 days; p 0.84", "Collapses H3 steps 7-8", "-"],
 ["Hunch 1", "H1 · both gates", "Split panel, Gate 1 left and Gate 2 right (blue/red)", "A famous name helps. Gate 1: existing IP reaches 10,000 at 8.7% vs 5.6% (1.55x). Gate 2: approval 7.6% vs 7.5%.", T + " + " + NEW, "Dig deeper: show the 100 and 1,000 steps", "8.7% vs 5.6%; 1.55x; 7.6% vs 7.5%", "6 steps to 1 screen", "Check the IP/original direction of each figure against the data before build."],
 ["Hunch 2", "H2 · both gates", "Share bars Screen & media at each stage (orange)", "The subject matters. Screen & media takes a bigger share at each stage, but no group differs at review.", T + " (existing captions)", "Dropdown: pick a group to highlight", "29.5% > 46.6% > 52.6% (41-64%); ~1.5x", "7 steps to 1 screen", "Expired labels are model estimates: keep the footnote."],
 ["Hunch 4", "H4 · both gates", "Ribbon timeline on the supporter line + split result (yellow)", "Lego's own signal. The ribbon follows the traction: median pick 4 days after 1,000; 86% before 5,000. Picked ideas reach 10,000 50.0% vs 3.6%.", T + " (existing captions)", "Tap the ribbon: What's a Staff Pick?", "1,717 picks; 50.0% vs 3.6%; odds 1.69 (1.02-2.79)", "6 steps to 1 screen; Staff Pick explainer moves to a tooltip", "Wording must not imply picks cause success."],
 ["Scorecard", "All · H5 row", "5 x 2 grid of verdict pills; H5 row in purple", "Five hunches, each tested at both gates. H5: ideas with 9-10 tags reach 1,000 about 18 points more often; at review, a sign of care, not a lever.", PH + " + Tina", "Tap a row to jump back to its hunch", "+18 pts; 9.6 vs 9.3 tags; ρ 0.84", "H5 section (5.3 screens) becomes a scorecard row", "-"],
 ["Scorecard", "Gate 1 vs Gate 2", "Predictability scale 0.5 to 1.0", "The first 10,000 supporters are mostly predictable. The review result isn't.", PH, "-", "0.92; 0.38-0.64; 23 approvals", "Kept", "-"],
 ["Tester", "Gate 1", "Inputs: type, subject, days to 100", "Test your own idea", PH, "Interactive form", "-", "Given a full screen of its own", "-"],
 ["Tester", "Gate 1 + Gate 2", "Your odds as brick bars beside the average; companion reacts", "Result line (companion wording pending)", PH, "Retry / share", "3 Gate 1 rates; Gate 2 fixed at 7.6%", "Gets room for a result", "Awaiting companion wording."],
 ["Right now", "Gate 1", "Stud field: 4,584 gathering, yellow near a milestone", "And right now? 4,584 ideas still gathering. 14 are within touching distance of 10,000; the closest is at 9,432 with 361 days left.", PH, "Hover or tap a stud", "4,584; 164; 181; 14; 9,432", "Right now (5.3 screens, 6 steps) to 2 screens", "Snapshot dated 25 Oct 2026: refresh before launch."],
 ["Right now", "Gate 2", "234 studs waiting, yellow over 250 days", "234 ideas waiting on Lego. Median wait so far 181 days.", PH, "-", "234 (39 + 195); 181 days; 467", "As above", "-"],
 ["Close", "Both", "Two gates recap", "So what do you build? Gate 1: be fast and find a crowd. A famous name helps. Gate 2: no recipe in the data.", PH, "-", "-", "Kept", "-"],
 ["Close", "-", "Detective and companion walk off the trail", "Build what resonates.", PH, "Replay / share", "1 in 423", "Kept", "-"],
 ["Methods", "-", "Sources list, collapsed", "Methods & sources", PH, "Expand", "-", "Kept", "-"],
 ["Dig deeper", "-", "Drawer links", "Full versions: History, each hunch step by step, Effort shows", NEW, "Open drawer", "-", "New: keeps the cut detail one tap away", "Drawers can reuse the current sections almost unchanged."],
]

# ---------------- LIGHT (~50) ----------------
light = [
 ["Hero", "-", "Title over a brick shelf", "Title + dek", PH, "Scroll cue", "-", "Kept", "-"],
 ["TL;DR", "All", "Three stat tiles", "32,979 ideas, 78 sets: what the data says in one line each for the two gates", NEW, "Jump links", "32,979; 78", "New", "Skim aid."],
 ["Intro", "-", "Full-width lead line", "Have you ever stood in front of a shelf...", T, "-", "-", "Kept", "-"],
 ["Intro", "-", "Industries order beside copy", "Fifty years / 5-25 changes; industries paragraph (trim to ~60 words)", TT, "-", "-", "Trimmed", "-"],
 ["Intro", "-", "Patent drawing + brick side view", "The Lego brick. Patent 28 Jan 1958. 23,486 sets since 1949.", TT, "-", "23,486", "Paras 2-3 merged", "Patent image still to be supplied."],
 ["Intro", "-", "Stud plate 15,248 / 64.9%", "Playability / kūsō line, then 15,248 sets since 2008 (64.9%), then To truly understand...", TT, "-", "15,248; 64.9%", "Paras 4-6 on one screen", "-"],
 ["History", "-", "Monthly line, first two average periods draw", "LEGO Ideas opens; early averages 98 then 150", T, "Scroll", "98; 150", "6 steps to 2 screens", "-"],
 ["History", "-", "Remaining periods + rule-change flags", "Rule changes as colour-coded one-liners", T, "Scroll", "150; 234; 210; 337", "As above", "Sep 2024 text mismatch still open."],
 ["Funnel", "Funnel", "32,979-brick pile drops in", "32,979 ideas", T, "Guess: how many became sets?", "32,979", "Adds guess", "-"],
 ["Funnel", "Funnel", "Pile settles, footnote", "Footnote on what counts as an idea", T, "-", "-", "Kept", "-"],
 ["Funnel", "Funnel", "Stop: 100", "20,366 (61.8%) reached 100", T, "Scroll", "20,366; 61.8%", "Pace ~1.5 screens per stop (from ~2.9)", "-"],
 ["Funnel", "Funnel", "Stop: 1,000", "6,044 reached 1,000", T, "Scroll", "6,044; 28.7%; 18.3%", "As above", "-"],
 ["Funnel", "Funnel", "Stop: 5,000", "1,622 reached 5,000", T, "Scroll", "1,622; 26.8%; 4.9%", "As above", "-"],
 ["Funnel", "Funnel", "Stop: 10,000", "1,267 reached 10K", T, "Scroll", "1,267; 78.1%; 3.8%", "As above", "-"],
 ["Funnel", "Funnel", "78 approved, medal marker", "78 approved", T, "Guess reveal", "78", "As above", "-"],
 ["Funnel", "Funnel", "Status split of the 10K ideas", "75.4% not approved, 18.5% waiting", T, "-", "75.4%; 18.5%", "Fixes 93.8%", "-"],
 ["Funnel", "Funnel", "7 tens + 8 ones brick count", "(no copy)", "-", "-", "78", "Kept", "Could merge with the row above."],
 ["Funnel close", "Funnel", "Centred line with underline", "It truly is no small feat...", T, "-", "-", "Kept", "-"],
 ["Guide", "-", "LEGOtron 3000 + detective", "So the data has proven... / Let's head to Lego Land (aka LegoIdeas.com) / I have a few ideas that need testing", T, "-", "-", "Kept", "-"],
 ["Guide", "-", "Companion picker", "but first we need to blend in / Choose a companion to come along with you", T, "Pick a companion", "-", "Kept", "-"],
 ["Start", "-", "Detective and companion at the trail head", "Five hunches. Two gates.", PH, "-", "-", "Kept", "-"],
 ["Gates", "Gate 1", "Gate 1 with the crowd", "Every hypothesis gets tested at both gates. Gate 1 is the crowd...", T, "Scroll", "-", "3 steps to 2 screens", "-"],
 ["Gates", "Gate 2", "Gate 2, hunch lineup walks through", "Gate 2 is Lego Review...", T, "Scroll", "-", "As above", "-"],
 ["Hunch 1", "H1 · hunch", "Hunch card above the machine (blue/red)", "A famous name helps.", T, "-", "-", "6 steps to 3", "-"],
 ["Hunch 1", "H1 · Gate 1", "Milestone bricks 100 / 1k / 10K, IP vs original", "Reach 10K 8.7 vs 5.6 (1.55x)", T, "Scroll", "74.9 vs ~82; 23.0 vs ~30; 5.6 vs 8.7", "Steps combined", "-"],
 ["Hunch 1", "H1 · Gate 2", "Approval bars", "Approval 7.5% vs 7.6%", T, "-", "7.5% vs 7.6%", "-", "-"],
 ["Hunch 2", "H2 · hunch", "Eight subject groups (orange)", "The subject matters.", T, "-", "-", "7 steps to 3", "-"],
 ["Hunch 2", "H2 · Gate 1", "Share bars by stage", "Screen & media takes a bigger share at each stage", PH, "Scroll", "29.5 > 46.6 > 52.6; ~1.5x", "-", "-"],
 ["Hunch 2", "H2 · Gate 2", "Group approval ranges", "No group differs at Gate 2", PH, "-", "41-64%", "-", "-"],
 ["Hunch 3", "H3 · hunch", "Stopwatch detective (green)", "Pace predicts the outcome.", T, "Guess slider", "-", "8 steps to 6", "-"],
 ["Hunch 3", "H3 · Gate 1", "Days to first 100 distribution", "6,686 ideas submitted June 2021 to June 2024", PH, "Scroll", "6,686", "-", "-"],
 ["Hunch 3", "H3 · Gate 1", "Brick columns by speed", "94.7% within a day vs 0.9% after two weeks reached 1,000", PH, "Guess reveal", "94.7%; 0.9%", "-", "-"],
 ["Hunch 3", "H3 · Gate 1", "Prediction score", "Speed alone predicts reaching 10K well", PH, "-", "AUC 0.92", "-", "-"],
 ["Hunch 3", "H3 · Gate 2", "Days to 10K, approved vs not", "180 vs 159 days", PH, "-", "180 vs 159; p 0.84", "-", "-"],
 ["Hunch 3", "H3 · verdict", "Gate pills", "Verdict: strong at Gate 1, nothing at Gate 2", NEW, "-", "-", "-", "-"],
 ["Hunch 4", "H4 · hunch", "Ribbon on the hunch card (yellow)", "Lego's own signal. A Staff Pick ribbon is a hand on the scale.", T, "-", "-", "6 steps to 4", "-"],
 ["Hunch 4", "H4 · explainer", "What a Staff Pick is", "A Staff Pick is a project the LEGO Ideas team chooses to feature...", PH, "-", "1,717 picks", "-", "-"],
 ["Hunch 4", "H4 · Gate 1", "Ribbon timeline on the supporter line", "The ribbon follows the traction. Median 4 days after 1,000; 86% before 5,000.", PH, "Scroll", "4 days; 86%; 50.0% vs 3.6%", "-", "-"],
 ["Hunch 4", "H4 · Gate 2", "Odds of approval, picked vs not", "Era-adjusted odds, based on 78 approvals", PH, "-", "1.69 (1.02-2.79)", "-", "-"],
 ["Hunch 5", "H5 · hunch", "Tag slots (purple)", "Effort shows. More tags and more comments mean a better idea.", T, "-", "-", "6 steps to 3", "-"],
 ["Hunch 5", "H5 · Gate 1", "Tag slots vs reach 1,000", "9-10 tags reach 1,000 about 18 points more often", PH, "Scroll", "+18 pts", "-", "-"],
 ["Hunch 5", "H5 · Gate 2", "Tags and comments, approved vs not", "A sign the creator cared, not a lever", PH, "-", "9.6 vs 9.3; ρ 0.84; 598 vs 457", "-", "-"],
 ["Scorecard", "All", "5 x 2 grid", "Five hunches, each tested at both gates.", PH, "Tap a row", "-", "Kept", "-"],
 ["Scorecard", "Gate 1 vs Gate 2", "Predictability scale", "The first 10,000 supporters are mostly predictable...", PH, "-", "0.92; 0.38-0.64", "Kept", "-"],
 ["Tester", "Both", "Inputs + result", "Test your own idea", PH, "Interactive form", "3 Gate 1 rates; 7.6%", "Kept", "-"],
 ["Right now", "Gate 1", "Stud field of 4,584", "And right now? ... 164 near a milestone", PH, "Hover stud", "4,584; 164", "6 steps to 3", "-"],
 ["Right now", "Gate 1", "181 past 5,000, 14 near 10K", "The closest sits at 9,432 with 361 days left", PH, "-", "181; 14; 9,432", "-", "-"],
 ["Right now", "Gate 2", "234 waiting", "Median wait 181 days; 47 over 250", PH, "-", "234; 181; 47", "-", "-"],
 ["Close", "Both", "Gates recap, detective walks off", "So what do you build? ... Build what resonates. 1 in 423", PH, "Share", "1 in 423", "Kept", "-"],
 ["Methods", "-", "Sources", "Methods & sources", PH, "Expand", "-", "Kept", "-"],
]

# ---------------- BOLD (~20) ----------------
bold = [
 ["Hero + TL;DR", "All", "Title, three stat tiles and two big buttons", "32,979 ideas. 78 sets. Test your idea now, or see how we got here.", NEW, "Two entry buttons: Test my idea / Read the story", "32,979; 78", "Hero and TL;DR become one screen", "Readers who jump to the tester return to the story from its result."],
 ["Intro", "-", "Lead line over a shelf; 23,486 / 15,248 stud plate", "Have you ever stood in front of a shelf and wondered who decided that particular thing deserved to exist? Since 2008, fans have been able to pitch their own.", TT + " + " + NEW, "Drawer: The brick and the history", "23,486; 15,248; 64.9%", "Intro + history to 1 screen; history moves to a drawer", "Biggest loss of Tina's copy: keep it in the drawer word for word."],
 ["Funnel", "Funnel", "Fast cascade: 32,979 > 100 > 1,000", "32,979 ideas; 20,366 reached 100; 6,044 reached 1,000", T, "Guess first: how many became sets?", "32,979; 20,366; 6,044", "17.4 screens to 3", "Cascade must run in about one scroll per three stops."],
 ["Funnel", "Funnel", "Cascade: 5,000 > 10K > 78, guess revealed", "1,622 reached 5,000; 1,267 reached 10K; 78 approved", T, "Guess reveal", "1,622; 1,267; 78", "As above", "-"],
 ["Funnel close", "Funnel", "1 in 423 with underline", "It truly is no small feat... 1 in 423.", T, "-", "1 in 423", "-", "-"],
 ["Guide + gates", "Gate 1 + Gate 2", "LEGOtron, companion picker, two gates", "Are there elements that increase the likelihood? Choose a companion. Every hunch gets tested at both gates: the crowd, then Lego Review.", TT, "Pick a companion", "-", "Guide + start + gates to 1 screen", "-"],
 ["Hunch 3", "H3 · guess", "Stopwatch, empty columns", "Pace predicts the outcome. Guess: of ideas with 100 supporters in a day, how many reached 1,000?", T + " + " + NEW, "Slider guess", "-", "New", "-"],
 ["Hunch 3", "H3 · both gates", "94.7 vs 0.9 columns + 180 vs 159 days", "Fast starters reach 1,000 94.7% of the time; slow starters 0.9%. At review, speed stops mattering.", NEW, "Guess reveal", "94.7%; 0.9%; 180 vs 159", "8 steps to 2 screens", "-"],
 ["Hunch 1", "H1 · both gates", "Split panel", "A famous name helps the crowd (1.55x) but not the reviewers (7.6% vs 7.5%).", NEW, "Drawer: step by step", "1.55x; 7.6% vs 7.5%", "6 steps to 1", "-"],
 ["Hunch 2", "H2 · both gates", "Share bars", "Screen & media grows at every stage, yet no subject differs at review.", NEW, "Drawer", "29.5 > 46.6 > 52.6", "7 steps to 1", "-"],
 ["Hunch 4", "H4 · both gates", "Ribbon timeline + split", "The Staff Pick ribbon follows the crowd: median 4 days after 1,000.", NEW, "Tap: What's a Staff Pick?", "4 days; 86%; 1.69", "6 steps to 1", "-"],
 ["Scorecard", "All", "5 x 2 grid + predictability scale", "Five hunches, two gates. The first 10,000 is mostly predictable. The review result isn't. (H5 as a row)", PH, "Tap a row to open its drawer", "0.92; 0.38-0.64", "Scorecard (2.7 screens) + H5 to 1", "-"],
 ["Tester", "Inputs", "Big form: type, subject, days to 100", "Test your own idea", PH, "Interactive form", "-", "Promoted to centrepiece", "Needs the most build time of any screen."],
 ["Tester", "Gate 1 result", "Your three Gate 1 odds as brick bars vs average", "Your odds of reaching 100, 1,000 and 10,000", PH, "Change an input and the bars move live", "3 Gate 1 rates", "New live behaviour", "-"],
 ["Tester", "Gate 2 result", "Coin with the companion", "At review: 7.6%, whatever you built.", PH, "-", "7.6%", "-", "-"],
 ["Tester", "What moves it", "Ranked list of the inputs that shift your odds most", "Starting fast moves your odds most.", NEW, "Tap to apply", "-", "New", "Only uses factors already modelled."],
 ["Right now", "Both gates", "One stud field, gathering + waiting", "Right now: 4,584 gathering, 14 near 10,000, 234 waiting on Lego.", PH, "Drawer: full snapshot", "4,584; 14; 234", "5.3 screens to 1", "-"],
 ["Close", "Both", "Gates recap", "So what do you build? Be fast and find a crowd. At review, no recipe in the data.", PH, "-", "-", "Kept", "-"],
 ["Close", "-", "Detective and companion walk off, share card", "Build what resonates.", PH, "Share your result", "-", "Kept", "-"],
 ["Methods + drawers", "-", "Sources + index of drawers", "Methods & sources. Dig deeper: history, hunches step by step, Effort shows, right now", PH, "Expand", "-", "New drawer index", "-"],
]

def number(rows):
    return [[i + 1] + r for i, r in enumerate(rows)]

wb = Workbook()
hdr_fill = PatternFill("solid", fgColor="F3F3F3")

def board(ws, title, rows):
    ws.append([title])
    ws["A1"].font = Font(bold=True, size=13)
    ws.append(H)
    for c in range(1, len(H) + 1):
        ws.cell(2, c).fill = hdr_fill
        ws.cell(2, c).font = Font(bold=True)
    for r in number(rows):
        ws.append(r)
    for i, w in enumerate(W, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for row in ws.iter_rows(min_row=3):
        for c in row:
            c.alignment = Alignment(wrap_text=True, vertical="top")
    ws.freeze_panes = "B3"

# Overview
ov = wb.active
ov.title = "Overview"
ov.append(["Three lengths compared (screens measured at 1024 x 768, the same size as the benchmarks)"])
ov["A1"].font = Font(bold=True, size=13)
OH = ["Version", "Screens", "Word budget", "Est. read time (min)", "Interactions", "What goes", "What's added", "Main risk"]
ov.append(OH)
for c in range(1, len(OH) + 1):
    ov.cell(2, c).fill = hdr_fill
    ov.cell(2, c).font = Font(bold=True)
ov_rows = [
 ["Current draft", 77.5, 3559, 16, "Companion picker, tester", "-", "-", "About four times the length of the benchmarks."],
 ["Light", len(light), 2400, 11, "Funnel guess, H3 guess, companion, tester", "Funnel pace halved; every section 1-3 screens shorter", "TL;DR, guess first", "Still about twice the benchmarks."],
 ["Medium (recommended)", len(medium), 1500, 7, "Funnel guess, H3 guess, companion, H2 dropdown, tester, drawers", "History folded in; H1/H2/H4 to one screen each; H5 to a scorecard row", "TL;DR, guess first, dig-deeper drawers", "Hunch screens get dense: each needs both gates on one screen."],
 ["Bold", len(bold), 1000, 5, "Two entry paths, live tester, drawers", "Intro + history to drawers; story built around the tester", "Tester as centrepiece, live odds", "Most of Tina's intro copy moves to drawers; most new build."],
]
for r in ov_rows:
    ov.append(r)
for i, w in enumerate([22, 10, 13, 18, 34, 40, 32, 40], 1):
    ov.column_dimensions[get_column_letter(i)].width = w
for row in ov.iter_rows(min_row=3):
    for c in row:
        c.alignment = Alignment(wrap_text=True, vertical="top")
ov.append([])
ov.append(["Read time = words at ~230 per minute plus about 1-2 minutes for interactions. Word budgets are targets, not counts."])

board(wb.create_sheet("Light"), f"Light: {len(light)} screens, one row per screen", light)
board(wb.create_sheet("Medium"), f"Medium (recommended): {len(medium)} screens, one row per screen", medium)
board(wb.create_sheet("Bold"), f"Bold: {len(bold)} screens, one row per screen", bold)

# Benchmarks
bm = wb.create_sheet("Benchmarks")
bm.append(["Benchmark stories (measured in a browser at 1024 x 768)"])
bm["A1"].font = Font(bold=True, size=13)
BH = ["Story", "Screens", "Words", "Read time (min)", "Format", "How it opens", "Interactivity", "Lesson for LEGO Ideas", "Link"]
bm.append(BH)
for c in range(1, len(BH) + 1):
    bm.cell(2, c).fill = hdr_fill
    bm.cell(2, c).font = Font(bold=True)
bm_rows = [
 ["This Modern Career", 16.7, 1346, "10 (stated)", "Long scroll with some sticky graphics; menu: Top / Simulation / Analysis / Conclusions", "A SCROLL DOWN cue, then straight into the simulation", "Career simulation: slider, select, START CAREER button", "Put the interactive early and let the analysis explain it. A section menu helps readers skip.", "https://akimatsushima.github.io/this-modern-career/"],
 ["Benford's Law explainer", 25.4, 1983, "~9 (est.)", "Single long scroll, no sticky visual, ~70 small charts", "Asks the reader to predict leading digits before explaining", "2 selects + chart-type toggle", "Guess first works: the prediction makes the reveal land. Even the longest benchmark is a third of the current draft.", "https://benfords-law-explainer.netlify.app/"],
 ["Dithering, Part 1", 1, 700, "~4 (est.)", "Slideshow: tap or arrow key, about one short paragraph per tap; part 1 of 3", "A single idea per slide from the first tap", "One canvas that changes with each slide", "Splitting into parts is an option: the funnel could be Part 1 on its own.", "https://visualrambling.space/dithering-part-1/"],
 ["Parsons thesis (Dogs with Jobs)", 18.8, 1457, "~7 (est.)", "Setup screen, then scroll", "Asks how many dogs and whether a guide dog comes along", "Slider, draggable timeline, breed buttons, checkbox, select; 117 images", "Closest to the companion idea. Setup choices personalise the story without adding length.", "https://stephhwu.github.io/parsonsthesis-2025/"],
 ["LEGO Ideas: current draft", 77.5, 3559, "~16 (est.)", "Scrollytelling, sticky visuals, 72 scroll steps", "Hero, then a 6-screen intro", "Companion picker, tester at the end", "Around 3-5x the benchmarks; the funnel alone (17.4 screens) is about one whole benchmark story.", "-"],
 ["LEGO Ideas: medium target", len(medium), 1500, "~7 (est.)", "As now, with drawers", "TL;DR, then a guess", "Guesses, companion, tester, drawers", "Lands inside the benchmark range (17-25 screens, 1,300-2,000 words).", "-"],
]
for r in bm_rows:
    bm.append(r)
for i, w in enumerate([28, 10, 10, 15, 36, 34, 34, 46, 40], 1):
    bm.column_dimensions[get_column_letter(i)].width = w
for row in bm.iter_rows(min_row=3):
    for c in row:
        c.alignment = Alignment(wrap_text=True, vertical="top")
bm.append([])
bm.append(["Words are body text only where it could be separated (This Modern Career includes nav and methodology). Read times marked est. are words at ~230 per minute plus interaction time."])

wb.save("/home/claude/storyboard/LEGO_Ideas_storyboards.xlsx")
print(len(light), len(medium), len(bold))
