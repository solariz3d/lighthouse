#!/bin/bash
# look.sh <out> <version folder> ..: side by side, 1 thread each: his kept-out lap; the piece of G; then rows 5870-6020 and 5590-5720 of his fast drive, kept-out pass (18.8-121 s) and taught passes (160-198 s), practice car k_1m -> look_<out>.txt
[ -f /c/Consonance/data/heavy-run.hold ] && exit 9; cd /c/consonance-scratch/b-l421-out/slide; O=$1; shift; R=C:/consonance-scratch/a-l421-out/roads_k_1m.txt; P=C:/consonance-scratch/b-l420/driver/brain/page/page.txt; L=C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv; T="--road thunderhead_raceway__no_dogbowls --threads 1 --cars 1 --stand 9386"; N=Z:/consonance/c-d1005/air/near.txt
run(){ n=$1; shift; nice -n 15 exe/like.exe $R $P "$@" > look_${O}_$n.txt 2>&1; }
run lap $L "$@" $T --near $N --from 18.8 --to 120 & run unseen $L "$@" $T --from 18.8 --to 121 --rows 5870:6020 --each 0.05 --seconds 3 & run bend $L "$@" $T --from 160 --to 198 --rows 5870:6020 --each 0.05 --seconds 3 & run jump $L "$@" $T --from 160 --to 198 --rows 5590:5720 --each 0.05 --seconds 3 &
run G Z:/consonance/a-d1005/older/for_bravo/G "$@" --road G --written hands_and_foot --rows 4000:5000 --cars 1 --threads 1 & wait
for n in lap unseen bend jump G; do echo "=== $n"; cat look_${O}_$n.txt; done > look_$O.txt
