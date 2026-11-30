// Copy for the Medium build (storyboard "LEGO Ideas story: storyboards by length", Medium tab, rev 123, 29 Nov 2026).
// src: 'tina' = Tina's words; 'new' = written in the storyboard and approved by Tina; 'placeholder' = still to write.
// Obvious spelling slips fixed on the way in (CUUSOO, competition, insignificant, statistically).
// Bracketed stage directions in the storyboard are NOT copy and are not here.

const T = (text) => ({ src: 'tina', text });
const N = (text) => ({ src: 'new', text });
const P = (text) => ({ src: 'placeholder', text });

// Row 4 · Intro. One paragraph per beat of the sticky visual.
export const intro = {
  heading: N('What this project is about'),
  paras: [
    T('Lego crowd sources ideas from its fans and those that make it to production bring home <b>1%</b> of total net sales for every set sold.<a class="src-ref" href="https://ideas.lego.com/guidelines" target="_blank" rel="noopener" title="LEGO Ideas Product Idea Guidelines, chapter 6, “You Did It!”" aria-label="Source: LEGO Ideas Product Idea Guidelines">source</a>'),
    T('Since the inception of its crowd sourcing platform - CUUSOO in <b>2008</b>, later rebranded to Lego Ideas in <b>2014</b>, <b>32,979 fan ideas</b> have ever been submitted.<a class="src-ref" href="https://ideas.lego.com/blogs/a4ae09b6-0d4c-4307-9da8-3ee9f3d368d6/post/bcaec371-d9ae-4a7e-a68d-0b0a6944d9ad" target="_blank" rel="noopener" title="LEGO Ideas blog: Welcome to LEGO Ideas!" aria-label="Source: LEGO Ideas blog, Welcome to LEGO Ideas">source</a>'),
    T('But how many have ever become officially produced sets?'),
    T('This project analyses all 32k + submissions by category, milestone dates and progression reach as an attempt to predictively model what turns a fan idea into a <span class="goose-mark">golden goose</span>.'),
    T("Spoiler: Variables I identified for meaningful testing contribute to fan community traction but Lego's own go/no-go formula remains undecipherable. So if you're looking for a way to hack the system I can't help you, but if you like fun stats stick around. :)"),
  ],
};

// Row 8 · Rules + guess
export const rules = {
  title: N('The rules of the game.'),
  steps: [
    { text: 'Submit an idea: Keep it between 200 to 5,000 pieces.', when: 'Submit', note: 'Ideas have been capped at 3,000 pieces since June 2016. In September 2024 the cap rose to 5,000, with a 200-piece minimum.' },
    { text: 'Get 100 supporters within 60 days.', when: '60 days', note: 'The 60-day rule came in in September 2016. Before it, every idea started with a full year.' },
    { text: 'Reach 1,000 supporters within the next year.', when: '+365 days', note: 'Reaching 100 supporters buys a further 365 days.' },
    { text: 'Reach 5,000 supporters within six months.', when: '+182 days', note: 'Reaching 1,000 buys 182 more days. The extensions date from 2015.' },
    { text: 'Reach 10,000 supporters within another six months.', when: '+182 days', note: 'Reaching 5,000 buys a second 182 days: 789 days at most from submission to 10,000.' },
  ],
  after: N("Then LEGO's own experts review it, three times a year. If an idea misses its supporter milestone deadline, it expires."),
  house: { title: 'House rules', lines: ['200 to 5,000 pieces', 'No licences LEGO already makes (since April 2017)'] },
  guessTitle: T('Take a guess'),
  guessQ: T('How many of the 32,979 ideas became Lego sets?'),
  lock: 'Lock in my guess',
  skip: 'Skip',
  foot: N('Older ideas ran under older rules: one year to reach 10,000 in 2014, the 60-day rule from 2016, the 5,000-piece cap from September 2024.'),
};

// Rows 9-14 · Funnel (one line per cascade stop, then the 78 stop)
export const funnel = {
  lines: [
    "Here's a brick pile representing the <b>32,979</b>* ideas ever submitted to Lego Ideas.",
    '<b>20,366</b> (61.8%) found 100 supporters.',
    '<b>6,044</b> reached the 1,000 supporter milestone (28.7% of those at 100; 18.3% overall).',
    '<b>1,622</b> gathered a following 5,000 strong (26.8%; 4.9% overall).',
    '<b>1,267</b> unlocked 10,000 creator club status (78.1%; 3.8% overall).',
    "Once Lego's own team took over, these final results came in.<br><br><b>78</b> ideas made it into production.<br><br>Status split: 75.4% not approved, 18.5% still pending judgement.",
  ],
  // the zoom-out stop under the big 0.24%
  whole: T('of the <b>32,979</b> ideas ever submitted have successfully become officially produced sets.'),
  footnote: '*The data for this project was collected up to 25 October 2026. Since then, the total number of ideas submitted has grown to 33,121 (as at 29 November 2026).',
};

