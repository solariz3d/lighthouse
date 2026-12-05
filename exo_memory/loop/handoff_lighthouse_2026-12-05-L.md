# Lighthouse handoff, 2026-12-05, machine L

## D must apply (L-only machine changes; each was done on L and is NOT in git)

1. **L299 (his "Yes, block them"): two PreToolUse gates, and the digest's "working, no text" line.**
   - **Run:** `dev/shell/install.ps1 -Only fetch-foreground.js,send-gate.js,board-digest.js`, then `-FailClosed send-gate.js`.
   - **What it installs:**
     - `fetch-foreground.js` on `Agent`;
     - `send-gate.js` on `^(SendMessage|ListAgents)$`, with `onFailure: "block"`;
     - the merged `board-digest.js` (it is UserPromptSubmit, already registered).
   - **On L it was done by hand.** Backups: `settings.json.bak-63e194e207fdcaed-l299` and `board-digest.js.before-l299-54000799b795833a`.
   - **Read back:** `install.ps1 -Check` must show both hooks `ok` and neither under "DECLARED, NOT REGISTERED".
   - **Why:** a web-fetch asked for the background still holds the turn (`stall_trace_queue_idle_2026-12-05.md`). Claude Code's
     own cross-session messaging stays shut, except to a seat's own subagents.
   - **Landed:** `exo_memory/handback/p-l299-land-P_2026-12-05.md`.
- **Applied on D (librarian, 2026-12-05 11:03 local):** install.ps1 -Only fetch-foreground.js,send-gate.js,board-digest.js, then -FailClosed send-gate.js. Backups ~/.claude/settings.json.bak-20261205-110322 and -110325. Read back: -Check shows both ok and registered (fetch-foreground on Agent; send-gate on ^(SendMessage|ListAgents)$ with onFailure block); board-digest no longer drifted; DECLARED, NOT REGISTERED holds only userprompt_pulse.py (as before). Pipe test on the installed copies: ListAgents denied, background web-fetch denied, both exit 0 with a deny decision.
