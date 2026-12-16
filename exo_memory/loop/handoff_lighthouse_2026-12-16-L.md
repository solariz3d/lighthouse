# Lighthouse handoff 2026-12-16 (L) — open, to be completed at close

## D must apply
1. Pane scrollback (fullscreen off): in each seat's `instances/<seat>/.claude/settings.local.json`, merge `"tui":"default"` and `"env":{"CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN":"1"}`, keeping the old file beside it. Proven on L's pane C 00:5x (his: "it does, i can see it"). Superseded once the spawn sets the env itself (next Rust lap; librarian/2026-12-16.laptop.md).
2. L388's hook: `powershell -NoProfile -ExecutionPolicy Bypass -File dev/shell/install.ps1 -NoRegister -Only sessionstart-pinned.js`, then `-Check` exit 0, then sha256 of `~/.claude/shell/sessionstart-pinned.js` = `c9c1fc98684436aeb646c42af1c741ded59e0ab5c7a636f45d304d99a0992ef6` (handback/p-l388-reland-Q_2026-12-16.md §4). With the app closed (core/harmonia.md:23). Owed on L too, in the same closed-app window as the restart.
