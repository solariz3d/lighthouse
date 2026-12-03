# How large teams schedule mutation testing, read against the builder's four rules (2026-12-03, L)

Filed by the librarian. **This is a reader subagent's report (Opus 5.5, web only), not the librarian's own reading.** Its quotes came
through a fetch tool that summarises, so treat each as near-verbatim and open the URL before leaning on one. The rules it checks are in
`loop/packet_t180_suite_time_2026-12-03.md` ("Ruled 01:5x"). It answers the read the librarian owed (`librarian/2026-12-03.laptop.md`).

## The answer
- **Rules 1 and 2 match what the sources do.** Google runs mutation analysis on changed code at code review and nowhere else; no source
  runs it at release.
- **Rule 2 has a named gap.** A change to a shared helper or a dependency skips the sets that rely on it. Stryker's own incremental
  mode warns of the same thing.
- **Rule 4 (retire the weekly run after five clean releases) has no support, and its count cannot see that gap,** because it is
  defined by the same direct-touch rule. inferred by the reader; the librarian has not yet checked it against rule 4's wording.
- **Nothing in the sources covers a control step timing out,** which is why 3 of the last 5 weekly runs failed.

## 1. When the analysis runs
- Google: on changed code at code review only. READ, https://ar5iv.labs.arxiv.org/html/2102.11378 : "mutating only *changed code*
  during code review, rather than the entire code base".
- Google rejects whole-repository runs: "it is impossible to compute the full score after each commit", and calls re-computing "in any
  fixed time period (e.g., daily or weekly)" costly. READ, same URL, §2.
- The tool has no whole-project mode: "does not offer manual invocations or project-level analyses". READ,
  https://ar5iv.labs.arxiv.org/html/2103.07189
- The 2018 abstract: it runs on "all code changes they author or review". READ, abstract only,
  https://research.google/pubs/state-of-mutation-testing-at-google/
- Facebook samples "100 diffs … at random" per day and runs them "outside of peak hours". READ,
  https://ar5iv.labs.arxiv.org/html/2010.13464
- No source describes a release-time run. READ, by absence in all four.

## 2. How they cut cost (READ, 2102.11378 unless noted)
- Only lines both changed and covered get mutants. Mutants are suppressed in uninteresting ("arid") nodes. "only a single mutant in a
  line is ever produced". Operators are ranked by past usefulness. Reported mutants are capped at "7 times the number of total files".
- The median number of generated mutants fell from 820 to 7.
- Stryker's incremental mode reuses earlier results and "only runs mutation testing on the changed code". READ,
  https://stryker-mutator.io/docs/stryker-js/incremental/

## 3. Evidence of value, and of waste
- Value: 82% of surfaced mutants that got feedback were rated productive (2102.11378 §5.1). Of 1,502 high-priority bugs, 1,043 (70%)
  had a coupled mutant in the change that introduced them, a retrospective estimate (2103.07189). Developers exposed longer "write
  more tests" (2103.07189).
- Waste: at first 85% of reported mutants were judged unproductive (2102.11378 §1). Only about 3% of surfaced mutants got any
  feedback (66,798 of 2,110,489). Facebook found "no relationship between the introduction of a small mutation and its explicit need
  to be tested" (2010.13464).

## 4. The four rules
- **R1, no mutation sets in the release suite: AGREE, by practice.** inferred: the builder's sets are fixed bugs chosen on purpose, so
  they behave more like a regression gate than like generated mutants, and the finding may not transfer whole.
- **R2, a change runs only the sets whose own files it touches: AGREE in principle.** Stryker gives the matching weakness (READ): it
  "will not detect any changes you've made in files other than mutated files and test files" and "Any other changes to your
  environment are not detected." inferred: a change to a shared helper would skip the sets that rely on it.
- **R3, a weekly full run off the critical path: PARTLY DISAGREE.** Google calls periodic whole re-computation costly (READ). inferred:
  5,460 s is nothing like Google's scale, so the cost argument may not carry; the weekly run is the backstop for R2's gap.
- **R4, retire the weekly run after five clean releases: NOTHING in any source.** inferred: R4's count is defined by the same
  direct-touch rule as R2, so it can read clean while the gap stays open.

## 5. Flaky or timing-out runs
- Google suppresses mutants in "time-related operations (e.g., setting deadlines, timeouts, exponential backoff…)" (READ, 2102.11378).
- Facebook "disregard[s] failing test results from other parts of the system" (READ, 2010.13464).
- inferred: a weekly run that fails on a control's time cap says nothing about escaped bugs. "The harness failed" needs to be told
  apart from "a bug escaped".

## What does not transfer
All four papers study generated mutants shown to a human reviewer. The builder's 1,380 planted bugs are hand-written, fixed, and
checked by machine. The "productive" and "waste" figures measure how developers react, so they are not evidence about these sets.

## Not read
- The Google 2018 ICSE-SEIP full text (abstract only). The Zalando study. PIT's history feature. The second half of the TSE 2021
  paper's HTML was scanned only for flaky tests, timeouts and limits.
