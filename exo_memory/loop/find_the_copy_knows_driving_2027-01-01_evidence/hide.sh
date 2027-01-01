#!/bin/bash
# Bravo's hide.sh as it stands, with one-brain's page and its output here: two copies that never saw a piece of the road, each looked at there beside one that did
H=Z:/consonance/b-d1005/him; L=C:/consonance-scratch/lib-hide-0101; cd /c/consonance-scratch/lib-hide-0101; mkdir -p versions
t(){ nice -n 15 $H/copy3.exe $H/th.txt $L/page.txt versions $1 --drives C:/consonance-scratch/lib-s125/his_1230 --road thunderhead_raceway__no_dogbowls --out 044329:18.8:121 --check 043346,043620 --millions 2 --threads 3 --hide $2 > $1.log 2>&1; }
k(){ nice -n 15 $H/like3.exe $H/th.txt $L/page.txt C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv versions/$1-best $H/versions/him2-best --road thunderhead_raceway__no_dogbowls --from 18.8 --to 120 --near Z:/consonance/c-d1005/air/near.txt --stand 9386 --threads 1 --rows $2 --cars 1 > like_$1.txt 2>&1; }
(t hid_a 3000:4500; k hid_a 3000:4500) & (t hid_b 6000:7500; k hid_b 6000:7500) & wait
nice -n 15 $H/practise1.exe $H/th.txt $L/page.txt versions taken --from $H/versions/him2-best --springs 1 --grip own --places 2 --cars 16 --threads 2 --judge 0.1 --pull 0 --floor 0 --lost 558 --millions 0.3 --feed OWN > taken.log 2>&1; echo "practise ended $?"; date +%T
