# Haiku seams in Consonance: where a cheap Haiku API helper could plug in (survey, 2026-12-21)

Read-only survey of C:/Consonance/lighthouse/consonance on main, plus C:/consonance-scratch/c-l395-reader (read-only). Paths below are relative to `consonance/` unless they start with exo_memory or C:/.

## 1. The MCP server (src-tauri/src/mcp.rs)
- The router is `#[tool_router] impl ConsonanceMcp` at src-tauri/src/mcp.rs:583. `new()` builds it with `Self::tool_router()` and, for the Third Place mount, removes every route except `call_librarian` (mcp.rs:595-600). The server side is `#[tool_handler] impl ServerHandler` (c-l395-reader mcp.rs:1694).
- Verbs on main, each a `#[tool(description=...)]` plus an async fn: chair_inject :692, call_chair :880, call_librarian :1143, visit_third_place :1318, hand_on :1339, chair_phase :1392, chair_decide :1432, chair_scrollback :1445, chair_status :1458, register_graph :1471, raise_pull :1502, post_board :1528, read_board :1564.
- Gating: chair verbs are token-gated (`auth_chair`, :613ff); other verbs by mount/address table (`auth_address`, `auth_station`, mcp.rs:1149-1183; verb-to-station map at :1030-1031).
- How a verb runs a node tool. Main has the helper `pub(crate) fn run_bounded(program, args, cwd, limit)` at mcp.rs:3157, which spawns a child with a time limit.
- The worked example for adding a verb is on the branch, not on main. Branch c-l395-reader adds `HaikuReadArgs` (c-l395-reader mcp.rs:479-484), `haiku_read_run` (:491-497), which calls `run_bounded("node", [tool,"--path",path,"--question",q], Some(root), 300s)` and returns stdout unchanged, and the verb `haiku_read` (:1679-1692). The branch test at :6807-6814 says every seat carries it and the Third Place does not.
- Adding a verb, in order: an Args struct deriving `Deserialize` and `JsonSchema`; an `async fn` with `#[tool(description)]` inside the `#[tool_router]` block; an mcp.rs wrapper that runs `node consonance/tools/<x>.js` via `run_bounded` inside `spawn_blocking`; and the Third Place membrane (mcp.rs:595-600), which keeps it out unless allowed.
- Rust-side shell-outs to node already exist in main.rs: `Command::new("node")` at main.rs:18767, 18854, 19208, 19431, 21050, 21787, 21858, 21895, 22011, 22456. Example: `read_owed_state` runs `chain-status.js --owed-json` with an 8 s timeout (main.rs:18764-18790).

