// Every word on the page lives here. `src` says whose words they are:
//   'tina'        = from the v1.0 draft, verbatim
//   'placeholder' = stand-in (numbers and captions only) for Tina to rewrite
// Placeholder blocks get a dashed outline when draft markers are switched on.
export const hero = {
  title: { src: 'placeholder', text: 'Can you game your way onto the shelf?' },
  sub: { src: 'placeholder', text: '32,979 fan ideas. 78 approved. Four hunches about what gets a LEGO Ideas project made, each tested at both gates.' },
};

export const hypotheses = [
  { n: 1, title: 'A famous name helps.', line: 'Ideas built on existing IP with a following outperform original ones starting from scratch' },
  { n: 2, title: 'The subject matters.', line: 'Some themes find a crowd, and a reviewer, more easily than others.' },
  { n: 3, title: 'Pace predicts the outcome.', line: 'Ideas that start fast keep going.' },
  { n: 4, title: "Lego's own signal.", line: 'A Staff Pick ribbon is a hand on the scale.' },
  { n: 5, title: 'Effort shows.', line: 'More tags and more comments mean a better idea.' },
]; // all five: src 'tina'

export const h1 = {
  gate1Kicker: { src: 'tina', text: 'Gate 1 · The Crowd' },
  gate1Q: { src: 'tina', text: 'Does it change the odds of reaching 10,000 supporters?' },
  gate2Kicker: { src: 'tina', text: 'Gate 2 · Lego Review' },
  gate2Q: { src: 'tina', text: "Once Lego has made a decision, does it change the odds of 'Approved'?" },
  cohort: { src: 'placeholder', text: 'Out of every 100 ideas submitted June 2021 to June 2024.' },
  key1: { src: 'placeholder', text: 'Each stud is one idea in a hundred.' },
  m100: { src: 'placeholder', text: 'reach 100 supporters' },
  m1k: { src: 'placeholder', text: 'reach 1,000' },
  m10k: { src: 'placeholder', text: 'reach 10,000. The gap widens at every step.' },
  ratio: { src: 'placeholder', text: 'Licensed ideas are 1.55 times as likely to reach 10,000.' },
  key2: { src: 'placeholder', text: 'Each stud is one idea LEGO has decided on. Filled studs were approved.' },
  gate2Range: { src: 'placeholder', text: 'Likely range 5.4% to 10.5% for Original and 5.7% to 9.9% for Third-party IP. Worst case for the 26 grey-zone labels: 9.1% against 6.5%.' },
  verdict1: { src: 'placeholder', text: 'Helps. More supporters at every milestone.' },
  verdict2: { src: 'placeholder', text: 'No difference. 7.5% against 7.6%.' },
};
