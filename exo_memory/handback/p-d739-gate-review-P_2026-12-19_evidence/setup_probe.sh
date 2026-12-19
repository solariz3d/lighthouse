#!/bin/sh
# P D739 gate-review: append probe rows to the detached probe worktree, copy the lap's graph+packet in (read-only copy of the room's files)
set -e
S=C:/consonance-scratch/p-d739-gate-probe/consonance/src-tauri/src
R=C:/consonance-scratch/p-d739-gate-ev/rows
cd $S
for pair in "graph_register.rs register_rows.rs" "graph_gates.rs gates_rows.rs" "graph.rs graph_rows.rs"; do set -- $pair
node -e 'const fs=require("fs");const [f,r]=process.argv.slice(1);let t=fs.readFileSync(f,"utf8");const i=t.trimEnd().lastIndexOf("}");t=t.slice(0,i)+fs.readFileSync(r,"utf8")+"}\n";fs.writeFileSync(f,t);' $1 $R/$2
done
L=C:/Users/nname/Desktop/lighthouse/exo_memory/loop
G=graph_D7$((39)).json
cp $L/$G $L/packet_d739_pass5_2026-12-19.md C:/consonance-scratch/p-d739-gate-probe/exo_memory/loop/
git -C C:/consonance-scratch/p-d739-gate-probe diff --stat
git -C C:/consonance-scratch/p-d739-gate-probe status --short
