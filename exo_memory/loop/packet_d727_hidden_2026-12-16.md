# Packet D727 node hidden (C): a pane in a hidden tab stops following (chair, 2026-12-16 09:5x D)

LAP: D727 (the LAP.md row). LEDGER ID: D727. Joined to D727 by dispatch, NOT by re-registration: graph_D727.json is unchanged, because re-registering re-delivers every root and fresh, gates, scroll and check are already handed back. So the app's ring does not know this node. The review (A) covers it by an amendment rung to A; Harmonia (R) lands it with D727, rung by the chair by hand.

TIER: check it — seen at once: yes; cheap to undo: yes. Raised from just do it by the librarian: third attempt, DOM layer untested. He reported it, so: a red test first, then the fix, then the same test green.

HIS WORDS (09:45 D, via the librarian's ring and map :5):
- "the bug where the pane doesnt auto scroll down as the chat history develops is still a thing, i shouldnt have to manually scroll down on panes i havent been watching to get to present moment"

THE OBJECT: exo_memory/loop/map_pane_follow_hidden_2026-12-16-D.md (commit a7d1b0b7f). Read all of it yourself; items 2-6 carry the sites (app.css:122-123, index.html:125-188, term.js:1040-1057, :1291-1351, :1413-1430, :496; vendored xterm `_handleScroll`, `_ignoreNextScrollEvent`). Lines may have moved under your own D727 scroll commit 61a9fd414; check each.

WHY YOU: you own term.js in D727 (node scroll, handed back 25eeb2af0). Build on that, so the two changes to term.js never collide.

BASE: C:/consonance-scratch/c-d727/wt 25eeb2af0 (your d727-scroll-C tip, which sits on the graph base 526bab64a). New branch d727-hidden-C from that tip.

ALLOW (commit by named paths, only these, plus your hand-back, its _evidence and exo_memory/map/C.md):
- consonance/ui/term.js
- consonance/ui/pane-reopen.test.js
- one new browser test file under consonance/ui/ (name it; e.g. pane-hidden.test.js)
- consonance/src-tauri/src/MAP.md (your own rows; the new test file needs its row, under the same section as pane-reopen)

THE WORK
1. Run `node --test consonance/ui/pane-reopen.test.js` first and write its count.
2. Red first: a headless-browser test with the real vendored xterm open()ed in a container. Write output while the container is display:none (200+ lines), then show it with no further output. Check the view's last row is the present (the check pane-reopen.test.js uses). Run the map's second falsifier too (visible, untouched, stream then quiet). Write which came out red. If the hidden case is green at your base, stop and hand back: the tab is not the cause, and say what is.
3. The fix: when a tab comes back, the view goes where the follow state says. A pane he scrolled up on purpose before leaving stays where he left it.
4. The same test green, plus the read-back edge. pane-reopen.test.js stays green.

STANDING
- Headless browser: the system Edge or Chrome, `--headless`, `--mute-audio`, title zz-headless-test, windowsHide, never focused, no window on his screen. Kill only the process you started. No new npm dependency; if you find you need one, stop and say so in the hand-back.
- No cargo needed; no restart, no swap of the running exe. The fix reaches him at D731's restart.
- His game never pauses this; no frame-time figure.
- You may refuse any part; write which part and why.

HAND-BACK: exo_memory/handback/p-d727-hidden-C_2026-12-16.md, committed on d727-hidden-C. Hand back with hand_on naming lap D727 and that path. If hand_on refuses an unregistered node, that refusal posts to the board; stop there, the chair reads it.
Map line: C, D727 hidden, a hidden tab's pane comes back at the present.
Code-map line: consonance/src-tauri/src/MAP.md row for the new browser test, and the term.js row if its behaviour line changes.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.
