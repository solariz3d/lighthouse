#!/bin/bash
# L370 read of o-l370-retire (A): the baseline (the whole consonance bin's tests), then hand mutants of O's changed
# conditions, each run against the whole bin and compared with the baseline's failures by name, then restored.
cd C:/consonance-scratch/a-l370read/consonance/src-tauri || exit 2
export PATH="/c/Users/nname/.cargo/bin:$PATH" CARGO_TARGET_DIR=C:/consonance-scratch/a-l370core-target
SO=C:/Users/nname/AppData/Local/Temp/claude/4589df4838997b56/6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f/scratchpad
S=src/main.rs
OUT=C:/consonance-scratch/a-l370read-mut
mkdir -p $OUT
cp $S $S.orig
fails() { grep -E "^test .* \.\.\. FAILED$" "$1" | sed -E 's/^test (.*) \.\.\. FAILED$/\1/' | sort; }
echo "=== BASELINE $(date -u +%H:%M:%SZ)"
cargo test --bin consonance > $OUT/base.log 2>&1
grep -E "^test result|^error" $OUT/base.log
fails $OUT/base.log > $OUT/base.fails
echo "baseline failures: $(wc -l < $OUT/base.fails)"
[ "$1" = "base" ] && { rm $S.orig; exit 0; }
run_mut() {
  local name="$1"; shift
  cp $S.orig $S
  while [ $# -ge 3 ]; do
    F="$1" T="$2" N="$3" node $SO/mutate-nth.cjs $S > /dev/null || { echo "=== $name: anchor missing, NOT RUN"; return; }
    shift 3
  done
  if cmp -s $S $S.orig; then echo "=== $name: no change, NOT RUN"; return; fi
  echo "=== $name $(date -u +%H:%M:%SZ)"
  cargo test --bin consonance > $OUT/$name.log 2>&1
  grep -E "^test result|^error(\[|:)" $OUT/$name.log | head -3
  fails $OUT/$name.log | comm -13 $OUT/base.fails - | sed 's/^/  NEW RED: /'
}
X='contains_key(dest) && !respawning(dest)'; XM='contains_key(MAIN_SID) && !respawning(MAIN_SID)'
H='hold_for_respawn(app, dest, &msg, &preview).or_else(|| gate_or_queue(app, dest, &msg, &preview))'
HM='hold_for_respawn(app, MAIN_SID, &msg, &preview).or_else(|| gate_or_queue(app, MAIN_SID, &msg, &preview))'
# the five executors in file order: 1 librarian_call_exec (MAIN_SID), then pane_call_chair_exec, pane_call_librarian_exec,
# third_place_call_librarian_exec, harmonia_call_librarian_exec (dest, occurrences 1-4)
run_mut E1a "$XM" 'contains_key(MAIN_SID)' 1
run_mut E1c "$HM" 'gate_or_queue(app, MAIN_SID, &msg, &preview)' 1
for i in 1 2 3 4; do
  run_mut E$((i+1))a "$X" 'contains_key(dest)' $i
  run_mut E$((i+1))c "$H" 'gate_or_queue(app, dest, &msg, &preview)' $i
done
# the awake check inverted on one executor: a live seat is refused unless respawning
run_mut E2or "$X" 'contains_key(dest) || !respawning(dest)' 1
# hold_for_respawn: its guard inverted, and never holding
run_mut H1 'if !respawning(dest) {' 'if respawning(dest) {' 1
run_mut H2 'if !respawning(dest) {' 'if true {' 1
# respawning(): always false
run_mut R1 'harvest_guard::recover(reopening().lock()).contains(pane)' 'harvest_guard::recover(reopening().lock()).contains(pane) && false' 1
# check 2: fixed_seat_respawn_fresh's clear removed; and the clear moved into the Ok arm only (a failed spawn leaves it set)
run_mut F1 $'\n    harvest_guard::recover(reopening().lock()).remove(sid);\n    out\n' $'\n    out\n' 1
run_mut F2 $'            fixed_seat_began(sid);\n            let _ = app.emit' $'            fixed_seat_began(sid);\n            harvest_guard::recover(reopening().lock()).remove(sid);\n            let _ = app.emit' 1 \
           $'\n    harvest_guard::recover(reopening().lock()).remove(sid);\n    out\n' $'\n    out\n' 1
cp $S.orig $S && rm $S.orig
git diff --quiet HEAD -- $S && echo "main.rs restored to HEAD" || echo "main.rs DIFFERS from HEAD"
echo "=== DONE $(date -u +%H:%M:%SZ)"
