#!/bin/bash
# both.sh <version>..: each on Thunderhead (the two known starts, 96 cars) and Centrifuge (8 starts nobody practised, 24 cars, metres), in k_1w, two beside each other with 3 threads
cd Z:/consonance/c-d1011; one(){ n=$(basename $1); { bash judge.sh th_$n 3 w starts_th.txt 96 $1 --trace out/t_$n.tsv; bash judge.sh ce_$n 3 w new_ce.txt 24 $1 --trace out/c_$n.tsv >/dev/null; node tools/far.cjs out/c_$n.tsv; } > out/b_$n.txt 2>&1; }
while [ $# -gt 0 ]; do one $1 & [ -n "$2" ] && one $2 & wait; cat out/b_$(basename $1).txt; [ -n "$2" ] && cat out/b_$(basename $2).txt; shift; [ $# -gt 0 ] && shift; done
