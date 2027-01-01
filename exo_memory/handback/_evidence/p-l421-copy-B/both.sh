#!/bin/bash
# both.sh <name> [options]: one copy from both tracks, the 101 lap and metres 4000-5000 of G kept out -> versions/<name>-best, <name>.log
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /c/consonance-scratch/b-l421-out; N=$1; shift; G=$(tail -1 /z/consonance/a-d1005/older/roads_his.txt | cut -d'|' -f1)
nice -n 15 ./${EXE:-copy1}.exe Z:/consonance/a-d1005/older/roads_his.txt C:/consonance-scratch/b-l420/driver/brain/page/page.txt versions $N --drives C:/consonance-scratch/lib-s125/his_1230 --road thunderhead_raceway__no_dogbowls --out 044329:18.8:121 --check 043346,043620 \
 --drives Z:/consonance/a-d1005/older/for_bravo/$G_FOLDER --road $G --written hands_and_foot --hide 4000:5000 --check 101047 "$@" > $N.log 2>&1
