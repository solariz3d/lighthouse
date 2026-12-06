# Lighthouse handoff, 2026-12-06, machine L (for D)

Started by the librarian at 02:2x L, before the night's close, so D never again picks up from a branch only. Read it from
origin/main (`git show origin/main:exo_memory/loop/handoff_lighthouse_2026-12-06-L.md`). Each item says done or not done,
with its sha.

## D must apply, in order
1. **Pull main, then rebuild and restart the app** (`launch.ps1`). D's running exe is the 12-05 10:59 build, so none of the
   three below is live on D until then.
   - D694, the native door for B (already on main from D).
   - **L300: O's open-dialog guard**, ported onto D694 (`o-l300-dialog` 4970f3256,
     `handback/p-l300-dialog-O_2026-12-06.md`). It stops a paste or an Esc going into a pane that shows a question or a
     permission prompt.
   - **L301: B's three native-door holds** (`b-l301-native` 7904df61c, `handback/p-l301-native-B_2026-12-06.md`):
     - slash text such as the cut's `/compact` is pasted, never posted natively;
     - a paste fallback writes a "NATIVE NOT SENT" board row;
     - a cut pending, or a slash command, holds the native door.
   - Merged at b0891c271, pushed at 58320db6a (`handback/p-l301-land-P_2026-12-06.md`).
2. **L's own state since 12-05:** L main was reset to origin/main and L's 22 notes commits were picked back (P,
   `handback/p-l300-sync-P_2026-12-06.md`). L299's code commits stay on branch `l299-close` (baeb2b074) and are NOT to
   be merged: D694 covers them and is better on 6 points (`handback/p-l300-native-diff-B_2026-12-06.md`).
3. **Shipped from L, for D to check (L302, A):** the L-S2 / N2-3 line files for car15-17, by private release, checked by D against the
   sha256s in `handback/p-d697-handoff-L-A_2026-12-05.md` §2 item 4.
   - Release `l302-lines-2026-12-06` on solariz3d/t180-ai-driver (private), one asset `l302-lines.tar.xz`, 442,948 bytes,
     sha256 `a14a0cd4c127ba00fb0e5e2f90ea1e5e25152c062da5b977bbacc02e454abbb4`. Unpack in `C:\consonance-scratch\`; then
     `cd lines-l302 && sha256sum -c MANIFEST.txt` (12 files). `handback/p-l302-lines-A_2026-12-06.md`.
   - L-S2 profile `L-S2/ls2_landing1_capped_his_L.csv` sha256 `38b6d6f87e981a5d208626cec56d76cd0335dafe6c932c45fdd4d746b17033de`
   - L-S2 pit line `L-S2/t180_pit_LS2.local.csv` sha256 `c4f1b8abcb4b2eedf537b4b5723f5d84594e05adbce2d291b0276c3f91b975ec`
   - N2-3 profile `N2-3/n23_driven_lips_bank_runup1_L.csv` sha256 `5848418e241aab4ffe5baac7f5f1e1f997d9af48821220cd90dc0393237cd40c`
   - N2-3 pit line `N2-3/t180_pit_N23.local.csv` sha256 `e90df22ee16ca2c5062a9e157ca6635abc04f216840993af72222fc290408517`
   - The tools' sha256s are in the release's MANIFEST.txt and the hand-back.
4. **L306: the LAP gate** (C's reader, A's packet gate, B's dispatch gate, E's mutants; landed at d66fb3819,
   `handback/p-l306-landing-P_2026-12-06.md`). After the pull in 1, install the two changed hooks:
   `powershell -NoProfile -ExecutionPolicy Bypass -File dev/shell/install.ps1 -Only tier-gate.js,dispatch-gate.js`, then
   `install.ps1 -Check`. No Rust, so no rebuild. The hooks load `consonance/tools/lap-open.js` from the room's checkout and read
   `exo_memory/loop/LAP.md` there (rows per machine), so D's checkout must be at or past d66fb3819 before the install.

## Rules added on L tonight (his catches)
- Handoffs and notes go to origin MAIN even when code is held on a branch. The close check reads this file from
  origin/main. Root cause of 12-05: `librarian/2026-12-06.laptop.md` 00:3x.
- A landing runs the full test set of the language it changed, plus the JS tests that read the changed files. Not the
  other language's whole suite (`librarian/2026-12-06.laptop.md` 01:5x and its correction).
- A collated hand-back that another pane is waiting for is rung to the chair in the same turn
  (`loop/stall_trace_ring_to_lib_not_pane_2026-12-06.md`).

## Open on L after the 02:21 restart
- The full Rust set (`cargo test --bin consonance`, every row) on the landed code. Not run at the landing.
- P's second-vantage re-run (EPERM on a temp folder held at launch).
- The live check of B's first native ring and first cut: does the board show one "NATIVE NOT SENT … pasted instead"
  row, and does B's context fall?
- The Third Place's fused-sense record (`third_place/2026-12-06.laptop.md`, "02:14" and "02:16"). It is to be planned
  at his word, and is not started.

## Landed on main at 03:14 L (P's L303 landing, `handback/p-l303-landing-P_2026-12-06.md`, pushed 03939d65a / 3e95d70a9)
D gets all of this at its pull, rebuild and restart (step 1 above; it now carries these as well):
- **B, newest order wins** (b863b8694): a second chair order to a busy pane cuts in, never during a merge, commit or push; the pane writes a "stopped at:" line.
- **E, the "interrupted" status** (6d70a34bd): an Esc-ed pane reads "interrupted", not "stale"; the Close X doesn't count it as working.
- **O, the dialog guard** (fc32b21d9): an open question box holds a delivery even with DELIVER_ONLY_WHEN_IDLE=0; the bound restarts when it closes.
- **A, items 3 and 4** (186c94731): `ring-status.js` (a pane ring needs STATUS: and an existing hand-back); `launch-hookcheck.js` warns after launch.
  On L, A registered reply-slot, sources-gate, ask-ending and release-chime to match D, and removed jev-flags. **D: run `dev/shell/install.ps1 -Only ring-status.js,sessionstart-body.js`** after the pull, then `-Check`.
- **C, the handoff check** (672bc7eca): `node consonance/tools/handoff-check.js` (read only) and `exo_memory/loop/OWED.md`. **D: run it at wake, before any other work**, and read every OWED line.
- The full Rust set on the landed tip: 1444 passed, the intake row the only red after the §4 fix (P §4).

## Rule from tonight (his terms, 02:52)
A LAP is one substantial chunk of a project, and only one is open at a time. MINI LAPS are its pieces across the panes. No pane gets its own lap.
The first lap after the restart is the check that enforces this (a LAP: line, and no second lap while one is unlanded), built as mini laps.

## Old branches the check lists as OWED (13, all before 12-06)
They are unreviewed and not part of tonight. Each is ruled in OWED.md before any is merged or deleted. None is for D to merge.
