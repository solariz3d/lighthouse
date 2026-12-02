# Open-source orchestrators of coding-agent sessions: what to learn (2026-12-02)

Read-only research for the librarian, 2026-12-02. To learn from, not to switch to. Rows are those of
`research/room_vs_native_match_2026-12-02.md` (from `research/room_built_inventory_2026-12-02.md`). Ideas already in
`research/codex_grok_learn_combined_2026-12-02.md` are left out unless a project here does them notably better. Method:
generic web searches; each project's README read through a fetch tool (plus one or two docs where a claim needed them);
stars and dates from the GitHub API on 2026-12-02. Nothing was installed or run. Every claim below has its URL; quotes
came back through a fetch summariser and are short, not checked against the raw bytes.

**The lens on every project: disposable or carried.** *Disposable* = a session is spun up for a task and thrown away;
the role is kept, the thread is not. *Carried* = the same session is resumed, its context and record kept, the agent
addressed as a colleague. The room is carried (`cards/claim-your-continuity.md`). Ideas whose cost is disposing of
agents are not ranked under "Worth taking"; they are under their own heading.

---

## Worth taking (ranked by value)

1. **Advisory file leases, enforced at commit.** Before editing, an agent reserves file globs (exclusive or shared, with
   a time-to-live); a pre-commit guard "blocks commits touching files reserved by other agents". MCP Agent Mail. Row 5.1
   (a pane "owns only the files its packet names" is practice today, nothing checks it). Why: turns the packet's file
   list into a check, and the lease expires on its own if a pane dies. https://github.com/Dicklesworthstone/mcp_agent_mail_rust
2. **A send that lands on an open dialog becomes the answer: a documented, live bug elsewhere.** OpenRig 0.7.21 lists as a
   known limit: "a `rig send` during Claude's AskUserQuestion dialog can become the answer"; 0.7.25 now types a held
   message only "once the seat's input is clear". OpenRig. Rows 2.12, 2.13 (and Watch out item 4 of the match file).
   Why: it is the exact failure the match file called unsettled ("the Enter might answer the dialog"), seen in the wild;
   the readiness check should treat any dialog as not-idle. https://github.com/mvschwarz/openrig/releases
3. **Status computed when read, from stored facts; a failed probe is not death.** "Display status is never stored. It is
   computed at read time from durable facts", and "Failed probes are NOT proof of death"; termination needs the process
   dead, no recent activity and no open PR ownership. Agent Orchestrator. Rows 2.13, 2.14, 7.6. Why: the room reads the
   screen and a stamp; a single bad screen read should never mark a seat stale or gone.
   https://github.com/OrchestratorInc/agent-orchestrator/blob/main/docs/architecture.md
4. **A merge queue that bisects a failed batch.** The Refinery batches finished work, runs gates, and on a failed batch
   bisects to find the bad change ("Bors-style"). Gas Town (Bernstein has a plainer FIFO queue "with conflict routing").
   Row 5.5. Why: when the landing train goes red with several branches aboard, bisecting names the branch instead of a
   seat hunting for it. The queue itself does not depend on disposing of agents. https://github.com/gastownhall/gastown ;
   https://github.com/sipyourdrink-ltd/bernstein/blob/main/docs/architecture/ARCHITECTURE.md
5. **A heavy-work slot that is a renewable lease.** `acquire_build_slot`, `renew_build_slot`, `release_build_slot`;
   "verification lanes are build-slot-protected". MCP Agent Mail. Row 5.6. Why: a lease the holder must renew frees
   itself if the holder dies mid-run; check whether `heavy-run.js` already recovers a dead holder before building this.
   https://github.com/Dicklesworthstone/mcp_agent_mail_rust
