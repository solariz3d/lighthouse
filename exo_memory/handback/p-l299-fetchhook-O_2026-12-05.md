# L299 side piece: the web-fetch gate and the digest's ready stamp (pane O, 2026-12-05)

The chair's 12:01:51Z order. BASE **60420d0c5**. TIER prove it.
- **Branch:** `o-l299-fetchhook` in my worktree `C:\Consonance\lh-wt-o-l299`. **Head f464ba306**, one commit on 60420d0c5.
- **Not merged, not pushed, not registered anywhere.**

## 0. The answers

1. **The gate is built and green:**
   - `consonance/hooks/fetch-foreground.js` with its `.test.js`, 7/7.
   - It refuses `subagent_type: "web-fetch"` with `run_in_background` true or `"true"`, giving the trace's sentence word for word,
     and passes everything else.
2. **The digest is built and green.** `board-digest.js` prints "working, no text Nm" in place of "idle Nm" when the pane's ready stamp
   says `ready:false`. `board-digest.test.js` is 45/45, including 5 new rows.
3. **The stallcheck proof: P's check as written does NOT turn GREEN after the gate. It stays RED.**
   - This is the unwelcome outcome, and it is P's check that misses, not the gate.
   - P's `stallcheck.js` counts every background request whose result is not a launch notice as "ran in the foreground". A refusal
     is such a result, so the refused call reads `turn held 0.0 s` and RED.
   - A scratch copy with one change (a PreToolUse refusal counts as refused) goes RED before and GREEN after (§3).
   - I did not edit P's file. Whether to take the change is P's or the librarian's call.

## 1. The gate: `consonance/hooks/fetch-foreground.js`

**The pattern is copied from `delete-gate.js`:**
- the `CONSONANCE_DREAM` exit at the top;
- a watchdog that exits 0;
- stdin read as JSON, exiting 0 on any parse failure;
- the deny written as `hookSpecificOutput {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason}` with exit 0;
- `main()` wrapped in try, exiting 0.

So it fails OPEN, as `delete-gate.js` and `dispatch-gate.js` do (`dispatch-gate.test.js:293`, "malformed stdin fails OPEN").

**What it decides:**
- `decide(payload)` returns `deny` only when `tool_name` is `Agent`, `tool_input.subagent_type === "web-fetch"`, and
  `run_in_background` is `true` or `"true"`.
- Everything else passes with no output, including `"false"`, a missing flag, other agent types, other tools and malformed shapes.
- It writes no ledger. That is unlike delete-gate, and I left it out because nothing reads one for this gate. inferred: if a count of
  refusals is wanted, it is a one-function addition.

**What it is not:** it does not make web-fetch honour the flag. It sends the model back to choose: the foreground, which waits on
purpose, or a general-purpose agent in the background. When a later Claude Code build honours the flag, the gate is wrong and should
be removed. Its header says so.

**Rows (`fetch-foreground.test.js`)**, each running the hook as installed (a child process, stdin to stdout):

| row | result |
|---|---|
| refuses web-fetch + `true` (exact reason, PreToolUse, exit 0) | ok |
| refuses web-fetch + `"true"` | ok |
| passes web-fetch in the foreground (no flag, `false`, `"false"`), no output | ok |
| passes general-purpose + background (`true`, `"true"`), no output | ok |
| passes every other Agent call (no type, Explore, fork) and other tools (Bash with the flag, WebFetch) | ok |
| malformed input (not JSON, empty, truncated, `null`, `[]`, no `tool_input`, a string `tool_input`): exit 0, no output | ok |
| `CONSONANCE_DREAM` set: no output even for a refusable call | ok |

- checked: red first, 7 of 7 failed before the hook existed. That red is weak for the pass rows, since a missing file fails
  everything; the mutants below are what show those rows bite.
- checked: `node --test --test-concurrency=1 consonance/hooks/fetch-foreground.test.js` → tests 7, pass 7, fail 0.

**On A's real call** (scratch copy, §3): the input `{subagent_type: "web-fetch", run_in_background: "true", …}` from A's row
104322 → `deny`, exit 0, with the sentence.

## 2. The digest: `consonance/hooks/board-digest.js`

**The change:**
- In the pane rows, when the pane's last board text is over 5 minutes old, the digest reads `<data>/ready/<pane>.json`.
  - With `ready === false` the age reads `working, no text Nm`.
  - Otherwise it reads `idle Nm`, as before.
- A missing or unreadable stamp keeps "idle". That matches `main.rs` `parse_stamp` (:12790-12799), where an unparseable stamp is
  `Absent`, never `Working`.
