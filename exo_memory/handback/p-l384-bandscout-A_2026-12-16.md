# Hand-back: L384 round 2 (ledger L385), band-scout (A, L, 2026-12-16 03:0x)

Cut short at the chair's 02:55 order: tier "just do it", no 5-turn proof run, the method in a few lines. Nothing in any repo was changed.

## The method: (a), a settle hook that moves the viewport, never the buffer
Method (b), a local shift, is out. Method (a) is the one to build.

**Why (b) is out.** The stream that reaches xterm in the app is not Ink's. It is the Windows pty's own repaint.
- checked: `node replay.cjs stream2.jsonl` → `{"cup":104,"cuu":0,"sd":0,"su":0,"bytes":10249}`: 104 absolute cursor positions, 0 relative cursor-up moves, 0 scroll-up or scroll-down orders.
- checked: `grep -n 'portable-pty' consonance/src-tauri/Cargo.toml` → `:17 portable-pty = "0.8"`. inferred: on Windows that crate is ConPTY, the same layer my recorder ran under.
- So any shift made locally in xterm is overwritten by the next absolutely placed repaint: torn by construction.

**What generates the band (a correction to the packet's :19 and the brief's :11).** There are no cursor-up moves in the stream to erase anything. While the live block is tall, the screen scrolls and rows go into scrollback; when the block shrinks, the pty repaints a shorter screen and no terminal pulls rows back out of scrollback. The blank rows are what is left.

**What C builds, in `consonance/ui/term.js`:**
1. **At the write, `:81-83`** (the `pty-output` listener; working tree at a84697e24). Before the write, sample `own`: the viewport's distance from the bottom (`baseY - viewportY`) equals the band this pane last applied (`p.band`, 0 at first), or is 0. Then `p.term.write(data, () => settleBand(p, own))`.
2. **`settleBand(p, own)`:**
   - If `own` is false, he has scrolled: do nothing. This is the no-yank rule.
   - Only on the normal buffer (`buffer.active.type === 'normal'`).
   - `k` = the blank rows at the bottom of the screen, counting up from the last row and stopping at the first row with text or at the cursor's row; then capped at `baseY` (no scrollback, no move).
   - `k` smaller than `p.band` (the content grew): apply at once, so nothing is ever hidden under the pane's edge.
   - `k` larger than `p.band` (the content shrank): apply only after about 150 ms with no further output. The repaint passes through tall blank states mid-flight: the replay saw 18 blank rows for a few milliseconds.
   - Apply = `term.scrollLines(distance - k)`, then `p.band = k`.
3. **The terminal's options, `:449`:** `scrollOnUserInput: false`. Left on, each key he types jumps the view to the bottom and the hook pulls it back, a jitter of `k` rows per key. checked: `grep -c scrollOnUserInput consonance/ui/vendor/xterm.js` → 1, so the vendored xterm knows the option. To keep today's habit, on `term.onData`, if the view is not at `baseY - p.band`, scroll it there.
4. **Reset** `p.band = 0` in `resetForReopen` (`:1086-1117` in the brief) and after a resize.
5. **The proving row** for `consonance/ui/pane-reopen.test.js`: make the count a pure function of (the screen's rows as text, the cursor's row, `baseY`). Rows 40, last text on row 35, cursor on 33, `baseY` 32 → 4. The same with `baseY` 2 → 2, and with `baseY` 0 → 0. A blank cursor row under the text counts as content.

checked: `grep -c 'scrollToBottom\|scrollLines\|scrollToLine' consonance/ui/term.js` → 0. Nothing in term.js moves the viewport today, so the hook has no rival.

