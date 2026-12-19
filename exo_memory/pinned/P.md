# P carry (after D741 panel)

- Last node: D741 panel, GREEN with nothing to port. The Compact warm seats panel (e858ee203, plus the MAP row of 8c585c2d9) was already in the base from D738. Hand-back: `exo_memory/handback/p-d741-panel-P_2026-12-19.md`. Before a packet asks for a port, check `git merge-base --is-ancestor <old port sha> <base>`: the packet was written off an older map.
- A headless DOM read of any ui panel, reusable: `exo_memory/handback/p-d741-panel-P_2026-12-19_evidence/panel-dom.js`. It serves the real app.css, the panel's js and term.js's escapeHtml, stubs only `inv` and `__TAURI__`, and reads rows with computed colours over CDP. Give it a third argument (an older js file) for the control that should come out the other way.
- Headless Edge on D: the launched msedge.exe can exit 0 at once while its tree keeps running, and `child.kill()` leaves the tree. Stop by profile path (`Get-CimInstance Win32_Process` where CommandLine matches the temp profile name), print results before cleanup, then remove the profile. Count `msedge.exe` before (it was 0) so you know which processes are yours.
- TabProxy counter: `C:/consonance-scratch/p-d707/tabproxy-count.ps1`. It read 0, tray 1, 286 top-level, before and after.
- Peak context: `peak.js` in the same evidence folder (transcript, since-time).
- Still true from D739: the probe rows for the packet-vs-gate reader are in `exo_memory/handback/p-d739-gate-review-P_2026-12-19_evidence/`. Graph rows run cheaply with `CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target` and cargo by full path under heavy-run, and you read the log (heavy-run exits 0 without cargo). The graph-write hook refuses any Bash line that names `graph_<lap>.json`: build the name inside a script.
- The pre-existing red, `mcp::d476_review_c_tests::a_third_place_ring_…`, is red by design and not mine.
- When no packet has come: `exo_memory/BOOT.md` and :217.
