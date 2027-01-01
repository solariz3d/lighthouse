#!/bin/bash
# copy.sh <name> [more options]: teach from his recordings but the 101 lap -> versions/<name>-end, -best; <name>.log
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /z/consonance/b-d1005/him; N=$1; shift
nice -n 15 ./${EXE:-copy2}.exe th.txt C:/consonance-scratch/b-l420/driver/brain/page/page.txt versions $N --drives C:/consonance-scratch/lib-s125/his_1230 --road thunderhead_raceway__no_dogbowls --out 044329:18.8:121 --check 043346,043620 "$@" > $N.log 2>&1
