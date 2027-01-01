#!/bin/bash
# look.sh <out> <version folder> ...: beside him on the held-out lap (lap_<out>.txt) and on the kept-out stretch of G (G_<out>.txt)
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /c/consonance-scratch/b-l421-out; O=$1; shift; G=$(tail -1 /z/consonance/a-d1005/older/roads_his.txt | cut -d'|' -f1); R=Z:/consonance/a-d1005/older/roads_his.txt; P=C:/consonance-scratch/b-l420/driver/brain/page/page.txt
nice -n 15 ./${LIKE:-like1}.exe $R $P C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv "$@" --road thunderhead_raceway__no_dogbowls --from 18.8 --to 120 --near Z:/consonance/c-d1005/air/near.txt --stand 9386 --threads 4 > lap_$O.txt 2>&1 &
nice -n 15 ./${LIKE:-like1}.exe $R $P Z:/consonance/a-d1005/older/for_bravo/$G_FOLDER "$@" --road $G --written hands_and_foot --near near_G.txt --rows 4000:5000 --cars 1 --threads 4 > G_$O.txt 2>&1; wait