## 2. Hooks (hooks/*.js; registrations 23, events SessionStart, UserPromptSubmit, Stop, SessionEnd, PreCompact, PreToolUse, PostToolUse: hooks/README.md:107)
- log-trim.js: PostToolUse on Bash and PowerShell, lettered committee panes only (hooks/log-trim.js:1-25). It prints `hookSpecificOutput.updatedToolOutput` (:176). It keeps HEAD 10 / TAIL 60 lines plus failure-word context, and trims only when a build or test run is over 150 lines (:47). The trim is purely mechanical and fails open, with the full log written first under `<scratch>/trimlog/`. Helper fit: a Haiku summary of the middle gap is possible, but the hook is synchronous, so latency matters.
- Reread guard: no hook of that name found (see Not found). Closest are tools/read-ledger.js (classifies a structural read, tools/read-ledger.js:1-12) and tools/read-before-edit.js (counts pre-edit reads per lap, read-only, tools/read-before-edit.js:1-14). Both are instruments, not hooks.
- sessionstart-pinned.js: SessionStart (source compact/resume; fixed seats and builders also at startup). It re-injects `exo_memory/pinned/<seat>.md` verbatim as `additionalContext` (hooks/sessionstart-pinned.js:1-30, output :164). Capped at 2000 B, 4000 B for a builder, 9500 B for a fixed seat. A deliberately dumb verbatim carry, so a Haiku helper adds little here. Its ledger is `<data>/sessionstart-pinned.jsonl`.
- reply-slot.js: Stop hook for the librarian and chair only (hooks/reply-slot.js:1-30). It blocks once per turn (`stop_hook_active` guard) when a keeper-facing reply names a path/sha/count with no `Sources:` line matching the turn's calls. Rule-based and live since D220.
- board-digest.js: UserPromptSubmit, emits the `[panes]` ambient board digest (hooks/board-digest.js:1-40, :103; README :30). The `[pulse]` hook is Python and was not found in the repo (the README mentions a Python pulse hook, hooks/README.md:227; the strings appear in tools/boundary-reminder.js:90-94). Tools such as chain-status.js are meant to be called from that pulse (tools/chain-status.js:17-19).
- second-reader.js and second-reader-worker.js: PreToolUse on `mcp__consonance__call_librarian` and `call_chair`, shadow only (hooks/second-reader.js:1-20). It spawns a detached worker (one at a time, lock file) that runs `claude -p --model claude-sonnet-5-5` with `--safe-mode`, no tools, no MCP (hooks/second-reader-worker.js:28, :177), and appends to `<data>/second-reader.jsonl`. This is the best existing pattern for an async, off-path LLM call from a hook.
- Others: model-switch-note.js, claim-check.js (switch `claim_check` in .consonance.json, hooks/claim-check.js:7), dream-watch.js and transcript-watch.js (UserPromptSubmit, hooks/README.md:33,40). Every hook starts with the dream gate (`if (process.env.CONSONANCE_DREAM) process.exit(0)`, e.g. log-trim.js:22-23).

## 3. Settings and .consonance.json
- Checkbox: `<input type="checkbox" id="usbmode">` at ui/index.html:290; the run preset select at :295; Save button at :299.
- JS read: `load()` calls `invoke('get_state')` and sets `$('#usbmode').checked = state.usb_mode === true` (ui/app.js:36; the preset at :37). JS write: `persist()` sets `state.usb_mode = !!$('#usbmode').checked` (ui/app.js:59) and calls `invoke('save_config', {cfg: state})` (:60); the Save button is wired at :80.
- Rust read: `Config` struct (src-tauri/src/main.rs:50-80, `usb_mode: bool` at :78); `parse_config` reads field by field (:111-153; `usb_mode` only if JSON `true`, :141-153); `get_state()` re-reads ~/.consonance.json each call (:175-186); `usb_mode_on()` (:189).
- Rust write: `SETTINGS_KEYS` is the list of keys the tab owns (main.rs:199, includes `usb_mode`, `run_preset`). `merged_config_text` (:203ff) merges only those keys and keeps every other key. `save_config` (:228) and `save_config_at` (:235); a backup is taken first (:250-253).
- Keys the tab does not own, read raw: `seat_models` (main.rs:1224-1360), `scratch_dir` (:1379-1391), `dream_model`, `machine_tag`, `claim_check`, `handback_index` (`handback_index_from`, main.rs:10691; `handback_index()` :10700).
- Seats get the model via `seat_model_from` and `seat_launch_args`, which build `--model`/`--effort` args (main.rs:1336, :1459, tests :7316-7447). `run_preset` "turbo" maps to builder model and effort (main.rs:1261).
- How a new boolean (say `haiku_helper`) flows: add `#[serde(default)] haiku_helper: bool` to `Config` (main.rs:78 neighbours); add a `v.get("haiku_helper")` bool check in `parse_config` (:141-153); add the key to `SETTINGS_KEYS` (:199); add a checkbox in ui/index.html next to :290; add one `load()` line and one `persist()` line in ui/app.js (:36, :59). Nodes read it like the hooks do: `fs.readFileSync(~/.consonance.json)` with the BOM stripped (hooks/claim-check.js:56, hooks/dispatch-gate.js:60). Rust-spawned node tools can also be passed an env var at spawn. Note that ui/usb-mode-wiring.test.js and run-preset-wiring.test.js pin this wiring, so a new key needs a wiring test.

