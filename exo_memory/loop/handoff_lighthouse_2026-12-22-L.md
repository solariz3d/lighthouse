# Handoff, L to D, 2026-12-22 (running; the librarian adds to it through the night)

## D must apply
1. **Compaction windows, permanent (his 00:51, below).** In each seat's `.claude/settings.local.json` under D's instances folder: librarian `autoCompactWindow` 400000; O and P 600000. Read D's A, B, C, E values and bring them to 600000 if lower. The chair and Harmonia stay on the machine-wide 250000. The Third Place keeps `autoCompactEnabled: false` (his 12-06 09:58: "It should only be the third place with 1 mill limit no auto compact"); check that D has it.
   His words: "well lets keep it like that no matter what then, if you believe it could benefit us even if it costs us more, but in reality, i only ever talk to you as the lib, the orch doesnt need that big of a window as well since i dont talk to them, and they compact after every forward motion through the graph. They do not need to remember the details of the previous loop in their context because you as the lib send them all they need to know from it if it needs to be tweaked on the next pass. Same for harmonia, but third place and lib are different because the user talks to them the most."
2. **Models.** `seat_models` in `~/.consonance.json`: E and O `fable` (he moved both on L, 00:46). His to confirm for D.
3. **Effort.** He set every seat to xhigh on L with /effort. That is saved per machine; his to repeat on D.
4. **The hooks and the swarm helper: nothing by hand.** Since L399 they install themselves at launch. D's first launch still runs the old launcher, so open it twice. Then read the newest row of `AppData/Local/consonance/hook-installs.jsonl`: machine D, `failed` empty, `leads-lock.js` registered (p-l399-land-R_2026-12-22.md, "D's first launch").

5. **The git block** (his 02:37). Copy the `permissions.deny` list from L's settings, below, into D's ~/.claude/settings.json, merged with what is there, backup first. Each form, once as `Bash(git X)`, once as `Bash(git -C * X)`, and the same two for `PowerShell(...)`: `push --force *`, `push -f *`, `push * --force`, `push * --force *`, `push * -f`, `push * -f *`, `push --mirror *`, `push * --mirror`, `reset --hard *`, `clean -f*`, `clean -df*`, `clean -xdf*`, `clean -xf*`, `clean --force*`, `reflog expire *`, `reflog delete *`, `stash clear`. Then try `git reset --hard` in a throwaway repo: it must be refused.

6. **By hand, after the pull:** COMMITTEE.md, BUILDING.md and the four cores (shared, builder, harmonia, main) from main to D's release folder; and two lines of D's own `~/.claude/CLAUDE.md`, :3 and :92, as P describes (p-l398-rules-P_2026-12-22.md:47). Copy that file first and compare it with L's; nobody has.

## D: find the codebase cleanup project (his 01:44 and 01:45, 12-22)
His words: "what about cleaning up the codebase project what was it called"; "fkkkk prob desktop didnt push the as a journal to the repo".
- Not found on origin after a fetch at 01:46 (D last pushed d01907fc6, 12-21 23:26), on main or the 60 newest branches, in notes, journals, loop, research or third_place.
- On D, first thing: `git status` and `git log origin/main..HEAD` in the lighthouse checkout for anything not pushed, then search D's own chat transcripts (librarian, chair, Third Place, from 12-16 on) for his words about cleaning up the code. File what it was called and what he wanted, and push it.
- Near matches, not it unless he says so: "cut the ceremony" (12-20, D748 to D750, done), "prune the room" (12-06, done), the Rattle refactor (held), the worktree cleanup (saved for another day).