## What was tried, once
- **The stream:** `C:\consonance-scratch\a-l384-band\stream2.jsonl` (84 lines, sha256 d1cf9d9614ac1d76…). One Claude Code 2.1.348 session, classic renderer (`CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1`), 120 x 40, model haiku, hooks and MCP off, two turns ("say ok", then 50 numbers one per line), then `/exit`. Each pty chunk is kept with its time.
- checked: `node replay.cjs stream2.jsonl` → at turn end 1, 25 blank rows with `baseY` 0 (the screen was never full); at turn end 2, 1 blank row with `baseY` 32.
- checked: `node hook.cjs stream2.jsonl` (method (a), applied after every chunk, no delay) → `{"chunks":72,"moved":4,"hidden":0,"maxBand":18}`. At turn end 2 the last content row is viewport row 39 of 0-39, and the cursor is in view. In 0 of 72 chunks did content or the cursor fall under the viewport.

## Against the three conditions
- **The input on the last content row:** held at the one turn end that had scrollback (above). Two turns, not five.
- **No yank while he has scrolled up:** not tried. A replay has no hand on the wheel. It rests on the `own` sample in step 1.
- **The next redraw not torn:** held by construction. The hook moves the view and writes nothing to the buffer, so every absolute position the pty sends still lands where it did. The replay's buffer is the same with and without the hook (inferred from that; I did not diff the two).

## Step 1, the setting: none found
A reader agent fetched the official pages; I did not read them myself, and its quotes came through a summarising fetch, so they are its wording until checked on the live page.
- **None found** that keeps the classic input anchored or stops the blank rows. The only documented "input stays at the bottom" is the fullscreen renderer's (code.claude.com/docs/en/fullscreen), which is ruled out here for its lack of scrollback.
- Pages it fetched: env-vars, fullscreen, terminal-config, settings, the settings-reference index, and the changelog from 2.1.348 down. Not read: the settings reference's per-key entries (truncated), so the `tui` key's full entry is unread.
- Two near misses, neither tried:
  - `CLAUDE_CODE_NEW_RENDERER` (env-vars page): set to `0` or `1` to leave or join a rewritten renderer that is rolling out. The docs do not say whether it changes the classic live block.
  - `spinnerTipsEnabled` (settings reference): hides the tip in the spinner. One row fewer at most; it anchors nothing.
- The changelog has no line about anchoring or trailing blank rows in the classic renderer. checked: `claude --version` on L → 2.1.348, past both classic-renderer fixes it lists (2.1.282, 2.1.326).

## Corrections of my own
- **The first recording was not a turn.** The trust prompt's first choice is "No, exit", and my Enter took it: the session ended at 5 s with exit 1 (`stream1.jsonl`, 14 lines). The second run sends Down, then Enter.
- **My band is 1 row, his is about 4.** My session ran with hooks off and no queued line, so its live block was short. The stream shows the mechanism, not his size.

## Left out, and why
- The five turns, his scroll mid-stream, the real term.js and a browser: cut by the 02:55 order. His eyes after the restart are the check.
- The vendored xterm's version: not identified. The replay used `@xterm/headless` 5.5.0. inferred: the scroll calls used here behave the same in the vendored copy.

## Left on disk, nothing running
- `C:\consonance-scratch\a-l384-band\`: `record.cjs`, `replay.cjs`, `hook.cjs`, the two streams and their final screens, an empty `cwd\`, and `node_modules` with two scratch-only packages (`@lydell/node-pty`, `@xterm/headless` 5.5.0). No product gained a dependency.
- inferred: Claude Code's own state now trusts `C:\consonance-scratch\a-l384-band\cwd` and holds two short session transcripts for it (about 3 haiku turns of usage in all).
- checked: the stream holds 0 email-shaped strings (a regex count over the decoded bytes).
- No BASE line: the 02:55 order says none, scratch only.

SOURCES: C:\Consonance\lighthouse\exo_memory\loop\packet_pane_band_resume_2026-12-16.md · C:\Consonance\lighthouse\exo_memory\loop\brief_pane_band_2026-12-16-L.md · C:\consonance-scratch\a-l384-band\stream2.jsonl
NEXT: C build keptscreen-2 item 2 from "What C builds" when the round-2 graph delivers it
