#!/bin/bash
# drive_read.sh <car name> <earlier drive of the same weights, a name>: brain_go.sh, then everything read off it side by side
cd C:/consonance-scratch/e-l420-out; bash brain_go.sh $1 > $1.out 2>&1
( target-joined/release/beside.exe roads.txt 0 $1.tsv 5 999 > $1.whole 2>/dev/null ) & ( target-joined/release/foretold.exe roads.txt 0 $1.tsv 0.25 8 > $1.foretold 2>/dev/null ) & ( node twice.js $2.tsv $1.tsv > $1.twice 2>&1 ) & ( node struck.js $1=$1.tsv > $1.struck 2>&1 ) & ( node start_look.js $1.tsv > $1.start 2>&1 ) & wait
E=C:/consonance-scratch/e-l405-rec/exo_memory/handback/p-l420-drive-E_2026-12-31_evidence; grep -viE steam $1.look > $E/$1.look.txt; cp $1.whole $E/$1.coach_beside.txt; node stick.js $1=$1.whole | tail -4 >> $E/stick_against_the_slide.txt
grep "end reason" $1.out | head -1 | cut -c1-230; tr -d '\n ' < ../b-l420-out/car/$1/runs/C-1-$1/done.json | grep -oE '"freezes":\[\[.{0,50}|"t":[0-9.]+' | paste -sd' '; grep -A34 "THE END" $1.look | cut -c1-105; head -9 $1.twice; cat $1.struck; tail -30 $1.whole | awk 'NR%2==0'; tail -2 $1.foretold; node stick.js $1=$1.whole | tail -4; date
