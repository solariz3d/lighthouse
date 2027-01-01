#!/bin/bash
# judge.sh: laps of every version (2 versions at a time, 3 threads each) -> laps.txt
[ -f /c/Consonance/data/heavy-run.hold ] && exit 9; cd /c/consonance-scratch/b-l421-out/starts; V=($(ls versions) p2_own-3)
lane(){ for v in "$@"; do ONLY=H:thunder,G:thunder QUARTERS=8 JOBS=3 nice -n 15 node exam.js $v > /dev/null 2>>exam_err.txt; done; }
n=${#V[@]}; h=$(((n+1)/2)); lane "${V[@]:0:$h}" & lane "${V[@]:$h}" & wait; node sum.js "${V[@]}" > laps.txt
