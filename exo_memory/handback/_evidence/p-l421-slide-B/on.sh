#!/bin/bash
# on.sh: two copies taught on from both1-best with the held slides in, the same lap and piece of G kept out -> versions/, <name>.log
[ -f /c/Consonance/data/heavy-run.hold ] && exit 9; cd /c/consonance-scratch/b-l421-out/slide; R=Z:/consonance/a-d1005/older/roads_his.txt; G=$(tail -1 $R | cut -d'|' -f1); bad=0
one(){ n=$1; shift; nice -n 15 exe/copy.exe $R C:/consonance-scratch/b-l420/driver/brain/page/page.txt versions $n --from C:/consonance-scratch/b-l421-out/versions/both1-best --drives C:/consonance-scratch/lib-s125/his_1230 --road thunderhead_raceway__no_dogbowls --out 044329:18.8:121 --check 043346,043620 \
 --drives Z:/consonance/a-d1005/older/for_bravo/G --road $G --written hands_and_foot --hide 4000:5000 --check 101047 --threads 3 --millions 5 "$@" > $n.log 2>&1; }
one on5 --rate 0.0005 & a=$!; one on10 --rate 0.001 --seed 2 & b=$!; wait $a || bad=1; wait $b || bad=1; exit $bad
