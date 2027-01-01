#!/bin/bash
# judge.sh <version>..: all at the same time, 2 threads each: beside his kept-out lap and alone (like), then 96 laps from the grid on Thunderhead and Centrifuge in k_1z (laps) -> judge/<version>.like, .laps
cd /c/consonance-scratch/c-l421-out; mkdir -p judge; P=C:/consonance-scratch/c-l420/driver/brain/page/page.txt
[ -f two.txt ] || grep -E "^(figures|thunderhead|centrifuge)" /z/consonance/b-d1005/roads_k_1z.txt > two.txt
one(){ d=versions/$1; [ -d $d ] || d=$1; n=$(basename $d)
 nice -n 15 exe/like.exe Z:/consonance/b-d1005/him/th.txt $P C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv $d --road thunderhead_raceway__no_dogbowls --from 18.8 --to 120 --near Z:/consonance/c-d1005/air/near.txt --stand 9386 --cars 1 --threads 2 > judge/$n.like 2>&1
 GRID=1 WIDE=1 N=96 SEED=91000 T=2 nice -n 15 exe/laps.exe two.txt $P $d > judge/$n.laps 2>&1; }
for v in "$@"; do one "$v" & done; wait
