# P carry (after D743 recall)

- Last node: D743 recall, GREEN on its own tests (38 rows, 34 of 34 mutants). The code waits on E's sealed control at 1bf782164 (branch d743-recall-P, worktree `C:/consonance-scratch/p-d743-recall`, blob b1bf670e). Hand-back: `exo_memory/handback/p-d743-recall-P_2026-12-19.md`.
- Recall pass 4 makes two haiku calls per message. The scout sees his message alone and answers NONE/REACH plus words for lane B. The reader picks from 72 passages. If E's control is RED, read the row's `scout` (verdict, n_words) and `reader.answer`, `n_pool_b` first: the row now says why.
- Seen on my own non-exam lines: a scout that may say NONE will say it on views and principles of his. Keep the words independent of the verdict.
- `claude -p` has no temperature or seed flag (2.1.353). The variance is left; the rows keep the answers.
- Mutation harness pattern: `C:/consonance-scratch/p-d743-recall-ev/mutate3.js` (string-replace mutants, restore in finally, caught = test exit status). Size harness: `size.js` there, with a scratch home whose room is the live exo_memory.
- A pinned copy for any model run: `git show <sha>:consonance/hooks/recall.js > <scratch>`, then hash it. The mutation run edits the worktree file while it runs.
- Peak context: `node C:/consonance-scratch/c-d738-floor-ev/peak.js <transcript>`.
- Still on disk from D742: `C:/consonance-scratch/p-d742-recall` (can go at this landing) and `p-d742-recall-ev/moved-from-dot-claude/` (keeper's or Harmonia's call).
- The pre-existing red `mcp::d476_review_c_tests::a_third_place_ring_…` is red by design, not mine.
- When no packet has come: `exo_memory/BOOT.md` and :217.
