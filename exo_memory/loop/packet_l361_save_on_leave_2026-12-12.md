# Packet: leaving the builder for the hub never loses unsaved work (librarian, D, 2026-12-12 15:0x)

LAP: L361 — the L→D handoff of 12-12; a mini lap on the hub, at his 15:02, ahead of the other hub packets
TIER: prove it — seen at once: no (the loss is found after the fact); cheap to undo: no (the track is gone). Category: stored data.

## His words, 15:02 (D)
"also critical bug found that should have been built on the first try, but if you open builder, build something, then come back to the hub, it doesnt prompt you to save if you havent and you lose everything"

## What the code says should happen (builder main 4da9526, read)
- The builder's ‹ HUB slab calls `toHub = NAV.makeLeave(...)` (`app/index.html`:429), which asks `leaveAsk` ("Save before leaving?", :389-395) when `closeDirty()` is true.
- `closeDirty = () => !!shell.getState().dirty` (`app/index.html`:472). If `dirty` is false, nothing is asked and the page navigates.
- So he lost work by one of these, not yet known which:
  - (a) `dirty` is false for work he built: for example a new track built from scratch or from words, never saved, that the shell does not count as changed;
  - (b) he left by a path that never reaches `toHub`: the mouse's back button, Alt+Left, or any other WebView2 history step back to `home/index.html`;
  - (c) the prompt failed and the handler went on (closer.js: "a prompt that fails goes").

## Order
1. **Red first.** Reproduce his path on the real page, headless (never a window on his screen): open the hub, Build, build a track as he would (from nothing, and from words), go back to the hub by every way out: ‹ HUB, the mouse back button, Alt+Left. Each case that leaves without asking is a red row. Name which of (a), (b), (c) it is.
2. **Fix at the cause.**
   - For (a): unsaved means "differs from the last save, or never saved and not empty", whatever built it.
   - For (b): every way out of the builder page asks the same question, or is closed off. A page-level guard (`beforeunload` or the WebView2 navigation hook) catches what the slab does not.
   - For (c): a prompt that fails must not throw away unsaved work. Keep the autosave and say so, or stay.
3. **Recovery.** Check that the autosave ("Don't save keeps the autosave for recovery") actually brings the track back when he returns to Build. If it does not, that is its own red row.
4. Green: every row from step 1 asks, and Cancel stays, Save saves, Don't save leaves a recoverable autosave.

## Checks (prove it)
- The red rows before the fix, green after, in the hand-back with the commands.
- The tests that read app/index.html, app/closer.js, app/home/nav.js, plus the mutation runs that cover closer.js and nav.js (the harness whole, prove tier).
- No full suite (COMMITTEE 12-12: the full suite at a release).
- Headless only, never his screen; announce any hub launch on the board.

## Falsifier
This failed if, after the install, he builds a track, leaves for the hub by any way he uses, and is not asked; or is asked, chooses Don't save, and cannot get the track back from the autosave.