// Row 15 · Funnel close (guess result + closing line)
export const funnelClose = {
  // {X} the guess, {Y} percent, {D} higher/lower, {N} times
  title: 'Where your guess landed',
  near: 'Your guess was almost spot on.',
  times: 'Your guess was {N} times the actual result.',
  pct: 'Your guess was {Y}% {D} than the actual result.',
  close: T('It truly is no small feat to transform from a Lego Ideas submission to an on-shelf Lego&nbsp;Set.<br>Fan odds of success are 1&nbsp;in&nbsp;423.'),
  yourGuess: 'Your guess', actual: 'Actual', more: 'keeps going...',
};

// Row 16 · Guide + start (machine produces the companion)
export const guide = {
  paras: [
    T('So the data has spoken, the competition is tough.'),
    T("Now let's go see if there are elements that increase the likelihood of being one of the chosen ones. Pick a companion to come along with you while we go hunt for an answer."),
  ],
  machine: 'LEGOtron 3000',
  // The LEGOtron's companions, by figure. {NAME} in the trail head line is the one the reader got.
  names: { duck: 'Waddles', dog: 'Biscuit', giraffe: 'Stretch', frog: 'Hopper' },
  trailhead: T("Meet {NAME}, your detective partner.<br>Now let's go and test some hunches together."),
};

// Row 17 · Gates
export const gates = {
  kicker: T('How this works'),
  body: T("Every hypothesis we come across gets tested at both gates. Gate 1 is the crowd - the 10k fans you have to rally with your creation. Gate 2 is Lego Review - getting the green light from Lego's own team that turns your idea to a product."),
  g1: 'Gate 1 · The Crowd', g2: 'Gate 2 · Lego Review',
  cards: ['Pace', '3rd Party IP', 'Subject', 'Staff Pick'],
};

// Rows 18-20 · Hunch 1 · Pace (horizontal race)
export const pace = {
  kicker: 'Hunch 1',
  title: T('Does pace predict the outcome?'),
  lead: T('Ideas that start with momentum have a better chance of reaching the finish line.'),
  guessQ: N('Of 10 fast starters (100 supporters within a day), how many make it to 1,000?'),
  choices: ['Fewer than half', 'About half', 'Most'],
  lock: 'Lock in', skip: 'Skip',
  g1: [N('94.7% of ideas that found their first 100 supporters within a day reached the 1,000 supporter milestone.'), N('If it takes you more than two weeks your odds nose-dive to 0.9%.')],
  g2: N('At the official Lego review stage however, initial speed and momentum stops mattering. Both approved and rejected ideas took about the same time to reach 10,000 supporters.'),
  labels: { start: '100 supporters', mid: '1,000 supporters', end: '10,000 supporters', stand: 'LEGO Review', heat1: 'Heat 1 · Day 1 starters', heat2: 'Heat 2 · After two weeks', ghost: 'Your guess', approved: 'Approved', rejected: 'Rejected', days: 'days to 10,000' },
  verdict: ['yes', 'no'],
};

// Row 21 · Hunch 2 · Famous name (VIP line)
export const fame = {
  kicker: 'Hunch 2',
  title: T('Does a famous name help?'),
  paras: [
    T('A famous name helps, obviously.'),
    T('Right?'),
    N("<span class=\"ins-lead\">At the first gate, yes.</span><span class=\"pbreak\"></span>Ideas built on existing IP (a film, a game, a band etc.) reach 10,000 supporters about 1.5 times as often as originals: roughly 9 in 100, against 6."),
    N('At LEGO Review that VIP pass stops working.<span class="pbreak"></span>7.6% of famous-name ideas are approved vs. 7.5% of originals - statistically insignificant differences.'),
    N('So why do ideas based on third-party IP make up 47 of the 78 sets approved for production?<span class="pbreak"></span><span class="reveal-ans">Because more of them make it to the door.</span>'),
  ],
  labels: { famous: '3rd party IP', original: 'Original', door: '10k Creator Club', inside: 'The winning 78 sets' },
  verdict: ['yes', 'no'],
};

