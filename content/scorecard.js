// Words for the scorecard section. src: 'tina' = verbatim from the draft, 'placeholder' = stand-in.
// Verdicts are defined once here and read by the section.
export const VERDICTS = {
  yes: { label: 'Helps' },
  no: { label: 'No difference' },
  maybe: { label: 'Unclear' },
};

// Five hunches. g1 / g2 are the Gate 1 and Gate 2 verdicts; `label` overrides the default wording.
export const ROWS = [
  { title: { src: 'tina', text: 'A famous name helps.' }, g1: { state: 'yes' }, g2: { state: 'no' } },
  { title: { src: 'tina', text: 'The subject matters.' }, g1: { state: 'yes' }, g2: { state: 'maybe' } },
  { title: { src: 'tina', text: 'Pace predicts the outcome.' }, g1: { state: 'yes' }, g2: { state: 'no' } },
  { title: { src: 'tina', text: "Lego's own signal." }, g1: { state: 'maybe', label: 'Follows traction' }, g2: { state: 'maybe', label: 'Faint nudge' } },
  { title: { src: 'tina', text: 'Effort shows.' }, g1: { state: 'maybe', label: 'Sign of care' }, g2: { state: 'no' } },
];

export const GATES = { g1: 'Gate 1 · The Crowd', g2: 'Gate 2 · Lego Review' };

export const A = {
  title: { src: 'placeholder', text: 'The scorecard' },
  sub: { src: 'placeholder', text: 'Five hunches, each tested at both gates.' },
  hunch: { src: 'placeholder', text: 'Hunch' },
};

export const B = {
  title: { src: 'placeholder', text: 'How predictable is each gate?' },
  coin: { src: 'placeholder', text: 'coin flip' },
  perfect: { src: 'placeholder', text: 'perfect' },
  axis: { src: 'placeholder', text: 'Prediction score (0.5 is a coin toss, 1.0 is perfect)' },
  cap: { src: 'placeholder', text: "The first 10,000 supporters are mostly predictable. The review result isn't." },
  small: { src: 'placeholder', text: 'Only 23 approvals in that window, a small sample, so hold the Gate 2 range loosely.' },
};

export const C = {
  title: { src: 'placeholder', text: 'Test your own idea' },
  sub: { src: 'placeholder', text: 'Pick a type, a subject and a start. See what each gate has shown.' },
  type: { src: 'placeholder', text: 'Type' },
  subject: { src: 'placeholder', text: 'Subject' },
  days: { src: 'placeholder', text: 'Days to the first 100 supporters' },
  g1: { src: 'placeholder', text: 'Gate 1 · The Crowd' },
  g1rows: [
    { src: 'placeholder', text: 'Ideas of this type that reached 10,000' },
    { src: 'placeholder', text: 'Ideas on this subject that reached 10,000' },
    { src: 'placeholder', text: 'Ideas with this start that reached 1,000' },
  ],
  g1cap: { src: 'placeholder', text: 'Three separate patterns from ideas submitted June 2021 to June 2024. Not a forecast.' },
  unit: { src: 'placeholder', text: 'One stud is 5%.' },
  g2: { src: 'placeholder', text: 'Gate 2 · Lego Review' },
  g2lab: { src: 'placeholder', text: 'of ideas LEGO decided on were approved' },
  // Only the wording changes; the number never does.
  g2lines: [
    { src: 'placeholder', text: 'Nothing you picked changes this.' },
    { src: 'placeholder', text: 'Still the same. Nothing you picked moved it.' },
    { src: 'placeholder', text: 'Pick anything. This gate does not budge.' },
    { src: 'placeholder', text: 'No change here, whatever you choose.' },
  ],
};