- Recent panes keep `last Nm`, and their stamp is not read.
- The data dir is the one the digest already uses (`CONSONANCE_DATA`, else `~/.consonance.json` `data_dir`, :281).

**Rows (`board-digest.test.js`):** 5 new, on the file's own clock seam (`runAt`), fixed at local noon so no row crosses midnight:

| row | before the change | after |
|---|---|---|
| stale text, `ready:false` → "working, no text 10m", not "idle" | **FAIL** (printed `idle 10m`) | ok |
| stale text, `ready:true` → "idle 10m" | ok | ok |
| stale text, no stamp → "idle 10m" | ok | ok |
| stale text, unreadable stamp (`{"ready":fal`) → "idle 10m" | ok | ok |
| recent text, `ready:false` → "last 1m" | ok | ok |

- checked: red first, `--test-name-pattern="ready stamp"` → 4 pass, 1 fail, the first row.
- The other four pin today's output, so they pass before and after by design.
- checked: the whole file → tests 45, pass 45, fail 0.
- checked: `grep -c "^test("` → 34 at 60420d0c5, 39 now.

## 3. The proof on P's check (scratch only; A's live transcript never written)

Instruments: `C:\consonance-scratch\o-l299\prove.js` and `stallcheck_o.js`.

**What I built:**
- `a_rows.jsonl`: the 5 rows of A's transcript that carry the call's id (`toolu_01NMqn3PLmZgYid284y1bYij`), copied by `grep -F`.
- `before.jsonl`: those 5 rows as they are.
- `after.jsonl`:
  - the same tool_use row;
  - then the transcript form of a PreToolUse deny, copied from a real one: the tier gate's, in the librarian's transcript at
    2026-12-05T08:57:39.209Z. That is a tool_result with `is_error: true` and content `"PreToolUse:Write hook error: <reason>"`,
    18 ms after its call. Here the content is `"PreToolUse:Agent hook error: <reason>"`, and the reason is the one this hook
    printed for A's real input;
  - then the re-issued call as general-purpose in the background, with a launch notice in a real one's form.
- These rows are made up in the form of real ones. inferred: a live deny of this hook would be recorded the same way, since the tier
  gate's deny went through the same PreToolUse path.

**Results:**

| check | before.jsonl | after.jsonl |
|---|---|---|
| P's `stallcheck.js`, unchanged (sha256 49fdb49d20438a00) | RED: web-fetch at 11:44:32.184Z, turn held 612.2 s; 0 launched, 1 foreground; exit 1 | **RED**: web-fetch at 11:44:32.184Z, turn held **0.0 s**; 1 launched, 1 foreground; exit 1 |
| `stallcheck_o.js` (sha256 e3ded08e9274fb6f): P's file plus a 3-line header and one change | RED: held 612.2 s; 0 launched, 0 refused, 1 foreground; exit 1 | **GREEN**: 1 launched, 1 refused before running, 0 ran in the foreground; exit 0 |

- **The one change:** a tool_result with `is_error === true` whose text begins `PreToolUse:Agent hook error` marks the request
  `refused`; refused requests are left out of `held`; the summary line counts them.
- checked: `diff` of the copy (header removed) against P's file shows only the lines 24, 28 and 30 named above.
- checked: P's file is unchanged (sha256 49fdb49d20438a00).
- So the trace's §4 claim, that after fix 1 the check prints GREEN on A's transcript "because a web-fetch background call is refused
  before it runs", does not hold for the check as written. It holds once the check can tell a refusal from a foreground run.

## 4. Mutants (prove it)

No mutation harness in the repo names either file. checked: grep for `board-digest.js` and `fetch-foreground` across `consonance`
and `dev`; the hits are hooks that mention the digest, its tests, and the dream gate.

So I ran my own: `C:\consonance-scratch\o-l299\mut.js`, exact-string mutants, each anchor found once, each run against the file's
own tests, the original bytes restored after each.

checked: **applied 10 / caught 10 / NOT APPLIED 0**:
- fetch-foreground:
  - the string `"true"` not read;
  - every type except general-purpose refused;
  - foreground web-fetch refused;
  - malformed input failing closed;
  - the reason changed;
  - the dream gate removed.
- board-digest:
  - any stamp read as working;
  - the stamp ignored;
  - a missing or unreadable stamp read as working;
  - a recent pane losing "last".

checked: `git status` was clean of the mutants afterwards.

## 5. Other tests run, and one red that is not mine

