## §web: the web pass (B)

**What the T-180 community says makes a good track, against the corpus.** The short answer: very little is written down where a fetch can reach it. What is written agrees with the corpus on every point it can be held against. Three things the community names cannot be held against it: banking set against the car's speed, held corners for boosting, and fitting the track's scale to the car's speed.

### What was searched, and what could be read

- **16 web searches**, for the car mod, its tracks, Reddit, Discord, YouTube, the press, and the film's tracks.
- **Pages read whole (10):**
  - the car mod's wiki, 3 pages;
  - its repository README and release notes;
  - its issue tracker, through `gh api`: 7 issues, of which only issue 4 is about tracks. A keyword filter matched 3, but issues 2 and 3 are a boost dial and a steering rewrite, which match only on "corner";
  - 2 track pages and a search page on a mod mirror;
  - one press article.
- **Pages that loaded with no text (5):** five YouTube videos came back as page chrome only. Their descriptions and comments were not read.
- **Pages refused (9):**
  - every overtake.gg page tried (HTTP 403): the track's download page, its history, and three forum threads (two on loops and local gravity, one on a ride-style test track);
  - gtplanet (403);
  - assettocorsamods.io (403, 2 pages);
  - the Patreon post for track W3 (403).

  Three more overtake.gg URLs were skipped once the site refused. The site refuses automated fetches, so a retry would fail the same way.
- **Reddit:** 2 searches found no T-180 thread.
- **Discord:** the project's server is invite-only and was not joined. The track page W1 says its banking iterations were "previously only available on the project's Discord server". Most of the community's talk about tracks is likely there.
- **The word "buns":** no page read uses it. No page read lists what makes a track bad either. The nearest are the complaints in S1 and S6.
- **The car's manual** (v0.12.0, "includes beginner and advanced driving tips ... and setup tips") ships inside the car's zip, so it was not downloaded. It may hold track advice; it was not read.

### Labels

Tracks and authors are named by label only.

- **W1:** the car mod author's first track, "a loose recreation of" the film's hometown circuit.
- **W2:** the same author's second, longer track (v0.2.1, scenery unfinished).
- **W3:** a third party's track of the same film circuit, on Patreon. Unread.
- **W4:** a work-in-progress track shown on YouTube. Unread.
- **W5:** a T-180 layout of a famous real circuit, an overtake.gg thread. Unread.
- **the author:** the car mod's author. **the article:** a press piece on jank.cool, 2026-02-04.

Whether W1 and W2 are among the corpus's 16 (or A's track M or N) is not checked. A holds the cards on L, and a join by author in scratch would settle it.

### What the sources say, each against the corpus

Corpus figures are from `src/doc/corpus.json` at builder d713d85d5.
- checked: `git diff d713d85d5 -- src/doc/corpus.json` in the b-l365 worktree printed nothing (identical).
- checked: `node -e` over `classes`, `runs`, `corners` and `transitions` → the figures below.

**S1. A track has to be built to the car's scale. Small tracks fail at T-180 speed.**
- The author's issue tracker, issue 4 (2026-07-15): "Many have complained that the T-180s as implemented in v0.12 are far too quick and therefore far too difficult to drive at the top end of the skill curve. Additionally, the high speed is causing issues with smaller-scale tracks, such as "loop clipping" (tire spring inversion)."
- The release notes, v0.7.0: "Raised collision hull bottom to help prevent bottoming out in loops."
- The release notes, v0.10.0: "Decreased collider height for compatibility with custom physics tracks."
- inferred: W1's own v0.7.1 notes reduced "clipping through loops" and jump-landing clipping through custom physics settings in `surfaces.ini`. This was seen only in a search engine's summary; the page itself refused.
- **Corpus: agrees.** The real layouts are big in every class:
  - width p10 / p50 / p90 is 24-29 / 31-37 / 42-66.5 m, depending on the class;
  - the tight class's radius has p10 50.8 m and p50 101.6 m;
  - the inversion class's radius has p10 291.6 m and p50 819.7 m.
- Caveat, inferred: the corpus radius is each word's own radius, measured along the road. It is not the vertical radius of a loop. No corpus figure is a loop's vertical radius, so "how small is too small" has no corpus number.
- The room's research reaches the same place by arithmetic: "Loops are worst because of where the load puts the car. A flat 3.0 m box on a concave road has its ends below the surface by ℓ²/(2R)" (`research/t180_why_a_car_goes_through_a_road_2026-11-27.md:157`).

