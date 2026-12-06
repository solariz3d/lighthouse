# p-l309-inventory-A — L309 step 0: every hook, gate and tool added or changed since 6c35d212e, against real use (pane A, on L, 2026-12-06)

LAP: L309 — prune the room
Order: chair 13:10:26Z (step 0, read only). Packet: `exo_memory/loop/packet_room_prune_2026-12-06.md` "## Step 0". BASE for the
inventory: 6c35d212e (2026-11-28 23:19), against main 95b202ae7. TIER: check it (a read).
STATUS: done. No file changed except this hand-back and my map line. Scripts and outputs are in `C:\consonance-scratch\a-l309\`.

## How the records were read (checked)

- **The set:**
  - `git diff --name-status 6c35d212e main -- consonance/hooks consonance/tools` with no tests, mutants, READMEs or JSON → 9 added, 6
    changed;
  - `git log 6c35d212e..main -- main.rs native_door.rs cut_at_handback.rs` → 20 Rust commits.
  - The L306 lap pieces are staged on `p-l306-land`, not yet on main, so they are listed apart. L307's are in flight.
- **Ledgers:** `ledgers.js` over `C:\Consonance\data\*.jsonl` (`ledgers.out`). These are **L's ledgers only**; D's are on D.
- **Refusals a seat actually received:** `toolresults.js` counts error `tool_result` blocks holding a hook's refusal text across 8 days of
  transcripts.
  - checked, as a control: sources-gate gives 33 error results against 32 deny rows in its ledger, so the method counts real refusals.
- **Runs of a tool:** `toolruns.js` counts Bash and PowerShell commands that run it with node, test runs excluded, since 11-29
  (`toolruns.out`).
- **The board:** `board.jsonl` rows since the base (10,897 of 69,703). They are mostly transcript mirrors, so they count mentions, not
  firings. Used only where a tool posts.
- **"Real catch"**, as the packet defines it: a refusal or warning that a later commit or hand-back shows was right. Where I could not tell
  right from self-fired, the row says so.

## The inventory

| # | piece (since) | exists to stop | real record (checked) | verdict |
|---|---|---|---|---|
| 1 | `hooks/tier-gate.js` (D688, 12-02) | a packet's tier missing, wrong, or under-sized | 17 rows: 10 allow, **5 deny**, 2 allow-error. Every deny was the librarian's own packet Write, re-written and allowed 14-27 s later (12-05 06:59, 08:57×2; 12-06 08:31×2) → **5 real catches, 0 false**. The 2 allow-errors are my shells that only mention "commit" from a non-repo folder: fail-open noise | **KEEP** (the tier rule; and it caught) |
| 2 | `tools/tier-time.js` (D688, 12-02) | nothing: it measures whether the tier gate shortened just-do-it laps (the tier rule's registered falsifier) | **0 runs** by any seat since 11-29; 0 board mentions. Loaded only by `tier-gate.mutants.js` | **REMOVE** (never run; the falsifier was never read). Its removal touches the tier-gate harness's COPY and HOME lists |
| 3 | `tools/journal-gap.js` (L277, 12-02) | his lines in the briefs missing from the journal | **5 runs, all on 12-02 11:16-11:21** (its build day, main and one sibling), none since; no consumer in the repo | **REMOVE** |
| 4 | `hooks/fetch-foreground.js` (12-05) | a background `web-fetch` Agent (it hung on this build) | **0 refusals** a seat received in 8 days (error results holding its reason: 0). No ledger | **REMOVE** (never fired) |
| 5 | `hooks/send-gate.js` (E, 12-05) | Claude Code's own cross-session messaging (SendMessage, ListAgents) except to a seat's subagents | 5 rows: 3 allow (the librarian's own subagents, 12:31Z); **2 deny, both O at 06:26Z**: `ListAgents is closed`, then a SendMessage to "main" denied because "could not read the session record: no transcript_path". One attempt by O to reach main off the board was stopped. inferred: right by the room's design; the second deny was the hook failing on its input, not a judgement | **ASK** (1 catch, inferred; one fail-closed on its own error) |
| 6 | `hooks/ring-status.js` (mine, L304, 12-06) | a ring without `STATUS:`, or naming a hand-back that does not exist | 39 rows: 37 allow, **2 deny, both O at 09:17:41Z and 09:17:46Z**, kind `missing` (no STATUS line), the first use after its install. O re-sent. They enforce only its own form; **0 catches of a missing hand-back file** | **REMOVE** (author's verdict: it caught only its own format; the STATUS line can stay a convention in COMMITTEE.md without a gate) |
| 7 | `tools/launch-hookcheck.js` + `launch.ps1` Invoke-HookCheck (mine, L304, 12-06) | installed hooks drifting from what the repo declares, unseen | Runs at each launch, unlogged. 2 manual runs (mine, building it). 1 board row carries its dialog title. checked: the launcher still alive from 03:30 (PID 26460) is the **parent of consonance.exe 23336**, the build path's wait on the app, not a stuck popup | **ASK** (his 12-02 approval, item 4b; it shows the same 4 known DRIFT lines every launch until they are synced or ruled) |
| 8 | `tools/handoff-check.js` (C, L305, 12-06) + `hooks/sessionstart-body.js` +13 (its librarian line) | the handoff riding only on a branch, or a ring that never arrived | **16 runs** by 4 seats (08:33-12:54Z); 63 board mentions | **KEEP** (the handoff check) |
| 9 | `hooks/sessionstart-pinned.js` + `tools/gen-consumer.js` +1 (C, D689, 12-02) | a seat's own carry file dropped by a compaction summary | 202 firings: **42 emitted** a pinned file back, 160 found none (ENOENT). Whether a put-back changed what a seat did is not measured | **ASK** (item 2 of his approved room list; it works mechanically, its value is unmeasured) |
| 10 | `tools/heavy-run.js` +76 (D681, 11-29): the disk-floor warning | running heavy work on a nearly full disk | heavy-run itself: **303 runs** by 8 seats. The disk-floor warning: **0 board rows** (it posts there) | **REMOVE the disk-floor section only** (never fired); KEEP heavy-run |
| 11 | `tools/chain-status.js` +44 (L277, 12-02): the head lap is never one another lap filed after; the skip waits a day | a stale head lap read as current | 19 runs by 5 seats; read by many tools and the UI | **KEEP** (a correctness fix inside a tool in use) |
| 12 | `hooks/board-digest.js` +7 (12-05): reads the ready stamp before saying "idle" | the digest calling a working seat idle | a bug fix in a hook that runs every turn | **KEEP** |
| 13 | `hooks/dream-watch.js` +4 (12-03): a skip is "skip: <why>" | a deliberate skip read as a failure | a two-line bug fix | **KEEP** |

**Rust (main.rs, native_door.rs, cut_at_handback.rs), by commit:**

| # | change | exists to stop | real record | verdict |
|---|---|---|---|---|
| R1 | newest order wins (B, b863b8694) | a busy pane finishing a superseded order | checked: 10 committee rows today `DELIVERED -> <seat> (a waiting order, after N s; no Esc; the newest order wins)`, e.g. 10:26:12Z to B and 10:26:16Z to A | **KEEP** (named; in use) |
| R2 | open-dialog guard / dialog hold (4970f3256, 105b43890, fc32b21d9) | a ring typed into an open dialog | 31 board mentions; O's L303 read (`p-l303-dialog-O`) | **KEEP** (named) |
| R3 | wake the three only with `CONSONANCE_WAKE_ALL=1` (D696, 2d594ffa5) | every seat woken at launch | – | **KEEP** (named: wake at launch) |
| R4 | the native door (D694, native_door.rs, f8c6e7821, 4a97da74e, b0964f7ea, 7904df61c) | a ring that waits for a busy pane's turn to end | 39 board mentions of `NATIVE NOT SENT`, 20 of them committee posts; O's L307 live read: B received a native post in 1.27 s | **KEEP** (L307 is fixing its failure line now) |
| R5 | L295: a STOP or HOLD reaches a busy pane; a queued ring counted on delivery (349b05c94, baedee617) | a stop held behind a busy turn | the real 08:38 STOP was delivered (O's L306 read, order-24) | **KEEP** (the stop path) |
| R6 | L294 piece 2: panes and the chair no longer carry BOOT (65002fad6, 0dfc13112) | intake size | not a gate; it removed load | **KEEP** (removing it would add) |
| R7 | L294: the cut dial 300k → 100k, the close's bar stays 300k (ad695c73f) | a seat running long past a hand-back | not measured here | **ASK**: is this "the 400k window" he named? I could not tie the two (`grep 400_000 main.rs` finds only keep-warm test rows) |
| R8 | L304 item 8: a stale stamp with a recorded interrupt reads "interrupted" (E, 19931c268) | a misleading "stale" | display only | **KEEP** |
| R9 | 03939d65a, `'"'` → `'\u{22}'` | the sweep's false alarm | superseded by L307's sweep fix (a-l307-sweep) | **KEEP** (one char) |

**Staged, not yet on main (L306 landing, `p-l306-land`):** the LAP rule in tier-gate.js, the dispatch gate's lap rule, `tools/lap-open.js`,
and handoff-check's lap line → **KEEP** (named: the one-lap rule). Not measured: not yet installed.

**Registered on L since the base without a code change (my L304 4a, 12-06 02:42):** reply-slot, sources-gate, ask-ending, release-chime. Out
of the order's "added or changed" by the letter; their L records, for the librarian:
- sources-gate: 167 rows, **32 deny** (33 refusals received);
- reply-slot: 139 rows, 10 would-block;
- **ask-ending: 105 rows, all `mode: shadow`, so it never acts**;
- release-chime: 6 rows, 5 chimed.
- inferred: ask-ending in shadow does nothing a seat sees. It is the REMOVE candidate of the four, if the librarian takes them in.

## Totals

- **REMOVE (5):**
  - tier-time.js;
  - journal-gap.js;
  - fetch-foreground.js;
  - ring-status.js;
  - heavy-run's disk-floor section.
- **ASK (4):** send-gate.js, launch-hookcheck (+ launch.ps1's call), sessionstart-pinned (+ gen-consumer's line), and the cut dial (R7).
- **KEEP:** the rest, the named asks among them.
- inferred, for the registered count (311 by `git ls-files consonance/hooks/*.js consonance/tools/*.js | wc -l`): the five REMOVEs take out
  4 files (the heavy-run change is a section), plus their tests and mutants.

## Corrections

- Step 0 of L307 (`p-l307-live-A`) listed as FYI "launch.ps1 from 03:30:28 still running at 194 min, parent gone; inferred: it waits on
  something". **Now checked:** PID 26460 is the parent of consonance.exe 23336 (started 03:31:22), so the launcher is waiting on the app, as
  its build path does. Not an orphan, and not my hook check's popup.
- My first fetch-foreground count (12) counted every tool_result mentioning its reason, my own reads of the file among them. Counting
  error results only, with the sources-gate control, gives 0.
