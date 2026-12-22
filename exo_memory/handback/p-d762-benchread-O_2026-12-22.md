VERDICT: GREEN
BRIEF: held

# D762 benchread (pane O): the bench system, what exists and the draft

**The draft is `p-d762-benchread-O_2026-12-22_evidence/draft.md`, one page.** This file is what it rests on. No code was written, nothing deleted.

## The main finding
**The room already made a bench, and nobody found it.** `consonance/tools/mutant-harness.js` was tracked on 2026-09-19 because it lived as "one copy per lap, each edited from the last" (its own header, lines 4-6).
- checked: `node mutants.cjs 2026-09-19` → 75 home-made mutation runners in 55 lap folders, dated 12-02 to 12-22, from seven seats. 0 of them mention `mutant-harness`. I am one of the authors.
- checked: `grep -rn mutant-harness consonance/src-tauri/brief` → no line. Only code and its own tests name it.
- inferred: builders did not reject it, they never knew. I asked nobody. It is also possible that some looked and found it did not fit.
- The count is a floor: it sees only folders still on disk, two levels down, with a name starting `mut`.

So making benches is the easy half. The design spends its effort on being found.

## 1. What the room already has
| thing | what it does for a bench | use it? |
|---|---|---|
| `scratch.js` | scratch root, locks (`withLock`), a delete that looks first (`removeLooked`), holds. All exported (`scratch.js:916`) | yes, as the base; nothing new for these |
| `scratch.js lap` | a record in each lap folder | no. checked: 6 `LAP.json` in 545 folders, after 153 reminder notes since 12-14 (`seal-reminder.jsonl`). No brief names the command. A note after the work did not change what builders do |
| `.build/<letter>` | the app sets it for each seat (`seats.rs:296`, `:513-516`), so nobody has to remember it | yes, copy the idea: one station per seat |
| `mutant-harness.js` | breaks code in a copy and scores the tests | yes, the first bench, widened |
| `mistake-bench.js` | replays one wrong claim from a transcript | leave it; it can get a card later |
| `touched-tests.js` | picks the tests for changed files | leave it; it can get a card later |
| worktree rules, `COMMITTEE.md:69-85` | own worktree, copy live data, never link | unchanged |

## 2. How a builder starts a job
Three D761 fix jobs from today, three seats. checked: `node start.cjs` → `start_out.txt`.

| job | first edit | minutes | tools running | making the worktree | reading source | throwaway scripts, whole job |
|---|---|---|---|---|---|---|
| A fixA | call 66 | 4.8 | 0.8 min | 1 call, 14 s | 53 calls | 8 |
| C fixC | call 34 | 2.7 | 0.7 min | 1 call, 28 s | 24 calls | 17 |
| E fixE | call 45 | 3.5 | 0.6 min | 1 call, 28 s | 34 calls | 7 |

- **Setting up is not where the time goes.** It is one command. Most of the start is reading, and the model working between calls.
- **The repeated work comes later,** in scripts written for one job. "Throwaway scripts" counts calls that write one, by pattern, so read it as about.
- Across the scratch folder: 3,405 scripts in 546 lap folders (`node scripts.cjs` → `scripts_out.txt`). The commonest names are run, check, mutate, probe. Names only: the three lists say what they were for.
- **Limits:** all three are second jobs on code the seat had just audited, so a cold start probably reads longer. A job's thread is kept only until that seat's next one, so older jobs could not be compared.

## 3. The two papers
A helper read the main text of both in full; I then checked every result figure below against the downloaded text. **Not read word for word:** the appendices, except parts of C in the first, and D, I and J in the second; and the charts, which we saw only as captions. So "in full" is true of the main text only.

**arXiv 2601.04748v2**, "When Single-Agent with Skills Replace Multi-Agent Systems and When They Fail" (Li, January 2026).
- Measured: picking one skill's name from a list, two models (GPT-4o and GPT-4o-mini), made-up skills, 3 repeats.
- Above 90% right up to 20 skills, falling steadily past 30, about 20% at 200 (§5.2).
- One look-alike per skill costs 7 to 30%, two cost 17 to 63% (§5.3). The same 20 entries, with look-alikes in place of distinct ones: 18 to 30% worse.
- From 60 entries, grouped lists hold 72 to 85%, flat ones 45 to 63% (§5.5). The groups were built from the look-alikes, so they fit perfectly by design.
- "Merge look-alikes" is its advice (§5.6), not something it tested.

**arXiv 2610.18522v1**, "Lost in Implicit Routing" (Liu, Chen, Zhang, October 2026).
- Measured: 82 real tasks, real skills, three models, three runs each, with 0 to 10,000 unrelated skills added.
- When the agent must think of the skill itself mid-job, it loads 73.6% of the right ones with nothing extra installed, 53.3% with 100 extra, 27.4% with 1,000. Asked to choose as a separate step, it still finds 73.9% at 1,000.
- The failure is loading nothing, not loading the wrong one (Appendix I: a wrong one in 2.32% of runs).
- Success falls less, 51.6% to 38.6%, "because strong agents can sometimes solve around missing skills". So good results do not show that benches are being found.
- A shortlist has a cost: it can drop something needed later (Appendix J).

**Does it hold for folders with cards?** inferred, not shown by either: neither tested folders, set-up scripts or our models. What carries over is the choosing, since a card's line does the job of a skill's description. I take three things: choose as its own step, keep look-alikes apart, group before the list is long. I take no threshold as ours.
**A correction to the librarian's note (14:40):** "holds up to a threshold, then drops" is the paper's own framing, but its text has accuracy sliding from about 30. The 84 to 92 it gives is where accuracy has halved, not where the trouble starts.

## 4. For the second half, and for others
- **For the chair:** the strongest step, a `BENCH:` line in each packet, is the chair's to write and belongs in `BUILDING.md`, which is not in my file list for the second half. Without it the system leans on one line in the builder's core.
- **For the chair:** I would read uses per job beside the new-bench curve. Near none new is also what an unused system looks like.
- **For A (janitor):** the working folders will be `<scratch root>/benches/<name>/<letter>/`.
- I did not open the lists: only B's was on disk, still being written (52 rows). The groups come from them, so the second bench is not chosen.

## Opened, and left
- READ FIRST: the librarian's 14:31 to 14:51 sections; P's "What could go"; the sealed-scratch plan to its §6 table; `research/INDEX.md`. From the index: `page_that_makes_a_seat_look_2026-12-22.md` in full; the opening of `the_retrieval_problem_outside.md` and of `token_plumbing_measured_2026-12-21.md`. Not opened: `p-d761-landing-R`, listed in SOURCES.
- No tests: nothing here is code the room runs. The four small scripts in the evidence folder only read.
- On disk: this worktree, and `C:/consonance-scratch/o-d762-papers` and `o-d762-papers-tool` (about 1.2 MB, the papers' text). Nothing is running.

BASE: C:/consonance-scratch/o-d762-benchread 420e8304967a048b78f617a172bb425fbad9e1f1
NEXT: O build the bench system from draft.md when the three folder lists are handed on
