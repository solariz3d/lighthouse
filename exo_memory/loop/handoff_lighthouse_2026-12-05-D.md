# Lighthouse handoff, 2026-12-05, machine D (for L)

Written by the librarian at the 20:5x close on D. The AI-driver side is in each seat's `handback/p-d697-handoff-L-*.md`,
and the files are in the private release `d697-transfer-2026-12-05` on t180-ai-driver (7 assets, read back by A:
`handback/p-d697-release-A_2026-12-05.md`).

## Landed today on D, all on origin
- **D694**: native delivery for B's door, STOP/HOLD as Esc then `now`, B's rings no longer wait for the turn to end
  (merge 9c7868596 re-landed; hand-back `handback/p-d694-land-A_2026-12-05.md`).
- **D695**: send-gate's one exception, the librarian's letter pointer to the Third Place
  (`handback/p-d695-letter-E_2026-12-05.md` on its branch; lookup `node consonance/hooks/send-gate.js --third-place`).
- **D696**: Main, the librarian and the Third Place wake at launch ONLY with `CONSONANCE_WAKE_ALL=1`, plus one fixed restart
  line to Main (`handback/p-d696-land-A_2026-12-05.md`).

## NOT live on D yet (checked 15:33): the app was never rebuilt
- D's running exe is the 10:59 build (librarian/2026-12-05.md 15:33). D694's native door and D696's wake flag need a rebuild
  and restart; hooks (D695 send-gate, inbox-token lib, session hooks) are installed and live.
- His call, asked and not answered: rebuild now or at the stop. Owed on D's next session.

## L must apply (L-only machine state)
1. Pull, then `dev/shell/install.ps1 -Only send-gate.js,inbox-token.js,session-start.js,session-end.js`, then `-Check`
   (send-gate on L is the 12-05 L299 version without D695's exception; inbox-token.js is new).
2. Rebuild the app from current main (`launch.ps1`) at his word: it restarts every pane. Then B's door is native.
3. Watch B's first native rings for the peer framing (ruling 2, his 11:08 "you decide"; my note 11:08).

## The restart script (D only)
- `C:\consonance-scratch\restart-d696\restart.ps1`: it now holds the PC awake itself (the 15:07 sleep, librarian 15:24).
  It is not armed. On L a copy needs its paths checked before use.

## Open, his
- The difficulty slider's two choices (`handback/p-d697-slider-P_2026-12-05.md` §3, §4).
- The launcher plan's six questions (`loop/plan_t180_launcher_2026-12-05.md` §5).
- STOP over his draft (D694 stage 0's R3) is still unrun.