- `hooks/README.md` is read by `consonance/tools/gen-consumer.test.js`, and `board-digest.js` is run by `dream-gate.test.js`. I ran
  both, as one run of 2 files, with the heavy-run status free.
  - checked: tests 120, pass 119, **fail 1**.
- The failure is `gen-consumer.test.js:2000`: "the t180 product research (exo_memory/research/t180_*) is withheld".
  - Its message: `exo_memory/research/t180_driver_reacts_to_other_cars_2026-12-03.md must be EXCLUDED, live, with its reason`.
  - checked: with my changes stashed it fails the same way (pass 0, fail 1), so it predates this lap.
  - inferred: a research file added on 12-03 has no exclusion row in the consumer manifest. Not touched here.
- No full suite was run, as ordered.
- **Checked on the bare base, at the chair's 12:11:25Z order.** I ran it in a detached worktree at 60420d0c5 with none of
  this branch, and removed the worktree afterwards.
  - checked: `node --test --test-concurrency=1 consonance/tools/gen-consumer.test.js` → tests 119, pass 118, **fail 1**, with the same
    assertion (`t180_driver_reacts_to_other_cars_2026-12-03.md must be EXCLUDED, live, with its reason`).
  - checked: the same file at the branch head f464ba306 → the same one assertion fails.
  - So it is red on the base, one of the base's own known reds. Not fixed here, as ordered.
- checked, re-run at f464ba306: `fetch-foreground.test.js` + `board-digest.test.js` → tests 52, pass 52, fail 0.
- **Branch state.** checked: `git status --short` in the worktree is empty, and `git diff --stat 60420d0c5..HEAD` shows 5 files,
  +187 −2. Head f464ba306 is the one commit for P to land.

## 6. For D: the settings entry ("D must apply")

**1. Copy the hook:** `consonance\hooks\fetch-foreground.js` → `C:\Users\zackn\.claude\shell\hooks\fetch-foreground.js`.

**2. Add this block to `hooks.PreToolUse` in `C:\Users\zackn\.claude\settings.json`.** It has the same shape as the `delete-gate.js`
entry there (read only, :146-159):

```json
{
  "matcher": "Agent",
  "hooks": [
    {
      "type": "command",
      "command": "\"C:\\Program Files\\nodejs\\node.exe\" \"C:\\Users\\zackn\\.claude\\shell\\hooks\\fetch-foreground.js\"",
      "timeout": 10
    }
  ]
}
```

- The matcher is `Agent`, the tool's name in the transcripts' tool_use rows. inferred: the PreToolUse payload carries the same
  `tool_name`.
- It takes effect for new turns. It does not need the app restarted, because hooks are read by each pane's Claude Code. inferred: a
  pane started before the edit may need its next session to pick it up.

**3. If it goes through the installer instead,** `dev/shell/install.ps1` needs two lines, like delete-gate's at :233 and :374:
```
@{ From = 'consonance\hooks\fetch-foreground.js';        To = 'hooks\fetch-foreground.js' }
@{ Event = 'PreToolUse';       Rel = 'hooks\fetch-foreground.js';   Runner = 'node';
   Matcher = 'Agent' }
```
It also needs a placement row in `consonance/hooks/dream-gate.test.js` (`'fetch-foreground.js': 'try { main(); }'`, as delete-gate
has at :190). That test reads the installer's manifest and needs a row for every hook in it. Not done here, because the order keeps
the hook unregistered.

**The stallcheck change** (§3) is for P or the librarian to take or refuse.

## 7. Corrections

None to earlier claims. Two things I first expected and the record changed:
- I expected the hook to turn P's check GREEN. It does not (§3).
- I first looked for a real deny row in rows whose text merely mentions hooks. Those were Bash failures. The real form came from the
  tier gate's ledger time.

BASE: C:\Consonance\lh-wt-o-l299 60420d0c5
SOURCES: exo_memory/loop/stall_trace_queue_idle_2026-12-05.md; consonance/hooks/delete-gate.js, dispatch-gate.js, board-digest.js, board-digest.test.js, README.md, dream-gate.test.js; consonance/src-tauri/src/main.rs :12765-12799; dev/shell/install.ps1 :225-240, :368-382; C:\Users\zackn\.claude\settings.json :140-170 (read only); C:\consonance-scratch\p-l299stall\stallcheck.js; C:\Consonance\data\tier-gate.jsonl; the librarian's transcript at 08:57:39Z; A's transcript rows by grep -F into scratch; the test, mutant and stallcheck runs above
