# Racing AI: levels of difficulty, and cars finding their line among others (web, and where tonight's driver work is kept; librarian, L, 2026-12-28)

Marks: **read** = the page's text or abstract was read by a reader. **seen** = a search's extract only; open it before leaning on it.

## Levels
- **read** Pure's AI, Jimenez: https://www.gamedeveloper.com/design/the-pure-advantage-advanced-racing-game-ai . Rubber banding "is not fair, and that unfairness is easy to spot". A fixed skill range for a level "was usually either too hard or too easy", giving "Lonely racing". Theirs: each AI aims for a point ahead of or behind the player, and its skills (not its raw speed) shift to reach it, within the level's range, for the first 80 % of the race. We do not take that: it still answers to where he is.
- **read** iRacing Adaptive AI: https://www.iracing.com/2025-season-2-new-feature-adaptive-ai/ . Low, Medium, High challenge; "one racer's Low might be another racer's Medium". It does not say how pace is set.
- **read** iRacing, AI racing: https://www.iracing.com/ai-racing/ . A skill range for the field; what a percentage means in lap time is not said.
- **seen** Game AI Pro ch. 38 (abstract; December's reader had the chapter: skill multiplies the grip used in the sums for corner speed and braking): https://www.taylorfrancis.com/books/9780429100277/chapters/10.1201/b16725-48
- **seen** Mi and Gao 2022, adaptive rubber banding: https://content.iospress.com/articles/icga-journal/icg220207 ; rubber banding as a design requirement: https://gamedeveloper.com/design/rubber-banding-as-a-design-requirement
- **seen** players complaining of visible speed scaling: https://steamcommunity.com/app/4078430/discussions/1/594069606514154693/ , https://steamcommunity.com/app/1537830/discussions/0/3833171785698500707
- **seen** Sophy slowing once you lead with Boost off (forum talk): https://www.gtplanet.net/forum/threads/is-sophy-2-0-no-longer-competitive.423856/post-14129844 ; Content Manager's slider gives a range: https://www.gtplanet.net/forum/threads/assetto-corsa-ai.350714
- **Not found:** a study of what players enjoy.

## Among others
- **read (abstract)** Sampling-based planning on three-dimensional race tracks: https://arxiv.org/abs/2403.18643 . The racing line worked out again "from the current vehicle state for a limited spatial horizon"; with others it "can significantly reduce lap times". The nearest thing found to our roads; its full text is worth a reader when the field is built.
- **read (abstract)** Wang, Spica, Schwager: https://msl.stanford.edu/bibliography/wang_game_2020.html . Each answers the others' plans in turn; "blocking, overtaking, nudging or threatening". Four small drones. December's further papers are in the brief under :337.
- **seen** Starlings, Ballerini and others 2008: https://pmc.ncbi.nlm.nih.gov/articles/PMC2234121 . Each bird answers to six or seven neighbours, in flocks of up to 2,600; later writers call the way it was found indirect. Why a pack needs no one to solve it.
- **seen** Sophy's three collision penalties, so that it neither rams nor shies: https://ai.sony/blog/dont-cross-that-line-how-our-ai-agent-learned-sportsmanship . The older address of that page is dead.

## Tonight's driver work, where it is
- All plans, listed: the top of `loop/plan_our_driver_2026-12-27.md`.
- His corner, measured, and the instrument: `loop/his_line_the_road_and_the_foot_2026-12-28.md`; `bench.js use lap-forces`.
- Our driver from its code, the old car against the new, and the engine cut it never got: `loop/our_driver_how_it_works_2026-12-28.md`, with its evidence.
- The sources of the old and new car: `research/t180_v013_against_the_builder_2026-12-25/`.
