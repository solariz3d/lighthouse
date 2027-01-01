#!/bin/bash
# look3.sh: as look.sh with 192 cars a job (Q=8), then the exam once and a practice start, all in one gap
cd /c/consonance-scratch/b-l421-out/edge; game(){ tasklist | grep -qi "acs\.exe"; }
gap(){ for i in $(seq 900); do [ -f /c/Consonance/data/heavy-run.hold ] && exit 1; if ! game; then sleep 5; game || return 0; fi; sleep 2; done; echo no gap; exit 1; }
export Q=8 T=4 P=C:/consonance-scratch/b-l420/driver/brain/page/page.txt
gap; date +%T; time { exe/mix.exe th.txt $P jobs.txt out & exe/mix.exe noends/th.txt $P jobs.txt noends/out & wait; }; game && echo "A GAME OPENED DURING THIS"
node /c/consonance-scratch/a-l405-rec/exo_memory/handback/p-l421-same-A_2027-01-01_evidence/fell.cjs out noends/out
unset Q N T; cd /c/consonance-scratch/b-l421-out/edge; gap; date +%T
ONLY=H:thunder,G:thunder JOBS=8 node exam.js H_calm5-end long_copy-1
cd ..; rm -f STOP_HAND; EXE=practise_edge.exe node runs_hand.js 0.1 8 1 "edge_smoke:roads,C:/consonance-scratch/a-l421-out/roads_k_1z.txt,pedal,1,teacher,C:/consonance-scratch/b-l421-out/versions/both1-best,ways,C:/consonance-scratch/c-l421-out/ways_th.txt;C:/consonance-scratch/c-l421-out/ways_g.txt,leave,override,pull,3,floor,3,blind,8"; tail -c 1500 hand/edge_smoke.log
