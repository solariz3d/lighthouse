# D680: the timings of the apron preview, fb28063 against 0ba1da9 (pane E, machine D)

The order: the chair's ring of 11:22:55Z on 11-30 (D680, "time the apron preview"). The packet is
`exo_memory/loop/packet_t180_apron_in_preview_and_tunable_2026-11-29.md` ("After" and "Ruling on role 3"). O's account is
`p-d680-apron-lanecheck-O_2026-11-29.md` §4 to §5.11, and B's re-read is `p-d680-apron-role3-B_2026-11-30.md` §4.5. Tier:
prove it (measurement). No build, no install, no edit to the branch. The evidence is in `p-d680-apron-timing-E_2026-11-30_evidence/`.

## REGISTERED BEFORE ANY TIMED RUN (11:4xZ on 11-30)

### The trees

Each is a detached worktree of mine under `C:/consonance-scratch/e-d680/`, with 0 changes, read just before this commit
(`git -C <tree> status --short`). Nothing is written on G:.

| tree | sha | what it is here |
|---|---|---|
| `wt-0ba1da9` | 0ba1da9 | the base, the build installed on D; its preview has no edge (`app/preview/edgelayer.js` is absent) |
| `wt-fb28063` | fb28063 | the object: `d680-apron-merge-c` on origin (`git ls-remote` read fb28063 at 11:22Z) |
| `wt-37ddc15` | 37ddc15 | for row 2 only: the branch before "one edge job at open", which is the state B timed at about 39.6 s (§4.5) |
| `wt-census` | fb28063 | for the census only: two untracked test copies (below), never timed |

**The timed test files are the same blob at both shas** (`git rev-parse <sha>:<file>`): `app/test/drag-frame.test.js` is
2cc2dc0 and `app/test/sculpt-frame.test.js` is 860ecbe. So a frame pair reads the branch's code, not a change in the test.

### Row 1: the frame rows, as registered (the rules at `p-d678-timings-E_2026-11-27.md` :400 and :498, unchanged)

- **drag-frame:** 17 cases. A case is slower when the one-sided exact MWU gives p < 0.01 AND the median exceeds the base's by
  more than 5% of the case's bar. Across the board means 14 of 17 higher. n is 5 + 5, alternated with the base first.
  - **Row 9 is read on the A/A of D679's S8**, which met its NULL control in 17 of 17 cases. It is the latest A/A on D, and
    D679b read row 9 on it. No new A/A is run.
- **sculpt-frame:** 9 cases. The same rule, with a 0.3 ms margin. Across the board means 8 of 9.
- **"Slower" is the verdict.** A case told faster is reported, not scored.
- **The underside count beside each case** comes from a census run, one per file, after that file's rounds, inside the same
  hold. The census copies (`zz-e680-census-df.test.js` and `-sf.test.js` in `wt-census`, made by `mkcensus680.js`) are the
  test files with two additions:
  - a read-only tap on the edge worker, which keeps each edge job's post (dressed or not) and each answer's UNDERSKIN_ triangles;
  - one read of the probe and the tap just before each timed drag starts and just after its frames are read. Nothing changes
    inside the timed window.
  - The census is never scored. 0ba1da9 draws no edge, so its count is 0 by construction and is not run.
- **Not run, named so the gap is visible:** `preview-lod-frame` and `release-frame`. O's §1.3 lists them among the frame rows;
  the order names drag-frame and sculpt-frame.

### Row 2: open to the right edge. Row 3: does the 10 s set-wait fire

**The harness is `open680.js`**: one open per process, on the real page in headless Chrome.
- **The browser:** `soundrender.js` `launchChrome`, which is `--headless=new --mute-audio` with its own profile folder. The
  page is titled zz-headless-test before its own script.
- **The open:** his t02 (the C: copy `C:/consonance-scratch/o-d680/his/t02.t180track`) or ELYSIUM
  (`test/fixtures/elysium-2026-10-22.t180track`) is handed over as the autosave, and "Restore it" is clicked with a real mouse event.
- **What it records:** three read-only taps, timed by the page's clock:
  - every Worker post carrying a document, with the worker's script, so an **edge job** is a post to `preview/edgeworker.js`;
  - every edge answer, with its triangles by class;
  - every `t180:textures` event.
  - It also polls the probe's renderer stats and the HUD every 250 ms.
- **The measures:**
  - **Road ready:** the placed road drawn, with no "building the road".
  - **Right edge:** the first answer to an edge job that carried the set. "Drawn" means the probe then shows edge chunks, with
    no "building the apron".
  - Polling runs 12 s past that, so a later job is seen.
  - Free memory is read every 2 s. Under 8 GB, my Chrome is ended and the open is written as aborted.
