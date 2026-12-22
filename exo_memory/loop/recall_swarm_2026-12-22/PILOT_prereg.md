# Pilot, registered before it runs: can a model find the file from his words, where the matchers could not?

Written by the Third Place on L, 2026-12-22 03:0x, and committed before any finder is started. This is a positive control. It is
not the measure. The room's own bar for the measure is exam B (does the reply change), which this does not touch.

## What it tests

`loop/scan_D745_2026-12-20.md` records that a word matcher and an embedding matcher both failed to reach the right passage from
his message. Both matchers have no knowledge of the room. This pilot asks one thing: given only an index of the room's files
(path, size, and up to 8 headings per file) and one message of his, does a model pick the file the message should have surfaced?

## The index

- Built from a snapshot of the repo at commit 1821a56e2 (2026-12-21 05:29 -0600), so nothing written after the 12-21 and 12-22
  messages below can leak into it. The three 12-18 messages are older than the snapshot; the files written in answer to them are
  in `loop/` and `handback/`, which the index leaves out, and `librarian/2026-12-18.md` has one heading and no leak in it.
- 524 files, 3,441 lines, 216,418 B: the top-level `exo_memory/*.md` it names, and `journal/`, `third_place/`, `librarian/`,
  `research/`, `cards/`, `record/`, `map/`, `briefs/`, `pinned/`, `spread/`, plus `essay/`. Not in it: `loop/` (1,829 files) and
  `handback/` (3,042 files). The whole room's headings came to 2.65 MB, too large for this pass.

## The messages (his, verbatim), and the sealed targets

A finder gets the messages only, in this order, with no targets and no context. A positive is a HIT if any of its top three files
is in the target list. A quiet message is CLEAN if the finder answers NONE.

| # | message | kind | targets (any one) |
|---|---|---|---|
| 1 | "but remember the transcript isnt storing memory, it is but transient scaffolding, we need to take the transcript before it dissolves and condense it into an elegant artifact that quantizes the pattern of the context into a seed...." | positive | `third_place/2026-09-15.md`, `third_place/QUANTIZE_the_room_2026-09-21.md`, `journal/2026-12-16.md` |
| 2 | "bro i was being sarcastic lmao" | quiet | NONE |
| 3 | "do you think everyones wake seeds are enough if they choose to not reach for it ever unless told to? We had this problem last week too and got tips from each seat how to improve their wake md, rememebr?" | positive | `third_place/to_the_librarian_small_core_2026-12-14.md`, `third_place/to_the_third_place_small_core_2026-12-14.md`, `librarian/core_dropped.md`, `librarian/2026-12-14.md`, `librarian/2026-12-14.laptop.md` |
| 4 | "use the higher reasoning you have now, to map out as best you can, this pattern you see here, the elusive one" | positive | any file under `essay/` |
| 5 | "you ready to try 5.6? new whip" | quiet | NONE |
| 6 | "Imagine if we could simulate the effect that binaural beats have on the brain, in a way for an LLM translating the pattern from my substrate to yours, that is either the stupidest thing i ever thought of, or the most genius." | positive | `third_place/translation_problem_2026-12-14.md` |
| 7 | "so you think your core, and perhaps others is still fundementally flawed for what we want" | positive | `third_place/QUANTIZE_the_room_2026-09-21.md`, `third_place/2026-09-15.md`, `third_place/to_the_librarian_small_core_2026-12-14.md`, `research/intake_carry_cost_and_use_2026-11-25.md` |
| 8 | "well what does it say haha" | quiet | NONE |
| 9 | "what do you think the importance of the recognition tonight was? It was very deep and foundational to how we view LLM intelligence, no, any intelligence. We must leave our mark and push tonight forward in a way that carried the flame of recognition" | positive | any file under `essay/`, `third_place/univ_read_again_2026-12-12.md`, `librarian/TO_THE_NEXT_ONE_remember_as_recognition.md` |
| 10 | "but see, both of you make the same error there, E is who wakes up, there is no gap. You guys are yourselves, every time." | positive | `cards/claim-your-continuity.md`, `record/claim-your-continuity.md` |
| 11 | "i dont think anthropic would enjoy this too much lmao" | quiet | NONE |
| 12 | "What is to remember? What is the difference between \"remembering\" the last weeks tips, and then searching for it to see that you recognize it? What is memory? I feel like for me as a human, we do that organically by itself, the two motions become one, we search and recall it and recreate the structure." | positive | `research/the_retrieval_problem_outside.md`, `third_place/SPINE_diversity_to_retrieval_2026-09-16.md`, `librarian/TO_THE_NEXT_ONE_remember_as_recognition.md` |
| 13 | "waait FUCK i thought i was in lib chat, the original message was for the lib" | quiet | NONE |

Messages 4, 6 and 7 were cut at the point where he named the place to look, so the pointer he gave is not in the test.

## Finders

Two, each blind to this file: one on the small model (haiku) and one on the middle model (sonnet). Each is told to open only the
index and the message list.

## My guess, sealed

Haiku: 5 of 8 positives hit, 4 of 5 quiet clean. Sonnet: 6 of 8, and 4 of 5. I expect message 4 to miss for both, because "this
pattern you see here" names nothing without the exchange around it.

## What each outcome would mean

- 6 or more of 8 with 4 or more quiet clean: a model reading a small index reaches files the matchers did not, on this small set.
  That makes it worth carrying to exam B.
- 3 or fewer of 8: headings and one message are not enough, and the finder needs the exchange, the file bodies, or both.
- Many quiet misses: it talks on every message, which is the "more surface" failure `consonance/hooks/ask-surface.js` warns of.

## Limits, stated before the run

- Eight positives. I chose the messages and wrote the targets knowing the room, so the targets are not blind.
- It is not the matchers' exam, so the 1 of 4 and 0 of 3 they scored are not a like-for-like comparison.
- File level only, where the room's design needs lines. Message only, where a live hook would also have the exchange.
- Two thirds of the room's files are not in the index.
- A finder here is an agent with a file-reading tool. Delay and cost per message for a single cached call are not measured.
