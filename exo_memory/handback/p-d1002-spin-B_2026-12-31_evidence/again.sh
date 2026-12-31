#!/bin/bash
# again.sh <name> : the car with two axles learnt anew from ../carfile/kept, a minute and a quarter, one processor -> files/<name>_0.82.txt, files/<name>_1.txt. Then: coach.sh <name>, lost.sh <name>
cd /z/consonance/b-d1002/spin || exit 1; set -e; [ -n "$1" ] || { echo "a name is wanted"; exit 1; }; [ ! -e "files/$1_1.txt" ] || { echo "there is one of that name"; exit 1; }
export LEAD=0 OPENBLAS_NUM_THREADS=1 WIDE=4 NOFEED= RARE=1 WHO=all
ROW=4 TELL=0 py -3.14 run4.py all $1_base .001 5 >/dev/null; PBASE=$1_base.npz py -3.14 solve.py $1_rows .0003 .03 | tail -1; py -3.14 run5.py $1_rows.npz $1 4 .01 130 | tail -1; py -3.14 write.py $1.npz $1
