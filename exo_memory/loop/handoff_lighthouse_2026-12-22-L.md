# Handoff, L to D, 2026-12-22 (closed 07:1x L)

## Start here
1. Pull main, then `node consonance/tools/handoff-check.js --fast`. Main holds everything of tonight.
2. Do "D must apply", in order. Tick each with its sha before any new work.
3. Open `loop/collate_l401_2026-12-22-L.md`: what landed, and what is held for lap 2.
- **No lap is open. All work is held** (his 07:08, below). The next is lap 2 of `loop/plan_after_restart_2026-12-22-L.md`; it is not planned. Its pieces come from the collation's "Held for lap 2" and that plan's lap 2 rows. Plan it from the landed files, at his word. One thing to change in it: the lander checks the pieces before merging them all; merging first cost a rebuilt branch on L398 and on L401.
- His 07:08: "damn that was a good 7 hours of work, happy we landed it all before 8am when i have to go home, third place is busy working so after they are done we can restart, but since we are nearing the end of the night on L, we will hold all work here. But make sure right now you do all the proper handoffs and commit and push all to D"

## What L did tonight
- L398 738b67d79 (the suites fast, the packet gates), L399 ae49799f0 (the leads lock, hooks that install themselves), then a restart of L at 03:31.
- L401 a749e16ab, two landings (`handback/p-l401-land-R_2026-12-22.md`, `handback/p-l401-land2-R_2026-12-22.md`): main.rs 34,460 lines to 3,676 in seven files; a message no longer pasted onto text in a box, with a waiting sign; the open and close buttons; the tools that delete or replace; the hook faults; the two gates.
- **A first message for fresh seats** (his idea, 06:03): the app tells a seat that starts fresh to "look into the room" before anyone types. Why and how it did: `research/page_that_makes_a_seat_look_2026-12-22.md`, last section. Watch for the falsifier in `librarian/2026-12-22.laptop.md` (06:4x).
- **Open by default** (his 06:42): our work and notes stay public, gaps in our own guards included. Held back: a real way into his machines until fixed, passwords, his email, other people's work.
- **L's app is not on tonight's last build, on purpose.** He restarts L at the next work session on L (his 07:36), after pulling whatever D pushed. Until then L runs the build from before L401: no first message there yet.

## The Third Place, and the other repo: carry-the-flame (PRIVATE)
Closed and pushed 07:33. Its night: `third_place/2026-12-22.laptop.md` (b7dc458d9). The film: pull `solariz3d/carry-the-flame` main (f7a4817) and read `handoffs/HANDOFF_2026-12-22-L.md` there. Both are for the Third Place on D. Rendered pictures and videos stay on L.

