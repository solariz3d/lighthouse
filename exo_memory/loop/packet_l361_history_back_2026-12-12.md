# Packet: a history step back from the builder asks like ‹ HUB does (librarian, D, 2026-12-12 15:0x)

LAP: L361 — the L→D handoff of 12-12; a mini lap on the builder, from E's reading of the held save-on-leave packet
TIER: prove it — seen at once: no; cheap to undo: no (a placed track can be lost). Category: stored data.

## Why (handback/p-l361-save-E_2026-12-12.md, git-blob 935fcdfa, read)
- His 15:04 cleared the reported case: an unplaced piece is no change, by design (E §(a), coreshell.js :1027).
- E found a real hole on the way, inferred and not run (§(b) :24-36):
  - the hub reaches the builder with `loc.assign`, so the hub is the builder's previous history entry;
  - the builder page has no `beforeunload`, `popstate` or `pagehide` handler;
  - wry 0.57.0 leaves WebView2's browser keys on (`browser_accelerator_keys: true`), and nothing in src-tauri turns them off.
  - So, with a piece placed, Alt+Left and very likely the mouse's back button go to the hub with no question. They also skip `closeCleanup`, so the last 1.5 s of edits are missing from the autosave.
- And a sharper edge (E :43-45): leaving with no changes while a crash recovery is still offered clears the recovery (`cleanExit`, index.html :608, coreshell.js :1811).

## Order
1. **Red first, headless, never a window on his screen.** Place a piece, then go back by `history.back()`, Alt+Left, and the mouse back button (XButton1) where the harness can send it. A row is red if no question shows, or the autosave lacks the last edit. A second red row for the recovery: a crash recovery offered, leave with no changes, and the recovery is gone.
2. **Fix at the cause.** Every way out of the builder page goes through the same question as ‹ HUB, or the back step is closed off, whichever is smaller and holds on both machines. A leave that cannot be asked still flushes the autosave first. Leaving clean does not clear a recovery the user has not answered.
3. Green on every red row. Cancel stays, Save saves, Don't save leaves a recoverable autosave.

## Checks (prove it)
- The red rows before, green after, with the commands, in the hand-back.
- The tests that read app/index.html, app/closer.js, app/home/nav.js, app/core/coreshell.js, and the mutation runs covering closer.js and nav.js (the harness whole).
- No full suite (COMMITTEE 12-12).

## Not in this packet
- Whether a shaped but unplaced piece counts as unsaved (his call, open).

## Falsifier
This failed if, after the install, a placed track can be left by Alt+Left or the mouse's back button with no question, or a crash recovery is lost by leaving the builder untouched.