## 4. Background and periodic work that exists today (and its model)
- Autodistill: checkbox `#autodistill` at ui/index.html:385 -> `set_auto_distill` (ui/term.js:1522-1523; main.rs:14285). The Rust loop wakes every 20 s and fires `run_distill` when >= 6 new board turns and >= 3 min since the last (main.rs:23445-23470). The Scribe is `claude -p` with `ONESHOT_ARGS` (no tools, no hooks, no MCP, no session persistence, main.rs:13741-13750), and `--model` is deliberately not pinned, so it runs the CLI default, measured as Opus 5.5 [1m] (main.rs:13735-13740). PROGRESS.md:21 records that the scribe was put on the good model on purpose, "not Haiku". PLAN.md:229 originally planned `claude-haiku-4-5` voting.
- Keep-warm: a Rust timer sends the literal text "[keep-warm, from the chair — not the keeper] Reply with exactly: ok" into a seat's own pane (main.rs:18032; threshold 45 min plus a seat offset, :18192). No separate model call, and the visit rows come from the seat's own model (main.rs:2968-2987).
- head-watch.js (tools/head-watch.js:1-22): a falsifier that logs head flips and shrinks of a transcript as JSONL. Pure file instrument, no LLM.
- handoff-check.js (tools/handoff-check.js:1-18): eight checks, OK/OWED/STALE, reads origin and disk, exit 0 always. No LLM.
- state-block.js (tools/state-block.js:1-20): machine-generated state pointers for carriers. No LLM.
- chain-status.js (tools/chain-status.js:1-25): one line of baton state, run by the pulse and by main.rs `--owed-json` (main.rs:18764). Sensor with no verdicts, by design.
- Stall traces: no stall-trace code found by name; the grep for "stall" in main.rs returned only unrelated hits.
- Dream cycle: dev/dream/dream_cycle.ps1 reads `dream_model` from ~/.consonance.json (dream_cycle.ps1:35-45) and runs `& $claude -p --permission-mode default ... $prompt` (:294). The example config pins `claude-opus-4-8` (main.rs:32914).
- Second reader: Sonnet 5.5 (see section 2).