- **The three smoke runs (11:2xZ, no hold, BelowNormal, one open each, t02)** proved the harness before this registration.
  They are not samples:
  - fb28063: one edge job, dressed, answered 29.5 s from the click;
  - 37ddc15: two edge jobs, the first undressed (969,830 underside triangles), the second dressed (558,324), at 42.3 s;
  - 0ba1da9: no edge job; road ready 4.7 s.
  - The first smoke run counted a post with no id as a job. It comes from `validate-ui/checkworker.js`, the same thing B
    saw in §4.5. So jobs are now told apart by the worker's script, not by order.
- **Each round runs six opens:** t02 and ELYSIUM on 0ba1da9, 37ddc15 and fb28063, each in a fresh Chrome. The trees' order is
  rotated each round, and the tracks' order alternates.
- **TabProxyWindows** come from `leftovers.js --json`, read before and after each session. (Today it reads UNCALIBRATED on
  this machine, as it did for B.)

### The hold: two sessions, each under ONE exclusive hold, and why not one

The order says to "interleave the two trees under one --timing --exclusive hold, as at L270". Two things stop that reading,
both measured before:
- **sculpt-frame cannot time under `--run --exclusive`.** Its timed rows run only while BOTH slots are held and one is its own
  run. A child of an exclusive holder re-enters the holder's ONE slot (D678 :498; `heavy-run.js` `foreignHold` passes the
  holder's children by token).
- **heavy-run ignores a hold at 90 min.** drag-frame (10 runs at about 3 min), the 30 opens and sculpt-frame (10 runs at
  about 2.8 min) would come to about 90 min plus the drain.

So, by `session680.js` in D679's S13 form:
- Each session takes **one** exclusive hold through heavy-run's own `acquire()`, with no slot (`holdOnly`). Every other run in
  any tree and any seat waits on it.
- Under it, two runs of mine carry the hold's token and each holds a real slot, both `--timing`:
  - `idle.js` at idle priority;
  - `rounds680.js` at BelowNormal, which interleaves the trees by round.
- **S1:** drag-frame, 0ba1da9 against fb28063, 5 rounds, each round's pair followed by its six opens; then the drag-frame census.
- **S2:** sculpt-frame, 5 rounds; then the sculpt-frame census.
- `chain680e.js` queues S2 after S1 and runs it only if S1 did not stop.
- `heavy-run --wait-game` runs before each hold, and his game is read before every run and every 30 s during. A game ends my
  child only and stops the session; nothing of his is closed.
- **A round starts only if** the hold's age plus its runs fits in 88 min. The runs are counted at 210 s for a frame run and
  150 s for an open. A session with fewer than 5 whole rounds is void.
- **The controls of the stop paths** (in `ctl/`, no hold):
  - `rounds680.js` with no hold wrote "STOPPED before round 1: no hold readable … (ENOENT)", then `done`, and ran nothing;
  - a missing tree, and a label not starting "E D680", each exit 2.

### The rules for rows 2 and 3, registered now

- **Row 2, the fix's effect:** for each track, fb28063's right edge from the click against 37ddc15's, 5 + 5. **Faster** is
  the one-sided exact MWU at p < 0.05 with fb28063's median at least 20% lower.
- **Row 2, the road:** road ready from the click, fb28063 against 0ba1da9, 5 + 5 per track. **Slower** is p < 0.05 AND the
  median more than 10% higher.
- **Row 3:** "the set-wait fired" means an edge job posted without the set. Each fb28063 open is read on its own.
- **Row 3's positive control:** every 37ddc15 open must show its first edge job undressed, as built: it has no wait. If not,
  the detector is void and row 3 is not read.

### Predictions, registered now

1. **drag-frame: not told slower in any of the 17 cases, and not across the board.**
   - **Basis:** an Extend ghost drag does not change the document on screen, so the edge layer asks for nothing during it.
     The frame pays one box test per edge chunk, plus the near chunks' draws, and an empty or one-piece track has few.
   - **Most at risk:** row 9. There, 21 km is built through the page just before the drag, so its edge job (about 20 s in
     the worker) may still run during the drag, and its answer's upload may land in the drag. Row 9 is a ratio of two drags
     that both carry it.
   - **Against it:** any case told slower.
