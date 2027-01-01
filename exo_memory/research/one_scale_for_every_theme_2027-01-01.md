# One scale under every theme: what graphic design says about sizes, and the scale drawn from it (2027-01-01)

**JUDGED BY HIM, 04:16, and turned down:** "it made me realize we had it right in the beginning, except the top right where it says rescan, in the new one that formatting is better". The sources below are as read; the scale I drew from them lost to the first sizing when he saw the two side by side. Do not build it, and do not bring it back for the other themes. Kept: the last key in the bar matches the tabs and stands 16 from the edge.

His, 04:04: "wide lettering and then its close, we just need to unslopify the sizing with real design philosophy of graphic design, we may have some research on hand, but should do new research too". His, 04:05: "what we learn could also affect all themes if we learn how to do it right".

Ours, opened again: `clean_ui_design_sources_2026-11-26.md` (one scale, one factor per look), `ui_unslop_guide_2026-10-27.md` (spacing first; same kind of gap, same size), `ai_slop_ui_survey_2026-10-29.md` (the tell: most sizes within 15% of each other).

## Measured first: the hub at 8f322f8c, 1600 x 900
- Buttons stand in NINE heights: 23, 27, 28, 29, 32, 34, 46, 51 on Drive, and 38 on Content.
- On Drive every word but the two names (18) and DRIVE (24) is 12 px. So size says almost nothing.
- Capitals stand 0.70 to 0.71 of the size in Plex, Barlow Condensed, Bahnschrift and Segoe UI. Michroma's stand 0.75: it looks too big at any size until corrected.

## New sources, each page opened today
- Nielsen Norman Group, https://www.nngroup.com/articles/visual-hierarchy-ux-definition/: "Use no more than 3 sizes — small, medium, and large." "Use no more than 3 contrast variations". Groups come from distance: more between groups, less between a heading and what it heads.
- Windows, https://learn.microsoft.com/en-us/windows/apps/design/style/typography: smallest "14px Semibold, 12px Regular"; the steps 12, 14, 18, 20, 28, 40, 68.
- Windows, https://learn.microsoft.com/windows/apps/design/style/spacing: 8 between buttons, 12 between areas, "16epx between surface and edge text"; caption size for command buttons.
- Butterick, https://practicaltypography.com/letterspacing.html: "Use 5–12% extra space with caps, but not with lowercase".
- Imperavi, https://imperavi.com/books/ui-typography/principles/modular-scale/: one ratio, rounded, and only the steps you need; small sizes may be added for dense screens.
- Smashing on Swiss style, https://www.smashingmagazine.com/2009/07/17/lessons-from-swiss-style-graphic-design/: size contrast gives the entry point and the order of reading. Müller-Brockmann, "Grid and Design Philosophy" (1981), the essay read, not his book: "the will to penetrate to the essentials".
- Cassette insert: the search's own summary of printers' pages, NOT opened: 4 in high, spine 1/2, front 2 1/2 to 2 9/16, flap 1 to 1 1/16, safety margin 1/8.
Could not be opened: Wikipedia's J-card, the Ridge Racer Type 4 and Gran Turismo pieces.

## The scale (mine, drawn from these)
- **Measure 4.** Gaps: 8 within a group, 16 to an edge, 24 inside a big panel.
- **Type:** 12 for keys, labels and small facts; then 14 to read, 20 a name, 28 a page's title and DRIVE; the cassette goes on with 40, 56, 80. From 14 up each is the last times the square root of two, rounded, so it doubles in two steps. A page shows small, medium and large.
- **Keys 32, DRIVE 64**, bar 48, dock 96 (16 + 64 + 16).
- **One lettering for all keys of a theme.** Names and titles carry the theme's display letter; what is read stays in the body letter.
- **One number per theme for its letters** (`size-adjust`): capitals brought to 0.70. Michroma 93.3%.
- **The cassette** on a square of 80: flap 3, spine 1, front 7 wide, 8 high. Height to spine is the real 8 to 1. The front is wider than a real one on purpose, for the car. Margins 24. The name takes the largest of 80, 56, 40 that fits the front's 512: by measured widths with 5% spacing, AUGURY, HANGUL, TALON, GRX and TYPE E take 80, CORSAIR comes to about 515 and so takes 56 with GIGERBON and LIGHTNING, MATRYOSHKA 40.

## What is known and not
- Tried on the hub theme and the new one at 1600 x 900: nothing cut, all in line. NOT tried: the other looks, narrower windows, Media and Settings, the open menus, the builder itself.
- This goes against DESIGN.md section 3 ("density fixed, on purpose") and its 12 / 16 / 18 / 24 steps. His newer word is the reason; the document changes with the build.
- "Start vehicle" became "Start" beside the dial: the wide letters needed the room.
