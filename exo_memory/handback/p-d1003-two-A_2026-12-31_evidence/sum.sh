#!/bin/bash
# sum.sh <tag>: one line a pairing out of two/out/<tag>_*.txt
for f in Z:/consonance/a-d1003/two/out/$1_*.txt; do awk -F'\t' -v N=$(basename $f .txt) '/^[0-9]/{n++; if($2~/LOST/)l++;else{f+=$2;a++} if($3~/LOST/)l++;else{g+=$3;b++} s+=$4;t+=$5;c+=$6;d+=$7} END{printf "%-32s lost %d of %d | beside %.0f s, overlapping %.1f s in %.1f touches, deepest mean %.1f m | first %.1f s, second %.1f\n",N,l,2*n,s/n,t/n,c/n,d/n,a?f/a:0,b?g/b:0}' $f; done
