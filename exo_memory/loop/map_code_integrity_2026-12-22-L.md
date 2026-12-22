# Map: is the code built right? (L, 2026-12-22 01:5x, the librarian). Read-only; nothing changed.

His words, 01:47: "the idea came from how stupid we are building shit in the right way???" (question marks cut) "If you want, check how the integrity of the code is". 01:44: "what about cleaning up the codebase project what was it called". What it was called is on D, if anywhere (handoff_lighthouse_2026-12-22-L.md).

**READ FIRST:** the list at the top of `exo_memory/loop/map_code_audit_2026-12-22-L.md`; one list serves both maps.

## Answer
It works and it is well tested. It is not built well: we add and patch, and almost never reshape.

## Checked, at HEAD a247beac8
**Holding up**
- 1,929 Rust tests; 23,778 lines of test to 20,041 of code (blank and comment lines left out).
- `dataDir`, 35 copies in the JS: 26 different texts. Run against the same five settings, every copy that could run by itself agreed whenever a config file exists. With no config file, 6 answer "none" and 20 use the default folder.
- Text put on the app's page is escaped in the spots read (ui/app.js, ui/term.js). `csp` is null in tauri.conf.json, so there is no second net if one is ever missed.

**Not holding up**
1. **One lock rule, applied in one place.** On 2026-09-02 a crash in one thread silently stopped the capture for five days. The fix, `harvest_guard.rs:61-72`, says "One mutex, one policy". The pane list itself is still taken with `.lock().unwrap()` in about 27 places and the safe way in a handful; 114 such locks outside tests in all. A crash while holding it would make every later use crash too. No crash log exists: no panic hook in the app, and its error output goes to no file (`harvest_guard.rs:81-82`). No such crash is on record since; without a log there would not be one.
2. **main.rs is 34,144 lines** (16,671 on 09-16): 10,973 of code, 12,993 of tests, the rest comments and blanks. 572 functions, 59 app commands. Only one builder can hold it in a lap (L397, L398, D757, D758 graphs). Longest functions: `main` 578 lines, `corpus_shelf_at_with_index` 430, `spawn_claude_pane` 396.
3. **We only add.** Since 09-16: +123,749 / -25,691 lines across consonance and dev; main.rs +20,617 / -2,920.
4. **247 of the 1,929 Rust tests check the words of our own source,** so moving code breaks tests while the app still works.
5. **Copied helpers:** dataDir 35 files, consonanceDir 10, machineTag 9, tpNorm 8.
6. **Nothing in the code or briefs names 20 tools (6,689 lines).** Some are used by hand (agent-first-call, usage-median, credit-pace), so each needs a look before any cut.
7. The compiler gives 23 warnings on the app and about 50 more on its probes, every build. Nobody reads them, so a new one would not be seen.

## The work, in order (the chair splits)
1. **Crash safety.** One safe lock used everywhere, and a crash log. Test: a crash while holding the pane list leaves the other panes working and leaves a row.
2. **Split main.rs by job** (panes, delivery, launch, waking, shelf, page commands). Moves only, no behaviour change; the tests go with their code. Alone in its lap, then builders can work in the app side by side.
3. **One shared JS helper file** for the config, data folder and machine name. The installer has to carry it with the hooks.
4. **Cut what is dead,** from a list he sees first.
5. **A limit that refuses:** a test that fails when a file over 3,000 lines grows. A rule in a brief would only remind.

## Must hold
- The same tests pass before and after a move, by name and count. A test that only checks words is changed or dropped by name, in the hand-back.
- Rattle: smaller parts move over one at a time. It is not a reason to wait.

## Falsifiers
- The split was wasted if, over the next five Rust laps, still only one builder at a time works in the app.
- Item 1 is wrong if a test that crashes one thread while it holds the pane list shows the other panes still work today.

## Not checked
- Clippy, dependencies for known holes, the T-180 builder. No one read the logic of whole files; this is shape and four spots opened. Counts are by script (text matching), good to a few either way.
