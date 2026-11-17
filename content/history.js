// Copy for the `history` section. All placeholder, for Tina to rewrite.
// Rule-change dates are editorial facts from the draft; all counts come from data/stats_pack at runtime.
export const history = {
  kicker: { src: 'placeholder', text: 'The top of the funnel' },
  title: { src: 'placeholder', text: 'A funnel that keeps getting wider' },
  steady: { src: 'placeholder', text: '2014 to 2019: roughly 140 to 160 new ideas a month. Each point is one month.' },
  rulesKicker: { src: 'placeholder', text: 'Rules tighten' },
  rulesTitle: { src: 'placeholder', text: 'Four rule changes in three years.' },
  rulesCap: { src: 'placeholder', text: 'The flow barely moved.' },
  y2020Kicker: { src: 'placeholder', text: '2020' },
  y2020Num: { src: 'placeholder', text: '3,436' },
  y2020Small: { src: 'placeholder', text: 'ideas in 2020, against 1,790 in 2019' },
  y2020Cap: { src: 'placeholder', text: 'April, May and June alone: 444, 439 and 426.' },
  capKicker: { src: 'placeholder', text: 'September 2024' },
  capNum: { src: 'placeholder', text: '275' },
  capSmall: { src: 'placeholder', text: 'a month since Oct 2024, against 197 a month for 2022 to Sep 2024' },
  capCap: { src: 'placeholder', text: 'The piece cap rose from 3,000 to 5,000.' },
  nowKicker: { src: 'placeholder', text: '2026 so far' },
  nowNum: { src: 'placeholder', text: '337' },
  nowSmall: { src: 'placeholder', text: 'ideas a month, Jan to Sep 2026' },
  nowCap: { src: 'placeholder', text: 'Higher than the lockdown year, which averaged 286 a month.' },
  close: { src: 'placeholder', text: 'The top of the funnel is wider than ever.' },
  // short on-chart labels and fuller tooltip text, keyed by month
  // Rule changes. `colour` is shared by the brick flag on the chart and the one-liner in the text.
  flags: [
    { month: '2014-04', colour: 'var(--blue)', label: 'Apr 2014 · CUUSOO renamed', tip: 'Apr 2014: CUUSOO becomes LEGO Ideas', when: 'Apr 2014', line: 'CUUSOO becomes LEGO Ideas, with one year to collect 10,000 supporters.' },
    { month: '2016-06', colour: 'var(--green)', label: 'Jun 2016 · 3,000-piece cap', tip: 'Jun 2016: 3,000-piece cap', when: 'Jun 2016', line: 'Ideas are capped at 3,000 pieces.' },
    { month: '2016-09', colour: 'var(--orange)', label: 'Sep 2016 · 60-day rule', tip: 'Sep 2016: 60-day rule', when: 'Sep 2016', line: '60 days to reach 100 supporters, then 365 days for the rest.' },
    { month: '2017-04', colour: 'var(--yellow)', dark: 50, label: 'Apr 2017 · no repeat licences', tip: 'Apr 2017: no new projects on licences LEGO already makes', when: 'Apr 2017', line: 'No new projects on licences LEGO already produces.' },
    { month: '2024-09', colour: 'var(--ink-2)', dark: 100, label: 'Sep 2024 · cap to 5,000', tip: 'Sep 2024: cap raised to 5,000 pieces', late: true, when: 'Sep 2024', line: 'The cap rises from 3,000 to 5,000 pieces, with a 200-piece minimum.' },
  ],

  note2020: { src: 'placeholder', text: 'Apr, May, Jun 2020' },
  avgKey: { src: 'placeholder', text: 'Red line: average ideas a month over each three calendar years (2011 to 2013, 2014 to 2016 and so on). 2026 covers January to September only.' },
};
