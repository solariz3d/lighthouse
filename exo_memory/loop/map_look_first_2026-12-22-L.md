# Map: L399, look first, and hooks that install themselves (L, 2026-12-22 01:4x, the librarian)

Runs beside L398 on the panes that are free. It lands after L398, on its own, once. No file here is open in L398 except where named below.

## READ FIRST
1. His words:
   - 01:18: "but shouldnt we change how every lap runs not with a lap, but by changing how the lap functions itself here from what we just learnt? Or do you believe consonance as it was built before is still solid". 01:23, to the plan: "yes sounds good".
   - 12-21 09:5x, on D: "also i swear i am sick of these hook errors popping up on startup" (librarian/2026-12-21.md:3).
2. `exo_memory/research/authority_between_agents_2026-12-22.md`: a builder that hears the leader first looks less for itself.
3. Our guesses are in `exo_memory/loop/leads_l399_2026-12-22.md`. **Open it only after you have written your own read** (a few lines: what is there, what you would do, what could break) to `exo_memory/loop/read_l399_<node>_2026-12-22.md`. By hand this once; piece 1 builds the lock.

## Piece 1: the leads lock
**Must do, each as a test**
- A builder that opens a leads file before its own read exists is refused, by Read and by Bash, and the refusal says what to write and where.
- Once its own read is written, the leads file opens.
- A packet with no leads file behaves as it does today, with no extra step.
- The librarian, the chair, Harmonia and the Third Place are never refused.
- On its own error the hook lets the call through and leaves a row saying why.
- The briefs say it: the packet carries his words, the goal, the score, the files and what we checked, with paths; what we suspect goes in the leads file; and **no path a packet names leads to our guesses before the own read**. That includes the READ FIRST block, which today copies the map's list word for word (BUILDING.md, "What a dispatch carries", item 11).

**Checked**
- Denying a Read from a hook works here already: `consonance/hooks/reread-guard.js` does it for builders only, and fails open with a row.
- `ask` from a hook does nothing under bypass-permissions; `deny` works (`consonance/hooks/dispatch-gate.js:487-491`).
- BUILDING.md, COMMITTEE.md and core/*.md are changed on `p-l398-rules`, handed in GREEN and not landed. Start the words from that branch.
- `dev/shell/install.ps1` is changed on `c-l398-leftovers`, also handed in GREEN. This piece needs one row in it; piece 2 needs none.
- core/shared.md + core/harmonia.md has 7 bytes to spare under its bar (P's hand-back). No words go there.

TIER: prove it (the room's gates) — seen at once: no; cheap to undo: yes

## Piece 2: a landed hook installs itself at launch
**Must do, each as a test**
- At launch, a hook file that is behind the repo, or declared and missing, is installed, and the dialog does not appear for it.
- A live file that was edited by hand is never overwritten. It is still reported.
- A file on hold for this machine, or excluded, is left alone.
- Every replaced file keeps its .bak, and settings.json keeps one when it changes.
- A failure never blocks or slows the launch past today's bound, and it is reported.
- What was installed is written to a ledger row, so a seat can say what changed.

**Checked**
- Today it only warns: `consonance/launch.ps1:186` (Invoke-HookCheck) runs `consonance/tools/launch-hookcheck.js`, which writes nothing.
- The hand-edit test exists: `consonance/tools/landed-live.js` calls a file LOCAL EDIT when its bytes match no object in the repo, and OWED or NEW when it is only behind or missing.
- `install.ps1 -Only <file>` syncs and wires one entry. A bare run touches every entry and once undid a ruling (its own header, :18-32).
- On L the check is clean right now (run 01:4x: prints nothing, 4.4 s).
- Standard way: Debian's dpkg does this for config files. It keeps the checksum of what it last installed, replaces a file nobody changed, and will not put back one the user removed (Debian Policy, conffiles appendix).
- `launch.fuse.test.js` and `launch.park.test.js` are being changed in L398 (jssuite). Do not edit them.

TIER: prove it (his live hooks and settings) — seen at once: no; cheap to undo: yes

## Limits
- Test homes only. Nothing in either piece touches his live `~/.claude` before the landing.
- L398's Rust and JS suites hold both heavy slots. Run the tests for your own files, a few at a time. No full suite.
- No Rust in this lap. The required `BRIEF:` line in every hand-back needs `graph_gates.rs`, which is reserved by L398's rustsuite; it goes first in the Rust lap after.

## Falsifiers
- The lock did nothing if, over the first three laps with leads, own reads only repeat the leads file and `BRIEF: wrong` never appears where a later landing finds our claim was wrong. Then it goes.
- Piece 2 is wrong if the hook dialog comes back on D at the first launch after a hook lands, for a file nobody edited.

## Absent
- No count of how often the dialog has shown. No test that a hook sees every way of reading a file.
