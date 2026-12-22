# Packet L399, selfinstall (C): a hook that has landed installs itself at launch

LAP: L399 (the LAP.md row, look first, and hooks that install themselves) … LEDGER ID: L400 (lap-row had passed L399, so the graph is graph_L400.json; every file name below keeps l399)
TIER: prove it (install) — seen at once: no; cheap to undo: yes
SPLIT: two roots, each a sink, nothing between them (`exo_memory/loop/graph_L400.json`): P has the leads lock and its words in the briefs, C has the hooks that install themselves at launch. They share no file. A, B, E and O have no piece: each is still in L398.

## READ FIRST
1. His words, whole:
- 12-22 01:18: "but shouldnt we change how every lap runs not with a lap, but by changing how the lap functions itself here from what we just learnt? Or do you believe consonance as it was built before is still solid". 01:23, to the plan: "yes sounds good".
- 12-21 09:5x, on D: "also i swear i am sick of these hook errors popping up on startup".
2. `exo_memory/research/authority_between_agents_2026-12-22.md`, down to "What it means here". A builder that hears the leader first looks less for itself.

**Not yet.** These hold our guesses about how to do this. Open them only after your own read is written and committed (below):
- `exo_memory/loop/leads_l399_2026-12-22.md`
- the lap's map, `exo_memory/loop/map_look_first_2026-12-22-L.md`. Everything it says we checked about your piece is copied here.
- the queue section of `exo_memory/loop/map_swarm_laps_2026-12-22-L.md`, the last section of the research file, and `exo_memory/librarian/2026-12-21.md` and `2026-12-22.laptop.md`.

## Your own read, before those
Look at the files yourself, then write a few lines to `exo_memory/loop/read_l399_selfinstall_2026-12-22.md` in your worktree and commit it: what is there, what you would do, what could break. Your helpers start under the same rule: no helper sees our guesses, or yours, before its own answer is written. This lap runs by the rule it is building.

## Outcome
A hook that lands on one machine is live on the other after its next launch, with no dialog and nobody syncing by hand. The dialog is left for what a person has to look at.

## Must do, each as a test
1. At launch, a hook file that is behind the repo, or declared and missing, is installed, and the dialog does not appear for it.
2. A live file that was edited by hand is never overwritten. It is still reported.
3. A file on hold for this machine, or excluded, is left alone.
4. Every replaced file keeps its .bak, and settings.json keeps one when it changes.
5. A failure never blocks or slows the launch past today's bound, and it is reported.
6. What was installed is written to a ledger row, so a seat can say what changed.
7. Mine, not the map's: only committed bytes are installed. A hook file with an uncommitted edit in the checkout is not.

## Checked
- Today it only warns. `Invoke-HookCheck` (`consonance/launch.ps1:186`) runs `consonance/tools/launch-hookcheck.js` after the app has started, bounded at 120 s, and shows whatever it prints in a dialog for 20 s. The tool runs two read-only checks at 45 s each, and writes nothing. Its header and launch.ps1's comment both say so, and will need to stop saying it.
- `consonance/tools/landed-live.js` tells a hand edit apart: LOCAL EDIT when the installed bytes match no object in the repo; OWED or NEW when the file is only behind or missing; HELD, HOLD EXPIRED and EXCLUDED for the rest.
- `dev/shell/install.ps1 -Only <file>` syncs and wires one entry. A bare run touches every entry and once undid one of his rulings (its header, :18-32).
- On L the launch's check is clean right now: it prints nothing and takes 4.4 s (the librarian's run, 01:4x).
- Debian's dpkg does this for config files: it keeps the checksum of what it last installed, replaces a file nobody changed, and does not put back one the user removed (Debian Policy, the conffiles appendix).
- `consonance/launch.fuse.test.js` and `consonance/launch.park.test.js` read launch.ps1, and are being changed on B's branch.