6. **Standing orders with a daily wake cap, active hours and expiry; tiers for what reaches the human.** Each order has
   `max_wakes_per_day` (default 6); replies tagged `NEED:`/`[urgent]` go to the phone at once, `[info]` is batched into a
   digest, `[STATUS]` stays local; a permission prompt inside an order's turn "is denied and sent to you as a `NEED:`".
   Agent Deck. Rows 6.1, 2.6, 7.12. Why: a cap on wakes is the mechanical answer to a pulse that fires 345 times a night;
   the tiers decide what earns a human click. (Grok's 7-day loop expiry is in the combined file; the cap and tiers are not.)
   https://github.com/asheshgoplani/agent-deck/blob/main/docs/guide/conductor.md
7. **Every message archived as Markdown in git, with a required acknowledgement.** "Every message, reservation, and agent
   profile stored as files in per-project Git repos", "human-readable Markdown in Git for auditability"; `ack_required` /
   `acknowledge_message`; a contact must be requested and approved before a cross-project send. MCP Agent Mail. Rows 2.10,
   2.16, 4.25. Why: the room's hand-backs travel in git, but the rings themselves live on the board; check whether the
   board is ferried between machines; if not, this is how. https://github.com/Dicklesworthstone/mcp_agent_mail_rust
8. **Carry the conversation into a new worktree.** CCManager copies `~/.claude/projects/[source-path]` session files to
   the new worktree's path so "conversation history and project context carry over"; Agent Deck's fork makes a new
   worktree and inherits the parent's context "through each tool's native fork". Rows 5.1, 1.2. Why: a carried seat can
   move to a fresh worktree without losing its thread. https://cdn.jsdelivr.net/npm/ccmanager@4.4.3/README.md ;
   https://github.com/asheshgoplani/agent-deck/blob/main/docs/guide/sessions.md
9. **Failures routed back to the seat that owns the branch.** "Failed checks, review comments, and merge conflicts go
   back to the worker that owns the branch until the PR is approved." Agent Orchestrator. Row 5.5. Why: when the train
   rejects a branch, the owner is rung automatically rather than through the chair.
   https://github.com/OrchestratorInc/agent-orchestrator
10. **One MCP process shared by every session.** `pool_all = true` shares MCP servers over sockets so "each server runs
    once"; a 3-second health check restarts a crashed one. Agent Deck. Row unsettled (no row found for per-seat MCP
    processes). Why: fewer processes per machine; only worth it if the room's MCP servers are heavy, which is unchecked.
    https://github.com/asheshgoplani/agent-deck/blob/main/docs/guide/sessions.md
11. **Copy gitignored files into a new worktree by a list.** `.worktreeinclude` (gitignore syntax) copies files such as
    `.env` before a post-create hook runs. CCManager. Row 5.1. Small. https://cdn.jsdelivr.net/npm/ccmanager@4.4.3/README.md

