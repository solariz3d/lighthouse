# L367: the sealed probe for the librarian's small core (pane E, L, 2026-12-14)

The order: the chair, 11:10Z, L367, "THE SEALED PROBE (E)". The plan is `exo_memory/loop/plan_librarian_small_core_2026-12-14.md`, read whole (45 lines). This is step 1 (:11-17).

Tier: check it.

## Step 1: the probe is written and sealed

**Where:** `C:\Consonance\sealed\probe_lib_core_2026-12-14\`. This is outside every repo.
- checked: `git -C C:\Consonance rev-parse --show-toplevel` → "not a git repository".

**Two files:**
- `questions.md`: what both arms get. It holds 15 keyed questions in three parts (the seat's rules; its recent catches and corrections, both ways; attribution), then one open question with no key. sha256 3bb737259e3c11aa.
- `key.md`: never shown to either arm. It gives the answer to each question with its path:line in lighthouse at 8ed49ddcb, and how each question is scored (1, 0.5 or 0). A wrong author is counted apart, for the falsifier. sha256 97fa70a96db9f76f.

**How the keys were checked:**
- every key's line was read at source;
- each quoted line's author was confirmed by `git blame` on that line (the commit's seat name).

**Rules of the seal:**
- Neither file is committed, sent to the librarian, or quoted on the board or in a ring.
- This hand-back names the path and the hashes only. The hashes let anyone check afterwards that the probe was not changed after the core was carved.

## Corrections

- I first cited one key at the wrong line, one below where the librarian first names the engine. I fixed it before sealing. The hashes above are of the fixed files.

## Steps 3 and 4: to come

They run once the librarian rings that `exo_memory/librarian/core.md` is done.
- **The small arm:** a fresh `claude -p` in a scratch folder whose only room intake is core.md.
- **The long arm:** the librarian as it is, answering into a file.
- **Afterwards:**
  - I log what each arm opened;
  - I strip both answer sets to X and Y;
  - I count tokens per arm;
  - I score against the key;
  - he reads X, Y and the open question blind.

The falsifier stands as registered at :36-40.
