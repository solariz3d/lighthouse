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

2. **L299 joint landing: the native branch is built and installed, and switched OFF. Pending his Q2 (peer label).**
   - **Built into the exe:** O's open-dialog guard and B's native branch inside `inject_to_pane`. The native seat skips the idle Hold.
     With nothing switched on, every seat is pasted as before.
   - **NOT done on L, pending his Q2 (peer label):**
     - `"native_delivery": "<letter>"` in `~/.consonance.json`. It stays unset (checked: absent on L at the landing).
     - `consonance/hooks/native-inbox.js` as a SessionStart hook in `~/.claude/settings.json`. It is not registered; `install.ps1`
       keeps it in `$unmanaged` until the switch.
   - **When he answers Q2, do both on L and D together**, in the order `p-l299-native-B_2026-12-05.md` §4 gives: register the hook,
     set the key, restart that seat.
   - **Landed:** `exo_memory/handback/p-l299-land2-P_2026-12-05.md`.

## The rest of tonight's room work for D (librarian, 07:3x L)

3. **L294, slim seats (usage):** the "D must apply" section of `loop/packet_room_usage_slim_seats_2026-12-05.md`. Apply it as written.
4. **L295, the STOP/HOLD interrupt:** built, landed and pushed (merge 252d8f68e, 30666c39a). On D it arrives with the build. Its owed live probe has not run anywhere, because L's app still runs the 02:50 process. Run it after the first restart on either machine (`loop/packet_room_interrupt_busy_pane_2026-12-05.md`, the registered rows).
5. **Restart on L is owed.** The installed exe carries L295, the open-dialog guard and the native branch (off). None of it is live until Consonance restarts. He asked at 06:1x "is all the work done to restart"; the room was clean once P's L299 landing rang.
6. **Open for him (Q2):** may native messages arrive labelled "another Claude session ... a teammate's request"? His Q1 answer stands: plain priority only, and no denial in his name. The Q2 answer in the dialog was likely a forced Enter (`handback/p-l299-dialog-O_2026-12-05.md` §1). Ask again, in text.
7. **Usage, measured tonight (`handback/p-l299-usage-C_2026-12-05.md`):** native delivery saves at most about 1.5%, and fewer hops under 1.5%. The lever is context size (chair 229k per request, panes 134.6k × 23 requests). That is the next usage lap, measured first.
8. **Still unbuilt from the 12-02 approved list:** items 3-8 (fixed-form hand-backs, hook approval, refusal brake, pausing budget, gate-rule examples, "interrupted" status). See `loop/handoff_lighthouse_2026-12-02-L.md`, "Approved for after 0.4.42".
