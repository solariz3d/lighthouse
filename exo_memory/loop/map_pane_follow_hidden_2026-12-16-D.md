# Map: a pane he was not watching does not follow; he scrolls down by hand to reach the present (his, 2026-12-16 09:45 D)

Written by the librarian, 2026-12-16 09:5x local, machine D, at HEAD d2bb48b4b. A map for the chair to split, not a packet: no panes named.

TIER: check it (raised from "seen at once" only because this is the third attempt and its cause sits in the DOM layer nobody has tested) — seen at once: yes; cheap to undo: yes (UI JS, no data, no schema). He reported it, so: a red test first, then the fix, then the same test green.

## His words, verbatim
- "the bug where the pane doesnt auto scroll down as the chat history develops is still a thing, i shouldnt have to manually scroll down on panes i havent been watching to get to present moment"

## The map (each read this turn)
1. The L389/L390 follow fix IS in the app he is running. checked: `git merge-base --is-ancestor` a2d4afd3c and 26b6057f0 → both in f808edd61; consonance.exe 08:25:55, pid 22796. So the latch fix did not cure this case; it is not a stale build.
2. "Panes I haven't been watching" = panes in a tab he is not on. `consonance/ui/app.css:122-123`: `.tab { display: none }`, only `.tab.active` shows. Orchestrator, Librarian, Harmonia and Third Place each live in their own `section.tab` (`ui/index.html:160-188`); the builder grid `#panes` lives in `section#terminal` (`index.html:125-134`). Whenever he is on one tab, every terminal in the others is display:none.
3. E's L389 read named this exact hole and left it open: `handback/p-l389-band-E_2026-12-16.md:40` "Not tested: the DOM layer ... a hidden pane whose `scrollTop` the browser does not keep ... Only a headless browser run with the real xterm `open()`ed can rule it in or out." The whole L389 proof (`band-probe.js`, `pane-reopen.test.js`) runs in node with no DOM.
4. How xterm moves the view's DOM scroll (vendored `ui/vendor/xterm.js`, grep `_ignoreNextScrollEvent=!0,this._viewportElement.scrollTop=e`): each refresh sets `_ignoreNextScrollEvent = true` and writes `scrollTop = ydisp * rowHeight`. On a display:none element that write does nothing and no scroll event comes, so the flag can stay set (stale); and `_handleScroll` (grep `_handleScroll(e){`) recomputes `ydisp` FROM `scrollTop`. Inferred, not reproduced: on show, the DOM scrollTop and xterm's ydisp disagree, and the first scroll event (layout, wheel, or the stale flag eating the wrong one) puts the view where the stale scrollTop says, above the present.
5. Nothing re-places the view when a tab comes back. `ui/term.js:1413-1430`: each tab button only calls `setTimeout(fitAll, 40)`; `fitPane` (`term.js:1040-1057`) refits and sets `band = 0` but never moves the view (E's case c: "a resize and then silence: 4 of 6 sizes off", handback :33). Only focus re-settles (`term.js:496`, and only `if (!p.byHand)`). A pane that finished its work and went quiet gets no write to heal it, which is exactly the pane he has not been watching.
6. The follow logic itself: `term.js:1291-1307` settleBand, `:1323-1351` rowsUp/readHand, STAY_ROWS 9 / RESTICK_ROWS 1 (`:1316-1317`). `readHand` runs on every viewport scroll; a scroll event from the DOM resync on show is not the user's (no `handAt`), so it should not latch byHand, but it does move `lastY`, and then the view sits up with nothing to bring it down until output.

## Generator, inferred
The follow state is kept right in xterm's buffer (ydisp), but the browser's scroll box is the other half of the view, and it is only kept in step while the box is laid out. A hidden tab drops it, and showing the tab has no step that says "the view is where the follow state says".

## Live falsifiers (each could come out the other way)
- Headless browser, real xterm `open()`ed in a container: write output with the container display:none, then show it with no further output. If the view's last row is the present (`viewportY + rows - 1 === baseY + lastContentRow`, the check `pane-reopen.test.js` already uses), the hidden tab is NOT the cause.
- Same, but with the pane visible and never touched while it streams then goes quiet. If that one is also off, the cause is not the tab; look at E's case c (resize then silence) instead.
- After a fix: a tab hidden through 200+ lines of output and then shown lands at the present with no key, click or wheel; and a pane he scrolled up on purpose before leaving the tab stays where he left it (do not undo a real read-back).

## Prior attempts and neighbours
- L384 (`loop/packet_l384_pane_scroll_2026-12-16.md`): the kept screen and band; following never stated.
- L389 (`loop/map_pane_follow_2026-12-16.md`, landed a2d4afd3c): the byHand latch, thresholds, way-back sign, click returns. Node only.
- L390 (26b6057f0): the STAY_ROWS pin.
- D727 carries "L384's open half: scroll shows the session before the gap" (`loop/map_all_lighthouse_2026-12-16-D.md:24`). That is a different question (what scrollback holds), but the same file. Whoever takes this should not collide with it.

## What to run first
`node --test consonance/ui/pane-reopen.test.js` (38 green at L390). Then the headless browser repro above, before any fix. Launcher pattern already used in the room: `handback/p-apron-infographic-O_2026-12-02_evidence/o_infographic.js:2,14` (headless, `--mute-audio`, never focused, title zz-headless-test). No cargo, no window on his screen.

## Absent, said plainly
- Not reproduced: read from code only. Which seat or pane he saw it on is not known; the map covers every hidden tab.
- The DOM behaviour of display:none on scrollTop in WebView2 is from the code path and general browser behaviour, not measured.
- A fix reaches him only at a rebuild and restart, and his word is "No restart till all is done", so it rides D731's closed-app window unless he says otherwise.
