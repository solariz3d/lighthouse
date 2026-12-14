# Handoff, lighthouse, L to D, 2026-12-14 (chair, written ~07:30 L)

His ruling at 7:23, word for word: "we can keep it for the handoff for desktop to do, i know i said i wouldnt work during the day at home on weekdays, but we need to get this done, so land everything except harmonia and push it all into the handoffs for D". He leaves L at 8:00.

## D must apply
0. **FIRST: finish L368's landing on D.**
   - **Why it's not on main yet:** he closed L early, so P stopped the full JS set and pushed the landing as the branch `p-l368-land` (a3d2dda15), not to main. It holds the four merges (C, B, O, E) and fixes (a) to (c).
   - **The cargo set on L is done:** 1,729 passed and 1 failed. The failure is `light_the_librarian_worst_case_intake_is_under_145_000`, which is red at base 4069ef434 too (`handback/p-l368-land-P_2026-12-14.md:57-64`).
   - **On D, the lander:**
     1. runs the full JS set plus TAP on a3d2dda15;
     2. if it is green, merges it to main;
     3. installs, runs `dev/shell/install.ps1`, scans and pushes.
     A red that isn't red at base 4069ef434 is a finding, not a quiet fix.
   - **Then, in this order:** Harmonia (below), then the measurement window, which opens when Harmonia's landing is pushed.
1. **Pull lighthouse main.** It carries the handoffs, hand-backs and notes. The L368 code is on `p-l368-land` until step 0 merges it.
2. **Copy two hooks into `~/.claude/shell/hooks/`:** `consonance/hooks/reply-slot.js` and `consonance/hooks/sources-gate.js`, from 48d3e35d3, which is already live on L. A blocked reply now asks only for the corrected Sources line.
3. **L368 goes live only when Consonance is rebuilt and the seats respawn.** On D, `"intake": "core"` is the default, so D's seats wake on their cores at D's next install. `"intake": "full"` in `~/.consonance.json` brings back today's behaviour.
4. **On D, the wake gate's 44 KB read is paid once per lap.** The librarian now wakes fresh at each lap close. This was accepted in the plan (`loop/plan_one_lap_cores_sessions_2026-12-14.md:117`).

## L368, one lap for the whole machine
- Plan: `loop/plan_one_lap_cores_sessions_2026-12-14.md`. Its falsifier is at the end, registered before dispatch.
- Pieces and hand-backs, all `handback/p-l368-*_2026-12-14.md`:

| Piece | Seat | What |
|---|---|---|
| 1 | C | core intake |
| 2 | O | fresh sessions |
| 3 | B | fanout |
| 7 | E | usage-median, with tonight's baselines |
| 5 | A | builder core |
| 5 | MAIN | chair core, 2c672ea47 |

- **Landing:** P merged C, B, O and E in that order, with fixes (a) retire on B's Held arm, (b) one intake reader, (c) a portable path in `brief/core/main.md:88`. Its state, suite totals and pushed sha are in `handback/p-l368-land-P_2026-12-14.md`. Read that file; this line is not the state.
- **The whole-machine test (plan, piece 6, steps 1-5) moves to D if L's restart doesn't run it before 8:00:**
  1. Every seat opens on its core, with CLAUDE.md under 12 KB.
  2. Each seat's first request is under 40k tokens, read from `usage-ledger.jsonl` (`tools/usage-median.js`).
  3. One small real lap runs through `fanout`: `lap-row.js --holder fanout --to <two letters>`, two builders hand back, and the lander rings the librarian once.
  4. A builder's hand-back retires it, and its next wake is fresh with the same letter.
  5. `"intake": "full"` brings today back.
  Then he looks.
- **Check on D, inferred and not run:** P (the lander) never retires fresh, because its landing rings `call_librarian` and the retire fires only in `pane_call_chair_exec`. Harmonia fixes this; see below.

## Harmonia, the lander's own seat (his name for it), built on branches, NOT landed
Harmonia's pieces, from the librarian's "07:19" entry in `librarian/2026-12-14.laptop.md`:
- a fixed-seat spawn in the `spawn_librarian` shape;
- `brief/core/harmonia.md`;
- a tab between LIB and the Third Place;
- an ADDRESS_TABLE row for `call_librarian`, which moves the len-4 test to 5 on purpose;
- the retire marker at lap close.

| Branch | Seat | Base | State |
|---|---|---|---|
| o-harmonia | O: spawn, HARMONIA_SID, the core intake path, the lap-close retire | o-l368-fresh 42fa114a5 | see `handback/p-harmonia-spawn-O_2026-12-14.md` |
| b-harmonia | B: address row, holder readers, the UI tab | b-l368-fanout 2a0586725 | see `handback/p-harmonia-address-B_2026-12-14.md` |
| a-harmonia | A: `consonance/src-tauri/brief/core/harmonia.md` (it needs a tauri.conf.json resource line) | main | see `handback/p-harmonia-core-A_2026-12-14.md` |

- Each was committed by 7:45, finished or not, and P pushed them with its L368 push. Each hand-back says what is done and what isn't.
- **On D:**
  1. Rebase each onto main after L368.
  2. Finish them.
  3. Land them in the order O, B, A through the lander.
  4. Once Harmonia lands, Harmonia is the lander and the only seat that pushes.