// Row 22 · Transition: favourite IP (fan shop)
export const fanshop = {
  q: N("Speaking of famous names... what's your favourite franchise?"),
  reveal: N('{N} fans have pitched a {IP} idea. {K} reached 10,000 supporters. {A} became a set.'),
  revealNone: N('{N} fans have pitched a {IP} idea. {K} reached 10,000 supporters. None became a set.'),
  licence: N("Since April 2017, new ideas on licences LEGO already makes can't be submitted, so most of these are from before then."),
  noMatch: N("No one has pitched that yet. Could be your chance. You're welcome."),
  search: 'Something else?',
  bridge: N('But a name is only one way to sort an idea. What about its actual category?'),
  note: N('How did we sort 32,979 ideas? I trained a model on their titles, descriptions and tags, plus a set of hand-written rules. <a href="#methods-sorting">See how it works.</a>'),
  grid: ['Star Wars', 'Lord of the Rings', 'Disney', 'Batman & DC', 'Zelda', 'Minecraft', 'Studio Ghibli', 'Avatar: The Last Airbender', 'The Simpsons', 'Ghostbusters', 'The Office', 'Doctor Who'],
};

// Row 23 · Hunch 3 · Subject (grid to bars)
export const subject = {
  kicker: 'Hunch 3',
  title: T('Does the subject matter?'),
  paras: [
    N('Every idea was sorted into one of 25 categories.'),
    N('What is everyone\'s favourite thing to build?<br>Towns &amp; Modular Buildings - 15% of all ideas submitted.<br>Then Film &amp; TV (14%).<br>Closely followed by Real-World Vehicles (12%).'),
    N('The shelves tell a different story.<br>Film &amp; TV is 14% of ideas but 27% of produced sets. Animation doubles too, from 7% to 14%. Towns and Vehicles, the crowd\'s favourite things to build, shrink to 8% and 5% respectively.'),
    N("So is LEGO picking favourites?<br>Not really.<br>Screen and media ideas reach 10,000 supporters about 1.5 times as often as the average: the crowd does most of the sorting.<br>At review, no subject group's approval odds stand out from the rest."),
  ],
  foot: N('Subjects for expired ideas are model estimates. <a href="#methods-sorting">How the ideas were sorted.</a>'),
  legends: ['', 'Bar = share of all 32,979 ideas', 'Bar = share of the 78 sets | Faint bar = share of all ideas', 'Bar = share of the 78 sets | Faint bar = share of all ideas'],
  verdict: ['yes', 'no'],
};

// Row 24 · Hunch 4 · Staff Pick (balance scale)
export const staffpick = {
  kicker: 'Hunch 4',
  title: T('Does a Staff Pick tip the scale?'),
  paras: [
    T('Do I smell Lego-tism here?'),
    T('Staff pick gets you a special ribbon, a separate category in filters and a dedicated feature on the homepage.<span class="pbreak"></span>Surely that tips the scale?<span class="ico-scale" aria-hidden="true"></span>'),
    T('Thankfully not, we support all Lego Ideas equally here.<span class="pbreak"></span>Staff pick is simply the cherry on top for ideas already gaining traction.'),
    N('<span class="ins-lead">The ribbon follows the crowd.</span><span class="pbreak"></span>Half of all picks arrive within 4 days of an idea passing 1,000 supporters, and 86% come before 5,000.<span class="pbreak"></span>So when picked ideas go on to reach 10,000 half the time, against 3.6% for the rest, the ribbon is mostly pointing at ideas that were already on their way.'),
    N('<span class="ins-lead">At review it may count for a little.</span><span class="pbreak"></span>Picked ideas had better odds of approval, but with only 78 approvals to go on, the edge could be anywhere from almost nothing to nearly three times the odds.'),
  ],
  whatIs: N('A Staff Pick is a project the LEGO Ideas team chooses to feature on the site\'s homepage. LEGO says picks reward great pictures and presentation as well as the model, that it likes to pick projects with lower support numbers, and that a pick has no impact on the LEGO Review.'),
  perks: ['Ribbon', 'Staff Picks filter', 'Homepage feature'],
  labels: { picked: 'Picked', notPicked: 'Not picked', band: '86% of picks', tag: 'picked after the climb began' },
  verdict: ['maybe', 'maybe'],
};

