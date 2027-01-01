#!/bin/bash
# again.sh <name> : k_1 learnt anew from the rows in set/ and v1/, some three minutes on two processors -> car/<name>_0.82.txt, _1.txt. His 101 lap is in neither (set/ has only what came after it in that recording)
# set/ = his 24 other drives and our 45, without the falls kept for the exam; v1/ = set/ and two falls, P_cheaper-3 at Thunderhead and S_hard-1 at Centrifuge. push/kept/ = set/ with every stick on one clock
# then: bash two.sh <name>:Z:/consonance/b-d1004/car ; node laps.js <versions> <name>:<road list>
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /z/consonance/b-d1004 || exit 1; n=$1; [ -n "$n" ] && [ ! -e car/${n}_1.txt ] || { echo "a new name is wanted"; exit 1; }
turn(){ ( cd py; set -e; export KEPT=../set LEAD=0 OPENBLAS_NUM_THREADS=1 WIDE=4 NOFEED= RARE=1 WHO=all ROW=4 TELL=0; TWIST=0 py -3.14 run4.py all ${n}_base .001 5 >/dev/null
 export KEPT=../v1 RARE=4 TWIST=8; PBASE=${n}_base.npz py -3.14 solve.py ${n}_rows .0003 .03 | tail -1; py -3.14 run5b.py ${n}_rows.npz $n 4 .01 130 | tail -1 ); }
push(){ ( cd push; set -e; export NODE_OPTIONS=--max-old-space-size=3000; node learn.js h30 none files/raw_$n.json | head -1; node blend.js files/p_$n.json .03 .077 .0001:C:/consonance-scratch/lib-swarm3-1231/9/rot/2.json .9999:files/raw_$n.json
 cd ../py; MU=0.82 SIDESET=../v1 py -3.14 side2.py p_$n q_$n 1e-6 >/dev/null; cd ../push; N=$n node -e "const C=require('./driver/one/car.js'),S=require('./driver/one/shape.js'),fs=require('fs'),n='q_'+process.env.N;fs.writeFileSync('files/'+n+'_0.82.txt',S.carText(C.forRoad('files/'+n+'_0.82.json',.82)))"; cp files/b30_1.txt files/q_${n}_1.txt ); }
turn & push & wait; cd py; TWIST=8 py -3.14 write.py $n.npz $n q_$n; cp ../files/${n}_0.82.txt ../files/${n}_1.txt ../car/