- **The seam:** O defines the seat name "harmonia" and `HARMONIA_SID`; B uses exactly those.
- **Branch tips at 07:31:** a-harmonia 1a8195ed4, b-harmonia 4688b00d4, o-harmonia 4ff5b9f1d.
- **No gender is read off the name** (his catch, 7:29). Write "Harmonia" or "they".
- **Open for him: Harmonia's map file.** The librarian leans to keeping `map/P.md`; the call is his.
- **A stall to trace on D:** the delete hook refused `git worktree remove` on `C:\consonance-scratch\a-harmonia\wt`, because a picture file matched the LAP.json hold lookup (`handback/p-harmonia-core-A_2026-12-14.md:65-69`).

## D's hub day is the falsifier's first measured window (his 7:27, via the librarian)
After Harmonia lands, D works on the T-180 hub all day. That day is the first full window for the L368 falsifier's cost half.
1. **The window opens when Harmonia's landing is pushed on D.** Write down that time; it is the start.
2. **At the end of D's day, run this on D:** `node consonance/tools/usage-median.js --since <that time> --until <end of day>`. It reads D's own `data/usage-ledger.jsonl`. Add `--json` for the raw figures.
3. **The bar:** an all-seats median of at most **93,792** tokens per request. That is half of L's baseline of **187,583**, which was 6,025 requests from 06:00Z to the landing (`handback/p-l368-median-E_2026-12-14.md:48, :97-98`).
   - **The baseline was taken on L, so the comparison crosses machines.** The hand-back must say so.
4. **The self half:** the same run prints the gate-refusal counts. Compare them with tonight's baseline, at `:87-93`:
   - sources: 44 denials;
   - tier: 8;
   - push: 1;
   - send: 1.
5. **Report it to the librarian,** whichever way it comes out. The librarian scores it.

## Next-lap queue (the librarian gives the pieces; the chair routes)
1. **The shared-core dedupe.**
2. **The fixed-seat live retire.**
3. **The pill count.**
4. **The fresh mark.**
5. **The GATES.md chained pre-run line.**
6. **The hub in `--wait-game`.**

## T-180 (parked; his 04:55, "put all effort into converting consonance")
- **L365 closed:** builder origin/main 908bf51, the L installed exe 3D499D5E…3736. His 06:3x: "the hitch is mostly fixed and acceptable".
- **Queued for the next T-180 lap:**
  - the Type A and Fumee axle that steers with the wheel and sticks out (brief, d30fa45bb);
  - the PATCHES.md dual digest (LF blob f992404f…, CRLF checkout 05e18fa7…);
  - the "no water" red;
  - the two frame rows that fail under load;
  - the late-frame run on about 1 in 6 first visits, cause unnamed.
- **The corporate factory hub style:** research only, mood only. No build until Consonance is solid.

## T-180 hub day on D (his 7:27 and 7:33, "dont forget the handoff for the hub too"; added by the librarian)
T-180 is unparked for D's day, once L368 and Harmonia have landed (the order above). The hub work is the measured window.
- **Briefs to open first:**
  - `briefs/t180_home_launcher.md`: his words, 04:13 to 06:4x, are the newest;
  - `loop/plan_world_in_builder_2026-12-14.md`: the world first, then the builder sees it. Stage 1 is the high desert, stage 2 the experimental builder (route 1, layer, unweighed), stage 3 his own track.
- **The queue, in his order of mention:**
  1. the Type A and Fumee axle that sticks out as the wheel steers (brief 06:3x);
  2. the turntable reflection that no longer reflects as it used to (brief 06:4x; the SSR mix in `og.js` is inferred, not checked);
  3. the five L365 leftovers listed above;
  4. **unlanded builder work, found in the librarian's 7:4x triple check:** builder branch `c-l365-spots` 7b3b3f0, C's idle shots 4 and 7 on clear room-fixed spots (`app/home/world/idleshots.js`, +2 −2; `handback/p-l365-outside-C_2026-12-14.md:219`). It was never on origin and is not in builder main (`p-l365-land-P` :145 says "Not in it"). Pushed from L at 7:4x. Land it first thing in the hub day.
- **D must apply, the private carry (OWED.md:59 and tonight's private files), done 7:4x:** the private release `l-to-d-private-2026-12-14` on solariz3d/t180-ai-driver (PRIVATE). It holds private\third_place\ (2026-12-12.laptop.md, 2026-12-14.laptop.md, gathering_2026-12-12.md, lineage\INDEX.md, lineage\keeper_2026-12.md), sealed\univ_corpus_2026-08-29\ (5 files) and Downloads\5.webp. The zip's sha256 is c6f79c2b…20f6, with SHA256SUMS beside it. Unzip into C:\Consonance\ and Downloads\, then check each file. Mark OWED.md:59 done on D when the sums match.
- **Checked clean in the same pass:** every L368 and Harmonia worktree has 0 uncommitted tracked files and 0 unpushed commits. The cited scratch files are test outputs and A's drafts, whose text is in harmonia.md. Builder main is 0 ahead of origin. The chair's memory changes from tonight (the routing split, the cap lifted) are in `handoff_chair_2026-12-14-L.md` :16-20 and :47.
- **Open, his:**
  - is his track the one round the hub;
  - does Paperclip come out of AC's tracks folder (plan_world_in_builder "Open, his").
- **His standing rules for T-180:**
  - tell him before any AC drive or AI run on a new track, and before any window opens on his screen;
  - his own drive is the last check;
  - pictures of real tracks and cars stay in scratch;
  - no author's names in committed files.
- Each lap opens with an idle pane reading the plan against the live code (room-catches-itself).