**S2. Loops and jumps are features, not the substance. One loop and one jump made a track "challenging but fair".**
- W1's page: "It features one loop and one jump, and is generally regarded to be a challenging but fair layout."
- The release notes:
  - v0.9.0: "significant changes to aero to improve stability during jumps";
  - v0.11.0: "glide path angle adjustments on tracks with jumps".

  Players set the car up for each track's jumps.
- **Corpus: agrees.** Jumps are rare and all have one shape:
  - 19 jumps across 7 of 16 layouts (track A 3, C 7, D long 4, E 1, F 2, H 1, K 1);
  - every jump lands onto a straight (`transitions.jump`: straight 19 of 19);
  - every jump drops: climb p90 −2 m, p50 −14 m;
  - gap p10 / p50 / p90 is 81 / 125 / 205.8 m.

  Inversions appear in 9 of 16 layouts (149 words). So the real layouts add loops and jumps the way W1 does, a few per lap, not as the lap itself.

**S3. Banking is tuned to the car, and corners are built over-banked and under-banked on purpose.**
- W1's page: "I have carefully hand-tuned the banking to match the performance characteristics of the T-180s over several iterations".
- W2's page: "focusing on trickier elements like overbanked and underbanked corners, wide helixes, loops".
- The wiki: active aero is "for control mid-jump or for extra downforce on less banked corners".
- **Corpus: agrees that banking is everywhere, and is silent on over- and under-banking.**
  - Bank p50 is 11.35° on straights, 20.3° on sweeps, 27.5° on turns and 30.6° on tights.
  - Bank p90 is 37-44° in every class but wall-ride and inversion.
  - The corpus holds no speed, so it cannot say whether a corner is banked over or under its speed.
  - This is the one lever the community names as the craft ("hand-tuned ... over several iterations") that the score in §score cannot see.

**S4. Long held corners are where the car is meant to boost.**
- Issue 4: the plan is "to encourage boosting while cornering for extended periods (Spiral and Cup corners at [W1's film circuit], for example)". The bracket is mine: the issue names the circuit.
- W2's page names "wide helixes".
- **Corpus: agrees, with one possible disagreement.**
  - Tight corners turn p10 / p50 / p90 32.4 / 88.3 / 255.5° in total, over 64 / 212 / 618 m (`corners.tight`). Long held corners are real.
  - inferred: a helix of a full turn or more would sit above the tight corners' p90 of 255.5°. Either W2's helixes are outside the corpus's range, or the corpus counts them as wall-ride or inversion runs. This is not checked. A design with a helix should say which.

**S5. The community knows two kinds of track: tight and technical, or long and fast.**
- The release notes, v0.11.0, on Corner Control: "It is most effective on medium-speed tracks like [W1] as it can allow you to take sharp hairpins and other sudden corner entries at a higher velocity."
- W2's page: "It isn't as tight and twisty as [W1]", built "to work on a longer, higher-speed circuit".
- **Corpus: agrees.**
  - A's §layouts puts the 16 in four length groups (2.0-2.5, 7.4-9.2, 19-24 and 31-43 km).
  - The corpus holds hairpins: tight radius p10 is 50.8 m, and tight corners reach a 255.5° total turn at p90.

**S6. Hard is expected. Falling through the world is not.**
- The article: "It turns out it's really difficult to drive a car at over 400km/h in a simulation game". The writer's first laps: "drive slowly around the first corner, crash off the track at the second, and fall through the ground."
- **Corpus: silent.** The corpus records no speed and no failures.
- The room's through-road research names the failure. The article's fall-through is the plainest public description of what would make a track "buns": a newcomer's first lap ends under the road.

**S7. What a released T-180 track carries.**
- W1's page:
  - "It has 35 pit boxes and timing works";
  - "it is not currently possible to record an AI line on a track with inversions ... as the AI candidate file fails to save on game exit".
- W2's page:
  - its AI line crashes the game unless the Custom Shaders Patch option "Use safer approach for AI spline preparation" is on;
  - its licence is CC BY-NC-ND 4.0.
- The article: the Custom Shaders Patch "proved essential to get the track to actually run".
- **Corpus: silent.** It reads roads, not pits, timing or AI lines. These belong to the export, not the score.