Corroborated, not new: a reviewer of a different model (Parallel Code's "second-opinion review by a different model" and
"arena" of 2 to 4 agents on one prompt) is OpenRig take #1 from 2026-10-30, still unbuilt
(https://github.com/johannesjo/parallel-code). Bernstein's janitor that "does not trust agent claims - verifies them"
is combined-file items 1 and 2.

## Works, but by disposing of agents

- **Gas Town's seance and handoff.** Polecats have "persistent identity but ephemeral sessions"; `gt seance --talk`
  queries a predecessor's logs, and handoff `h` refreshes context by replacing the session. Cost: the thread is thrown
  away and the role kept; the room's retired-seats record does this without retiring the thread.
  https://github.com/gastownhall/gastown
- **Bernstein's deterministic scheduler.** Agents are spawned "per task batch, exit when done"; a plain-Python scheduler
  hands out atomically claimed tasks; lessons are kept in a store, "confidence-decayed over time". Cost: no agent is ever
  a colleague; continuity lives only in the task backlog and the lesson store.
  https://github.com/sipyourdrink-ltd/bernstein/blob/main/docs/architecture/ARCHITECTURE.md
- **MCP Agent Mail's identities.** Names are "memorable ... but ephemeral by design", because "Agents die all the time".
  Cost: an identity lasts a task. Its leases and slots (items 1, 5, 7 above) work as well for carried seats, so they stay
  ranked; the ephemeral identity is the part not to take. https://github.com/Dicklesworthstone/mcp_agent_mail_rust
- **Task-per-worktree desktop apps (Parallel Code, Vibe Kanban, Agent Orchestrator workers).** "Closing a task removes
  its worktree" (Parallel Code); "every task gets its own agent, branch, and worktree" (Agent Orchestrator). Cost: the
  session's life is the task's life; nothing carries the thread to the next task.

## What we do better

- **Who may speak to whom, refused by default** (row 2.10), against OpenRig, where `rig send` "can target any session,
  regardless of edges" (unchanged in the current README) and against every desktop app read, none of which has
  agent-to-agent messaging. MCP Agent Mail is the exception and is comparable: its contact request and approval is a
  real gate (no "broadcast to all").
- **The owed hand-back and one baton holder** (rows 2.16, 2.17): no project read refuses a second ring until the first
  is answered. Agent Mail's `ack_required` asks; it does not refuse.
- **Gates on the content of a ring** (rows 3.1, 3.3, 3.4): none read checks a message's trailer, digest or next station.
- **A carried seat as the norm.** Against Gas Town, Bernstein and Agent Mail, which are built on disposable sessions;
  Agent Deck and OpenRig are the only two read that also keep and resume a seat's conversation.
- **Native Windows with Windows-side tools** (rows 1.24, 1.25, 5.6): OpenRig ("native Windows isn't supported"), Agent
  Deck ("Windows (WSL)"), Gas Town (full workflows "require WSL"), Parallel Code (macOS and Linux only). Agent
  Orchestrator, Emdash, Agent Mail and Microsoft Conductor do ship Windows builds.
- **Moving the live room between machines in git** (rows 1.20, 4.25, 4.26): Agent Deck and Emdash reach remote machines
  over SSH or a web UI; OpenRig's cross-host is a team snapshot; none carries the record itself between two machines.
- **A record with its own epistemics** (row 2.20, the WRONG columns, falsifiers, stall traces row 7.12): nothing like it
  in any project read. Bernstein's signed run receipts and HMAC-chained audit log are stronger on tamper-evidence, but
  they record runs, not claims.
- **Not writing into the user's agent config.** Emdash adds "marked entries to the agent's user config" for its hooks;
  CCManager's auto-approval lets a Haiku call decide whether a prompt needs manual approval; Claude Squad's auto-yes
  accepts all prompts. The room refuses these postures (the 2026-10-29 handoff-kit refusal).

## Projects read

| name | one line | stars | last commit | agents | URL |
|---|---|---|---|---|---|
| Agent Deck | tmux TUI for many agent CLIs; persistent "conductor" sessions, watchers, phone bridges, MCP pooling | 1,345 | 2026-11-30 | carried (archive keeps the conversation; resume; conductor persists) | https://github.com/asheshgoplani/agent-deck |
| Agent Orchestrator | desktop app + daemon; a main agent plans, workers per task in worktrees; CI and review routed back | 15,376 | 2026-12-02 | mixed: worker per task, but chat sessions hibernate and resume | https://github.com/OrchestratorInc/agent-orchestrator |
| Emdash | desktop app running many agent CLIs in worktrees, locally or over SSH; ticket intake | 6,332 | 2026-12-01 | per task; resume via hooks where supported (unsettled) | https://github.com/generalaction/emdash |
| Bernstein | policy-as-code scheduler; one LLM plan, then plain Python; janitor verifies; FIFO merge queue | 1,228 | 2026-12-02 | disposable ("per task batch, exit when done") | https://github.com/sipyourdrink-ltd/bernstein |
| Claude Squad | tmux + worktree TUI; pause/resume, diff tab | 8,910 | 2026-11-13 | kept until killed; per task | https://github.com/smtg-ai/claude-squad |
| CCManager | tmux-free PTY session manager across worktrees and projects | 1,281 | 2026-10-27 | carried-capable (copies Claude session data to new worktrees) | https://github.com/kbwo/ccmanager |
| Parallel Code | desktop app; agents in worktrees or Docker; review, arena, phone | 1,114 | 2026-12-01 | per task ("closing a task removes its worktree") | https://github.com/johannesjo/parallel-code |
| MCP Agent Mail (Rust) | MCP server: identities, threaded inboxes in git, file leases, build slots | 294 (Python original 2,244, deprecated) | 2026-12-02 | disposable by design ("ephemeral by design") | https://github.com/Dicklesworthstone/mcp_agent_mail_rust |
| Microsoft Conductor | YAML multi-agent workflows; typed outputs, human gates, dashboard | 510 | 2026-12-01 | per workflow step (unsettled) | https://github.com/microsoft/conductor |
| Vibe Kanban | kanban board of tasks run by agents in worktrees; **sunsetting** | 28,885 | 2026-12-01 | per attempt; expired workspaces cleaned up | https://github.com/BloopAI/vibe-kanban |
| OpenRig (re-check) | rig of Claude/Codex/Pi seats over tmux | 9,023 | 2026-12-02 | carried: "a stable role and address"; restore resumes or starts fresh | https://github.com/mvschwarz/openrig |
| Gas Town (re-check) | many Claude agents in named roles; git-backed work state | 18,962 | 2026-11-12 | disposable ("ephemeral sessions") | https://github.com/gastownhall/gastown |

"Last commit" is the newest commit on the default branch from the GitHub API. Stars as of 2026-12-02.

## What could not be read or settled

- Nothing was installed or run; every feature is as the README or doc states it.
- How Agent Deck detects working/waiting/done: "Smart polling" is all the docs read say.
- Agent Orchestrator: whether TUI-mode messages are pasted into a terminal ("through runtime handle"); retry limits for
  routed CI failures; what Windows behaviour is beyond the installer.
- Emdash: whether sessions are kept by default; how worktrees are cleaned up. Its README calls itself "Emdash Classic";
  whether a newer product replaces it was not checked.
- MCP Agent Mail: only the first 100,000 of 180,319 characters of the README were read.
- Bernstein: Windows support not stated; retry limits not stated.
- OpenRig: release notes v0.7.6 to v0.7.17 were not in the page read; only v0.7.18 to v0.7.26.
- Vibe Kanban: sunsetting; its MCP tools and session handling are not in the README; not studied further.
- Whether the room's board is already ferried in git (item 7), whether `heavy-run.js` recovers a dead holder (item 5),
  and whether the room's MCP servers are heavy enough to pool (item 10) are room-side checks this file did not run.
- Not studied: ruflo/claude-flow (82,767 stars; large, outside "smaller"), Code Conductor, crew, Tmux-Orchestrator
  (last push 2025-07-14), and Anthropic's own agent teams (native, not open source).

---

## Agent Deck

**What it is.** A Go/Bubble Tea TUI over tmux that "runs all your AI coding agents" (Claude Code, Codex, Gemini CLI,
OpenCode and more) and shows "which ones are working, waiting, or done". "Works on macOS, Linux and Windows (WSL)."
https://github.com/asheshgoplani/agent-deck

**Disposable or carried: carried.** Archiving "stops the tmux process" while the conversation, metadata, worktree and
parent link are preserved; `R` restores and restarts it; an account switch restarts with `--resume`. A conductor is "a
persistent agent session" with its own `CLAUDE.md`, `state.json`, `task-log.md`, and shared `POLICY.md`/`LEARNINGS.md`.
https://github.com/asheshgoplani/agent-deck/blob/main/docs/guide/sessions.md ;
https://github.com/asheshgoplani/agent-deck/blob/main/docs/guide/conductor.md

**Rows it addresses.** 1.2 (named persistent seats), 2.3/2.11 (`agent-deck session send <conductor> "[event] hint"`;
children report to a parent through links and a notifier "sends parent nudges"), 2.13 (four states: Running, Waiting,
Idle, Error; method not documented), 6.1/7.x (heartbeats "default 15 minutes"; standing orders checked each minute that
wake the conductor "only when output changes"), 6.5 (a cost dashboard and `agent-deck usage`), 5.1 (worktree per session,
fork into a new worktree). Watchers (webhook, GitHub, ntfy, Slack) are "triggers, not launchers"; webhooks need
HMAC-SHA256 signatures within 5 minutes, replays rejected. conductor.md as above.

**Better than us.** The wake cap and reply tiers (Worth taking 6); MCP pooling (item 10).

**We do that it lacks.** No access control on sends: any session can be sent to; its own doc suggests
`allow_dangerous_mode = true` so unattended conductors are not blocked by permission prompts (conductor.md). No gates on a
message's content; WSL only on Windows.

## Agent Orchestrator

**What it is.** A desktop app and daemon to "run a fleet of coding agents while keeping branches, reviews, and CI failures
manageable"; a project's main agent "plans the work, starts a worker for each piece in its own worktree, and comes back
only when something needs you". Downloads for macOS, Windows and Linux; about 40 agent CLIs.
https://github.com/OrchestratorInc/agent-orchestrator (moved from ComposioHQ/agent-orchestrator)

**Disposable or carried: mixed.** "every task gets its own agent, branch, and worktree" (README), but idle chat sessions
hibernate and resume, a handoff carries the "provider-native conversation ID", and terminal restore "falls back to a fresh
start when native history is unavailable".
https://github.com/OrchestratorInc/agent-orchestrator/blob/main/docs/architecture.md

**Rows it addresses.** 2.12 (chat-mode messages "enqueued as native provider turns in SQLite", batched when agent and
orchestrator messages wait together; one message per session at a time), 2.13/2.14/7.6 (status derived at read time;
Claude and Codex hooks report state; a reaper probes liveness every 5 seconds; adapters read the rendered TUI for
"composer occupancy"; it explicitly rejects inferring state from "tool duration, idle turns, output prose, or process
trees"), 5.5 (failures and conflicts routed to the owning worker; lanes Working / Needs you / In review / Ready to merge).
architecture.md and README as above.

**Better than us.** Status from durable facts, and a probe failure never read as death (Worth taking 3); owner routing
(item 9).

**We do that it lacks.** No address table, owed hand-back or ring gates in anything read; no landing train or heavy-run
lock (no numeric concurrency cap or merge queue "is described").

## Emdash

**What it is.** "The open-source desktop app for running coding agents in parallel": each agent in its own worktree and
branch, locally or over SSH/SFTP; issues from Linear, GitHub, Jira and others sent to an agent; diff, PR, CI checks and
merge in the app. MSI installer and portable EXE for Windows. https://github.com/generalaction/emdash

**Disposable or carried: per task; resume where hooks allow.** Lifecycle hooks "support session resumption"; whether
sessions are kept by default is not stated (README).

**Rows it addresses.** 1.20 (remote projects over SSH, credentials in the OS keychain), 2.13 (status and notifications via
hooks), 5.1 (worktree per agent). README as above.

**Better than us.** Nothing beyond the combined file and the items above that is worth the cost; ticket intake from
trackers has no room row.

**We do that it lacks.** It writes "marked entries" into the agent's user config for its hooks, the posture the room
refused; no messaging between agents; no landing train.

## Bernstein

**What it is.** A "governance layer" for agents run "on policy as code": one LLM call decomposes a goal into tasks "with
roles, owned files, and completion signals", then a plain-Python scheduler hands them out; 55 adapters.
https://github.com/sipyourdrink-ltd/bernstein

**Disposable or carried: disposable.** Agents are spawned "per task batch, exit when done"; "no persistent agent
processes". https://github.com/sipyourdrink-ltd/bernstein/blob/main/docs/architecture/ARCHITECTURE.md

**Rows it addresses.** 5.5 (FIFO merge queue "with conflict routing"; merge-capable runs refused from the default
branch), 5.6 (worker health telemetry "pauses new claims" when disk, memory or latency cross thresholds), 2.19/6.5
(`can_spawn()` false once spending reaches the budget stop; it admits a restart cannot reconstruct exact prior cost),
3.14/3.15 (the janitor checks tests, files, lint and types; a separate LLM reviewer can re-queue corrections), audit (a
replay journal on every run; opt-in HMAC-chained log; Ed25519-signed receipts checked offline with `bernstein verify
receipt`). README and ARCHITECTURE.md as above.

**Better than us.** Tamper-evident run receipts; the per-task "owned files" declared at planning time (the lease idea in
a different form).

**We do that it lacks.** Carried seats; messaging beyond a bulletin board and the backlog ("share no mutable workspace by
default"); Windows not stated.

## Claude Squad

**What it is.** "a terminal app that manages multiple Claude Code, Codex, Gemini (and other local agents including Aider)
in separate workspaces", each in a tmux session and a worktree. https://github.com/smtg-ai/claude-squad

**Disposable or carried: kept until killed.** `c` "Commits changes and pauses the session", `r` resumes, `D` deletes.

**Rows it addresses.** 5.1, 2.13 (preview and diff tabs). README as above.

**Better than us.** Nothing to take; it is the simplest form of the shape.

**We do that it lacks.** Messaging of any kind; gates; its auto-yes mode "will automatically accept prompts"; Windows not
stated (tmux required).

## CCManager

**What it is.** A CLI to run and manage many agent sessions across worktrees and projects; "completely self-contained",
no tmux, "PTY-based session management". https://cdn.jsdelivr.net/npm/ccmanager@4.4.3/README.md ; https://github.com/kbwo/ccmanager

**Disposable or carried: carried-capable.** It copies Claude Code session files to a new worktree so history carries over;
open sessions are recorded in `sessions.json` and restarted next launch, but "doesn't restore ... the assistant's
conversation" unless a preset passes `--resume`.

**Rows it addresses.** 5.1 (post-create hook, `.worktreeinclude`), 2.13 (Idle/Busy/Waiting with a strategy per agent),
3.x (experimental auto-approval: Haiku decides if a prompt needs manual approval, falls back to manual on error). README
as above.

**Better than us.** Carrying the conversation into a new worktree (Worth taking 8); `.worktreeinclude` (item 11).

**We do that it lacks.** Messaging between sessions; letting a model approve prompts is the opposite of fail-closed.

## Parallel Code

**What it is.** A local desktop app: "Ten agents. Ten branches. One afternoon." Each task gets "a branch and a git
worktree", optionally a Docker container; a diff viewer whose comments go back to the agent; an arena; phone access over
Wi-Fi or Tailscale. macOS and Linux only. https://github.com/johannesjo/parallel-code

**Disposable or carried: per task.** "Closing a task removes its worktree"; persistence across restarts not stated.

**Rows it addresses.** 3.14/3.15 ("confidence ratings from a separate reviewer model"), 5.5 ("Finish merges the branch or
pushes it for a pull request"), 2.13 (board: Needs you, Stopped, Working, In pull request).

**Better than us.** A different-model second opinion is a click (already OpenRig take #1).

**We do that it lacks.** Windows; messaging; carried seats.

## MCP Agent Mail (Rust)

**What it is.** "a mail-like coordination layer for AI coding agents" as an MCP server with a CLI, TUI and web UI; PowerShell
installer and Windows binary. https://github.com/Dicklesworthstone/mcp_agent_mail_rust (the Python original is marked
deprecated: https://github.com/Dicklesworthstone/mcp_agent_mail)

**Disposable or carried: disposable by design.** Identities are "ephemeral by design"; "Agents die all the time" and any
agent "can vanish without breaking the system"; retired names can be un-retired.

**Rows it addresses.** 2.10 (contact policy; cross-project sends fail with `CONTACT_REQUIRED` without an approved link;
`block_all`; no broadcast), 2.16 (`ack_required`), 5.1 (file leases), 5.6 (build slots; git shell-outs serialised by a
per-repo `flock`), 4.x (messages, leases and profiles as Markdown in git, SQLite index, full-text search), session start
(`macro_start_session`: "ensure project + register agent + reserve files + fetch inbox"). README as above.

**Better than us.** Leases (1), slots (5), the git archive of messages (7).

**We do that it lacks.** A thread kept across tasks; gates on what a message says; a refusal (not a request) for an unpaid
hand-back.

## Microsoft Conductor

**What it is.** A CLI for "repeatable, deterministic, and version-controlled" multi-agent workflows in one YAML file:
Jinja2 routing, parallel and for-each groups, human gates, typed `output:` fields, a live DAG dashboard. Copilot SDK by
default; Claude Agent SDK experimental; Windows supported via PowerShell. https://github.com/microsoft/conductor

**Disposable or carried: per workflow step (unsettled).** The README does not say.

**Rows it addresses.** 2.20/3.1 (typed outputs between steps, validated before run; combined file item 1), 2.6 (human
gates), 2.19 (max iterations, timeouts).

**Better than us.** It checks a workflow's references before it runs; otherwise covered by the combined file.

**We do that it lacks.** Long-lived seats; the whole record.

## Vibe Kanban

**What it is.** A kanban board where each task runs in a workspace with "a branch, a terminal, and a dev server", inline
review comments go "directly to the agent", and a built-in browser. The README header says it "is sunsetting".
https://github.com/BloopAI/vibe-kanban

**Disposable or carried: per attempt**; `DISABLE_WORKTREE_CLEANUP` implies expired workspaces are removed.

**Rows, better, lacks.** Row 5.1 only. Not studied further because it is being wound down.

## OpenRig (re-check since 2026-10-30)

Was v0.7.5, 8.4k stars (`research/openrig_against_consonance_2026-10-30.md`); now v0.7.26 (2026-11-29), 9,023 stars, last
commit 2026-12-02. https://github.com/mvschwarz/openrig ; https://github.com/mvschwarz/openrig/releases

**Changed (v0.7.18–0.7.26, from the releases page):** held messages "typed once the seat's input is clear" (0.7.25,
the typing guard the October study ranked #2, now default behaviour); the AskUserQuestion known limit (Worth taking 2);
optional Claude hook delivery (0.7.19); the PreCompact hook builds a restore packet "from large transcripts", in the
background (0.7.22–0.7.23; the October study's take #3 in a stronger form); MCP tokens limited to named tools
(`rig mcp token add --allow`, 0.7.24); handoffs carry a return route (0.7.18, 0.7.24); per-seat Linux `memory_max` and
`tasks_max` (0.7.19–0.7.18); usage-limit wakes retried at the stated reset (0.7.20); idle seats may stop under an opt-in
policy (0.7.25).

**Unchanged:** "native Windows isn't supported", WSL2 only; no change to edge enforcement or caller attribution in the
README. The October verdict and its first falsifier stand.

**Disposable or carried: carried, role first.** A seat is "a stable role and address"; the conversation can change
while identity and authored context remain; restore reports resumed, fresh-primed, awaiting-decision and so on (README).

## Gas Town (re-check since 2026-11-25)

The November file read it through secondary sources. Since 2026-09-01 its 13 commits are dependency and security fixes
only (newest 2026-11-12); the newest release is v1.2.1 (2026-06-06). Nothing changed since 2026-11-25. The README was read
now for primary citations. https://github.com/gastownhall/gastown ; https://api.github.com/repos/gastownhall/gastown/commits

**Disposable or carried: disposable** (the known case). Polecats have "persistent identity but ephemeral sessions";
persistence lives in git-backed hooks that "Survive crashes and restarts" and the Beads ledger.

**Rows it addresses.** 5.5 (the Refinery: batches, gates, bisecting queue; "polecats never push directly to main"), 2.11
(mailboxes; `gt mail check --inject`), 7.12 (the Witness "detects stuck agents and triggers recovery"), concurrency
(`scheduler.max_polecats`, default unlimited; "Scale comfortably to 20-30 agents").

**Better than us.** The bisecting merge queue (Worth taking 4).

**We do that it lacks.** The thread kept; native Windows (full workflows "require WSL").