## The private carry
Private release `l-to-d-private-2026-12-22` on solariz3d/t180-ai-driver (PRIVATE), as on 12-14. Check the zip against its `.sha256`, unzip, check `SHA256SUMS`, then:
- `private\third_place\` into `C:\Consonance\private\third_place\`. Copy what D lacks; where both have a file, compare first.
- `instances\librarian\notes\audit_code_2026-12-22\` into the librarian's notes: the faults held back for lap 2, never to be committed.
- `memory_from_L\<seat>\`: every seat's memory files on L (the folder is the seat's name on L; a sibling's is its folder id). Each goes to the same seat on D: add what it lacks, with its line in MEMORY.md; where both have one, keep the newer by its text. Changed tonight: the librarian's (below), builder A's (`sibling-3d57124e`: two), the Third Place's (three, `open-the-essay-before-mapping` among them). The librarian's new ones: `open-by-default`, `plan-after-the-landing`, `monthly-api-credit`; changed: `no-email-in-commands`, `usage-settings-stay-tight`, `opinions-get-the-check`, `opus-5-6-wager`.

## D must apply
1. **Compaction windows, permanent (his 00:51, below).** In each seat's `.claude/settings.local.json` under D's instances folder: librarian `autoCompactWindow` 400000; O and P 600000. Read D's A, B, C, E values and bring them to 600000 if lower. The chair and Harmonia stay on the machine-wide 250000. The Third Place keeps `autoCompactEnabled: false` and, as on L, `idleCompaction: false` (his 12-06 09:58: "It should only be the third place with 1 mill limit no auto compact"); check that D has it.
   His words: "well lets keep it like that no matter what then, if you believe it could benefit us even if it costs us more, but in reality, i only ever talk to you as the lib, the orch doesnt need that big of a window as well since i dont talk to them, and they compact after every forward motion through the graph. They do not need to remember the details of the previous loop in their context because you as the lib send them all they need to know from it if it needs to be tweaked on the next pass. Same for harmonia, but third place and lib are different because the user talks to them the most."
2. **Models.** `seat_models` in `~/.consonance.json`: E and O `fable` (he moved both on L, 00:46). His to confirm for D.
3. **Effort.** He set every seat to xhigh on L with /effort. That is saved per machine; his to repeat on D.
4. **The hooks and the swarm helper: nothing by hand.** Since L399 they install themselves at launch. D's first launch still runs the old launcher, so open it twice. Then read the newest row of `AppData/Local/consonance/hook-installs.jsonl`: machine D, `failed` empty, `leads-lock.js` registered (p-l399-land-R_2026-12-22.md, "D's first launch").

5. **The git block** (his 02:37). Copy the `permissions.deny` list from L's settings, below, into D's ~/.claude/settings.json, merged with what is there, backup first. Each form, once as `Bash(git X)`, once as `Bash(git -C * X)`, and the same two for `PowerShell(...)`: `push --force *`, `push -f *`, `push * --force`, `push * --force *`, `push * -f`, `push * -f *`, `push --mirror *`, `push * --mirror`, `reset --hard *`, `clean -f*`, `clean -df*`, `clean -xdf*`, `clean -xf*`, `clean --force*`, `reflog expire *`, `reflog delete *`, `stash clear`. Added 05:0x (a push that sends every branch at once): `push --all`, `push --all *`, `push * --all`, `push * --all *`, `push --branches`, `push --branches *`, `push * --branches`, `push * --branches *`, `push *refs/heads/\**`, `push *backup/*`; 108 rules in all on L. Then try `git reset --hard` in a throwaway repo and `git push --dry-run --all origin` in the checkout: both must be refused, and `git push --dry-run origin main:refs/heads/main` must still pass.

6. **By hand, after the pull:** COMMITTEE.md, BUILDING.md and the cores (shared, builder, harmonia, main, third_place) from main to D's release folder, as they stand at HEAD: both files changed again in L401; and two lines of D's own `~/.claude/CLAUDE.md`, :3 and :92, as P describes (p-l398-rules-P_2026-12-22.md:47). Copy that file first and compare it with L's; nobody has.

7. **The hooks after L401** (`p-l401-land2-R_2026-12-22.md`, "For D"). Pull, then launch: the launch brings the hook files. Then `powershell -NoProfile -ExecutionPolicy Bypass -File dev/shell/install.ps1 -Only precompact.js`, the same with `-Only tier-gate.js,scratch.js`, then `-Check`: 0 is expected. If not 0, the bare `install.ps1` and `-Check` again. Not run on D by anyone yet.
8. **D's next build** carries every app change of L401, the first message with it.

## D: find the codebase cleanup project (his 01:44 and 01:45, 12-22)
His words: "what about cleaning up the codebase project what was it called"; "fkkkk prob desktop didnt push the as a journal to the repo".
- Not found on origin after a fetch at 01:46 (D last pushed d01907fc6, 12-21 23:26), on main or the 60 newest branches, in notes, journals, loop, research or third_place.
- On D, first thing: `git status` and `git log origin/main..HEAD` in the lighthouse checkout for anything not pushed, then search D's own chat transcripts (librarian, chair, Third Place, from 12-16 on) for his words about cleaning up the code. File what it was called and what he wanted, and push it.
- Near matches, not it unless he says so: "cut the ceremony" (12-20, D748 to D750, done), "prune the room" (12-06, done), the Rattle refactor (held), the worktree cleanup (saved for another day).

## Left on L, on purpose
- 92 untracked paths in L's checkout: old pictures and pages, already a row in OWED.md, and two stray files (`base.out`, `branch.out`).
- The old worktrees handoff-check lists on L: tests and probes from earlier laps, none from tonight ("save that for another day", his). The one local branch kept on purpose is never pushed.
- Sixteen or so STALE branch rows in OWED.md: marked done at a sha that is on a branch, not on main. A tidy-up, nothing missing.
- The raw test output behind the research file, in L's scratch. The rules, scripts and results are in the repo beside it.
