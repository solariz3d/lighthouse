# Hand-back: D685 role 1 (L283 on D), the AI line that crashes AC: the guard and the fix (pane A on D)

Packet: `exo_memory/loop/packet_t180_ai_line_guard_L283_on_D_2026-12-02.md` (room b5c44725). Dispatch: the chair, 2026-12-02T15:04:14Z.
Base: t180 `main` 2406936 (0.4.42; `git rev-parse origin/main` → 2406936df4af, this turn). Worktree `C:\consonance-scratch\a-d685\wt`, branch
`d685-ai-line-guard-a`. Tier: prove it.

His word, 09:02, verbatim: "Ahhhhh, yes, lets first get the ai line crash fix done right. and then 3. we save carry the light for another time".

Read first, whole: A on L's hand-back §6, §7 and "Where I stopped"; its `diag/` (README, `acrays.draft.js`, `guardkn5.js`, `readings.js`); the brief
07:20-07:34; L's handoff, the L283 sections. The mechanism is A on L's; nothing here re-derives it from the game's code.

## §1 Registration (written 15:1xZ, after a first look and before the guard is wired or the generator touched)

**What I had already seen before writing this**, so none of it counts as a prediction:
- The draft guard, ported as `src/export/acrays.js` (plain words, no change to its logic), on the 0.4.42 export of D's fixtures:
  - **test exports (open lines):** point 0 crashes on F3, F4, F5, F6, F7, F8 under all four readings, and the LAST point crashes on F3, F4, F5, F8. F1
    and F2 (closed laps built open) load. F7 also crashes at point 34, the first point after its jump's landing.
  - **ELYSIUM, closed:** loads when a surface met from behind is not counted; **crashes at point 2943 when it is counted.** ELYSIUM's line is the
    one on record as loading in AC.

**Predictions:**
- **P1 (path 1, the start).** Point 0 moved to the first station at least `START_IN_M` (1.5 m, reasoned in §3) into the road clears point 0 on every open
  fixture under all four readings.
- **P2 (the end).** The last point of an open line has the same edge problem: it is laid on the road's last row whenever the last station is a kept one.
  Pulling it back by the same distance clears it on F3, F4, F5 and F8. This widens the packet's item 2 (it names only the first point), and I name it as a
  widening.
- **P3 (back faces).** ELYSIUM's point 2943 crashes under "met from behind counted" because its CENTRE ray meets the underside of a stretch overhead (from
  behind). Under "not counted" that point is skipped, and its side rays then fall where nothing is. If so, ELYSIUM loading in AC is evidence about AC:
  either its ray does not meet a surface from behind, or it does and the side rays meet something the replay misses. Either way, "refuse if EITHER
  reading crashes" would leave ELYSIUM's line out, which the packet's item 3 forbids.
- **P4 (the landing).** F7's point 34 fails on the 1 cm edge rule, not by metres: the landing road starts exactly at that station, so the side ray lies
  on the road's first row. Exported tracks with jumps, read from his AC install, will show the same flag on lines he has loaded.
- **P5 (path 2).** A fixture rolled past 73° crashes under all four readings at its first steep point, and the guard leaves its line out.

**The unwelcome outcome, in the words that would make it true:** "the guard as the packet specifies it refuses lines AC is known to load". The sign
would be ELYSIUM's line, or a line of his installed exports that he has driven, refused by the replay. If it comes true, the rule's two readings are
not both kept as written, and I say "this is wrong" with the evidence.

**Degenerating, stated before the run:** any of
- a reading dropped, or the edge doubt changed, with no evidence beyond "it makes a fixture pass";
- a red-first row that was never red on 2406936;
- a closed line moved by a byte on the fixtures or his 27 tracks;
- the guard refusing a line of his without naming the point and the reason.

My bias: I want the guard to keep the packet's shape, since the chair and A on L both wrote it that way.

## §2 The result: this is wrong (15:22Z)

**The guard as the packet specifies it refuses lines AC is known to load.** The unwelcome outcome I registered in §1 came true, and it is not
marginal. "A side ray that finds nothing crashes AC" does not hold on D: AC on D has loaded lines whose side ray finds no mesh of any kind. So I
built no refusal into the export and committed nothing to the builder. What is on disk is listed in §4.

### 2.1 D's ELYSIUM fixture is refused under all four readings (checked)

