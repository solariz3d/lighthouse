# p-l371-trailer (pane C, D), 2026-12-14

Order: [chair:MAIN] 18:21:16Z, L371 (Ledger D717). The NEXT-trailer gate didn't know Harmonia as a station. TIER: check it.

Branch `c-l371-trailer` 7936c152b (one commit), from origin/main df3ab5b9b. It lands with o-l371-ringdoor after the rebuild.

## 1. What changed

- `consonance/src-tauri/src/trailer.rs` `STATIONS` (:65) gains `"harmonia"` and `"har"`. `is_station` matches the list case-insensitively, so `Harmonia`, `harmonia` and `HAR` all pass. `HAR` is the mount label main.rs writes (`[harmonia:HAR]`, origin/main main.rs:19000). The single-letter rule cannot reach it, because that rule takes one uppercase letter plus digits only.
- The `Missing::NoStation` message (:242) now names harmonia among the seats: "(chair, librarian, harmonia, a pane letter)". Nothing else quotes that wording (`git grep "chair, librarian, a pane letter"` → none). The one test that reads the message checks only "names no station".
- MAP.md is unchanged: trailer.rs keeps the role its MAP row states, and no file was created or deleted.

checked: `git diff --stat df3ab5b9b 7936c152b` → 1 file changed, 11 insertions(+), 1 deletion(-)

## 2. Test (red first)

One new row in `trailer::tests`: `harmonia_is_a_station_by_name_and_by_its_mount_label`. `"NEXT: Harmonia land the hub piece when the rebuild is in"` passes with station `Harmonia`, and the `HAR` form passes with station `HAR`.

checked: red, `cargo test --bin consonance -- trailer::` (BelowNormal, under a heavy-run hold) → 39 passed; 1 failed (`harmonia_is_a_station_by_name_and_by_its_mount_label`); 1610 filtered out. Output: C:/consonance-scratch/c-l371/cargo-red.txt
checked: green, same command → 40 passed; 0 failed. Output: C:/consonance-scratch/c-l371/cargo-green.txt
checked: `grep -c "^warning"` on the .err files → 8 before and 8 after, 0 naming trailer.rs.

No mutation run: the tier is check it. No live run: it takes effect at the rebuild.

## 3. Decisions

- `har` lowercase also passes, because the list is case-insensitive like every other entry. It is not an English word that would open a NEXT line by accident, so I kept the one rule rather than adding a case-sensitive exception.

## 4. Owed

- Nothing from me.

## Corrections

- None.

BASE: C:/consonance-scratch/c-d693/lh df3ab5b9b
SOURCES: consonance/src-tauri/src/trailer.rs:63-83,107-121,242,384-400; consonance/src-tauri/src/MAP.md:51; origin/main main.rs:19000; C:/consonance-scratch/c-l371/cargo-red.txt; C:/consonance-scratch/c-l371/cargo-green.txt
NEXT: librarian route c-l371-trailer 7936c152b to the landing with o-l371-ringdoor after the rebuild, when this ring arrives
