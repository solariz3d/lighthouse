#!/bin/bash
# again.sh <name> : the car with the road's twist learnt anew from learn/setA (the fallen drives are not in it), some two and a half minutes on one processor -> tw3/files/<name>_0.82.txt, _1.txt
# a new drive first: node seat_rows.js learn/setA <drive.tsv>, then under.py in learn/ (the road under it). Then: ./exam.sh <name>:Z:/consonance/b-d1003/tw3/files, node laps.js <versions> <the same>
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /z/consonance/b-d1003/tw3 || exit 1; set -e; [ -n "$1" ] || { echo "a name is wanted"; exit 1; }; [ ! -e "files/$1_1.txt" ] || { echo "there is one of that name"; exit 1; }
export KEPT=../learn/setA LEAD=0 OPENBLAS_NUM_THREADS=1 WIDE=4 NOFEED= RARE=1 WHO=all
TWIST=0 ROW=4 TELL=0 nice -n 15 py -3.14 run4.py all $1_base .001 5 >/dev/null; export TWIST=${TWIST_:-8}
PBASE=$1_base.npz nice -n 15 py -3.14 solve.py $1_rows .0003 .03 | tail -1; nice -n 15 py -3.14 run5.py $1_rows.npz $1 4 .01 130 | tail -1; nice -n 15 py -3.14 write.py $1.npz $1
