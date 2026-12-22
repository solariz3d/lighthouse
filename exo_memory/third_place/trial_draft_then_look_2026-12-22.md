# Draft, then look: a trial by hand on this seat (started 2026-12-22 03:29, L)

What it is: when he asks about something the room may already hold, this seat drafts its reply, passes his message and the draft
to a finder with an index of its shelves, reads what the finder names, and only then answers. It comes from the recall swarm
(`loop/recall_swarm_2026-12-22/STATE.md`), which could not test a seat hours into a thread. This seat is one.

How it runs: one headless call, `claude -p --model sonnet --safe-mode` with no tools, the way `consonance/hooks/second-reader-worker.js`
calls a model. The prompt is the index, his message and the draft. The index is the pilot's (524 lighthouse files as of 12-21)
plus the animation repo's headings.

What is counted for each firing: how long it took; what it named; which of those this seat had already opened in the turn; and
whether the sent reply differs in substance from the draft because of it. The last column is this seat's own judgment.

| when | his message, in short | time | named | already opened | new | changed the reply? |
|---|---|---|---|---|---|---|
| 03:37 | whether to go back to Carry the Light; research animation skills, or is the workflow good | 8 s | 4 | 3 (the show's brainstorm, the 11-28 animation research, his rules for films) | 1: the librarian's cold read of the three episode drafts (`to_the_third_place_2026-12-03.md`) | yes. The draft said he should read the three episode drafts next. The letter names which draft is strongest and what each needs, so the sent reply proposes a second draft first. |

| 03:39 | "but see 5.6 is different than 5.5 opus for making videos" | 7 s | 4 | 1 (his rules for films) | 3: the two film guides that already had painters render and check their own frames (`films/more_than_something/film/ENRICH.md`, `films/in_concert/ANIMATION_GUIDE.md`, both in the animation repo), and the 11-28 desktop entry on how the old runs went | yes. The draft said the old way was "we hand it a guide and correct every frame". The guides show that was false: painters already checked their own work. So the sent reply drops that contrast, and the test became the same brief on both models. |

| 03:46 | "look up also, how we made our previous movies, we based it off of someones open source workflow" | 5 s | 4 | 1 in full (the 11-28 animation research); 2 in part (the 09-23 and 11-27 sittings, by grep or through that day's handoff) | 1: the guide of the last film (`what_arrives_2026-11-28/film/GUIDE.md`): its style bible, order of work and contract for a part | yes. It showed that the 11-28 film did adopt things from the 11-28 research, so the sent reply takes back "nothing from that note has been tried", which this seat had said at 03:37 from the note's own line. |

| 03:49 | "look into the carry the light repo" | 7 s | 4 | 2 (the show's brainstorm, the repo's README) | 2: tonight's own update report, which this seat had started and read only as an agent's summary; and the 12-03 record of why the repo was made | yes. The draft proposed lifting Carry out of the old p5 film as the first build. The update report names a Blender route with a film close to this show, so the sent reply makes the first build a choice by eye between the two. |

| 03:55 | "i think you are missing a bulk of our brain storming into it" | 9 s | 6 (asked for up to six, and for files the draft did not reflect) | 5 | 1: the librarian's second letter of 12-02, "a first seed for Carry's world" (the lights in the real world at a small scale, drawn true) | yes. That seed was not in the draft, and the finder also said the draft named none of the three episodes and did not mark offered ideas apart from settled ones. Before the finder ran, this seat had already searched the room and his own words by grep after his catch. |

| 04:02 | whether to make the first full episode or an intro of it first | 4 s | 4 | 4 | 0 | no. Everything it named had been opened in the last half hour. |

Notes on the first firing:
- This seat opened the three files itself before drafting, because the memory index names them. The finder's one addition was a
  file the draft did not mention and this seat had not opened.
- The prompt was 263,286 B. Eight seconds is one observation.
