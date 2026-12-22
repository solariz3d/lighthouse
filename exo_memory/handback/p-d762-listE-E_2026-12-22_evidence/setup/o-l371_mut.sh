#!/bin/bash
# L371 (pane O): A's 16 mutants of piece 8 (C:\consonance-scratch\a-l370read-mut2.sh), PORTED to the ring door: the same
# semantic change, on the code that replaced their anchors. Plus X1-X3 for the failed-respawn refusal (fix 3). Run against
# A's filter (l370_fixed_seat_retire pane_exit_wiring_tests), each compared with the baseline's failures by name, then restored.
cd C:/consonance-scratch/o-l371/wt/consonance/src-tauri || exit 2
export PATH="/c/Users/nname/.cargo/bin:$PATH" CARGO_TARGET_DIR='C:\consonance-scratch\o-d707\target'
MUT=C:/Users/nname/AppData/Local/Temp/claude/4589df4838997b56/6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f/scratchpad/mutate-nth.cjs
S=src/main.rs
OUT=C:/consonance-scratch/o-l371/mut
mkdir -p $OUT
cp $S $S.orig
fails() { grep -E "^test .* \.\.\. FAILED$" "$1" | sed -E 's/^test (.*) \.\.\. FAILED$/\1/' | sort; }
echo "=== BASELINE $(date -u +%H:%M:%SZ)"
cargo test --bin consonance -- l370_fixed_seat_retire pane_exit_wiring_tests > $OUT/base.log 2>&1
grep -E "^test result|^error" $OUT/base.log
fails $OUT/base.log > $OUT/base.fails
echo "baseline failures: $(wc -l < $OUT/base.fails)"
run_mut() {
  local name="$1"; shift
  cp $S.orig $S
  while [ $# -ge 3 ]; do
    F="$1" T="$2" N="$3" node $MUT $S > /dev/null || { echo "=== $name: anchor missing, NOT APPLIED"; return; }
    shift 3
  done
  if cmp -s $S $S.orig; then echo "=== $name: no change, NOT APPLIED"; return; fi
  echo "=== $name $(date -u +%H:%M:%SZ)"
  cargo test --bin consonance -- l370_fixed_seat_retire pane_exit_wiring_tests > $OUT/$name.log 2>&1
  grep -E "^test result|^error(\[|:)" $OUT/$name.log | head -3
  fails $OUT/$name.log | comm -13 $OUT/base.fails - | sed 's/^/  NEW RED: /'
}
DM='ring_door(panes.0.lock().unwrap().contains_key(MAIN_SID), respawning(MAIN_SID))'
DD='ring_door(panes.0.lock().unwrap().contains_key(dest), respawning(dest))'
# E*a: the awake check loses its respawning term (the door is told "not respawning")
run_mut E1a "$DM" 'ring_door(panes.0.lock().unwrap().contains_key(MAIN_SID), false)' 1
# E*c: the hold arm is lost (the ring goes straight to the gate)
run_mut E1c 'hold_for_respawn(app, door, MAIN_SID, &msg, &preview).or_else(|| gate_or_queue(app, MAIN_SID, &msg, &preview))' 'gate_or_queue(app, MAIN_SID, &msg, &preview)' 1
for i in 1 2 3 4; do
  run_mut E$((i+1))a "$DD" 'ring_door(panes.0.lock().unwrap().contains_key(dest), false)' $i
  run_mut E$((i+1))c 'hold_for_respawn(app, door, dest, &msg, &preview).or_else(|| gate_or_queue(app, dest, &msg, &preview))' 'gate_or_queue(app, dest, &msg, &preview)' $i
done
# E2or: pane_call_chair_exec refuses a live seat unless it is respawning (was: && -> ||); the 2nd door in file order
run_mut E2or '    if door == RingDoor::Refuse {' '    if door != RingDoor::Hold {' 2
# H1: the hold's guard inverted (now: the door holds when NOT respawning)
run_mut H1 $'    if respawning {\n        RingDoor::Hold' $'    if !respawning {\n        RingDoor::Hold' 1
# H2: never holds
run_mut H2 $'        RingDoor::Hold\n    } else if in_map {' $'        RingDoor::Gate\n    } else if in_map {' 1
# H3, H4 (new): hold_for_respawn's door guard inverted, and never holding
run_mut H3 '    if door != RingDoor::Hold {
        return None;' '    if door == RingDoor::Hold {
        return None;' 1
run_mut H4 '    if door != RingDoor::Hold {
        return None;' '    if true {
        return None;' 1
# R1: respawning() always false
run_mut R1 'harvest_guard::recover(reopening().lock()).contains(pane)' 'harvest_guard::recover(reopening().lock()).contains(pane) && false' 1
# F1: the clear removed; F2: the clear moved into the Ok arm only
run_mut F1 $'\n    harvest_guard::recover(reopening().lock()).remove(sid);\n    if failed {' $'\n    if failed {' 1
run_mut F2 $'            fixed_seat_began(sid);\n            let _ = app.emit' $'            fixed_seat_began(sid);\n            harvest_guard::recover(reopening().lock()).remove(sid);\n            let _ = app.emit' 1 \
           $'\n    harvest_guard::recover(reopening().lock()).remove(sid);\n    if failed {' $'\n    if failed {' 1
# X1-X3 (fix 3): the refusal never runs; the sender is not told; a held ring is refused with the old exit's words
run_mut X1 '    if failed {' '    if false {' 1
run_mut X2 '                tell_refused_sender(app, sid, &text, note);' '                let _ = (&text, note);' 1
run_mut X3 'row: failed_respawn_refused_row(short, waited.as_secs(), &label),' 'row: format!("REFUSED NOT DELIVERED -> {short}: {label}"),' 1
cp $S.orig $S && rm $S.orig
git diff --quiet -- $S && echo "main.rs: no diff vs index (unexpected before commit)" || echo "main.rs restored to the green tree"
echo "=== DONE $(date -u +%H:%M:%SZ)"