- checked: `node $S/firstcrash.js <base> closed test/fixtures/elysium-2026-10-22.t180track` → `crash at 2943 (s 17656.2), side -1`, the same
  under road/front, road/back, physics-named/front and physics-named/back.
  - At the empty ray, the nearest road edge is 0.0004 m away in plan and the road is tilted 75.4° there. (`$S` =
    `C:\Users\nname\AppData\Local\Temp\claude\4589df4838997b56\6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f\scratchpad\d685`; base =
    `C:\consonance-scratch\a-d685\base`, 2406936 plus the guard file.)
- checked: `node $S/detail.js <base> closed <elysium> 0 1 2942,2943,2944` → at 2943 the point's normal.y is 0.288. The uphill side ray's road
  lies **0.13 m above** the ray's start, so the ray starts under the road. That is A on L's second path (a road tilted past about 73°),
  on ELYSIUM's banking, not on its loop.
- This is the line pinned in `test/ailine_vertical.test.js` (ELYSIUM_AI). It is the line the 11-21 bar was set from, "the one line AC is
  known to load" (`handback/p-t180-ai-line-A_2026-11-21.md:7,22`). Packet item 3 asks that it still be written.

### 2.2 Calibration: his installed exports against his own drives (checked; codes only)

I read his 31 installed `t180b_*` exports that carry a line, in place and read-only. They are named x01-x31 here; the code-to-folder list
stays in `$S/calib_list.local.txt`, local only.
- checked: `node $S/calib.js <wt> $S/kn5n.cjs $S/calib_list.local.txt` → **26 of 31 refused** under all four readings, 5 load:
  - all 13 open lines (test exports) at point 0;
  - all 10 of the ELYSIUM family at 2942 or 2943;
  - x21 at 313; x23 and x24 at 915.
