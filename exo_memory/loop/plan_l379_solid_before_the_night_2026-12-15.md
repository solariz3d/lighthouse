# Plan and packet: L379, make the machine solid, then measure it (librarian, L, 2026-12-15 02:4x)

His words, verbatim: 02:40 "I am so discombobulated by this, like what the fuck are we even doing? Please, take a serious check on the work we are doing, compare how consonance has always worked before, to our plan for the new build, also compared to what we actually built"; 02:42 "well lets plan on how to fix this in great detail and execute it right."

## What is wrong (checked 02:4x; `librarian/2026-12-15.laptop.md` "02:4x")
1. **We stacked changes without measuring any.** The plan was cores and fresh sessions first, then measure, and the graph runner last, "only if hub turns still bind" (`plan_graph_workchain_2026-12-14.md:101-111`). What we built: L368 (cores, fresh sessions, fanout, plus Harmonia) at 12-14 07:02. Then the graph the same day, from 10:49 (L370). Then L369-L378, all machine laps. No graph lap has run yet.
2. **The restore after a fresh wake is broken on L.** `required()` in `consonance/hooks/wake-gate.js:77` and `sessionstart-body.js:130` (the same text, compared by `wake-gate.test.js`) matches only `YYYY-MM-DD.md`. L writes `YYYY-MM-DD.laptop.md`, and D writes `YYYY-MM-DD.md` (both kinds are in `exo_memory/librarian/`). At 01:45 the fresh librarian was pointed at `2026-12-14.md`, while tonight's state was in `2026-12-15.laptop.md`.
3. **A pointer is not a read.** The wake gate holds the librarian to the note only at its first `call_chair`. Its replies to him come before that, so the fresh seat answered him blind.
4. **The fixed seats retire mid-lap.** This is L374's guard, landing now in L378.
5. **The cost is down, but not as far as planned.** All-seats median is 112,996 since the 06:32Z launch, against a baseline of 187,583: −40%, short of the halving bar of 93,792. MAIN went up, from 165,869 to 183,827. Cause not yet known. **Corrected 03:4x from E (`handback/p-l379-read-E_2026-12-15.md` §a):** that figure is MAIN resuming a 19-hour transcript at 06:33Z (median 191,221 before its retire at 07:47:12Z). Fresh, MAIN's median is 79,559 (35 requests).

## The order (each step waits for the one before it)

### Step 0, running now: L378 lands
- Harmonia's check on `h-l378-land`: cargo finished at 08:39Z, exit 101, two reds, both known (`every_chair_verb_authenticates` and the intake-light row, `handback/p-l372-land-R_2026-12-14.md:50-53`). The JS pass is running.
- Then the librarian checks main on origin (`git merge-base --is-ancestor`), then the blob against the ring, then files L378 in `loop/LAP.md`.

### Step 1: L379, this packet. Hooks and reads only, no Rust, no restart needed to land.
Every piece is red first where it builds. Each builder owns only its named files.

**Piece 1, C: the wake points at the right note.** Files: `consonance/hooks/wake-gate.js` and `consonance/hooks/sessionstart-body.js`, the `required()` block only (between the `W3/W4 required: begin` and `end` markers), and `consonance/hooks/wake-gate.test.js`.
- A note is `YYYY-MM-DD.md` or `YYYY-MM-DD.<machine word>.md`. Pick the newest date not more than a day ahead. On a tie, take this machine's own (L is `laptop`; D's plain name stays valid for D).
- Keep the two copies byte-identical, as the existing comparison test requires.
- Red tests, each on a fixture repo:
  - L with `2026-12-15.laptop.md` and `2026-12-14.md` → points at `2026-12-15.laptop.md`;
  - D with `2026-12-15.md` and `2026-12-15.laptop.md` → `2026-12-15.md`;
  - a note dated two days ahead is ignored;
  - no note → the existing `no-note` skip.
- Hand-back: `handback/p-l379-pointer-C_2026-12-15.md`.

**Piece 2, O: a fresh librarian reads its state before it answers.** File: `consonance/hooks/sessionstart-body.js` OUTSIDE the `required()` block, and `consonance/hooks/sessionstart-body.test.js`.
- For the librarian seat only, the start context carries the end of the pointed note: whole `## ` sections from the end, as many as fit in 6,000 bytes, cut only at a heading. Label it `[restore] <note path>, last N sections`.
- No note → one line saying so. A read error → one line naming it. Never fail the hook.
- Seam with piece 1: O reads `r.note` as `required()` returns it today. C changes which file that is, not its shape. Harmonia merges C, then O.
- Red tests:
  - the newest sections are included, up to the cap;
  - a single section over 6,000 B is cut at a line boundary and says so;
  - a non-librarian seat gets nothing new;
  - no note gives the one line.
- Hand-back: `handback/p-l379-restore-O_2026-12-15.md`.

