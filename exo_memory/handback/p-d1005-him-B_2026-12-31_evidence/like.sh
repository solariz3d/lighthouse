#!/bin/bash
# like.sh <out> <version folder>: both looks on the held-out lap, one version, 1 thread -> like_<out>.txt
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /z/consonance/b-d1005/him; O=$1; shift
nice -n 15 ./${LIKE:-like1}.exe th.txt C:/consonance-scratch/b-l420/driver/brain/page/page.txt C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv "$@" --road thunderhead_raceway__no_dogbowls --from 18.8 --to 120 --near Z:/consonance/c-d1005/air/near.txt --stand 9386 --threads 1 > like_$O.txt 2>&1