- Does AC run this pass every time a track loads? D's `Documents\Assetto Corsa\logs\log.txt` (12-01, a Hotlap, one car, another track)
  shows `LOOKING FOR … ai/fast_lane.ai` and then `DEBUG TIMER: AISpline::calculateNormals`. checked: so the pass runs on every load, with no
  AI cars on track. That is the pass the guard replays (the name of today's crash in the brief, line 94).
- **Seven refused lines that AC loaded on D.** For each, a replay file of that folder is newer than the folder's current
  `ai/fast_lane.ai`, and D has no crash report since 10-03 (checked: `ls -l` of `replay/` and `logs/` against the lines' mtimes):

| code | the guard says | line written | his replay of it |
|---|---|---|---|
| x03 | crash at point 0 (open) | 10-28 09:59 | 10-29 18:21 |
| x04 | crash at point 0 (open) | 10-28 09:59 | 10-30 20:24, 20:46 |
| x17 | crash at point 0 (open) | 11-02 18:59 | 11-03 06:26 |
| x08 | crash at 2942 (ELYSIUM family) | 11-27 13:43 | 11-27 13:48 |
| x13 | crash at 2942 (ELYSIUM family) | 10-30 18:51 | 10-30 19:30, 19:42, 20:01 |
| x14 | crash at 2942 (ELYSIUM family) | 11-02 16:33 | 11-02 16:49 |
| x24 | crash at 915 (near vertical) | 11-02 11:08 | 11-02 11:22 |

- **These are not edge cases of the 1 cm rule.** checked: `node $S/detailkn5all.js <base> $S/kn5n.cjs <list> x17 2 1 0` (every mesh, any
  name, back faces counted) → at x17's point 0 the empty side ray has **nothing below it at all**, 0.600 m in plan from the nearest road
  vertex. The same for x03: nothing below, 0.405 m from the road. The miss is real: off the start of the road, as on L's crash.
- At x08's 2942, the road at the uphill ray is 0.16 m above the ray's start; at x13 and x14, the same 2942. AC loaded all three.

### 2.3 What this says, and what it does not (inferred unless marked)

- inferred: **on D, a side ray that misses does not always crash AC.** L's two dumps show that a miss can crash, at point 0 today and at
  point 1015 on 11-18. A rule refusing every miss therefore refuses lines that load.
  - Two readings fit what is measured: the miss crashes only sometimes (on what the code reads after a miss), or AC on L differs from AC
    on D.
  - Neither is checked. Telling them apart needs the code reading A did on L, which stays on L.
  - For L to compare: D's `acs.exe` is 22,890,776 B, dated 2025-06-06, sha256 begins `0df569c840f8303f` (checked: `sha256sum`), with CSP
    present.
- inferred: **so the guard cannot be built from the replay alone without leaving out lines that work**: ELYSIUM's own, and most of his
  tracks.
  - A form of the guard that only "passes the fixtures" would need a discriminator nobody has measured. Choosing one to make ELYSIUM pass is exactly
    what §1 registered as degenerating.
- Not touched by this: moving an open line's first point into the road (packet item 2) removes a miss that HAS crashed AC on L. It costs
  nothing to a closed line. But whether it stops his crash is now a question for his load (role 3), not for the replay.

### 2.4 Two smaller things the calibration found (checked, for whoever picks this up)

- **The stadium fixture**, a flat lap: refused at 1301 (s 7800.8) under all four readings. The empty side ray lands 0.0001 m from a road
  triangle's edge, tilt 0.6°, with one mesh nearby. That is a hairline crack inside one road mesh, or the ray landing exactly on its
  outer edge. Its load in AC is not on record.
- **x21** (a flat-pitched oval, banked): refused at 313. Its side ray's road lies 0.02 m under the ray's start on a bank of about 73°. The
  1 cm cross turns that into a miss, because 1 cm across a 73° slope is 3.3 cm of height. The strict side rule is too strict on steep
  banks, independently of everything above.

## §3 The registration scored

- **P1, P2 (the ends moved in): not run.** They were to be measured after the generator change. That change is written (§4) and unmeasured,
  because the export in the same tree now carries the unfinished guard.
- **P3: refuted in its mechanism, and my "seen before" line was wrong.**
  - ELYSIUM's 2943 is not a centre ray meeting a surface from behind. It is a side ray starting under a road banked past about 73°, under
    all four readings.
  - §1's "loads when a surface met from behind is not counted" came from a probe listing that showed the first 8 entries per reading. They
    were skips, and the crash at 2943 sat further down. Corrected here.
- **P4 (F7's landing, the edge rule): not run.** It is superseded by 2.2: the misses that AC tolerated are metres-scale, not centimetres.
- **P5 (a fixture rolled past 73°): not built.** ELYSIUM itself is that fixture, and AC loads it.
- **The unwelcome outcome: came true**, on ELYSIUM and on seven of his lines.
- **Degenerating: none of the four signs.** No reading was dropped, no doubt changed, no red row written, and no closed line moved.

## §4 What is on disk, and what is not (checked: `git status --short` in the worktree)

- Builder worktree `C:\consonance-scratch\a-d685\wt`, branch `d685-ai-line-guard-a` at 2406936. **No commit, nothing pushed.** Uncommitted:
  - `src/export/acrays.js` (new): the replay, ported from `acrays.draft.js` in plain words, its logic unchanged.
  - `src/export/ailine.js`: `endsIn` with `END_IN_M = 1.5`, 0.6 m reach + 0.01 m doubt + 0.89 m margin, so the ray still lands on road with
    the start pitched up to 66°; open lines only. It also pulls the last point in (P2). It has no test yet.
  - `src/export/fromwords.js` and `app/core/exportwords.js`: the refusal wired in, with plain-words message `no-ai-line-load:`. **This is
    the part §2 says must not land as it is.**
- `C:\consonance-scratch\a-d685\base`: a detached worktree at 2406936 plus the guard file, used for the probes. It is kept for whoever
  continues.
- His files: his AC folder and his Documents were only read, in place. I made no copies, so there are none to delete. The originals of his
  saved tracks were not opened.
- The probe scripts are in `$S` (`calib.js`, `detailkn5.js`, `detailkn5all.js`, `firstcrash.js`, `detail.js`, `probe.js`, `kn5n.cjs`).
  They print codes, counts, metres and booleans.
- Nothing from the disassembly is in any file I wrote. The function name above is from AC's own log, as the brief already quotes it.

## §5 What I would do next (my view; the call is the chair's and his)

1. **Land only the generator fix**, with a red-first row (an open fixture whose point 0 sits on the road's first row: red on 2406936,
   green after) and the closed-line byte-equality.
   - It removes the one miss that has crashed AC twice.
   - His load in AC of a 0.4.42 open export against the branch's (role 3) is then the test of whether it was the cause. The replay cannot
     be that test now.
2. **No refusal guard until a discriminator is measured.** A on L holds the code reading, and §2.2's table is the labelled set:
   - seven misses that loaded;
   - L's point 0 and the 11-18 point 1015, which crashed.
   - The question for L: what in the pass makes L's miss crash, when x17's identical-looking point-0 miss loaded on D? Or is it the
     AC on L simply a different build from AC on D?
3. If the chair wants something in the export meanwhile, a **warning, not a refusal**: name the points where the replay finds a miss and
   leave the line in. Lines that load today keep loading, and he sees where to look if one crashes.

## §6 The generator fix, as ruled (written 16:0xZ; the ruling is the packet's "Ruling on A's stop", 1bcd23f2)

Landed on branch only: builder `d685-ai-line-guard-a` at **da00342**, pushed.

    checked: git ls-remote origin refs/heads/d685-ai-line-guard-a → da00342e17686c27d6b9705c3d19c9e3e5b2e46d (= HEAD, 16:03Z)
    checked: git log --oneline 2406936..HEAD → one commit, da00342

**What it is.** `src/export/ailine.js` `endsIn`, for open lines only (`opts.open`, the test export): the line starts on the first station
at least `END_IN_M` = 1.5 m into the road (0.6 m reach + 0.01 m doubt + 0.89 m margin; the start pitched up to 66° still leaves 0.61 m in
plan), and ends on the last station at least 1.5 m before the road's end when its last point would sit closer. An open road too short for
both is refused by name, `TOO_SHORT`. A closed line is not touched. No refusal and no warning in the export: `acrays.js`, `fromwords.js`
and `exportwords.js` are not in the commit (`acrays.js` is a probe at `$S/d685/acrays.probe.js` and untracked in the base worktree).

**For the reader, one judgment to make:** the comment and the CHANGELOG describe AC's load look in plain behaviour (2 m above each point,
0.6 m to each side, square to the step from the point before). No names, addresses or offsets from the disassembly are in the repo. I read
the ruling's "0.6 m of reach … a plain-words comment" as allowing that; item 5 is strict, so judge whether it does.

### 6.1 Red first (checked)

    checked: base worktree (2406936) + the new test file, node --test test/ailine_vertical.test.js → tests 14, pass 9, fail 5
    checked: same on da00342's tree → tests 14, pass 14, fail 0

The 5 failing on 2406936: the four L283 rows and the amended climb-80° row. Rows 11 and 12 fail on 2406936 because 7 of 16 directions
around point 0 (202.5° to 337.5°) find no road within 0.61 m, on F7 (a hill and a jump) and on F5 (flat, banked 30°).
`$S/d685/lastpt.js` → on 2406936 F5's last point also has 8 bare directions, F7's none; on the branch all four ends have none.
The base worktree's copy of the test file is reverted (`git status --short` there → only `?? src/export/acrays.js`).

**One existing row amended by name** (`test/ailine_vertical.test.js`, "a climb to 80°…"): its open line now starts on station 2 (2.09 m in),
not station 0. Its rule, that the vertical bar moves nothing on that climb, is unchanged and still asserted.

### 6.2 Closed lines byte-equal; open lines, exactly which bytes moved (checked)

Instrument: `$S/d685/bytecmp2.js`, output `$S/d685/bytecmp2.out`. It builds each document once per mode with the base tree, captures
the input to `generateAiLine`, and runs the branch's `generateAiLine` + `encodeAiLine` on that same input. Only `src/export/ailine.js`
differs under `src/` and `app/` (`git diff --stat 2406936 -- src app`). Every row checks that the capture is faithful: the base tree's
own call on the captured input reproduces the build's bytes. Faithful on 42 of 42 rows (`grep -c 'faithful false'` → 0).

- **Closed, the fixtures:** F1, F2, ELYSIUM and the stadium are **BYTE-EQUAL**. finish-banked's closed build is refused on 2406936 itself
  (the base build fails before any line; not this change).
- **Closed, his 26 readable copies:** **9 BYTE-EQUAL, 0 different**. 1 (t14) has a closed build that is refused on 2406936 itself. 16 are
  open documents.
  - t27 does not open on 2406936: schema 3, `BAD_DOC`; it was never compared.
  - The copies are B's, in `C:/consonance-scratch/b-d680/his`, read only, and I did not delete them (they are B's).
- **Open (the test export), all 12 open fixtures + 4 closed fixtures' test exports + 26 copies:**
  - The point count is unchanged on every row (`points changed` → 0). Point 0 moved 2.000 m on every row (1.999 m on the stadium):
    station 0 → station 1.
  - The last point moved only where it sat closer than 1.5 m to the end: 1.982 to 2.000 m on t02–t05, t06, t10–t12, t16, t18 and on F3, F4,
    F5, F8, level-end and the stadium; 0.000 m elsewhere.
  - Every interior position is byte-identical (`interior false` → 0).
  - Every length field from point 1 on moved: lengths now count from the new start. Each sits within 0.0065 m of the old value minus the
    start's shift. The largest are the stadium (100 km, 6.5 mm, under float32's step of 7.8 mm there) and t14 (1.0 mm); every other row is
    ≤ 0.2 mm.
  - Extra records changed at the moved points and their neighbours: [0], or [0, n-2, n-1], or [0, 1] (t14, the stadium also
    [0,1,n-2,n-1]). That is my reading of the field layout I used, `inferred:` a record that reads its neighbour.
  - The file size is unchanged on every row.