**Piece 3, E: reads, no build** (the room catches itself). Hand-back: `handback/p-l379-read-E_2026-12-15.md`.
- (a) **MAIN's median** of 183,827 since 06:32Z. MAIN retired fresh at 01:47:12 (attic `0c0c0c0a….20261215-014712-036.jsonl`), and its live transcript is 790 KB. Split MAIN's requests at 07:47:12Z and say what fills them.
- (b) **Whole-machine step 2, still owed from L368** (`plan_one_lap_cores_sessions_2026-12-14.md:93`). Give each seat's FIRST request size after each fresh start tonight, from `usage-ledger.jsonl`. The bar is under 40k.
- (c) **Whole-machine step 4, still owed.** Has any builder retired at its hand-back tonight and woken fresh with the same letter? Give the persist.log lines.
- (d) **A dry run of the morning's instruments on L377's window** (07:00Z to 07:43Z):
  - `node consonance/tools/usage-median.js --since … --until …`;
  - `handback/p-graph-baseline-E_2026-12-14_evidence/base.cjs` and `table.cjs` for hub turns per landed change and price-weighted tokens per landed change.
  - Say whether they run on L as they are. Write the exact commands the morning reading will run.

**Piece 4, A: read the night's lap before it is needed** (no build). Read `loop/plan_l380_first_t180_graph_2026-12-15.md` against the builder repo (`C:\Users\zackn\Downloads\t180-track-builder`, origin/main 908bf51):
- does `test/world_steer_axle.test.js` on `origin/a-l372-axle` run 4 red, 1 green as its commit says;
- where `og.js` mixes the floor reflection (path:line);
- does `c-l376-desert` merge onto 908bf51 cleanly;
- every allow-glob in the plan names a real path.
Hand-back: `handback/p-l379-nightread-A_2026-12-15.md`.

**Harmonia lands pieces 1 and 2:**
- TIER, from `packet-names-the-tier`: JS only, so run the hooks' set, i.e. `wake-gate.test.js`, `sessionstart-body.test.js`, and the other `*.test.js` that read either file (pick by the file actually read, not a name in a comment). No cargo: no Rust changed.
- Then `dev/shell/install.ps1`, so the installed hooks are the landed ones. Check it with `launch-hookcheck` showing no DRIFT on these two.
- Push, then ring the librarian once.
- TIER: prove it. Seen at once: yes, the start line and the `[restore]` block at the restart. Cheap to undo: yes (the hook files; install.ps1 backs up settings).

### Step 2: the one restart (his word; the librarian announces it before the window)
Checked right after, by the librarian, each one a check that could come out the other way:
1. this seat's start line names `2026-12-15.laptop.md`, and the `[restore]` block is present;
2. every seat's CLAUDE.md is under 12 KB (`wc -c` on each `instances/*/CLAUDE.md`);
3. every seat's first request is under 40k (E's command from 3(b));
4. the running exe was built from main at or after L378's landing (persist.log build line).

If any of these fails, it is fixed before the night. It is a stall, traced in `loop/stall_trace_*.md`.

### Step 3: the freeze
After L379 lands, **no Consonance machine laps until the morning verdict.** One exception: a defect that stops the night. That gets a stall trace and the smallest fix, and nothing rides along with it.

### Step 4: the night, `loop/plan_l380_first_t180_graph_2026-12-15.md`
- The T-180 work runs as the first real graph lap.
- A's read (piece 4) is folded in before the chair writes `graph_l380.json`.
- The window starts at the restart's launch line in persist.log.

### Step 5: the morning verdict (the librarian reads it, at his word; the rules are fixed now, before the numbers)
- **Cores and fresh sessions:** all-seats median ≤ 93,792 → they stay. Over that, the librarian brings him the split by seat, and `"intake": "full"` is his call.
- **The graph:** hub turns per landed change ≤ 12.95 AND price-weighted tokens per landed change ≥ 30% under 6.06M → it stays.
  - Either one misses: the chair writes no more graphs, and laps run on the loop.
  - No code is removed. A lap without a registered graph IS the loop.
- **The self:** this seat's reply-slot blocks per reply with figures against 12-14's 27 of 162. Read from `C:\Consonance\data\reply-slot.jsonl`.

## Not in this lap (said plainly)
- The reply-slot hole: the corrected line after a block is logged `skip-active` and never checked. His call: a room gate.
- The two known cargo reds and the 53 known JS reds: their own lap.
- D: on 12-14 at 17:58, D's librarian stopped the lap-close retire by setting the intake to full (`librarian/2026-12-14.md`, commit 0026df077). So D may not be running the cores at all. Square this at the next L→D handoff, under "D must apply".
- The landing check's JS selection (72 of 86 picked by a name in a comment). Applied by hand in this lap's tier; a tool change waits for the freeze to lift.

