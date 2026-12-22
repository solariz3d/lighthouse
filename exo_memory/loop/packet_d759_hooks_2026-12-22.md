# Packet D759, hooks (P): the address hook, the hooks and the tools

LAP: D759 (the LAP.md row, nothing gets lost) … LEDGER ID: D759.
TIER: prove it (credentials, deletes, push, gate) — seen at once: no; cheap to undo: no
SPLIT: six roots, each a sink, nothing between them (`exo_memory/loop/graph_D759.json`): A waiting messages, B seats and the door between panes, C closing with the page and the launcher, O files and crashes, E lap gates and warm, P the address hook with hooks and tools. Then one landing by Harmonia. Every builder has a piece.

## READ FIRST
1. His words, whole:
- 12-22 12:12, his go: "im sure there is lighthouse work we can use the extra usage to MEGA turbo spam it to fix". Then: "how much work do you think we can run at a time without being a strain on my PC?" 12:15, on the build folders: "just put it on the g drive temp till tomorrow".
- 12-21 23:01: "i had an even better idea, FUCK the test suites, until WE find our own bugs to fix then we test how to fix it, not always testing everything assuming every single thing we make is going to be broken". 12-02, standing beside it: "we cant let it erode our build quality over time".
2. `exo_memory/research/review_convergence_2026-12-06.md:40-54`: when a review stops.
3. `exo_memory/research/running_only_the_tests_a_change_needs_2026-11-25.md:74-114`: which tests are worth keeping and running.
4. `exo_memory/research/mutation_testing_at_scale_2026-12-03.md:29-34` and `:44-60`: mutants only on changed code, few of them.
5. `exo_memory/research/authority_between_agents_2026-12-22.md:8-36`: a builder that hears the leader first looks less for itself.
6. On messages: `exo_memory/research/room_vs_native_match_2026-12-02.md:44-63` and `:182`; `exo_memory/research/codex_learn_2026-12-02.md:54-57`.
Your hand-back says, by number, which you opened.

## Outcome
A command that carries the account's address never runs. The hooks and tools do what their names say, and the ones that delete or push are safe when something is missing or broken.

## Must do, each as a test
1. One new hook, in its own file: a command (Bash or PowerShell) that holds the account's address is refused before it runs, and the refusal does not print it. The address is read from this machine at run time and is written in no file of the repository. The test uses an example address from a fixture. Never type the real one, not even to try it.
2. It refuses no ordinary command: run it over recent commands already on disk and give the count.
3. The self-installer: at the first launch on D it called `here.js` and `leads-lock.js` "removed" when they had never been there. Find the cause and show it by a test.
4. Each fault you keep in the hooks and tools has a test that shows it.
5. `BUILDING.md:709` says the push gate fails open; it fails closed. Check it and correct the sentence.

## Checked
- `consonance/tools/launch-selfinstall.js` installs landed hooks at launch, and `dev/shell/install.ps1` holds the list. The new hook must be on it, or it never goes live.

## Files
- Yours: consonance/hooks, consonance/tools, dev/shell. No Rust, and not the page or launch.ps1 (C has those). A test there that only reads a Rust file may be changed by the owner of that file too.
- Anyone may update a test or mutant script that reads a file they changed, and `portable-paths.baseline.json` for their own rows.

## Your own read, first
Look at the files yourself, then write a few lines to `exo_memory/loop/read_d759_hooks_2026-12-22.md` in your worktree and commit it: what is there, what you would do, what could break. Our findings about your piece exist, and they are claims. The lap's map, its plan and the librarian's notes hold them too, so leave those shut until your read is committed. Your helpers are under the same rule.

LEADS: exo_memory/loop/leads_d759_hooks_2026-12-22.md, after your own read: exo_memory/loop/read_d759_hooks_2026-12-22.md

