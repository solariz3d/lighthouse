# WITHDRAWN 00:5x, not sent: HIS "i dont know if i like the concept, i want it to look exactly the same as panes do now, no seperate windows within windows". No strip. The way left is the pane as it is with its own scrollback, which needs the seats out of fullscreen (env CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1 at spawn, main.rs:1496-1504 beside TERM/FORCE_COLOR). The findings below stay true.

# Brief: a seat's earlier session, kept on screen (the history strip)

Written by the librarian, 2026-12-16 00:5x L. For the chair to cut into a lap (next L id: L384) and a graph. The mock he is shown: https://claude.ai/artifact/6upZpKSvy6LUP4b26ARWah (two states: open just after a fresh start, folded to a header chip).

## His words, verbatim (librarian/2026-12-16.laptop.md, 00:3x-00:4x)
- "i wish i could still see where i was at, bc sometimes i miss you replies they disapear before i can read them, so maybe we should not make them full screen, but i want them to still look good within the format of consonance"
- "well there has to be a way, it is simple right like, keep the chat history there cosmetically, just dont intake it into the fresh reset on the other side of the gap"
- "dont need to wait for me just do things you think are right, and then if we make mistakes now we know what not to do again"

## Why the earlier fix shows nothing (checked, do not redo)
- cc3f6e1e7 keeps the old screen by reading `term.buffer.normal` before `term.reset()` (`consonance/ui/term.js:1086-1117`). Every seat runs Claude Code with `"tui": "fullscreen"` (`~/.claude/settings.json:283`), which draws on the alternate screen, so the normal buffer is empty and the alt screen covers it anyway.
- Leaving fullscreen per seat was tried on C at 00:38 (`"tui":"default"` in its settings.local.json, then a resume): C still came up fullscreen, cause not found. Reverted. The renderer is not the lever.
- So the kept session must come from the transcript on disk, not the terminal, and show in the pane's own HTML, not the xterm.

## Where the earlier session is on disk (checked 00:5x)
- A seat's live transcript: `~/.claude/projects/<encode_cwd(cwd)>/<pane id>.jsonl` (`main.rs:7884-7891` `pane_jsonl`; `encode_cwd` `main.rs:2609`). A fixed seat goes fresh on the SAME id.
- Retired (lap close, the fresh line, the launch retire): moved to `~/.claude/consonance-attic/<encoded cwd>/<sid>.<stamp>.jsonl` (`sync_launch.rs:510-515` `attic_for`); since L381 the attic keeps the newest per sid, pruned at that seat's next retire (C has 3 there tonight, 01:02, 03:36, 03:53 on 12-15).
- A refused resume: renamed in place to `<sid>.jsonl.orphaned` (`main.rs:8578-8581`).
- The earlier session = the newest of those two by mtime. Files can be huge (the librarian's 879 MB in the attic on 12-15): read from the END only.
- Line shapes (C's live file, 935 lines): `type` "user" (106) and "assistant" (197) carry `message.content`; also many other types (attachment, system, api-request, mode...) to skip. A user line whose content is a string, or text blocks, is a typed prompt or an app ring; a user line of `tool_result` blocks is tool output (skip). Assistant blocks: `text` (keep), `thinking` and `tool_use` (skip). Skip `isMeta` and `isSidechain` lines.

## What to build
1. Rust, one new command `pane_history(pane, cwd)` in a new module (registered in `generate_handler!`): finds the earlier session as above, reads at most the last 4 MB, drops the first partial line, and returns `null` when there is none, else `{ endedAt: <mtime, RFC 3339>, source: "attic"|"orphaned", turns: [{ who: "you"|"seat", text }], more: <bool, true when the read was cut> }`, at most the last 400 turns. Text only, never tool output, thinking or attachments. A file that cannot be read or parsed is an error string, not an empty list (fail loudly); one bad line is skipped and counted.
2. UI (`consonance/ui/term.js`, `app.css`): a strip of the pane's own above the `.pterm`, folded to a header chip `earlier · N turns` (amber when unread) and opening to a scrollable panel, newest at the bottom, ending in the divider line "above: the earlier session, on screen only · below: new, and it has not read this". The pane's colours and type only (`app.css:1-9`, `.pane .phead` `app.css:377`); Cascadia Mono for the turns. Rendered with `textContent` only: transcript text is untrusted and must never reach `innerHTML`.
3. When: asked for after every `resetForReopen` and at each pane's first mount. It opens by itself the first time a given earlier file (by path and mtime) appears for that pane, so a fresh start shows it and a plain resume (where Claude Code redraws its own turns) does not; folded after that until he clicks. The chip stays while an earlier session exists.
4. It is display only. Nothing from it is written to the PTY, the board or any intake. Say in the hand-back how that was checked.
5. `keptScreen` (cc3f6e1e7) stays as it is: it does nothing under fullscreen and is right for a seat that is not.

## Tests (each seen red first)
- Rust: earlier session found from the attic, from `.orphaned`, newest of both; none → null; tool_result, thinking, tool_use and meta lines left out; a 10 MB file read from the tail only (bytes read bounded); an unreadable file → error.
- UI (`ui/pane-reopen.test.js` or a new `ui/pane-history.test.js`): a turn holding `<img src=x onerror=…>` shows as text; the strip opens on a new earlier file and not on the same one again; nothing is written to `pty_write` by the strip.

## The split (the chair decides)
Two roots, one seam: the command's name and return shape above, fixed here so both start at once. Rust node (P's kind of work): the new module, its handler line, its tests, `src-tauri/src/MAP.md`. UI node: `term.js`, `app.css`, the ui test, the ui map line. Then Harmonia lands both.

TIER: check it — seen at once: yes (his eyes on a reset pane); cheap to undo: yes (display only; reads files, writes none).
Takes effect at the next rebuild and relaunch of L's consonance; the one-restart row in handoff-check stays his word.
Out of scope: leaving fullscreen; a search box; the live session's own scrollback (Claude Code's own scroll covers it); D (it follows by the handoff).