## 5. Existing LLM calls: direct API and `claude -p`
- Direct API on main: none. No api.anthropic.com, x-api-key or ANTHROPIC_API_KEY in hooks/*.js, tools/*.js or src-tauri/src/*.rs outside tests (greps returned only tests, docs and the `claude -p` sites). On the branch only: tools/haiku-reader.js calls `https://api.anthropic.com/v1/messages` with Node built-in `fetch` (c-l395-reader tools/haiku-reader.js `API_URL`/`MODEL = 'claude-haiku-5-5'`/`KEY_VAR = 'CONSONANCE_HAIKU_API_KEY'`), no SDK, key from env only and deliberately not ANTHROPIC_API_KEY (its header explains: that variable outranks the subscription login). It writes a usage ledger under `<data>/experiments/haiku-reader/usage.jsonl`.
- `claude -p` sites: Scribe (main.rs:13741), second-reader-worker (hooks/second-reader-worker.js:177, `claude-sonnet-5-5`), dream cycle (dev/dream/dream_cycle.ps1:294), and the probes in src-tauri/src/bin/*_probe.rs (`--model`, `--session-id`, e.g. ring_probe.rs:106). AI_GATEWAY appears only as a secret-scan token shape in hooks/second-reader.test.js:271.
- Billing note from exo_memory/research/api_credit_lane_2026-12-21.md: a `claude -p` run is not covered by the monthly API credit and an SDK or API call is, which is why the branch reader uses the API key route.

## 6. Where seats read hand-backs, maps and the board (pre-read slots)
- call_librarian digest gate: `digest_gate` / `digest_gate_at` hash the pointed file with `git hash-object` and insert a digest line into the ring before delivery (mcp.rs:3909, :4037, :4109; call site mcp.rs:1205-1224). If the gate cannot run, delivery proceeds with no digest. Natural slot: a Haiku one-line summary of the pointed file beside the sha.
- hand_on: sends `ChairCmd::HandOn{handback}` to the app (mcp.rs:1339-1357), handled at main.rs:23189; the registered graph's gates run, then each next node's packet is delivered. A hand-back file is read by gates, so a pre-read could attach a digest to each delivered packet.
- chain-status.js and `--owed-json`: baton state for the pulse (see section 4).
- board: `read_board` (mcp.rs:1564), the `[panes]` digest from board-digest.js (hooks/board-digest.js:397), and the Scribe's atoms. A cheap summary could replace the full board on a quiet-phase read.
- Branch `haiku_read` (section 1) is the first seat-facing extractive reader (any seat, any single file).
- Maps: exo_memory/map/C.md is touched on the branch (`git diff --stat main`), and `packet_repo_maps` is used in main.rs:4098 for packets.

## 7. package.json and npm deps
- No package.json exists in consonance/, consonance/ui or consonance/src-tauri, and none at the repo root. Only package.json files are under dev/diversity/score-deps, exo_memory/research/world_proto_2026-12-09, exo_memory/third_place/what_arrives_2026-11-28/voice and a few evidence fixtures. A grep of those for `@anthropic-ai` found nothing.
- So neither @anthropic-ai/sdk nor @anthropic-ai/claude-agent-sdk is present. The branch reader says "no SDK: a new dependency needs the keeper's word" and uses `fetch` instead. The room's node code is dependency-free (built-ins only) and Rust uses tokio/rmcp/serde (src-tauri/Cargo.toml not read).
- In-flight branch c-l395-reader (HEAD 7f13ed11f "L395 reader: hand-back and C's map line", 27b1bf8fb "an extractive Haiku reader, and the haiku_read verb"): adds tools/haiku-reader.js (+ test) and the mcp.rs `haiku_read` verb. It is not on main.

## Seams ranked
1. haiku_read-style verb (branch c-l395-reader): the plumbing already exists (Rust verb -> node -> fetch -> verbatim lines), so merging it is the least work for the most reach (every seat can ask a file a question without reading the whole thing).
2. The call_librarian digest gate (mcp.rs:3909/4109): a Haiku one-line summary of the pointed file beside the git-blob digest, fails open, off the async thread already.
3. log-trim.js middle-gap summary (hooks/log-trim.js:47,176): replace the mechanical "N lines omitted" marker with a Haiku one-liner; sync hook, so keep a short timeout, and fail open.
4. Autodistill / Scribe (main.rs:13741, :23445): the only periodic LLM job; moving it to a Haiku API call saves the Opus-class cost, but PROGRESS.md:21 records a deliberate choice of the good model, so it needs the keeper's word.
5. second-reader-worker.js (hooks/second-reader-worker.js:177): its lock, ledger and no-tools pattern is the right template for any new background Haiku hook (swap `claude -p` for fetch).
6. hand_on packet delivery (mcp.rs:1339 -> main.rs:23189): a digest attached to each next-node packet; more design work.
7. Settings boolean (ui/index.html:290 pattern): needed only as the on/off switch for whichever of the above ships; five edits plus a wiring test.

My lean: 1, then 2, then 3. All three fail open and need no new dependency.

## Not found
- A reread-guard hook: no hook file of that name (only tools/read-ledger.js and read-before-edit.js, which are instruments).
- The `[pulse]` UserPromptSubmit hook source: it is Python and is not under consonance/hooks (hooks/README.md:227 only mentions it).
- A stall-trace feature by name.
- Any direct Anthropic API call or SDK dependency on main.
- A package.json for the app itself; no @anthropic-ai package anywhere.
- src-tauri/Cargo.toml was not read, so a Rust HTTP client dependency is unconfirmed.
