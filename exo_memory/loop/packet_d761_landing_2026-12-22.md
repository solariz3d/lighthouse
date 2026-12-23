# Packet D761, landing (Harmonia): one landing for lighthouse lap 3

LAP: D761 — landing: lighthouse lap 3, once, at its end
TIER: prove it (install, push, gate, stored data) — seen at once: no; cheap to undo: no
The app rings you once, when every piece is in. Graph: `exo_memory/loop/graph_D761.json`: six reads, then six fix pieces, then O's "names", which holds the six merged.

## READ FIRST (copy into every packet and the landing packet)
1. `loop/plan_after_restart_2026-12-22-L.md`: "Lap 3" and "How these laps run".
2. `loop/map_code_integrity_2026-12-22-L.md`: the audit, its method and what it left out.
3. D759's hand-backs, on their branches: what each says it left open.
4. `loop/handoff_lighthouse_2026-12-22-L.md`, "D must apply".
5. Kept off the repo, never committed or quoted: `C:\Consonance\instances\librarian\notes\audit_code_2026-12-22\`. A security detail stays out of commits, hand-backs and branch names until it is fixed.
All of these paths are under `exo_memory/` unless they begin with a drive.

## The landing
The graph was registered afresh at 14:3x, by my fault: its folder entries matched nothing. So your ring lists only fixA, fixB, fixC, fixO, fixP and names. Round 1's six reads and fixE (`e-d761-fix`, 3d199773b) were green under the first registration, and belong to this landing. An older red for fixO is from the first registration: judge it by its last hand-on.
1. **Code comes from one branch only: `o-d761-names`.** If "names" is red or never came, merge the green fix branches yourself (`a-d761-fix` … `p-d761-fix`) and leave the renaming out.
2. **Records of round 1, by path only:** the hand-back, evidence and map line from `a-d761`, `b-d761`, `c-d761`, `o-d761`, `e-d761` and `p-d761`. **Never merge those branches:** four of them carry tests that are red on purpose (4f5665d1f, 059b54b42, 6e39988c0, 31a4c98da).
3. **Read O's own fix (`o-d761-fix`)** as its second reader: the launcher's repair of a half-done pull, and the set-up scripts. O reads the other five.
4. MAP.md and GATES.md: the lines the hand-backs name.
5. **The full suite, once; this landing is the release batch.** Rust and JS under one heavy-run lock, `CARGO_BUILD_JOBS=6`, `CARGO_TARGET_DIR=G:/consonance-temp/r-lap3-target`. Compare a red with the base before you name it. Then one release build, not installed.
6. Install the hooks and briefs that changed, backups first, hashes read back, then `-Check`. One harmless try through each changed gate.
7. Credential scan with its control, fungi_samurai, and a read of the added text for a security fault spelled out. Push main through `push-gate.js`.
8. No restart. Clean up your own worktree and the lap's build folders in `G:/consonance-temp`, after a look inside each. Nothing else on G:.
Two review rounds at most; the rest is listed as open. Under 30 GB free on C:, start no build and say so.

## Hand-back
`exo_memory/handback/p-d761-landing-R_2026-12-22.md`: the pushed sha by `git ls-remote`; the suite's counts; each finding fixed, open or dropped, in one table; what was installed; what he does and looks at; what L applies. Then ring the librarian.

BASE: C:/Users/nname/Desktop/lighthouse d6c873a61314d33249148435907a68422c084d42
SOURCES: exo_memory/loop/map_lap3_2026-12-22-D.md; exo_memory/loop/packet_d759_land_2026-12-22.md
NEXT: harmonia call_librarian with exo_memory/handback/p-d761-landing-R_2026-12-22.md when main is pushed through push-gate