// Row 25 · Scorecard
export const scorecard = {
  title: N("Everything we've discovered together today."),
  rows: [
    { hunch: 'Does pace predict the outcome?', g1: ['yes', 'Strong'], g2: ['no', 'No difference'], accent: 'var(--green)', target: 'pace',
      summary: N('<span class="ins-lead">Yes at the crowd gate.</span><span class="pbreak"></span>94.7% of ideas with 100 supporters on day one reached 1,000, against 0.9% for ideas that took more than two weeks.<span class="pbreak"></span><span class="ins-lead">No at review.</span><span class="pbreak"></span>Approved and rejected ideas took about the same time to reach 10,000.') },
    { hunch: 'Does a famous name help?', g1: ['yes', '1.5x'], g2: ['no', 'No difference'], accent: 'var(--blue)', target: 'fame',
      summary: N('<span class="ins-lead">Yes at the crowd gate.</span><span class="pbreak"></span>Ideas built on existing IP reach 10,000 about 1.5 times as often as originals.<span class="pbreak"></span><span class="ins-lead">No at review.</span><span class="pbreak"></span>7.6% against 7.5%. Famous names fill 47 of the 78 sets because more of them reach the door.') },
    { hunch: 'Does the subject matter?', g1: ['yes', 'Screen & media 1.5x'], g2: ['no', 'No group stands out'], accent: 'var(--orange)', target: 'subject',
      summary: N('<span class="ins-lead">Yes at the crowd gate.</span><span class="pbreak"></span>Screen and media ideas reach 10,000 about 1.5 times as often as the average.<span class="pbreak"></span><span class="ins-lead">No at review.</span><span class="pbreak"></span>No subject group\'s approval odds stand out. Film &amp; TV is 14% of ideas but 27% of produced sets because the crowd sends more of them through.') },
    { hunch: 'Does a Staff Pick tip the scale?', g1: ['maybe', 'Follows traction'], g2: ['maybe', 'Faint nudge'], accent: 'var(--yellow)', target: 'staffpick',
      summary: N('<span class="ins-lead">It follows the crowd.</span><span class="pbreak"></span>Most picks arrive just after an idea passes 1,000 supporters.<span class="pbreak"></span><span class="ins-lead">At review it may count for a little.</span><span class="pbreak"></span>With only 78 approvals, the range runs from almost nothing to nearly three times the odds.') },
  ],
  g1: 'Gate 1 · The Crowd', g2: 'Gate 2 · Lego Review',
};

// Row 26 · Spot the winner
export const predict = {
  title: N('How predictable is each gate?'),
  paras: [
    N("Here's a test. Take two ideas, one that made it and one that didn't, and see if the data can tell you which is which."),
    N('At the crowd gate, it gets it right 92 times out of 100. Our momentum test alone does almost all of the work.'),
    N('At LEGO Review we threw everything at it: type, subject, year, tags, speed, Staff Picks, comments. The best we managed was 64 in 100. The worst was 38, which is statistically worse than guessing.'),
    N('I mean, even a coin flip would get you about 50 for odds.'),
  ],
  small: N('Based on 436 ideas LEGO decided on, only 23 of them approved, so hold the Gate 2 range loosely.'),
  factors: [['Type, subject, year', 38], ['+ tags and speed', 43], ['+ Staff Pick', 56], ['+ comments', 64]],
};

// Rows 27-28 · LEGOtron 4000 tester
export const machine = {
  title: N('Test your own idea.'),
  lead: N('The LEGOtron 4000 is here. Set the controls for your idea and press Run.'),
  sign: ['LEGOtron', '3000', '4000'],
  controls: { type: 'Famous name / Original', subject: 'Subject', days: 'Days to your first 100 supporters', staff: 'Staff Pick' },
  typeLabels: ['3rd Party IP', 'Original idea'], staffLabels: ['Picked', 'Not picked'],
  run: 'Run', random: 'Randomise', again: 'Try again',
  // how to play, shown as three steps right above the control panel (replaces the old 'Keep scrolling' cue)
  how: [N('<b>Set the controls</b> to match your idea: famous name or original, subject, how fast it found 100 supporters, Staff Pick.'),
    N('<b>Press Run</b>, or Randomise to try a mix you hadn\'t thought of.'),
    N('<b>Read the results</b> to see how ideas like yours did with the crowd and at LEGO Review, based on our findings.')],
  screens: { g1: 'Gate 1 · The Crowd', g2: 'Gate 2 · Lego Review' },
  g1Lines: ['{A}% of {TYPE} ideas reached 10,000.', '{B}% of {SUBJECT} ideas did.', '{C}% of ideas with a {N} start reached 1,000.', '{D}% of {STAFF} ideas reached 10,000.'],
  g1Lead: 'Ideas like yours:',
  g2Line: N('{E}% of {STAFF} ideas LEGO decided on were approved. A Staff Pick nudges this slightly, with a wide margin. Nothing else you set changes it.'),
  g2Rotate: ['Still the same. Nothing you picked moved it.', 'Pick anything. This gate does not budge.', 'No change here, whatever you choose.'],
  small: N('Separate patterns from ideas submitted June 2021 to June 2024. Not a forecast.'),
  companion: T('{NAME} approved'),   // {NAME} = the companion the reader got (guide.names)
};

// Row 32 · The stage
export const stage = {
  marquee: '1 in 423',
  lines: [
    T('So you should always build what resonates with you.'),
    T('Chances are if it moves the Lego lover in you, the community will rally behind you.'),
    T("There is no 'formula' for imagination."),
  ],
};

// Row 33 · Curtains
export const curtains = {
  end: N('The End.'),
  buttons: { again: 'Watch again', methods: 'How I did it', extra: 'Extra findings' },
};
