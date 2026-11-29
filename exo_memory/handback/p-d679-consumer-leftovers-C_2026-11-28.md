# D679: three leftovers from N6. Nine more research notes withheld, and a row that catches harness mutant 0 (pane C, 2026-11-28)

**All three done, on a BRANCH of the room, `d679-consumer-leftovers-c`, not main** (the packet: "a landing pane lands it after a
read"). No consumer build was generated or installed, and the consumer remote was not touched. Item 2 is done as routed, not refused (§3).

**Result.**
- **Item 1.** `research/clean_ui_design_sources_2026-11-26.md` (E's L246) is withheld by its own EXCLUDE row in
  `consonance/tools/gen-consumer.js`, with its reason. A new row in `gen-consumer.test.js` checks it.
- **Item 2.** The game's eight research notes of 11-13 and 11-15 are withheld, each by its own row, under D454's rule that a product's
  research stays out. A new row checks all eight. **They shipped in this public repository from 11-13 and 11-15 and stay in its history;
  nothing was rewritten.** This withholds them from a future consumer build, and does nothing else.
- **Item 3.** A new row catches harness mutant 0 ("tauri.conf reverts to kind:code"). It survived at the base because the rows that
  check tauri.conf.json pass `'config'` to `transform()` by hand, and on today's file the two kinds give the same bytes (§2).
- `gen-consumer.test.js`: **119 of 119** at the tip. With the three rows on the unchanged generator: 117 pass, 2 fail (the two research
  rows). The third row is green there by design, and red under mutant 0 (§4).
- **Mutants** (§4):
  - mine: applied 6 / caught 6 / NOT APPLIED 0, each by the row written for it; the two deletion mutants by that row ALONE;
  - the generator's harness, all 26: **applied 25 · caught 25 · NOT APPLIED 1** (mutant 5, the stale anchor P found at the base). At N6's landing it stood at applied 25 · caught 24 · NOT APPLIED 1 (P's §4), mutant 0 the survivor.
- Research notes the generator ships: **27 → 18**. Files shipped: **484 → 475**.

Worktree `G:\consonance-scratch\lh-d679-c`, branch `d679-consumer-leftovers-c`, from `origin/main` `4f189e3a`. Evidence:
`exo_memory/handback/p-d679-consumer-leftovers-C_2026-11-28_evidence/`.

## 1. Items 1 and 2: the rows, red first

**The test rows** (`gen-consumer.test.js`, after the D454 research row). One helper, `withheldByName`, checks for each path:
- the note is on disk. A note renamed or moved fails here, by name, rather than passing over an absent file;
- it is in EXCLUDE, and live (not `UNREACHABLE:`);
- it is not in the shipped set.

Two rows use it:
- "D679: the track builder's research that is not named t180_ (clean_ui_design_sources, E's L246) is withheld", for the one note;
- "D679: the game's research of 11-13 and 11-15 is withheld (the game is a product build)", for the eight.

**Red first.** checked: the rows written, the generator untouched → `red_rows_first.txt`: 119 tests, 117 pass, 2 fail, the two rows
above. Each failed on its first path: "clean_ui_design_sources_2026-11-26.md must be EXCLUDED, live, with its reason", and
"heavy_footsteps_low_bass_read_2026-11-13.md must be EXCLUDED, …".

**The EXCLUDE rows** (`gen-consumer.js`, after N6's six, under a `D679` comment): nine rows, each a reason in the D454 style. The reason
names what the note is for (the track builder's UI refactor; the game's stomp, runner, characters, navigation, idle).
- checked: `green_tip.txt` → 119 tests, 119 pass, 0 fail.
- checked: `reach.txt`, read by `collect()` at the base and at the tip: shipped **484 → 475**, research notes shipped **27 → 18**,
  nothing shipped under `research/t180_` at either.

**What each note is**, read from its opening (checked, at `4f189e3a`):
- `clean_ui_design_sources_2026-11-26.md`: "Pane E's research for L246 (`loop/packet_t180_design_research_E_2026-11-26.md`)", about
  "what a T-180 refactor could rest on". Its first commit is `acc7e317` (11-26).
- `heavy_footsteps_low_bass_read_2026-11-13.md` and `stomp_recordings_and_sonniss_licence_read_2026-11-13.md`: the source reads for
  L199's heavy stomp, written by subagents of pane E (`5498aea4`, `48567b23`, 11-13).
- The six of 11-15, filed by the librarian "at his word of 13:29", for the game's movement and animation: open locomotion data,
  an open-source procedural-animation code census, path following with inertia on a navmesh, procedural animation techniques,
  quiet standing and the sprint arm ("for pane A's idle and the runner's sprint arm"), a runner's foot contact (`99624dc7`, `51e1487c`,
  `80a87ba4`, `dca51638`, 11-15).

## 2. Item 3: why mutant 0 survived, and the row that catches it

**Why it survived.** Two rows read tauri.conf.json through the transform: "the bundle identifier survives transformation as valid
reverse-DNS" and "the generic prose rules never touch structured config". Both call `G.transform(src, 'config')` with the kind written
in the test. The manifest's kind is never read, so changing it changes nothing they see.

**And on today's file the two kinds agree.** checked: `kindprobe.txt` (at `4f189e3a`):
- the real tauri.conf.json, through `'config'` and through `'code'`, gives **the same bytes**;
- the identifier becomes `com.consonance.app` either way. The prose path's rule for the app id (D273 lap 4) now covers it too, so the
  original defect ("com.the keeper.consonance") no longer reproduces under `'code'`;
- the harm is latent, and shows only on a field the prose rules rewrite: `"frontendDist": "../ui/muscle_map.md"` becomes
  `"../ui/a master in this line of record"` under `'code'`, and stays as it is under `'config'`. The same holds for `publisher` and
  `copyright` holding the keeper's handle.

**The row.** "D679: tauri.conf.json goes through the transform its OWN manifest rule names, and that one leaves a path-valued field
alone":
- it reads the manifest's own rule for tauri.conf.json from `G.collect()` (the file must ship);
- it transforms a small config with the identifier and a path-valued `frontendDist` by **that rule's kind**;
- it asserts the path comes out unchanged and the identifier comes out `com.consonance.app`.

**Red first.** On the unchanged generator the row is green, as it should be: the rule there is `'config'`. Its red is mutant 0 itself.
checked: `m_d679.txt` → under mutant 0, **one** red row, this one ("a path-valued field was rewritten as prose (kind code)").

*Side check, not a finding:* `'config'` leaves a `"publisher": "solariz3d"` field unscrubbed. The scan catches it as IDENTITY
(`config_publisher_scan.txt`), so a config file carrying the handle fails closed. Today's tauri.conf.json has no such field.

## 3. Item 2: done as routed, not refused

The packet left room to refuse ("Item 2 should ship, here is why" is a result). I do not refuse. Reasons:
- **It is D454's case.** Each note says what it is for: L199's stomp, "pane A's idle and the runner's sprint arm", the hunter's and the
  runner's movement. The game is a product build, as the track builder is, and D454 keeps a product's research out of the consumer.
- **The case for shipping is weak.** Some notes are general (open locomotion data, an animation code census), and a stranger could use
  them. But the class is "research for a product". By that test the T-180 maths notes would ship as well, and D454 withheld those.
- **Two of them carry third-party terms.** One quotes and reads a sound library's licence clause, and one is an agent's census of 35
  repositories and their licences. Neither belongs in a product someone else installs without the reason it was written.

**What withholding does NOT do.** The notes are in this public repository's history from their first commits (§1) and stay there.
Nothing was rewritten. I did not check whether any consumer build carried them; that is not in this lap's evidence.

**A reference that stays:** `consonance/tools/carrier-drift.registry.json` ships and names all nine notes, as it already names three of
the withheld t180 notes. The generator REPORTS such a reference and does not refuse it (`gen-consumer.js`, the withheld-reference block
built from `Object.keys(EXCLUDE)`; its comment says why). The registry is outside this packet, so I left it.

## 4. Mutants

**Mine** (`m_d679.js`, `m_d679b.js`; each under a heavy-run slot at BelowNormal, refusing unless the generator is the green file
`7da76eb1…`, restoring it after each mutant):
- `m_d679.txt`: CONTROL exit 0; **applied 4 / caught 4 / NOT APPLIED 0**, each with its D679 row red:
  - the clean_ui row's key renamed `…_DROPPED`;
  - the navmesh row's key renamed `…_DROPPED`;
  - a game row's reason prefixed `UNREACHABLE:`;
  - **mutant 0** (tauri.conf.json's rule `kind: 'code'`): one red row, the new one.
  - The first three also turned about 33 build rows red. That is the drift check refusing the build (`gen-consumer.js:2416`): a
    renamed key is an entry no rule reaches with no `UNREACHABLE:` prefix, and an `UNREACHABLE:` entry that is reached is drift. That
    is credit for the drift check, not for my rows.
- So `m_d679b.txt` **deletes** a row outright (its key line and its reason line), which leaves no drift: CONTROL exit 0;
  **applied 2 / caught 2 / NOT APPLIED 0**, each with **one** red row, the D679 row written for it.
- Total for mine: **applied 6 / caught 6 / NOT APPLIED 0**.

**The generator's harness**, `dev/mutation/mutate-gen-consumer.js`, all 26: run by `gc_chunk.js` (the harness unchanged except
REPO, the slice and `windowsHide`; it refuses unless the generator is the green file) in chunks of four, each under its own heavy-run
slot at BelowNormal with cwd in the worktree (`run_harness.sh`, `run_harness.log`, `harness_*.txt`):
- 0-3: CONTROL exit 0; **applied 4 · caught 4 · NOT APPLIED 0**. **Mutant 0 is CAUGHT** ("tauri.conf reverts to kind:code"); it
  SURVIVED at the base (P's §4).
- 4-7: **applied 3 · caught 3 · NOT APPLIED 1**. The NOT APPLIED is mutant 5, "a bare directory counts as dangling again", the stale
  anchor P found at the base; outside this packet.
- 8-11, 12-15, 16-19, 20-23: **applied 4 · caught 4 · NOT APPLIED 0** each.
- 24-25: **applied 2 · caught 2 · NOT APPLIED 0**. Its first start, at 23:01:17Z, waited 30 minutes on E's exclusive timing hold (S8, from 22:58:17Z) and gave up without running a mutant (exit 3; the generator was still the green file). It ran again at 00:28Z, once E's holds cleared.
- **Total: applied 25 · caught 25 · NOT APPLIED 1.**
- Each chunk ends "generator is the green file after: true".

## 5. What I did not do

- No consumer build, no install, the consumer remote untouched.
- The registry reference (§3) and harness mutant 5's stale anchor (NOT APPLIED at the base, P's §4) are outside this packet.
- The suite's three standing reds (carrier-drift, forget-rate, install-only) are not mine here and were not run.

## Evidence (`p-d679-consumer-leftovers-C_2026-11-28_evidence/`)

`red_rows_first.txt`, `green_tip.txt`, `reach.txt`, `kindprobe.txt`, `kindprobe.js`, `config_publisher_scan.txt`, `m_d679.js`,
`m_d679.txt`, `m_d679b.js`, `m_d679b.txt`, `gc_chunk.js`, `run_harness.sh`, `run_harness.log`, `harness_*.txt`.
