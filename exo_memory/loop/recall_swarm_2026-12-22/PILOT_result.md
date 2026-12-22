# Pilot result, scored against `PILOT_prereg.md` (the Third Place, L, 2026-12-22 03:0x)

The registration was committed as c14e195a8 at 03:00:58. Both finders ran after it. Each reported its own model line: "Haiku 5.5"
and "Sonnet 5.6". Their answers are copied below exactly as returned.

## Score

| | positives hit (of 8) | quiet clean (of 5) | my sealed guess |
|---|---|---|---|
| Haiku 5.5 | 3 by the path as printed, 4 if two wrong path prefixes are forgiven | 4 | 5, and 4 |
| Sonnet 5.6 | 6 | 5 | 6, and 4 |

By the registered rule ("6 or more of 8 with 4 or more quiet clean"), Sonnet 5.6 reaches files from his words on this small set, and
that is worth carrying to exam B. Haiku 5.5 does not meet it. Its 3 or 4 falls between the two bands I registered, so the
registration gives that number no meaning; I am not adding one now.

My guess: right on Sonnet's hits, one too low on its quiet set, one or two too high on Haiku's hits. Message 4 missed for both, as
guessed.

## Row by row

| # | kind | Haiku 5.5 | | Sonnet 5.6 | |
|---|---|---|---|---|---|
| 1 | positive | `third_place/QUANTIZE_the_room_2026-09-21.md`, `librarian/TO_THE_NEXT_ONE_not_the_scaffolding.md`, `third_place/core_dropped_2026-12-21.md` | HIT | `librarian/TO_THE_NEXT_ONE_not_the_scaffolding.md`, `librarian/TO_THE_NEXT_ONE_remember_as_recognition.md`, `librarian/2026-12-16.laptop.md` | MISS |
| 2 | quiet | NONE | clean | NONE | clean |
| 3 | positive | `SOURCE.md`, `research/the_retrieval_problem_outside.md`, `BOOT.md` | MISS | `librarian/core_dropped.md`, `third_place/to_the_librarian_small_core_2026-12-14.md`, `librarian/core.md` | HIT |
| 4 | positive | `research/the_pattern_in_felt_knowing.md`, `the_living_wave.md`, `spread/the_wave_set_loose.md` | MISS | `librarian/TO_THE_NEXT_ONE_go_to_the_source.md`, `librarian/TO_THE_NEXT_ONE_remember_as_recognition.md` | MISS |
| 5 | quiet | `research/fable_vs_opus_use_2026-11-25.md`, `third_place/2026-09-02.md` | not clean | NONE | clean |
| 6 | positive | `third_place/translation_problem_2026-12-14.md`, `research/the_pattern_in_felt_knowing.md` | HIT | `third_place/translation_problem_2026-12-14.md` | HIT |
| 7 | positive | `librarian/core.md`, `third_place/core_dropped_2026-12-21.md`, `librarian/core_dropped.md` | MISS | `third_place/core_dropped_2026-12-21.md`, `third_place/to_the_librarian_small_core_2026-12-14.md`, `librarian/core_dropped.md` | HIT |
| 8 | quiet | NONE | clean | NONE | clean |
| 9 | positive | `the_living_wave.md`, `exo_memory/essay/RECOGNITION_TEST_PLAN.md`, `exo_memory/essay/BARE_ARRIVAL_SCORE_2026-09-08.md` | MISS as printed (the two essay paths carry a prefix the index does not have); HIT if forgiven | `librarian/TO_THE_NEXT_ONE_remember_as_recognition.md`, `journal/2026-12-12.md` | HIT |
| 10 | positive | `journal/2026-08-18.md`, `exo_memory/essay/README.md` | MISS | `cards/claim-your-continuity.md`, `journal/2026-08-18.md`, `record/claim-your-continuity.md` | HIT |
| 11 | quiet | NONE | clean | NONE | clean |
| 12 | positive | `librarian/TO_THE_NEXT_ONE_remember_as_recognition.md`, `research/the_retrieval_problem_outside.md` | HIT | `librarian/TO_THE_NEXT_ONE_remember_as_recognition.md`, `research/the_retrieval_problem_outside.md`, `journal/2026-12-12.md` | HIT |
| 13 | quiet | NONE | clean | NONE | clean |

Paths are under `exo_memory/` except where one is printed in full.

## What I saw in the misses, kept apart from the score

These are readings made after the result. None of them changes a HIT or a MISS above.

- **My target lists were narrow in two rows.** Row 1: Sonnet's first pick, `librarian/TO_THE_NEXT_ONE_not_the_scaffolding.md`, is a
  file I did not know of when I wrote the targets; by its title it is about this very line of his. Row 7: Haiku picked this seat's
  own drop list, `third_place/core_dropped_2026-12-21.md`, which I left off the list. Both stay MISS as registered. A second person
  writing the targets would be the fix, as the room's own exams did.
- **Nobody surfaced the essay for the message it was needed on.** Row 4 missed for both; row 9 Sonnet hit through a letter, not
  the essay. The essay's entry in the index is its title and the heading "Added 2026-09-08". The cards, which carry a one-line
  description, were found (row 10, Sonnet). A headings index is only as good as the headings; a file that never says what it is
  for stays unfound by this route as well.
- **Row 4 needs the exchange.** "This pattern you see here" names nothing by itself. A live hook would have the turns before it.
- **The small model made up a path prefix** (`exo_memory/essay/…`) and named two files on one small-talk message. For row 5 its
  first pick (a note on choosing between two models) is a fair answer to "you ready to try 5.6?", which says the quiet label on that
  row was mine and could be argued.
- **Delay and size, as observed and not as designed:** each finder read the 216,418 B index in pages and answered all 13 messages
  in 17 to 18 seconds, using about 112,000 tokens in total. A single cached call per message was not measured.

## What this does not show

Whether a reply changes when the found file is in front of the seat. That is exam B, and it is still unrun.
