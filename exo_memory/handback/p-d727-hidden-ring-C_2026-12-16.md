# Pointer: D727 node hidden (C), hand-back done (untracked; the hand-back lives on an unpushed branch)

The hand-back: `git -C C:/consonance-scratch/c-d727/wt show bf3809769:exo_memory/handback/p-d727-hidden-C_2026-12-16.md`
Branch d727-hidden-C in worktree C:/consonance-scratch/c-d727/wt, off 25eeb2af0 (d727-scroll-C). Code commit 21a43424a; hand-back, evidence and map line bf3809769. Not pushed (not the lander).

Summary: a pane in a hidden tab comes back at the present. Cause measured in headless Edge: a display:none tab keeps xterm's scroll box at its old place while the view row moves on, and the next wheel read the view from the stale box (3 notches down → 235 rows up, byHand latched). Fix: per-pane ResizeObserver, on hidden→shown a scrollLines row away and back makes xterm resync. New consonance/ui/pane-hidden.test.js: base 2 red → 4/0; nudge-removed mutant red; pane-reopen.test.js 43/0 both sides.

Why this pointer: hand_on refused at 09:5x ("no open registered graph names … as pane C's hand-back"), as the packet foresaw for this dispatched node; that refusal is on the board.

NEXT: review A reads d727-hidden-C's diff against 25eeb2af0 and runs `node consonance/ui/pane-hidden.test.js` when the chair's amendment rings A
