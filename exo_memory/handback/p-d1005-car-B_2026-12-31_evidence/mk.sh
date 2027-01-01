#!/bin/bash
# mk.sh : the car files of this lap out of k_1b / t_9b (the air): x = and the jacks, y = and the bank, z = all three -> car/, roads_<car>.txt. To switch one off: take its row out (leap, jacks), or leave scale.js away (bank)
cd /z/consonance/b-d1005; S=C:/consonance-scratch/a-d988-rec/exo_memory/handback/p-d1005-bank-A_2026-12-31_evidence/scale.js; export FADE="15 27"
for c in k_1 t_9; do for m in 0.82 1; do b=car/${c}b_$m.txt; sed "0,/^made=/s//jacks=0.8,0.77,0.22,0.01,4000,970,0.18,0.027,-0.07,-0.22,0.55\nmade=/" $b > car/${c}x_$m.txt; node $S $b car/${c}y_$m.txt 1 1 .933 .941 .95 .952; node $S car/${c}x_$m.txt car/${c}z_$m.txt 1 1 .933 .941 .95 .952; done; for t in x y z; do sed "s#/${c}b_#/${c}${t}_#" roads_${c}b.txt > roads_$c$t.txt; done; done
