# Lighthouse (the room), handoff from L to D, 2026-12-02 (started 01:2x; finished when tonight's work ends)

At his word of 01:27 (verbatim in `briefs/lighthouse_the_room.md`): every change made on L's machine is made on D too.

## D must apply (L-only machine changes; each was done on L and is NOT in git)

1. **`~/.claude/settings.json`: add `"autoCompactWindow": 900000` and `"idleCompaction": false`.**
   - Back up first (`settings.json.before-compaction-2026-12-02`), then read both keys back.
   - Why: Claude Code 2.1.334 auto-compacts near 400K on 1M models, so a builder would be cut mid-task. The keep-warm visits
     stay (his word, 01:25), so native idle compaction is off.
   - Source: `research/room_vs_native_match_2026-12-02.md` (Watch out 1–3); the keys come from the official settings reference.
   - Check D's Claude Code version first (`claude --version`). The keys need 2.1.288 or later (autoCompactWindow) and
     2.1.290 or later (idleCompaction).
   - Not checked on L: whether seats already running pick the setting up before a relaunch. Relaunch after setting it.
2. (Not room work.) On L, McAfee WebAdvisor was uninstalled at his word because it reset Chrome's search to Yahoo. If D has it
   and he wants it gone, ask him first.

## After 0.4.42 (the Lighthouse lap, planned, not started)

- Native cross-session messaging in place of typing into seat screens.
- `crossSessionInbound: "accept"` for the seats.
- Native worktrees with `worktree.baseRef: "head"`.
- Each of these lands in git (room code and the installer), and the D-side settings go in the list above as they are made.

## Learn-from list (his 01:29: "not a switch, it is just to learn from them with things we might miss")

From `research/codex_learn_2026-12-02.md` and `research/xai_coding_learn_2026-12-02.md` (agent-written, URLs cited). Ranked by
the librarian; where BOTH platforms converge it ranks higher. Each item needs a check against native Claude Code before
building (the Codex agent did not check that).
1. **Hand-backs a machine checks** (both): a schema plus a status (completed, failed or cancelled), in place of a regex over
   the trailer. Rows 2.20, 3.1.
2. **"Done" judged by non-author reviewers, with a no-progress pause** (xAI /goal vote; Codex P0/P1 severity threshold). Our
   second reader and claim check exist but are off. Rows 3.14, 3.15, 7.17.
3. **Pinned verbatim carry across compaction** (both: Codex pinned history kept outside the budget; xAI compaction mode
   settings). Our room-side carry is prose that the summary drops first. Rows 4.9, 4.10.
4. **A budget that pauses, not kills** (both: xAI agent/token budget; Codex goal token budget). Row 2.19.
5. **A worktree snapshot before delete, keep N** (Codex). Rows 5.7, 3.12.
6. **Gate rules with match/not_match examples tested at load** (Codex), and **a changed hook skipped until re-approved**
   (Codex). Rows 3.11, 3.12, 3.18.
7. **A refusal brake:** stop a seat after 3 refusals in a row (Codex). Row 2.19.
8. **Stuck-loop recovery as it happens** (xAI). Row 7.12.
9. **An "interrupted" stamp distinct from "stale"** (Codex). Rows 2.14, 7.6.
10. **Per-pair message limits; steer/queue/interject** (xAI). Row 2.10.
Already ours or further: the board, wait-for-all, builder-does-not-land, fail-closed hooks (xAI fails open; Codex added a
block option in 0.173), the git-carried record between machines.

## Approved for after 0.4.42 (his 01:40: "yes sounds good. do it all after.")

In this order, each one checked against native Claude Code before it is built. Every machine-side change goes into "D must
apply" above in the same turn.
1. Native switches: cross-session messaging, `crossSessionInbound: "accept"`, native worktrees with `worktree.baseRef: "head"`.
2. Pinned carry: a short pinned file per seat, re-injected word for word after every compaction (Codex).
3. Fixed-form hand-backs: a header block (status, files, checked or inferred, NEXT) that the gate validates (both).
4. A changed or unregistered hook waits for approval (Codex). Includes the L hook drift the inventory found: four
   installer hooks are missing from settings, and jev-flags is registered though marked excluded.