## Files
- `consonance/launch.ps1` (the hook check's part), `consonance/tools/launch-hookcheck.js` and its test, `consonance/tools/landed-live.js` and its test, and new files named `consonance/tools/launch-*.js`.
- **Not yours:** `dev/shell/install.ps1`, which P has for one hook's rows. If this cannot be done without changing it, `raise_pull` to me with what and why, and go on with the rest. Also not yours: launch.fuse.test.js and launch.park.test.js (run them; if your change makes one red, say which line under `## Pins for Harmonia`).
- Under `## For the landing`, write: the one command that runs this by hand on a real machine, what it will change there, and how to put it back.
- Do not run it against his live home. Harmonia does, at the landing.

## How this lap runs
- **The method is yours.** The outcome and the "must do" list are fixed. What stands under "Checked" is fact, with its path; if a file says otherwise, the file wins, and you say so.
- **Your swarm, where it helps.** Split into parts with separate files or questions, each to a `swarm-worker`: the goal, the score, your worktree's path, its files, what is out of scope. You merge, open the evidence yourself and decide. Then one fresh helper on the other model (`swarm-worker` with `model: fable`) criticises the result; it gets the result and the goal, not your reasoning. Two rounds at most. Helpers never ring, commit, push or install. Do it yourself where that is quicker.
- **Where several helpers answer the same question:** each has a different way in, in one short line, and none sees another's answer until its own is written. Pick on evidence; never vote or blend. Open a finding only one helper had before you drop it. The hand-back has one line: which findings came from one helper only, and which held up. A check that found nothing says what it tried.
- **Tests:** each "must do" has one, seen red first where the behaviour is new. Then the test files that read what you changed, once, a few at a time. No full suite and no Rust: L398 holds both heavy slots.
- **Test homes only.** Nothing you or a helper runs reads or writes his live `~/.claude` as a target, nor `~/.consonance.json`. Every run of the installer names a made-up home.
- Another seat or helper can be wrong. Weigh what it says against the file.
- Work you notice outside your piece: one line each at the end of the hand-back, and leave it.
- Worktree `C:/consonance-scratch/c-l399-selfinstall`, branch `c-l399-selfinstall`, cut from d030d925f630fc90012f32470b8b3355034fc89d. That commit is main plus `p-l398-rules` and `c-l398-leftovers`, merged with no hand edit, because both hold files this lap changes and neither has landed. It is also the local branch `l399-base`. Never edit C:/Consonance/lighthouse itself. The repo is on GitHub: no credential, and nothing from his private files, in a commit.
- New code and comments carry no lap ids, no room paths and none of his words.
- His game never pauses a run, and is never closed.
- **You may refuse,** in whole or in part: `VERDICT: HOLD`, with the reason.

## Hand-back
- `exo_memory/handback/p-l399-selfinstall-C_2026-12-22.md`. First line `VERDICT: GREEN|RED|HOLD`; second, `READ FIRST opened:` and which; then `BRIEF: held` or `BRIEF: wrong: <what in this packet, path>`; then each figure beside its command, the helpers used, and what you could not check.
- One line on what the leads file changed in your plan after you opened it: nothing, or what. The lap's falsifier is read from it.
- A source file you add or delete: one line naming it under `## MAP.md lines for Harmonia`. No node writes MAP.md. Your own map line is `exo_memory/map/C.md`.
- Its BASE line: `BASE: C:/consonance-scratch/c-l399-selfinstall d030d925f630fc90012f32470b8b3355034fc89d`
- Commit it on your branch, `git push origin c-l399-selfinstall`, then `hand_on`.

BASE: C:/Consonance/lighthouse d030d925f630fc90012f32470b8b3355034fc89d (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\research\authority_between_agents_2026-12-22.md · C:\Consonance\lighthouse\consonance\tools\launch-hookcheck.js · C:\Consonance\lighthouse\consonance\tools\landed-live.js · `git merge-tree --write-tree`
NEXT: C hand_on exo_memory/handback/p-l399-selfinstall-C_2026-12-22.md when the branch is pushed with the hand-back committed on it
