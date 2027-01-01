#!/bin/bash
# the two short tries, 3 million each from H_calm5-end: t_3 with the foot copied only on a pedal, and the same with the hand as well. 4 places of 40 cars (as many moments a step as 8 of 20, half the memory).
# Side by side when there is room for both, else one after the other; each is judged as soon as it ends.
[ -f /c/Consonance/data/heavy-run.hold ] && exit 0
cd /c/consonance-scratch/b-l421-out; export NO_COLOR=1; M=${1:-3}
free(){ node -e "process.stdout.write(String(Math.floor(require('os').freemem()/2**30*10)))"; }
game(){ tasklist 2>/dev/null | grep -qi "acs\.exe"; }
quiet(){ for w in $(seq 500); do [ -f /c/Consonance/data/heavy-run.hold ] && exit 0; if ! game && [ "$(free)" -ge 106 ]; then sleep 10; game || [ "$(free)" -lt 106 ] || return 0; fi; sleep 3; done; echo "no quiet"; return 1; }
H="teacher,C:/consonance-scratch/b-l421-out/versions/both1-best,ways,C:/consonance-scratch/c-l421-out/ways_th.txt;C:/consonance-scratch/c-l421-out/ways_g.txt,leave,override,blind,8,roads,C:/consonance-scratch/a-l421-out/roads_k_1z.txt,begins_share,0.6,pull,3,floor,3,cars,40,batch,4,pedal,1"
A="foot:$H,begins,C:/consonance-scratch/a-l421-out/begins_his.txt"; B="both:$H,begins,C:/consonance-scratch/b-l421-out/begins_deep.txt,stick_chance,0.08,deep,10"
over(){ [ -d hand/$1-end ]; }
judge(){ P=C:/consonance-scratch/c-l420/driver/brain/page/page.txt; mkdir -p judge
 nice -n 15 ../c-l421-out/exe/like.exe Z:/consonance/b-d1005/him/th.txt $P C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv hand/$1-end --road thunderhead_raceway__no_dogbowls --from 18.8 --to 120 --near Z:/consonance/c-d1005/air/near.txt --stand 9386 --cars 1 --threads 2 > judge/$1.like 2>&1 &
 JOBS=6 ONLY=H:thunder,G:thunder node exam_hand.js $1-end > judge/$1.exam 2>&1; wait; }
for k in $(seq 30); do over foot && over both && break; quiet || exit 1; rm -f STOP_HAND; r=(); over foot || r+=("$A"); over both || r+=("$B"); [ "$(free)" -ge 145 ] || r=("${r[0]}")
 echo "$(date +%T) ${#r[@]} at once, free $(free)"; node runs_hand.js $M 4 4 "${r[@]}" || [ -f STOP_HAND ] || exit 1; done
over foot && judge foot & over both && judge both; wait
for v in foot both; do echo "$v-end|8151.9,5.28,1,0.0128|$v-end@8152|8152|8620"; done > bend/jobs_tries.txt; cd bend; T=6 Q=4 N=24 ../target/release/mix.exe C:/consonance-scratch/c-l421-out/th.txt C:/consonance-scratch/c-l420/driver/brain/page/page.txt jobs_tries.txt out; node see.js jobs_tries.txt; cd ..
cat judge/foot.exam judge/both.exam; grep -h "-end\|^the rec" judge/foot.like judge/both.like