## How this lap runs
- **The method is yours.** The outcome and the "must do" list are fixed. What stands under "Checked" is fact, with its path; if a file says otherwise, the file wins, and you say so.
- **A fix starts with a test that shows the fault.** If it cannot be shown, drop it and say so. L401 already fixed some of these, so look before you fix. The hand-back has a table: each fault you tried, shown by a failing test or not, fixed or not.
- **After each fix, run its neighbours,** not only the case in front of you. Last lap six of six second-round fixes opened a new hole.
- **Your swarm: up to 2 helpers at once**, no more; the machine carries about 25 agents in all. Parts with separate files or questions, each to a `swarm-worker`: the goal, the score, your worktree's path, its files, what is out of scope. You merge, open the evidence yourself and decide. Helpers never ring, commit, push or install.
- **Two read rounds at most.** One fresh helper, on a model you are not running on, reads the result against this packet's rows, without your reasoning. A second round reads only what the first one fixed. Only a run case that fails a row reopens work; anything else goes in the hand-back as open.
- **Tests:** each row's own, seen red first; then the test files and Rust modules that read what you changed, once. Run `touched-tests.js` on the finished branch. No full suite.
- **This PC, his limits:** two cargo builds or test runs at once on the whole machine, so every cargo run goes under `heavy-run.js` (two slots, BelowNormal, in the background) with `CARGO_BUILD_JOBS=6` and `CARGO_TARGET_DIR=G:/consonance-temp/p-lap2-target`. Five builders share the slots: batch your edits, and run only the modules you need. On G: write only inside `G:/consonance-temp`; his games and the only copy of the old drive are beside it. If C: has under 30 GB free, start no build and tell me.
- No measuring run this packet does not ask for.
- A change the librarian sends you is his word and wins over this text. Name it in the hand-back.
- Another seat or helper can be wrong. Weigh what it says against the file.
- Work you notice outside your piece: one line each at the end of the hand-back, and leave it.
- Worktree `C:/consonance-scratch/p-d759-hooks`, branch `p-d759-hooks`, cut from 9036f9ebd0910919e62d2b62266d19da478ffeb0 (local main). Never edit C:/Users/nname/Desktop/lighthouse itself. The repository is public: no credential, nothing from his private files, and nothing that reads like a security hole spelled out, in a commit. Such a finding goes to me by `raise_pull`.
- Rows that touch deletes, pushes or the address are prove it. The rest of this piece is check it: the test that shows the fault, the fix, and that test file once.
- New code and comments carry no lap ids, no room paths and none of his words.
- His game never pauses a run, and is never closed. Do not close, restart or install over the running app; the changes go live at a restart he chooses.
- **You may refuse,** in whole or in part: `VERDICT: HOLD`, with the reason.

## Hand-back
- `exo_memory/handback/p-d759-hooks-P_2026-12-22.md`, under 16,000 bytes. First line `VERDICT: GREEN|RED|HOLD`; second, `READ FIRST opened:` and which; then `BRIEF: held` or `BRIEF: wrong: <what in this packet, path>`; then the table of faults, each figure beside its command, the helpers used, and what you could not check.
- One line on what the leads file changed in your plan after you opened it: nothing, or what.
- A source file you add or delete: one line naming it under `## MAP.md lines for Harmonia`. No node writes MAP.md. Your own map line is `exo_memory/map/P.md`.
- Name your build folder on G:; it is removed after the landing.
- Its BASE line: `BASE: C:/consonance-scratch/p-d759-hooks 9036f9ebd0910919e62d2b62266d19da478ffeb0`
- Nothing left un-added in the worktree. Commit it on your branch, `git push origin p-d759-hooks`, then `hand_on` with the hand-back's full path in your worktree.

BASE: C:/Users/nname/Desktop/lighthouse 9036f9ebd0910919e62d2b62266d19da478ffeb0 (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_lap2_2026-12-22-D.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_after_restart_2026-12-22-L.md · `git rev-parse HEAD`
NEXT: P hand_on exo_memory/handback/p-d759-hooks-P_2026-12-22.md when the hand-back is committed on p-d759-hooks
