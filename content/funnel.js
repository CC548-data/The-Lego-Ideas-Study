// NOT SHOWN ON THE PAGE since 17 Nov: the funnel section now uses cascade prototype I, which carries its own
// step text (edit it in prototypes/i-cascade-piles.html, then run `node scripts/embed-funnel.mjs`).
// Kept as the record of the longer v1.0 funnel copy.
// Tina's v1.0 funnel copy, verbatim (lines 169-181). The funnel visual itself is being prototyped separately.
export const lines = [
  "Since 2008 fans have submitted an accumulated <b>32,979 ideas.</b>* excludes 527 archived ideas and 45 pages returning as 403 errors.",
  "<b>20,366 submissions</b> (61.8%) reached 100 supporters. <i>[portion of lego bricks from pile sectioned out]</i>",
  "From here on the numbers drop sharply, only <b>6,044 ideas</b> (28.7% of the 100 supporter cohort, or 18.3% of the total pool submitted) reach the next milestone of 1,000 supporters <i>[portion of lego bricks from pile sectioned out]</i>",
  "As the supporter count bar rises, only <b>1,622</b> of all ideas submitted have ever rallied the support of 5000 Lego fans. Bringing the % down straight into single digits (26.8% of the previous cohort) of 4.9%. <i>[portion of lego bricks from pile sectioned out]</i>",
  "Once a submission reaches this stage, we begin to see the aggressive elimination of Lego ideas start to lull. Of the 1,622 ideas that have ever reached the 5,000 support milestone, 78.1% of them (1,267 ideas) make it to the 10k creator club, accounting for 3.8% of total submissions that make it before the Lego team for human review. <i>[portion of lego bricks from pile sectioned out]</i>",
  "Unfortunately, this final gate is the toughest one to cross, with 93.8% of the submissions that make it to the 10k club being ‘Not Approved’, leaving just <b>78</b> ideas (67 already on shelves/produced and later archived and 11 approved but pending production release) to have ever crossed the finish line and realise every Lego creator’s dream.  And though we do still have 234 of those 1,267 ideas in the Review stage, at present only 0.24% of all Lego Ideas submitted have ever made it to become part of Lego’s produced set collection. <i>[portion of lego bricks from pile sectioned out, leaving the final one]</i>",
  "It truly is no small feat to transform from a Lego Idea to an on-shelf Lego Set."
];
// Index of the line with a number to check: '93.8% ... Not Approved' (955 of 1,267 = 75.4% not approved; 234 still waiting).
export const flagIndex = 5;
export const slot = { src: 'placeholder', text: 'Funnel visual goes here (cascade prototype in progress).' };