- **The whole export folder, the app's own pin:** export-isolated's open TEST export moved `8c49973d829104e6` → `6535d6833a570f92`.
  - `$S/d685/openpin.js`, base vs branch, file by file: of its 11 files only `ai/fast_lane.ai` changed, at the same size (13,364 B).
    Its first point moved 2.000 m, 145 points before and after, the last point unchanged.
  - The lap pin `a5eef6d390282bc0` is unchanged (closed, with a pit lane: the whole folder byte-equal).
  - Both files' open pins are amended by name with that comment (`app/test/export-isolated.test.js`,
    `app/test/export-isolated-page.test.js`).

### 6.3 Tests and the harness (checked)

    checked: heavy-run + memguard, 28 files (every test/ and app/test/ file that builds an export or reads the AI line, harnesses aside),
             --test-concurrency=4 → tests 407, pass 403, fail 4
    checked: the 4 were export-isolated's open pin (rows 1, 2 and the page's row 1 with its parent); amended as 6.2 says, then
             node --test app/test/export-isolated.test.js app/test/export-isolated-page.test.js → tests 11, pass 11, fail 0, skipped 0
    checked: heavy-run + memguard, node --test test/ailine_vertical_mutation.test.js WHOLE → tests 19, pass 19 (CONTROL + 18 mutants)

