# Analytics

- **GTM container:** GTM-MT9BRP2C (snippet in `index.html` head + noscript after `<body>`)
- **GA4 measurement ID:** G-S0VWKLBTBF (set inside GTM, not in the page)
- **Microsoft Clarity:** project zm4s6wpq3p, loaded through GTM (Custom HTML tag in the import file)
- **Events:** `src/ui/track.js` pushes `lis_*` events to the dataLayer and to Clarity (event + tags). It only listens
  to what the page already does, so it is also pasted as a script at the end of the `gh-pages` snapshot.

| Event | Parameters |
|---|---|
| lis_section_view | section, section_index, sections_total |
| lis_funnel_guess | guess, guess_bucket |
| lis_companion_pick | companion |
| lis_fanshop_lookup | franchise, via |
| lis_predict_factor_tap | factor |
| lis_story_complete | |
| lis_replay_click | |
| lis_legotron_open / _close / _randomise | |
| lis_legotron_run | idea_type, staff_pick |
| lis_scorecard_row_open | row |
| lis_outbound_click | link_url, link_domain, link_text |

`GTM-MT9BRP2C_lego-ideas-study_import.json` is a GTM container import: a Google tag (GA4), one GA4 event tag that
sends every `lis_*` event under its clean name (prefix stripped) with all parameters, the Microsoft Clarity tag,
the regex trigger, and the Data Layer Variables. Import via Admin > Import Container > Merge.
