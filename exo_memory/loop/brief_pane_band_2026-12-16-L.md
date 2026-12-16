# Brief: the blank band under a pane's input (classic renderer), 2026-12-16 L

Written by the librarian seat. Next lap after L385 lands; not dispatched while L385 is open (lap gate).

## His want
HIS, 01:1x 12-16: "id like the UI to remain clean and the same size you know?"
Read: the input box and status lines sit at the pane's bottom edge at all times, working or done, and the chat history stays scrollable above (L385's gain is not given back).

## What generates the band (inferred from his two screenshots, not from Claude Code's source)
- Seats run Claude Code's classic renderer since 00:5x (CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1 in each seat's .claude/settings.local.json; P's L385 spawn change sets it at pty spawn).
- While working, the live block at the bottom (spinner, tip, queued line, "esc to interrupt") holds ~4 more rows. At turn end it is erased with cursor-up moves; the terminal does not scroll back down, so those rows stay blank until new output.
- Fullscreen had no band because it redraws the whole alt screen; it is ruled out because the alt screen has no scrollback (librarian/2026-12-16.laptop.md 00:3x-00:5x).

## Where it lives
- consonance/ui/term.js:83: every pty byte reaches xterm through p.term.write here; a settle hook goes beside it.
- consonance/ui/term.js:456: scrollback 8000.
- consonance/ui/term.js:1086-1117: resetForReopen / keptScreen (C's L385 change touches these; build on L385's tip, not before).

## Step 1, scout (one idle pane, read and try only, 30 min cap)
1. Look up first: any Claude Code setting or env that keeps the classic input anchored or stops the shrink (docs settings reference; changelog since 2.1.33x). If one exists, the fix is a setting, stop there.
2. Otherwise try in a scratch page with xterm.js only, on a recorded pty stream of one Claude Code turn: (a) after a write settles, scroll the viewport up by the trailing blank rows when scrollback exists; (b) a local CSI n T / cursor shift that keeps Ink's relative cursor moves consistent. Report which keeps: input at the bottom edge after 5 turns, no jump while streaming, scroll-up history intact, Ink's next redraw not torn.
3. Name the one that holds, or say none does.

## Falsifiers for the build
- After 5 turns on a seat, the input row is the pane's last content row each time (screenshot at each turn end).
- Scrolling up mid-stream stays where he put it (no yank to bottom).
- L385's kept segment and divider still show after a ↻.

TIER: check it — seen at once: yes; cheap to undo: yes