2. **sculpt-frame: not told slower in any of the 9 cases.**
   - **Basis:** O's design. A brush drag asks for no job, and the stale decision is made once per drag key, not per frame.
   - **Most at risk:** rows 3, 4a and 4b (the 10 km closed laps). Their load starts a 10 km edge job about as long as the
     wait before the drag, and the per-key stale test walks every edge run.
   - **The outcome I would not want for the builder, in the words that would make it true:** "fb28063 is told slower in a
     sculpt-frame row on a closed lap, because the edge's job or its stale test lands in the drag." That is O's U4.
   - **Against it:** any case told slower.
3. **Row 2, t02:**
   - fb28063's right edge lands 25 to 35 s from the click, and 37ddc15's 38 to 48 s.
   - **fb28063 is told faster on both tracks.**
   - **Road ready is not told slower** than 0ba1da9 on either track, at about 5 s on t02.
   - **ELYSIUM:** fb28063 lands 28 to 40 s from the click (O's dressed job is 27.1 s, §5.1).
   - **Against it:** fb28063 not told faster on a track, or road ready told slower.
4. **Row 3: the 10 s set-wait fires in 0 of 10 fb28063 opens.** Each has exactly one edge job, and it carries the set.
   - **Basis:** in the fb28063 smoke run, on the page's clock, the page announced the set at 6,148 ms. That is 0.7 s after
     road ready (5,411 ms), and the one edge job was posted at 6,149 ms. On 37ddc15, which has no wait, the undressed first
     job went at 5,069 ms and the set came at 6,184 ms (whole ms, cut down). So the wait is about 1 s, far inside 10 s.
   - **Against it:** any fb28063 open with an undressed edge job, or two jobs.
5. **The underside, dressed:** 558,324 triangles on t02 and 585,434 on ELYSIUM, in every dressed answer on both branch trees.
   These are B's §4.1 and O's §5.1.
   - **Against it:** any other count. That would mean the job's output moved between them, or between their runs and mine.
6. **Memory:** free memory stays above 30 GB in every open and run. The 8 GB guard never fires.

### My bias

- I would like the fix to be faster, because the room has already routed it as the cure for B's 39.6 s.
- And I wrote prediction 2's unwelcome outcome. Default to refuted: each prediction stands only as the run reads.

BASE: C:/Users/nname/Downloads/t180-fresh fb28063

## AMENDMENT DURING S1, BEFORE ANY SCORING (11:5xZ on 11-30, round 2 running)

Round 1's raw open records (`run/s1/opens/open-01-*.json`, posts and answers by id) show a case the registration did not foresee.

**The empty start document gets an edge job of its own.** In the session the page announced the set at about 2.3 s on its clock:
2,322 ms on fb28063 and 2,389 ms on 37ddc15. That is before the restored track's first update, at about 9.2 s. So:
- **fb28063:** job 1 was the empty document, dressed, answered in 7 ms with 0 chunks. Job 2 was t02, dressed, answered at
  28,859 ms with 128 chunks and 558,324 underside triangles.
- **37ddc15:** jobs 1 and 2 were the empty document. Job 1 was undressed, as built: it has no wait. Job 2 was dressed. Both had
  0 chunks. Job 3 was t02, **dressed**, answered at 28,972 ms with 128 chunks and 558,324 triangles.
- So **under the hold, 37ddc15 also builds the track's edge once, with the set.** B's two-jobs-per-open happens only when the
  set arrives AFTER the track's first update. That is what my smoke run had: no hold, the set at 6.1 s, the track at about
  5 s. The fix makes the order not matter; what this session measures is the other order.
- The page is also slower to build the road under the hold: about 9 s from the click, against 4.7 s in the smoke run.
  - inferred: heavy-run caps a run to 8 of 16 CPUs.

**The corrected measures, applied the same way to every open from its raw record** (the derived fields `open680.js` wrote are
kept but not scored):
- **Right edge** is the first answer to a dressed edge job **with chunks** (n > 0): the restored track's edge, not the empty
  document's.
- **Row 3's "fired"** is an edge job posted without the set **for a document with pieces**. That is a job whose answer has
  chunks, or, if it had none, an undressed job posted after the track's first update.
  - An undressed job for the empty start document (37ddc15's job 1) is the old code working as built, so it counts for the
    control and not as "fired".
- **Prediction 4's "exactly one edge job"** is read on its words AND on the track's jobs. On its words it is already refuted
  in round 1: fb28063 posts two edge jobs, one of them for the empty document.
- **Prediction 3's "fb28063 told faster" is now expected to fail** in this condition, for the reason above. It stays scored
  as registered.
- **The empty document's own cost** is a job answered in 0 to 7 ms. It will be reported as measured.

The re-derivation is `rederive680.js` in the evidence folder (written now, before the session ends).