**Mutation, `ailine_vertical_mutation.test.js` (the only harness naming `ailine.js`): applied 18 / caught 18 / NOT APPLIED 0.**
- The 11 older mutants V1–V10 are each still caught.
- The 7 new ones (`endsIn`), with the rows that failed of 14:
  - V11 END_IN_M 0: 5;
  - V12 END_IN_M 0.6: 3;
  - V13 ends not moved: 5;
  - V14 closed line moved too: 3;
  - V15 one station short: 4;
  - V16 last point not pulled back: 2;
  - V17 too-short road not refused: 1.
- F5 and F7 were added to its copy list. Every require of the test file is under the copied src, tools, app and scripts (checked by grep).
- No other harness anchors on a line I changed (`grep` for the old pin and `END_IN_M` across test/, app/test/, scripts/, tools/).
- The rest of the 28-file run was green. I did not run the full suite: that is the landing pane's.

### 6.4 Scans and the push (checked)

- added lines (119) keyscan → hits 0; the commit message keyscan → hits 0; credential regex → 0; email → 0; local paths → 0;
- privacyScan(origin, HEAD) → ok, found [];
- push-gate (the hook on git push) let it through; ls-remote as above.
- One name hit in the added lines: ELYSIUM's fixture name, on the existing harness line I extended. It is his own track's fixture, already
  in the repo.

### 6.5 Corrections to myself, this section

- My first byte comparison (`bytecmp.js`, 5 full builds per document) took the fixtures' relative paths against the wrong working
  directory: 16 rows failed before reading a file. I stopped it after 2 copies and reran everything with `bytecmp2.js`, faster and with
  absolute paths. The 2 copies it did finish agree with `bytecmp2`.
- I said "27 files" for the touched run; it was 28.
- A comment I wrote said point 0 moved one station before I had measured it for that export. I measured it (2.000 m), then kept it.

### 6.6 What this does not settle

Whether the point-0 miss was the cause of L's crash is untested: role 3 (his load in AC of an open export from this branch) has moved to L.
The ELYSIUM-family miss at 2942/2943, x21's at 313 and x23/x24's at 915 are closed lines, untouched here by the ruling's design.