## Amended 03:2x, after L378's landing (handback/p-l378-land-R_2026-12-15.md, bffca99e1, checked on origin by the librarian)
- **The restart moves BEFORE L379.** The running exe (started 00:31:57) has the old lap-close watch, which retires the chair and this seat on ANY filed lap. That is what happened at 01:45:54 (librarian) and 01:47:12 (MAIN) after L377 filed. Filing L378 under it would wipe both seats again, with the wake still pointing at the wrong note. The new exe (main bffca99e1) carries L374's guard: a filed lap with a later lap open closes nothing.
- **The new order:**
  1. his restart now;
  2. the four checks, with check 1 changed: this seat RESUMES, and the restore block is tested at L379's close instead;
  3. open L379, THEN file L378, so the guard holds and no one is retired;
  4. L379 runs and lands. Its hooks go live at install, with no second restart.
  5. Filing L379 with no later lap open retires this seat and MAIN at the lap close. **That fresh wake is the restore's real test:** the start line names the `.laptop.md` note and the `[restore]` block carries its end. Then L380 opens.
- **Rulings on Harmonia's three:**
  - (1) A's `44b83f485` (`lap-open.js`) lands in L379, merged by Harmonia, run with `lap-open.test.js`, `dispatch-gate.test.js` and `tier-gate.test.js` (both gates load lap-open.js from the checkout). Why: the start hook's check runs 2,656-2,730 ms against 3,500, about 140 ms more per landed lap (p-l378-land-R §2.1).
  - (2) The dispatch-gate HOLD stays his. L379's install passes when `install.ps1 -Check`'s only not-ok line is that standing `HOLD dispatch-gate.js`, and both of L379's hooks show no DRIFT.
  - (3) BUILDING.md's worked example gets its first real run at L380's `register_graph`. A refusal names the key.

## Amended 03:4x, his word on the dispatch gate ("do it", 03:3x, after the librarian's yes)
- **Why it held on L (checked):** `dev/shell/install.ps1:203-204` gives dispatch-gate.js `Hold = '…K3, off D for good'; HoldOn = @('D')`. The dated-hold test (:617-622) rightly skips it on L, but then `elseif ($f.Hold)` (:651) is true for any non-empty Hold string, so L prints `HOLD … two-way conflict` and never updates. So L has run the 08-31 copy, without L306's lap rule. That is a D-only hold misread as a conflict.
- **Harmonia, at L379's install:**
  - copy `consonance/hooks/dispatch-gate.js` over `~/.claude/shell/dispatch-gate.js` by hand, keeping `dispatch-gate.js.bak-<stamp>` beside it;
  - then `install.ps1 -Check` must show `ok dispatch-gate.js`;
  - the registration is already in settings.json (PreToolUse), so nothing is registered.
  - Proving row: the librarian's run of `lapCheck` on tonight's LAP.md (03:3x): L379 → ok, L380 → deny, an order with no lap → warn.
- **Owed, not in this lap:** the `elseif ($f.Hold)` branch should apply only where HoldOn names this machine. Until it is fixed, the next repo change to dispatch-gate.js will HOLD on L again.

## Ruled 03:4x: check 3 fails for the three fixed seats, and it is a stall (E §b)
- E's figures: builders' first requests are 28,547 to 37,639, under 40k. MAIN 50,729, LIBRARIAN 51,804, Harmonia 51,229: over.
- **The ruling:** the bar's source says "each seat" (`plan_one_lap_cores_sessions_2026-12-14.md:93`), and :71 here says a fail is fixed before the night. The rules were set before the numbers, so I do not move the bar now that I've seen them. L380 waits for this one.
- **Step 1, the trace** (E, read only; `loop/stall_trace_fixed_seat_first_request_2026-12-15.md`). On the three fixed seats' first fresh requests (07:45:54Z, 07:47:12Z, from the attic transcripts), split the ~51k into:
  - the cached prefix: 27,718 read vs a builder's 17,229-19,431 (system prompt, tool set, CLAUDE.md);
  - the create, 19,830-24,084: start-hook text, first message.
  - Name each part with bytes. Say which spawn path writes the BUILDER FLOOR (`skillListingBudgetFraction`, `--disallowedTools Artifact`) and why fixed seats skip it.
- **Step 2, the fix's shape, decided by the trace:**
  - (i) If the excess is start-hook text, a JS cap or cut for fixed seats lands like L379, with a hooks install and no restart. Then L380.
  - (ii) If it is the system prompt / tool set, it needs a floor in Rust, a build and a restart. The librarian keeps Artifact (his "show him artifacts"), so the builder floor is not copied whole. Then the librarian brings him the cost, and a second restart tonight is his word.
- Not moved: the 40k bar. If (ii) and he says no restart, check 3 is recorded as a fail at the morning verdict, not re-scored.
