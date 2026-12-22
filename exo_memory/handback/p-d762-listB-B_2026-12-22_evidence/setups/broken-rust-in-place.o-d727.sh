#!/bin/bash
# three mutants of D727 O's fix; each applied, tested, restored from a byte copy
set -u
cd C:/consonance-scratch/o-d727/wt/consonance/src-tauri/src
cp retire.rs /c/consonance-scratch/o-d727/retire.rs.keep
cp main.rs /c/consonance-scratch/o-d727/main.rs.keep
export CARGO_TARGET_DIR='C:\consonance-scratch\o-d727\target'
run() {
  echo "=== $1"
  (cd .. && 'C:\Users\nname\.cargo\bin\cargo.exe' test --bin consonance -q -- retire:: l370_fixed_seat_retire_tests 2>&1 | grep -E "^test .*FAILED|test result:|^error" )
  cp /c/consonance-scratch/o-d727/retire.rs.keep retire.rs
  cp /c/consonance-scratch/o-d727/main.rs.keep main.rs
}
sed -i 's/    composer_empty \&\& turn_ended_ms.is_some_and/    turn_ended_ms.is_some_and/' retire.rs; grep -c "    turn_ended_ms.is_some_and" retire.rs; run "M1 the composer is not read"
sed -i 's/now_ms - t >= FRESH_LINE_READ_GRACE_MS/now_ms - t >= 0/' retire.rs; grep -c "now_ms - t >= 0" retire.rs; run "M2 no grace (today's cut)"
sed -i 's/                .filter(|_| retire::fresh_line_read(pane_state(&app.state::<PaneEmus>(), sid).1, stamp_written_at(sid), now_ms))/                .filter(|_| true)/' main.rs; grep -c "filter(|_| true)" main.rs; run "M3 the watch skips the read gate"
sed -i 's/    let clean: String = why.chars().filter(|c| !c.is_control()).collect();/    let clean: String = why.to_string();/' retire.rs; grep -c "let clean: String = why.to_string();" retire.rs; run "M4 control characters reach his pane"
cmp retire.rs /c/consonance-scratch/o-d727/retire.rs.keep && cmp main.rs /c/consonance-scratch/o-d727/main.rs.keep && echo RESTORED
