# Lighthouse handoff 2026-12-16 (L) — open, to be completed at close

## D must apply
1. Pane scrollback (fullscreen off): in each seat's `instances/<seat>/.claude/settings.local.json`, merge `"tui":"default"` and `"env":{"CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN":"1"}`, keeping the old file beside it. Proven on L's pane C 00:5x (his: "it does, i can see it"). Superseded once the spawn sets the env itself (next Rust lap; librarian/2026-12-16.laptop.md).
