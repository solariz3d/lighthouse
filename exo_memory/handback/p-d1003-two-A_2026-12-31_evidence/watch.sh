#!/bin/bash
# watch.sh <run>: in the first 40 s of a pair, is one lost (more than 150 m from the other)? Then no further drive, and this drive is ended: our own acs.exe, by the number its launcher wrote down
A=Z:/consonance/a-d1003/two; R=$A/runs/$1; cd $A
for i in $(seq 1 150); do sleep 1.5; [ -f $R/done.json ] && { echo "$1 ended by itself"; exit 0; }; [ -d $R/rec ] || continue
 L=$(timeout 20 node pairread.js $R 0.5 2>/dev/null | grep -E "^[0-9.]+ \|" | awk -F'|' '$1<40{split($4,a," "); d=a[1]<0?-a[1]:a[1]; if(d>150&&!x){x=$1} t=$1} END{print t+0, x+0}'); set -- $1 $L; t=${2:-0}; x=${3:-0}
 if [ "$x" != 0 ]; then touch $A/STOP; p=$(grep -oE "acs.exe started pid [0-9]+" $R/run.out | tail -1 | grep -oE "[0-9]+$"); echo "$1: one is lost by $x s; ending our own acs.exe $p"; [ -n "$p" ] && tasklist //FI "PID eq $p" | grep -qi "acs.exe" && taskkill //PID $p //F; exit 1; fi
 [ "${t%.*}" -ge 38 ] && { echo "$1: both on the road after $t s"; exit 0; }; done; echo "$1: the watch saw nothing"
