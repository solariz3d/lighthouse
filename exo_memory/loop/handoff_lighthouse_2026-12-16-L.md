# Lighthouse handoff 2026-12-16 (L) — closed 07:5x (librarian; HEAD = origin/main 901730cf7, no tracked change left on L)

## D must apply
0. **First:** pull (origin/main has L391 landed, 7a56396dc and after), rebuild, then the full Rust set (Harmonia ran L391's named tests only: 74 passed, `handback/p-l391-land-Q_2026-12-16.md`). Until the rebuild, copy the five `consonance/src-tauri/brief/core/*.md` into the install's `release/core/` as L did (each git blob id = HEAD).
1. Pane scrollback (fullscreen off): in each seat's `instances/<seat>/.claude/settings.local.json`, merge `"tui":"default"` and `"env":{"CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN":"1"}`, keeping the old file beside it. Proven on L's pane C 00:5x (his: "it does, i can see it"). Superseded once the spawn sets the env itself (next Rust lap; librarian/2026-12-16.laptop.md).
2. L388's hook: `powershell -NoProfile -ExecutionPolicy Bypass -File dev/shell/install.ps1 -NoRegister -Only sessionstart-pinned.js`, then `-Check` exit 0, then sha256 of `~/.claude/shell/sessionstart-pinned.js` = `c9c1fc98684436aeb646c42af1c741ded59e0ab5c7a636f45d304d99a0992ef6` (handback/p-l388-reland-Q_2026-12-16.md §4). With the app closed (core/harmonia.md:23). Owed on L too, in the same closed-app window as the restart.
3. **stop.js on Stop** (L391 digest, A): register `shell/hooks/stop.js` on Stop in `~/.claude/settings.json`, after `ask-ending.js` in the second Stop group, shape of its neighbours (`"type": "command"`, node command, `"timeout": 10`); back up settings.json first. **Check first**: A inferred D may already run it (`dev/shell/install.ps1:345-346`); do not add a second. On L it is done (backup `settings.json.bak-l391-20261216T132628Z`). Two loose ends from A's hand-back (`handback/p-l391-digest-A_2026-12-16.md` items 1-2): `install.ps1:347-348` still lists stop.js `Excluded` under his 09-06 ruling, so `-Check` will say EXCLUDED BUT LIVE until that row changes; and stop.js exits 1 on the literal stdin `null` (`stop.js:65`).

## Close, 07:3x (librarian, at his word: "push and commit everything all the work and where to pick up on it at desktop, forget nothing")
Nothing was in motion at close: every pane idle; L391 had five sinks green and one red; the chair went fresh at its fresh line (13:22Z) before ringing Harmonia. Weekly usage 93% on L (resets Dec 18, 4 pm).

### Pick up first on D: land L391 (the wake), lap L384's row
**Update 07:4x (L): L391 LANDED on L and pushed, origin/main 7a56396dc (Harmonia, targeted tests only; the full Rust set is owed on D after the rebuild).** On L the five cores were copied from HEAD into `C:\build\lighthouse-target\release\core\` (each git blob id = HEAD; the app reads that folder at every wake, `main.rs:4456` room_brief_at, so no rebuild is needed for the text). D: pull, rebuild (the stamp code needs it), then the full Rust set; until then do the same copy on D. The steps below stand except the land.
All six hand-backs are on main (`handback/p-l391-{stamp-P,names-B,cap-C,digest-A,visit-O,falsifier-E}_2026-12-16.md`); orders `loop/orders_l391_wake_2026-12-16.md`; map `loop/map_wake_tips_2026-12-16.md`; the chair's plan in `pinned/main.md` "State, 12-16".
- (Landed since: all five tips are ancestors of origin/main; kept for the record.) Branches, pushed to origin at this close: `p-l391-stamp` bec4dc741 · `l391-names-B` 6bf325cb4 · `l391-cap-C` 7fcc8ca84 · `l391-falsifier-E` 09b9228cd · `l391-visit-O` 19f456605 (4a 4f0a7aed0 + 4b). digest (A) is a settings change only, no branch (D must apply 3).
- names went RED on the map gate only: `core-names.test.js` has no row in `consonance/src-tauri/src/MAP.md`, which was not in B's allow (the chair's defect). Harmonia adds that row when landing. The app's own Harmonia ring will not fire for this graph: ring Harmonia (Q) by hand with all six hand-backs.
- After the land: rebuild, the L388 hook install (D must apply 2), the restart, then the falsifier (E's pre-registered "who are you", each fixed seat fresh, no hint).

### Also pushed at this close, not in main
- `e-l386-sweep` b57e735fa and `e-l388-baseline` e468f4865: each one E hand-back commit. The hand-back files are on main byte-identical; only `exo_memory/map/E.md` differs. Rule whether E's map line is on main, then drop the branches.

### L owes (at his word, one closed-app window)
- The running exe was built 10:38Z; app commits landed after it (L386-L390; handoff-check `app` row). Rebuild, then L388's hook: L's `~/.claude/shell/sessionstart-pinned.js` sha256 is 29702073c22b… at close, not L388's c9c1fc98…; then the restart (the L384 row).

### Open, filed, not built
- **The fresh line cuts off a reply he has not read** (today 07:23): the librarian went fresh at 161k 2 s after its reply ended, so the reply vanished from his screen (board.jsonl:78814; attic `~/.claude/consonance-attic/C--Consonance-instances-librarian/0c0c0c0b-0000-4000-8000-00000000115b.20261216-072349-740.jsonl`). Two halves: L384's scroll-before-the-gap (not landed), and the fresh line neither waits for him nor says on the pane that it fired. The chair went the same way at 156k. `librarian/2026-12-16.laptop.md` "07:2x (fresh seat)". **It happened twice more on L:** 13:44:12Z (attic `…20261216-074412-157.jsonl`) and 13:49:00Z, the L391 verify reply, cut 3 s after it ended (attic `…20261216-074903-484.jsonl`). Three times in one morning: this is the first thing to build in the next Rust lap, before features.
- Worktree cleanup (88 linked at 07:5x; E's L391 falsifier asks for the builder worktrees to go after the landing): his 07:2x, "save that for another day".
- The rest of the standing OWED list: `node consonance/tools/handoff-check.js --fast` (34 OWED at 13:23Z, mostly old branches and D's owed rows from 12-05/12-06).

### Not committed, on purpose
- The untracked `handback/*_evidence/` folders (pictures and pages from 11-26 to 12-02): evidence stays in scratch (standing limit).
