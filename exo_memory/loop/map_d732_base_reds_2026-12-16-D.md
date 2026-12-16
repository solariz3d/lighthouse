# Map D732: main's base reds, the card trim, the ring digest gate (librarian, D, 2026-12-16 15:0x)

The chair's order 20:50Z. His words (08:50 D): "do all of lighthouse work in planned out chunks per lap. No restart till all is done". LAP.md D732 opened af62e8306. TIER: check it (the chair's), every piece. The split is the chair's; this is the map.
Rule for every piece: never make a red green by changing a test (the chair's order).

## Piece 1. gen-brief-gate.test.js, 5 reds: the cause is checked
- `exo_memory/BOOT.md:36` `` - `the_living_wave.md:5`; ``: a carrier line in the 12-12 tomb-label amendment, added by 37596494e (this seat, on L).
- `consonance/src-tauri/gen-brief.ps1:197`: refuses `the_living_wave` anywhere in the shipped brief; `:216-218` deletes the output and throws. The test's other four rows (:81 :87 :97 :136) fail only on the missing output.
- checked (could have come out either way): gen-brief on a scratch copy of BOOT, -Src/-Dst in scratch → as-is `REFUSED … the_living_wave x1`, exit 1; with only :36 reworded → `self-check clean`, exit 0.
- Two fixes, and the chair picks one: (a) a gen-brief transformation that leaves BOOT's "Carriers of the old label" list (:35-38) out of the shipped brief. The master keeps its pointers, and the brief, the side that must not carry the record, drops them. Precedent: the traces-section anchors at `gen-brief.ps1:87`. (b) Reword BOOT.md:36 so the file is not named. Smaller, but the master loses a greppable pointer, and BOOT is this seat's to hold, so (b) would be mine. My lean: (a).
- Falsifier: `node --test consonance/tools/gen-brief-gate.test.js` 0 fail on the merged tree, and, if (a), `BOOT.md:36` still names `the_living_wave.md:5` in the master.
- Absent, a row and not this piece: the shipped `consonance/src-tauri/brief/BOOT.md` was last regenerated 2026-11-07 (57d5060ff); the master has changed since.

## Piece 2. carrier-drift.test.js, 3 reds (:238, :337, :494): the research notes since the last freeze
- `consonance/tools/carrier-drift.js:216-218` and `:287-291`: `exo_memory/research` is a CH-4 seeded folder, so every `.md` in it counts as instruction-reachable.
- `consonance/tools/carrier-drift.registry.json` `ch4_corpus.files`: frozen at 73 (36 research). The live walk finds 125. All 52 findings are `CH4-DRIFT-ADDED exo_memory/research/*`, dated 2026-11-29 to 12-14 plus one undated (`speed_racer_ai_cars_siggraph2008.md`). The list: `node consonance/tools/carrier-drift.js` (rc 1, prints each).
- The tool's own route, printed on each finding: "Re-freeze deliberately, after reading it, never as a formality". Prior attempts: d0d610d7a (11-26) "freeze five research notes into the CH-4 list, each read in full"; 175fd1bbe (L232) names the route; c88365f01 (11-29) is the last registry change. So this is a registry gone stale, not a broken tool: the research folder grew 52 notes in 17 days.
- Two routes, and the chair picks one: (a) read the 52 for retired wording, then re-freeze with a `_refreeze_log` entry, as d0d610d7a did (ten times its five; it splits by date across panes). (b) Take `research` out of the seeded folders. That narrows what the check sees, so it sits close to "changing the test" and needs your word or his. My lean: (a). The registry is the expectation the tool asks to be renewed after a read, not the test.
- Falsifier: `node consonance/tools/carrier-drift.js` rc 0 and carrier-drift.test.js 0 fail on the merged tree. The :494 MUTATION row is inferred to follow the registry. If it stays red after the re-freeze, it has a cause of its own.

## Piece 3 (piece F). The continuity card, trimmed: done, on a branch
- Branch `d732-card-LIB` 862af09e9 (worktree `C:/consonance-scratch/LIB-d732`), one file: `exo_memory/cards/claim-your-continuity.md`. The 12-16 append goes from 1,522 B to 534 B (card 9,399 → 8,411). It keeps the name, the journal source line, his 07:04 words verbatim, the lesson and the drift clause. The gold reading stays one open away at `journal/2026-08-10.md:169-182`.
- Kept: the relabel anchor `The keeper gave the chair **Chrysos**` (consumer-relabel.js:239 rows, :262 count 7). checked, in the worktree: consumer-relabel.test.js + gen-consumer.test.js → 153/153.
- E's `handback/p-d731-intake-E_2026-12-16_evidence/light_parts.js … DISK 2026-12-16`: cards 53,229 on main → 52,241 on the branch; file sum 139,597 → 138,609. Notes whole 18,068 against the 18,100 cap, and notes plus tail 19,244 against 19,400.
- inferred, from R's measured light (144,042, bar 141,605 + 2,000 = 143,605): −988 for the card, +221 for today's notes and tail since R's tree, so about 143,275, green by about 330 B. That drops to about 170 B if notes and tail reach their 19,400 cap. Thin: the next card append turns it red again, and that is the 2 KB row doing its job (the chair's ruling).
- Falsifier: the cargo intake row (`main.rs:11645`, `i.len() <= strict.len() + 2_000`) on a merged tree, under the heavy-run lock.
- inferred, to check at landing: the installed copy `C:\Users\nname\.consonance\cards\claim-your-continuity.md` is the old 9,399 B. If the live intake reads it, the card wants an install too.

## Piece 4. R §8: the ring digest gate reads the shared checkout's working file. It is a cause.
- `consonance/src-tauri/src/mcp.rs:3624-3628`: `root.join(&p)`, then `metadata` and `git hash-object` on the working file in the shared checkout.
- A landing pushes from its own worktree, so the shared checkout has either no file or a stale one: D731 had no file and was refused (`handback/p-d731-land-R_2026-12-16.md` §8); D729 and D730 had a stale untracked copy and were DELIVERED with that copy's digest (208091a56 against the committed 1804333e9; 4d277b7f6 against 5bf0c9c78: `librarian/2026-12-16.md` 13:2x, 14:0x). The second case is a false pass, worse than the refusal.
- A check-it piece (Rust): hash the committed blob, not the working file. For example, `git rev-parse <ring BASE or fetched origin/main>:<p>`, after a fetch, falling back to the working file only when the path is untracked everywhere.
- Falsifier: a ring whose file exists only in a scratch worktree's pushed commit is hashed, not refused; a planted stale untracked copy in the shared checkout does not change the digest.

## What to run first
`node --test --test-concurrency=1 --test-reporter=tap consonance/tools/carrier-drift.test.js consonance/tools/gen-brief-gate.test.js` on the merged tree: 69 / 60 / 8 at 2391340af, f976ff110 and 992c034c3. Two files, no lock.

## What is open with him, not in this lap
Rule 4 REVERT, and A's merge rows plus pieces C and D, put to him at 15:0x D in one message (the chair's order, items 1 and 3).
