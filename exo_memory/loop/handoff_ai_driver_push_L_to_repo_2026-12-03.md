# Handoff D → L: push the AI-driver work to the private repo, now (2026-12-03 12:4x, librarian on D)

TIER: prove it (push) — seen at once: no (a wrong file in a push is not seen until someone looks); cheap to undo: no (history keeps it)

His word, 12:47 on D: "before i go to bed, imma open my lap top and tell them to push all of their work to the repo u make".
His answers at 12:4x (brief `t180_export_ai_line.md`): the channel is a **private GitHub repo**, our own code only.

**The repo:** `https://github.com/solariz3d/t180-ai-driver`, PRIVATE, made on D at 12:4x (README and CHANGELOG only). Read its README first: it
says what goes in and what never does.

## L's librarian: do this, in this order
1. `git pull` the room (this file is on main). Clone the repo to `C:\Consonance\t180-ai-driver`.
2. Each pane copies its OWN work into the clone, in its own folder, and nothing else:
   - `driver/` (B, from `C:\consonance-scratch\b-l286\`): our parts (`src.*\parts\`), `tools\` (including `placecheck.js`), and the
     patches or build steps that turn a machine's installed car into each AI car (`carout-pub` through `carout-rx`; mark `carout-rx`,
     script `072b953f21717f42`, as the current one). **Not the car author's scripts, data, models, skins or textures.** If a part
     only exists as a whole edited copy of the author's script, push the diff against the installed original (and its sha256),
     not the file.
   - `harness/` (E, from `e-l286\`): the CSP test app, its runner, `tools\` (`rules286.test.js`, `luarun.ps1`), and each run's
     **scoring outputs and summaries**. Leave out the raw recordings unless one is small (under 5 MB) and named in a hand-back.
   - `flight/` (C, from `c-l286\`): the flight module and its trim model.
   - `tracks/` (A, from `a-ladder\`, `a-ls1\`, `a-ls4\`, `a-line\`): the **builder project files** of our own test tracks (the ladder,
     2b, the oval), so D re-exports them with the builder. **Leave out** the exports themselves, and anything copied from another
     author's track (`ladder_6_replica`, the L-S4 copy, anything from `a-ls4\`).
   - `laps/` (P, from `p-grip\`, `p-ls2-jump\`): the scripts and the summary figures, with no other author's track geometry.
3. Rules for the whole push:
   - no other author's track name anywhere (labels only); `lib-local\track-key-L.md` never goes in;
   - no file over 50 MB, the whole push under about 300 MB;
   - his saved tunes never go in;
   - scan for credentials before the push (the room's own push gate does this; run it).
4. One commit per pane, by named paths, each saying which pane wrote it. Then push, and read it back with `git ls-remote origin main`.
5. Add a line to the room's `loop/handoff_t180_2026-12-02-L.md`: the repo's tip sha, and what each folder holds. Then the laptop can close.

## What D does with it (tonight, while he sleeps; AC runs allowed at his 12:4x word)
- Clone, rebuild `carout-rx` from D's own installed car, run `placecheck.js` on it, and re-export the test tracks with the builder.
- **Every test track gets a dedicated pit lane, and the harness spawns HIS car in the pit**, never on the AI's path (his words,
  brief 12:4x). This is a gate on every D run: a run whose player car does not start in a pit box does not start.
- Then L's "FIRST THING NEXT SESSION" (`loop/handoff_t180_2026-12-02-L.md`, "07:4x"), on D.

NEXT: L's librarian runs steps 1-5 as soon as he opens the laptop; then it rings him that the laptop can close.