**S8. Wall rides: the web is silent, so the corpus is the only evidence.**
- No page read speaks of wall rides as such.
- The corpus has 334 wall-ride words in 10 of 16 layouts, bank p50 79.8°.
- The real layouts reach inversions through wall rides:
  - after a wall-ride run comes an inversion 14.4 % of the time;
  - after a tight, 0.19 %;
  - after a straight, sweep or turn, 0 % (`transitions`).
- An inversion run is followed only by another inversion (69.9 %) or a wall ride (30.1 %).

### Where the web and the corpus disagree

| # | web | corpus | verdict |
|---|---|---|---|
| S4 | "wide helixes" (W2) | tight corners p90 total turn 255.5° | possible disagreement, inferred; a helix of 360° or more is above p90 unless the corpus files it under wall-ride or inversion |
| S3 | over- and under-banking is the craft | no speed, so bank against speed is unscored | the corpus is silent, not contradicted |
| S1 | small scale fails at speed | radius is along the road, so there is no loop-size figure | the corpus is silent on the one figure the complaint is about |

No source read contradicts a corpus percentile.

### Falsifier

This section is wrong if the pages it could not read (the overtake.gg threads and reviews, the project Discord, the car's manual) put something other than fair difficulty at speed first. That could be loop count, jump count or lap length. It is also wrong if they name a failure that is not one of loop clipping, falling through, or a track too small for the car.

### Sources

Each source is cited by URL. The car mod's GitHub URLs carry its author's handle, which the room's privacy rule keeps out of commits, so they are written with `<author>`. The full URLs are in scratch at `C:\consonance-scratch\b-l365-bench\web_sources.txt`.

Read:
- https://github-wiki-see.page/m/<author>/Assetto-T-180/wiki/What-is-a-T%E2%80%90180%3F (the wiki; S3, S2)
- https://github-wiki-see.page/m/<author>/Assetto-T-180/wiki/System-Overview (the jacks, the turbojet)
- https://github.com/<author>/Assetto-T-180 (README)
- https://github.com/<author>/Assetto-T-180/releases (v0.7.0, v0.9.0, v0.10.0, v0.11.0, v0.12.0; S1, S2, S5)
- https://github.com/<author>/Assetto-T-180/issues/4 (read by `gh api repos/<author>/Assetto-T-180/issues?state=all` → 7 issues; issue 4 has 0 comments; discussions are disabled, HTTP 410; S1, S4)
- https://modscloud.net/assetto-corsa/ac-tracks/t-180-test-track-v0-7-2/ (W1, 2026-02-18; S1, S2, S3, S7)
- https://modscloud.net/assetto-corsa/ac-tracks/t-180-nordic-arena-v0-2-1/ (W2, 2026-04-25; S3, S4, S5, S7)
- https://www.jank.cool/modders-have-turned-one-of-racings-most-hardcore-sims-into-a-speed-racer-game/ (the article; S6, S7)

Loaded with no text: https://www.youtube.com/watch?v=Dp6ZYhYF6lw, https://www.youtube.com/watch?v=Y0wc3r1n7hw (W4), https://www.youtube.com/watch?v=euudfYyNsaA, https://www.youtube.com/watch?v=Frn-l4KTNHc, https://www.youtube.com/watch?v=ctkm1Y8OQGc

Refused (403):
- https://www.overtake.gg/downloads/t-180-test-track.77159/
- https://www.overtake.gg/downloads/t-180-test-track.77159/history
- https://www.overtake.gg/threads/upside-down-track.146345/
- https://www.overtake.gg/threads/is-it-possible-to-create-a-track-with-local-gravity.265928/
- the ride-style test track's overtake.gg download page. Its slug trips the room's name grep, so the URL is in the scratch file
- https://www.gtplanet.net/forum/threads/assetto-corsa-pc-mods-general-discussion.307899/page-2045
- https://assettocorsamods.io/tracks/t_180_test_track/
- W3's Patreon post. Its URL is withheld here because its slug carries a track name on the room's never-write list; it is in the scratch file.

Not fetched once the site refused:
- https://www.overtake.gg/threads/t-180-test-track.284042/
- https://www.overtake.gg/threads/t-180-nordschleife-layout.284274/ (W5)
- https://www.overtake.gg/downloads/assetto-t-180.75150/

inferred, from a search summary only: one overtake.gg review of W1, five stars, "Very Good track", 2026-03-14.
