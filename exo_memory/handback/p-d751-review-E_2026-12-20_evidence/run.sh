#!/bin/bash
WT=C:/consonance-scratch/e-d751-review-form
EV=C:/consonance-scratch/e-d751-review-ev
export PATH="$HOME/.cargo/bin:$PATH"
export CARGO_TARGET_DIR=C:/consonance-scratch/c-d751-form-target
for m in control base e1 e2 e3; do
  git -C $WT checkout -- consonance/src-tauri/src/graph.rs consonance/src-tauri/src/graph_gates.rs
  node $EV/mutate.js $m $WT > $EV/$m.log 2>&1 || { echo "$m: NOT PLANTED" >> $EV/summary.txt; continue; }
  git -C $WT diff --stat >> $EV/$m.log
  (cd $WT/consonance/src-tauri && cargo test --bin consonance -- graph:: graph_gates:: >> $EV/$m.log 2>&1)
  rc=$?; echo "$m rc=$rc $(grep -E '^test result' $EV/$m.log | tail -1)" >> $EV/summary.txt
  grep -E '^    [a-z_:]+$|^test .* FAILED' $EV/$m.log | sort -u >> $EV/$m.failed
done
git -C $WT checkout -- consonance/src-tauri/src/graph.rs consonance/src-tauri/src/graph_gates.rs
git -C $WT diff --stat >> $EV/summary.txt
echo done >> $EV/summary.txt
