// Words for "How I did this". Every row is a stand-in for Tina to rewrite.
export const methods = {
  title: { src: 'placeholder', text: 'How I did this' },
  rows: [
    { label: 'Snapshot date', src: 'placeholder', text: 'Figures are a snapshot of the LEGO Ideas site as at 25 October 2026.' },
    { label: 'What is counted', src: 'placeholder', text: '32,979 product ideas. 527 archived pages and challenge entries are left out.' },
    { label: 'Category labels', src: 'new', text: 'My manual human labelling for categorisation covered all 1,228 ideas in the Approved, On Shelves, In Review and Not Approved stages. Labels for expired and still-gathering ideas are trained model estimates, which used 1,888 human-categorised ideas for source training (those 1,228 plus 660 hand-labelled expired and still-gathering ideas). Unfortunately, despite close to 2,000 ideas being human labelled, the volume of ideas that were model categorised still far exceeds the ones with human judgement. Categorisation accuracy could definitely be improved for the gathering support and expired ideas.' },
    { label: 'Methodology', src: 'new', text: [
      '<span class="mm"><b>How the data was collected.</b> The site map gave the full list of product ideas and each one\'s submission date. Listing pages gave supporters, comments, Staff Pick status and stage for the ideas still gathering support or expired. Project pages gave the dates each idea passed 100, 1,000, 5,000 and 10,000 supporters, plus tags and descriptions. Sets on shelves were matched against Brickset.</span>',
      '<span class="mm"><b>How the ideas were sorted.</b> Each idea was labelled Original or 3rd party IP and given one of 25 subjects. The 1,228 ideas that reached review were labelled by hand. The rest were labelled by a model: franchise and keyword rules plus a logistic regression trained on the hand labels, reading titles, descriptions and tags.</span>',
      '<span class="mm"><b>Comparing the two gates fairly.</b> Gate 1 (the crowd) uses a cohort of 6,686 ideas submitted between June 2021 and June 2024, so every idea in it had the same rules and a full support window. Gate 2 (LEGO Review) uses the 1,033 ideas LEGO has decided on, 78 of them approved. Rates come with 95% Wilson confidence intervals.</span>',
      '<span class="mm"><b>Hunch 1 · Pace.</b> Reach rates by how many days each milestone took, and how well speed alone sorts winners from the rest, measured by AUC (0.92 at every step, where 0.5 is a coin flip). At review, approved and rejected ideas were compared on days to 10,000 with a Mann-Whitney test (p = 0.84, no difference).</span>',
      '<span class="mm"><b>Hunch 2 · Famous name.</b> Logistic regression of reaching 1,000 and 10,000 supporters on 3rd party IP, adjusted for submission year (odds ratios 1.44 and 1.61). Approval rates compared with Fisher\'s exact test (7.6% against 7.5%, p = 1.0).</span>',
      '<span class="mm"><b>Hunch 3 · Subject.</b> Each subject group\'s rate of reaching 10,000, indexed to the cohort average with confidence intervals (Screen &amp; media 1.52 times). Shares of the 78 sets come with bootstrap intervals. A chi-square test of subject group against approval found nothing (p = 0.32; some groups are small, so read it loosely).</span>',
      '<span class="mm"><b>Hunch 4 · Staff Pick.</b> Pick dates were lined up against milestone dates to see when picks arrive. The effect on reaching 10,000 was tested after allowing for speed, with a permutation test. Approval odds come from a logistic regression adjusted for era: odds ratio 1.69, 95% interval 1.02 to 2.79, the \'almost nothing to nearly three times\' in the story.</span>',
      '<span class="mm"><b>How predictable is each gate?</b> Logistic regression models scored by AUC. Gate 1: 0.92 from speed alone. Gate 2: 0.38 to 0.64 across every combination tried, from 436 decided ideas with full data, 23 of them approved.</span>',
      '<span class="mm"><b>A note on the tests.</b> About 20 tests were run in total, so p-values near 0.05 are suggestive only. These are patterns, not causes.</span>',
    ].join('') },
    { label: 'Raw data', src: 'new', text: 'Want to see the raw data?<br>Here you go: <a href="https://github.com/CC548-data/The-Lego-Ideas-Study/blob/production/data/workbook/LEGO_Ideas_Classification_Workbook.xlsx" target="_blank" rel="noopener">the LEGO Ideas classification workbook</a> (GitHub).' },
  ],
  sourcesTitle: { src: 'placeholder', text: 'Sources' },
  sources: [
    ['Brickset sets database', 'https://brickset.com/sets'],
    ['LEGO Ideas', 'https://ideas.lego.com'],
    ['Lego Ideas on Wikipedia', 'https://en.wikipedia.org/wiki/Lego_Ideas'],
    ['The Brick Blogger on the October 2024 rule update', 'https://thebrickblogger.com/2024/10/lego-ideas-rules-guidelines-updates/'],
    ['The Brothers Brick on the 2020 surge', 'https://www.brothers-brick.com/2020/09/08/will-the-rules-of-lego-ideas-now-change-with-of-a-large-number-of-projects-achieving-10000-votes-news/'],
    ['LEGO Ideas Product Idea Guidelines (1% of total net sales: chapter 6, "You Did It!")', 'https://ideas.lego.com/guidelines'],
    ['LEGO Ideas blog: "Welcome to LEGO Ideas!" (CUUSOO in 2008, relaunched as LEGO Ideas in 2014)', 'https://ideas.lego.com/blogs/a4ae09b6-0d4c-4307-9da8-3ee9f3d368d6/post/bcaec371-d9ae-4a7e-a68d-0b0a6944d9ad'],
    ['LEGO History: LEGO Ideas (from CUUSOO to LEGO Ideas)', 'https://www.lego.com/history/articles/j-lego-ideas'],
  ],
  disclaimer: { src: 'placeholder', text: 'An independent fan data project by Christina Chen, not affiliated with or endorsed by the LEGO Group.' },
};
