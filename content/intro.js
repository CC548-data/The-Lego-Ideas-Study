// Tina's v1.0 draft, verbatim (docs/draft-source.md lines 149-167). Edit wording here.
// Stage directions in [square brackets] are her working notes; they are kept here but never shown on the page.
export const paras = [
  [
    "Have you ever stood in front of a shelf and wondered who decided that particular thing deserved to exist?"
  ],
  [
    "Over the span of fifty years - presuming a brand survives the test of time - its core product could undergo anywhere between 5 to 25 significant changes. In that time, automotive models would typically have undergone 7-10 major redesigns, fast-moving consumer goods would have weathered 5-7 structural design evolutions and consumer electronics and appliances would have seen more than the other two categories combined, undergoing anywhere between 20-25 core design iterations.",
    "These changes are largely driven by structural technological shifts, aesthetic trends and most importantly the industry the product belongs to. Whilst there is no single universal ‘average number’ that applies to every product, historical industry data agrees unanimously that change is inevitable, especially in a time frame unit in the decades."
  ],
  [
    "But there is one product that has lived through generations of user interaction - literally. The Lego brick.",
    "Since the patenting of its signature ‘stud and tube’ coupling system on January 28 1958 (at 1:58 pm GMT+1 time zone to be precise), nine years into the company manufacturing their very first Lego brick Lego hasn’t updated the design principles behind its product since. 68 years onwards today, a modern Lego set is still compatible with one manufactured in the era of the Cold War."
  ],
  [
    "Since the brand’s first venture into the plastic brick building business in 1949, 23,486 total Lego sets have ever been produced."
  ],
  [
    "Lego’s playability is endless, in the hands of its creators the bounds of what can be built truly is limited by one’s imagination and the number of bricks available at hand. In the Lego universe, fans have created communities and tools to capture, share and even monetise their designs. Lego’s textbook execution of consumer crowd sourcing innovation leveraged this fan philosophy and began as a partnership between Lego Group and Japanese crowdsourcing website CUUSOO (‘<i>kūsō</i>, 空想’). The platform in its first form was very appropriately named to mean ‘daydream’ or ‘fantasy’ as it was a place for fans to submit their creations and seek recognition from fellow enthusiasts on their designs. In 2014, Lego officially rebranded CUUSOO to Lego Ideas, operating as the official ‘fairy god-mother’ to grant every Lego fan’s dream of seeing their idea on shelves worldwide."
  ],
  [
    "Since the inception of CUUSOO in 2008, 15,248 Lego sets have been produced. With 64.9% of all of the sets created in Lego’s history produced during the time fans had their ‘fairy god-mother’ the ultimate question I am seeking to answer is <i>How many Lego creations are truly ‘for the fans, by the fans’?</i>  And with the spoils of 1% of the total NET sales of the product that has been sold promised to every idea officially chosen for production - <i>Can we predict what qualities a production-worthy Lego set possesses?.</i>"
  ],
  [
    "To truly understand the achievement it is to be the proud creator of an on-shelf Lego set we first need to understand how many bricks are in the playset so to speak.  <i>[animation of box of bricks tipped over and across page, box has label of 25 October 2026]</i>",
    "Let’s start with exactly how many fan ideas have been captured since the platform’s inception."
  ]
];

// Labels inside the intro visuals (placeholder).
export const viz = {
  redesigns: { src: 'placeholder', text: 'Major redesigns over fifty years' },
  redesignsKey: { src: 'placeholder', text: 'One slab = one redesign. Dashed slabs show the upper estimate.' },
  cols: ['Cars', 'Packaged goods', 'Electronics', 'The brick'],
  ranges: [[7, 10], [5, 7], [20, 25], [0, 0]], // from the paragraph above
  brick: { src: 'placeholder', text: 'same stud and tube since' },
  stud: { src: 'placeholder', text: 'stud' },
  tube: { src: 'placeholder', text: 'tube' },
  patent: { src: 'placeholder', text: 'US patent 3,005,282, "Toy building brick". Priority 28 January 1958, granted 24 October 1961.' },
  patentSlot: { src: 'placeholder', text: 'Patent drawing goes here. Save sheet 1 as src/assets/patent-us3005282.png' },
  sets: { src: 'placeholder', text: 'sets since 1949' },
  kuso: { src: 'placeholder', text: 'kūsō: daydream' },
  era: { src: 'placeholder', text: 'sets have come out since 2008.' },
  eraKey: { src: 'placeholder', text: 'One stud = 1% of all sets ever made.' },
  box: { src: 'placeholder', text: 'as at' },
};
export const numbers = { setsAllTime: 23486, setsSince2008: 15248, pctSince2008: 64.9, patentYear: 1958, snapshot: '25 October 2026' }; // v1.0 figures (Brickset)
