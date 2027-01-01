#!/bin/bash
# like.sh <version>..: beside his kept-out lap, all at the same time, 2 threads each -> judge/<version>.like, and one short line of each
cd /c/consonance-scratch/c-l421-out/again_l; P=C:/consonance-scratch/c-l420/driver/brain/page/page.txt
for v in "$@"; do nice -n 15 exe/like.exe Z:/consonance/b-d1005/him/th.txt $P C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv C:/consonance-scratch/c-l421-out/versions/$v --road thunderhead_raceway__no_dogbowls --from 18.8 --to 120 --near Z:/consonance/c-d1005/air/near.txt --stand 9386 --cars 1 --threads 2 > judge/$v.like 2>&1 & done; wait
for v in "$@"; do grep -m1 "^$v" judge/$v.like | sed -E 's/.*(near|flat)/\1/' | cut -c1-20 >/dev/null; echo "$v: $(grep -m1 "^$v" judge/$v.like | grep -o 'flat [^|]*override [0-9]* %') ; stick at 24-35: $(grep -m1 "^$v" judge/$v.like | grep -o '24-35: [^|]*' | cut -d, -f2) ; $(grep -m1 "^$v" judge/$v.like | grep -o 'brake begun.*')"; done
