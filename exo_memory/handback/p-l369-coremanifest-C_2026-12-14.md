# p-l369-coremanifest-C: gen-consumer ships brief/core (pane C, machine D, 2026-12-14)

Pane C (sibling-0845a868), machine D. Order: [chair:MAIN] 16:05:31Z, L369, the fix blocking L368's landing (P's finding,
`handback/p-l369-land-P_2026-12-14.md` §1). TIER: prove it.

**Branch `c-l369-coremanifest`, commit e690d4cbe**, from a3d2dda15 (p-l368-land). It is pushed and not landed.
- checked: `git ls-remote origin c-l369-coremanifest` → e690d4cbe74b85c19eb419e2136bbd2a93fbebb0.
- Worktree: `C:\consonance-scratch\c-l369\cm`.

## 1. The fix

One dir row in `consonance/tools/gen-consumer.js`'s MANIFEST, after the frag-fork row. It uses the form the cards and spread rows use:

    { dir: 'consonance/src-tauri/brief/core', to: 'consonance/src-tauri/brief/core', match: /\.md$/, kind: 'prose' },

- The cause is mine. L368 piece 1 (5c5275441) declared `"brief/core/*.md": "core/"` in tauri.conf.json, and I did not add the row the manifest needs.
- A dir row ships whatever `.md` files are in that directory, so Harmonia's core (a-harmonia) ships when A lands it, with no further edit.
- checked: `G.collect()` filtered to brief/core → README.md, builder.md and main.md, each with kind prose.
- The dir has no subdirectories. checked: `find consonance/src-tauri/brief/core -mindepth 1` → 3 files.

## 2. The prose rules: core gets the same as LIBRARIAN.md and BUILDING.md

- gen-consumer has no path-keyed rule for LIBRARIAN.md or BUILDING.md. Their handling is by kind.
  - checked: `grep -n "LIBRARIAN\|BUILDING" gen-consumer.js` → only the manifest rows (:250-252) and comments.
  - In `build()`, every prose file runs the same steps: `transform` (publicLinks, dedangle, deidentify, demachine, decoordinate),
    then `desync`, reindex, dewiki, reseed, the workshop and anchor steps, and `scan` on the OUTPUT (:2539-2566).
- **One thing these core files have that the other briefs don't: the word OneDrive.** There is one in main.md (:71) and one in builder.md (:46).
  The other briefs have none. checked: `grep -c -i onedrive` → BUILDING 0, LIBRARIAN 0, COMMITTEE 0, BOOT 0, main.md 1, builder.md 1, README.md 0.
  - `transform()` alone leaves them, and `scan` flags each as MACHINE ("the keeper's personal sync directory").
    checked: my script `C:\consonance-scratch\c-l369\core-scan.js` (transform + scan only) → main.md 1 hit, builder.md 1 hit.
  - `build()` runs `desync()` after `transform()`, and it rewrites `OneDrive` to `<sync-dir>` for any prose file not in ALLOW's MACHINE list.
    So the real pipeline scrubs both.
  - checked: the real dry run, `G.build('', { dry: true })` → `leaks` 0 in total, 0 under brief/core; staged 564; missing [];
    anchorDrift 0.
  - The dry run's one refusal is base's: `exo_memory/carry` in neither column. E's base table records the same
    (`handback/p-l369-base-E_2026-12-14.md:59-61`).

## 3. Tests (prove it: the red row first, then green; the generator rows against base)

| step | command | result |
|---|---|---|
| before the fix | `node --test --test-name-pattern="every resource tauri.conf DECLARES" consonance/tools/gen-consumer.test.js` | RED: `brief/core/*.md  (glob, nothing produced under consonance/src-tauri/brief/core)`, the message P recorded |
| after the fix | same, `--test-reporter=tap` | `ok 1`, pass 1, fail 0 |
| the five generator files | `C:\consonance-scratch\c-l369\run-tests.sh`, under `heavy-run --run` (5 files is more than 3) | as below |

Per file at e690d4cbe's tree. Base is P's `C:\consonance-scratch\p-l369\base-fails.tsv`, from E's run at 4069ef434; the compare is
`node C:\consonance-scratch\c-l369\compare.js`, by top-level `not ok` row name.

| file | pass | fail | not-ok rows head / base | head-only | base-only |
|---|---|---|---|---|---|
| gen-consumer.test.js | 86 | 33 | 33 / 33 | 0 | 0 |
| gen-consumer.build.test.js | 6 | 0 | 0 / 0 | 0 | 0 |
| gen-consumer.fixture-scope.test.js | 6 | 1 | 1 / 1 | 0 | 0 |
| consumer-fork-wiring.test.js | 1 | 1 | 1 / 1 | 0 | 0 |
| identity-diff.test.js | 8 | 1 | 1 / 1 | 0 | 0 |

- **The generator rows match base exactly.** The target row is `ok 4` in the full gen-consumer run
  (`out-gen-consumer.test.js.tap:21`). The reds left are base's `exo_memory/carry` refusal and what follows from it. They are not this fix's to clear.
- Outputs are `C:\consonance-scratch\c-l369\out-*.tap`, with these sha256 prefixes:
  - gen-consumer 8b9253229e35
  - build 213d3c285012
  - fixture-scope b6be6f277a2a
  - fork-wiring c3ac5bb2b06a
  - identity-diff 35e833663173
- **No mutation run.** The rule keeps one for a gate's landing, by the pane that wrote the gate's tests. This is one manifest row
  under an existing test, and I did not write that test.
- Gates before the push:
  - keyscan a3d2dda15..HEAD → hits {}
  - names grep on the diff → 0
  - push-gate → allow

## 4. Not done, and the map

- No code map lists gen-consumer.js, so there was no MAP.md line to update. checked: `grep -rln gen-consumer --include=MAP.md .` → none.
- The Harmonia prep for b-harmonia is parked. It waits for the chair's rebase ring (`C:\consonance-scratch\c-l369\prep.md`).

## Corrections

- To myself: my first per-file check called `transform()` alone and showed one MACHINE hit each in main.md and builder.md. That was
  not the shipped pipeline. `build()` runs `desync()` next, and the real dry run shows 0 leaks.

BASE: C:\Users\nname\Desktop\lighthouse a3d2dda15
SOURCES: gen-consumer.js :245-262, :1869-1892, :2036-2072, :2539-2566; gen-consumer.test.js :67-86; handback/p-l369-land-P_2026-12-14.md §1-§2; handback/p-l369-base-E_2026-12-14.md :42-62; C:\consonance-scratch\p-l369\base-fails.tsv; c-l369\out-*.tap; compare.js
NEXT: librarian route c-l369-coremanifest e690d4cbe to L368's landing when this ring arrives