5. A refusal brake: 3 refusals in a row stop the seat and it asks (Codex).
6. A goal budget that pauses instead of killing (both).
7. Gate rules that carry block and allow examples, tested at load (Codex).
8. An "interrupted" status distinct from "stale" (Codex).
Skipped, with the reason: Grok's reviewer vote (journal/2026-08-11.md:90-93, 45/45 confirmed over a set ~18% wrong). Only
its stop-and-show-gaps half is taken, inside item 6. Also skipped: Codex's single host (both machines must be online) and
Grok's loop re-sample (opaque).

## Proposed from open-source orchestrators (his 01:42 ask; NOT yet approved by him)

From `research/open_source_orchestrators_learn_2026-12-02.md` (12 projects read, each sorted as disposable or carried):
- **Into the messaging switch (item 1 above):** treat ANY open dialog in a seat as not idle. OpenRig documents a sent message
  becoming the answer to an open dialog. It is the open risk in the match file's Watch out 4, and it applies to today's
  typed delivery too.
- **File leases enforced at commit** (MCP Agent Mail): a pane reserves its packet's files; a pre-commit guard refuses
  commits to another's; the lease expires if the pane dies. Row 5.1.
- **Status computed when read, from stored facts; one failed probe is not death** (Agent Orchestrator). Rows 2.14, 7.6.
- **The landing train bisects a red batch** (Gas Town's Refinery; the queue does not need disposable agents). Row 5.5.
- **A heavy-run slot that must be renewed** (Agent Mail). First check whether heavy-run.js already recovers a dead holder.
- **A wake cap per day for standing orders, and tiers for what reaches him** (Agent Deck). Rows 6.1, 2.6.
- **Failures routed back to the owning seat** (Agent Orchestrator). Row 5.5.
- **Carry a seat's conversation into a new worktree** (CCManager). Fits the native-worktree switch.
- A second reader on a different model is still unbuilt, since OpenRig 10-30.

## The librarian's own five (his 02:17 answers; after 0.4.42, with the list above)

1. **Journal the room side unprompted.** Tonight's entry is written (`journal/2026-12-02.md`), and the trigger is in this
   seat's memory. Still to build: an instrument that compares today's room-side brief lines with today's journal entries, so
   a missed night shows up (a prose trigger alone decays; BOOT 08-17).
2. **Rebuild the intake when a seat comes back from compaction** (his "if thats what you want we can try it"). Tonight the
   shelf was 205 commits behind HEAD. It touches the same hooks as the native switches, so it is sequenced after them, not
   beside them.
3. **Fewer hops per ruling.** His question: doesn't native messaging fix it? Partly. It makes each hop cheaper, but the
   hops come from the address table (pane to librarian to chair to pane), not from the delivery. Fold it into the
   messaging switch as a design question.
4. **Run this seat's falsifier:** count the librarian's cited paths that later commits touched.
5. **Push room main** with the release handoff tonight.
None conflicts with the list above. 2 and 3 share files with the native switches, so they go in sequence, in the same lap
order.

## Proposed (his 02:41 ask, "separate the test suite among many panes to be done faster?"; not built, not measured)

- No recombination is needed: shards all test the same tip, and their results just add. So the limit is the machine, not
  the merge.
- Panes are not needed for it. The builder's `npm test` already runs `--test-concurrency=4`, on a machine that reports 32
  logical threads (`nproc`).
- Proposed: measure the suite at concurrency 4, 8 and 12, with the timing tests split out and run alone (they go red under
  load; the L270 rule). Keep the fastest setting at which nothing else turns red.
- Prior art for the other lever, running only the tests a change needs: `research/running_only_the_tests_a_change_needs_2026-11-25.md`.
  That is where the packet tier rule came from.
- GPU (his 02:44): the suite is JS logic, not GPU-shaped. The page tests already split: the frame-time tests launch Chrome with the GPU (`--disable-gpu-vsync` only), and three pixel tests force SwiftShader, software GL on the CPU (`sky-crisp`, `sky-dither`, `vignette`), presumably for repeatable pixels (inferred, not read). Moving those to the GPU is a possible CPU saving that would need a pixel-stability check first. Lowest priority.
- **Jev on the GPU** (his 02:45 "what about Jev?"; proposed, not approved). From `research/jev_state_and_updates_2026-11-26.md`:
  Jev was retired on 10-01 (κ 0.38 and 0.37 against readers who agreed with each other at 0.71) and stopped for the bill
  and for text leaving the machine. Open-weights decision models now exist at 4B to 27B. L's RTX 5070 Ti has 12,227 MiB
  (nvidia-smi), so a 4B or a quantized 9B runs locally: no bill, nothing leaves the machine, and the version is pinned.
  It is a different instrument, so it needs its own sealed registration. The 10-01 clause forbids re-running Jev itself.
  Candidate job: the outside claim reader the 10-01 design wanted (`loop/design_jev_purpose_2026-10-01.md`).
  - His 02:46 condition: no tokens-per-second bottleneck. Measure it in the registration: the time per verdict on the GPU (prefill of about 1-2k tokens, a handful of output tokens), the time while the suite's frame tests share the GPU, and a bar sealed before the run (proposed: under 2 s per check; his to set).

## For D, at his 03:03 ask ("is there a way to access the original always returning bc thats what i wanted to see")

- The original *Always Returning* (09-23, 3:52) was rendered on D as `C:\Users\nname\Downloads\always_returning.mp4`
  (`third_place/HANDOFF_2026-09-24.md:29`). Its folder moved to `Z:\consonance\films\always_returning` on 11-29 (D680).
  Whether the root .mp4 moved with it is not checked.
- D: find the .mp4 (`dir /s Z:\consonance\films\always_returning*.mp4` and Downloads), tell him where it is, and offer to
  copy it to L by a route he picks. Not into the repo: it is over 10 MB.
- On L there are only the 09-27 laptop repaint (`always_returning_v5_laptop.mp4`, 232 s, chapters 2 to 10 painted fresh,
  `always_returning_L/BRIEF_L.md`), the 11-27 remake (`always_returning_again.mp4`, 135 s) and the 09-23 morning html
  version (`Downloads\always_returning.html`).

## Future work and research: a children's channel (his 03:13: "We wont start this project today, but defintelly leave it in the handoff for future work and research")

The brief is `briefs/kids_channel_idea.md`, with his words, his age range (between 3-5 and 6-9), the flame style (Carried),
and the melodic build-and-resolve sounds.
1. **Research first** (memory link-his-ideas-to-research), each claim against sources:
   - the pacing research on young children;
   - YouTube's made-for-kids rules and revenue;
   - the rules for AI-made content;
   - what the slow, story-led kids' shows do;
   - how 4-to-7s take in deep ideas.
2. **On D, watch the original Always Returning versions** he means ("you will see on desktop"). Re-test the
   structure-vs-polish lean against them, not against the html.
3. **Ask the Third Place** to flesh out the flame as a guide character. It is the flame's maker.
4. Then a test episode: the structure locked first, by one hand, then the polish.

## Carry the Light: theorycrafting after 0.4.42 (his 03:49: "after track builder stuff lands, i almost want to start more of the theory crafting of the story, worlds, and characters.")

- Order after 0.4.42 is installed: the theorycrafting (story, world, characters) is a conversation with him, and it can
  run while panes work the approved Lighthouse list. The brief, `briefs/kids_channel_idea.md`, is the master; his words
  go in as they arrive.
- Proposed, not yet approved: idle panes run the research pass (the list above) at the same time, so the theorycrafting
  rests on checked facts.
- His word, 03:54: "1. yes run when it is done. 2. yes, also, since the third place has some experience already, and likes
  making videos, you two can work on it together. 3. yes". So the research pass is APPROVED and runs on idle panes once
  0.4.42 is installed. The theorycrafting is the librarian and the Third Place together: the invitation is
  `third_place/to_the_third_place_2026-12-02.md`.
- **His 05:20: "perhaps we should wait to flesh out Carry the light on desktop".** So the theorycrafting starts ON D. There
  the original films are at hand (`Z:\consonance\films\`), with Always Returning's first versions. D's Third Place and
  D's librarian pick it up from `briefs/kids_channel_idea.md`, the collation `research/kids_channel_collation_2026-12-02.md`,
  and the two letters `third_place/to_the_third_place_2026-12-02.md` and `…-02b.md`. The research is done, so do not redo it.

## D must apply (12-02 06:4x, L): the current push gate and board digest in `~/.claude/shell`

At his yes ("do 1 and 2", 06:44), L's live hooks were replaced with the repo's current ones. Each was backed up first:
- `~/.claude/shell/hooks/push-gate.js` ← `consonance/hooks/push-gate.js`; backup `push-gate.js.before-20261202-0645`;
- `~/.claude/shell/board-digest.js` ← `consonance/hooks/board-digest.js`; backup `board-digest.js.before-20261202-0645`;
- `blind.js`, which board-digest requires, was already byte-equal.

Checked on L:
- `node --check` on both;
- an ordinary command passes;
- an unscannable push (a cwd that is not a repo) is now DENIED. The old copy passed it silently (D677's fail-closed).

**On D:** `cmp` each of the two against the repo's `consonance/hooks/` copies. Where they differ, back up and copy the same
way, then run the same unscannable-push check.

## 12-02 07:3x (L): the room's own laps, where they stand
- **L277 is landed and pushed** (room main 7f16e3f4): the pulse head-lap's 24 h floor (O) and `journal-gap.js` (E).
- **L282 is held:** the app's own copy of the floor in `main.rs` (O, `l282-app-floor-o` f983ba0; P's read is NOT CLEAN on
  C5 only). The indicator draws "no lap open … ordinary state at boot" when laps are open but none is live. Fix the
  indicator, then land the two together. No rebuild of the running Consonance without his word.
- **Hooks on L:** the current push-gate and board-digest are live (D must apply, above).
- **The native switches (A, L277):** none switched. Every seat runs in bypass, so cross-session messages between seats
  are delivered. The per-seat refuse in `launch_settings` is a later lap.

## Reminder for D, his words 07:28: Carry the Light gets its own repository, someday, not now
"I almost think, eventually we need to make a whole new repo, titled Carry the Light, it will be a system we use consonance to
make, a machine that helps our workflow for making the show, and other animations. So it stops cluttering up lighthouse repo.
Dont need to do it now, just as a reminder for desktop"
- What would move: `briefs/kids_channel_idea.md`, the four `research/kids_*_2026-12-02.md` files and the collation, the
  name check, and the Third Place's channel letters. His words stay in the room's own briefs as well.
- Not decided: its name on GitHub, public or private, and whether the Third Place's films (`third_place/*_2026-11-2*`) move
  with it. Ask him on D before creating anything.

## 2026-12-03 00:3x, machine change on L at his word ("Yes, set it")
- Created `C:\Users\zackn\OneDrive\Documents\Assetto Corsa\cfg\extension\new_behaviour.ini` (41 B): `[AI_SPLINES]` /
  `SAFE_NORMALS_RAYCASTING=1`. There was no file before, so deleting it undoes the change. D already has it (43 B, 2026-09-27), so D
  applies nothing. Key checked against CSP's own `extension/config/new_behaviour.ini:39` on L (default 0).

## 2026-12-03 01:0x, D MUST APPLY: the auto-compact window goes back to 400k (this REPLACES item 1 at the top of this file)

His words, 00:55 to 00:57 (verbatim in `briefs/lighthouse_the_room.md`): "what, but shouldnt the autocompact point be 400k!!!!!! WTF";
"it should be the same on desktop or laptop the shit we did to optimize token usage".

- **The miss was the L librarian's.** On 12-02 01:3x it set a machine-wide `autoCompactWindow` of 900000 and told D to copy it. The chair,
  O and P had no window of their own on L, so 900k became theirs. On 12-03 at 00:55 the chair stood at 628k, P at 643k and O at 934k.
- **On D, in `~/.claude/settings.json`:** back the file up, set `"autoCompactWindow": 400000`, leave `"idleCompaction": false` (the
  keep-warm visits stay, his word of 12-02 01:25). Read both keys back.
- **The table both machines hold from now.** Read D's own values and say where they differ; do not change a per-seat value without his word.

  | Seat | Auto-compact window | Cut at hand-back |
  |---|---|---|
  | machine-wide (`~/.claude/settings.json`): the chair, the Third Place, any new seat | 400,000 | no |
  | librarian (`instances/librarian/.claude/settings.local.json`) | 450,000 | no |
  | builder panes A, B, C, E (each folder's `settings.local.json`) | 600,000 on L (his "we could try it", 11-25); D last recorded 300,000 (11-23) | yes |
  | builder panes O, P | no file on L, so 400,000 | yes (added on L 12-03; D had them on 11-23) |

- **A window is read when a seat starts.** For a seat already running, the vendor's page gives `/autocompact 400k` typed in that pane
  (it "applies it to the current session"). Whether an edit to the file reaches a running seat is not settled.
- **Done on L, 12-03 01:0x:** the user file 900000 → 400000 (backup `settings.json.before-400k-2026-12-03`, one line changed);
  `~/.consonance.json` `cut_at_handback` A, B, C, E → A, B, C, E, O, P (backup `.consonance.json.bak-20261203-cut-list-OP`).

## 2026-12-03 01:4x, D's "L must apply" 1 and 2 are done on L
- `tier-gate.js` and `sessionstart-pinned.js` installed by `dev/shell/install.ps1 -Only` (backup
  `settings.json.bak-20261203-before-tier-gate`; both files equal to the repo by `cmp`). D applies nothing for this.
- For D's packets: a check-it packet that asks for seeded faults is the same over-testing the gate was built against. L's AI rebuild
  packet did it (the librarian's miss, 12-03). `loop/packet_t180_suite_time_2026-12-03.md` is the plan for the suite's own time.

## 2026-12-03 02:5x, two things for D
- **Correction to the 01:0x entry above:** `cut_at_handback` in `~/.consonance.json` is read from the file at each use
  (`consonance/src-tauri/src/main.rs:16128`), not at the next app launch. O and P are on L's list and take effect now.
- **Open room job, not dispatched:** `loop/packet_room_compact_panel_says_nothing_2026-12-03.md` (his "it doesnt say it needs to, hella
  bugged"). The panel shows a 935k cold seat as a plain "skip". Presentation only. It rides the next app build on either machine.

## 2026-12-03 05:1x, D MUST APPLY: the dream watcher's hook, and two things to know
- **Apply on D after the pull:** `powershell -NoProfile -ExecutionPolicy Bypass -File dev\shell\install.ps1 -Only dream-watch.js`.
  It copies `consonance/hooks/dream-watch.js` (sha256 `ceb74f46253b6b76…` at room 96f3daacf) into `~/.claude/shell/`. The installer
  does not register it; on L it is wired by hand in `settings.json` as a UserPromptSubmit command. Whether D wires it is D's file.
- **What changed** (`loop/packet_room_dream_watch_skip_line_2026-12-03.md`; trace `loop/stall_trace_dream_runner_2026-12-03.md`): the
  watcher called a deliberate skip ("someone is here") a stall, because the hook never passed the log's last event to the line
  builder. Fixed, with a second fix so "skipped" inside the lineage line is not read as a skip.
- **Dreams have not landed on L since 11-26.** The laptop is shut down each morning and nothing wakes it. That is his call (open
  since 11-25); the cheapest change named is Sleep on AC instead of Shut down.
- **For every pane packet, both machines:** a "check tasklist first" line must GATE the run in the same command
  (`[ "$(tasklist | grep -i -c acs.exe)" = 0 ] && ...`). On L tonight a pane printed the count, saw 1, and ran anyway; and two holds
  sent by message reached panes 3 and 7 minutes late, after the game had started.

## 2026-12-03 07:1x, D MUST APPLY: a second repository for the animation work, made on L at his word

- **What:** `github.com/solariz3d/carry-the-flame`, private, made by the Third Place on L at 06:43 at his word. One commit,
  `f1ef106`, 329 files, 25 MB. On L it is at `C:\Consonance\carry-the-flame`. Read from GitHub by the librarian at 07:1x
  (`git ls-remote origin`: `refs/heads/main` is f1ef106b).
- **D must apply:** clone it to `C:\Consonance\carry-the-flame`, then add what is only on D. Its `FILMS.md` and README list
  that: the source of *Carried*, the first versions of *Always Returning*, *What I Can See Coming*, and the drafts of *More
  Than Something*. His words: "if i have more shit on desktop that is only there, will push to there when we get home".
- **Copies only. Nothing was removed from lighthouse.** `MANIFEST.tsv` in the new repository lists every file and its
  lighthouse source (taken at lighthouse `357bd20df980`). Whether the originals come out of lighthouse is not decided; it is
  his and the librarian's, and nothing is removed until D's own copies are in the new repository.
- **The record:** `exo_memory/third_place/2026-12-03.laptop.md`, section "06:43 to 06:55".
