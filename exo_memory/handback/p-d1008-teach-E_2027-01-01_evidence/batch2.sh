#!/bin/bash
# 6 threads in all: two practices of 3 beside each other, then the judge
cd Z:/consonance/e-d1008; rm -f STOP; (while sleep 3; do [ $(powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)") -lt 8 ] && echo memory > STOP; done) & W=$!
L="--line his_line_habit.txt --line_pays 60"; P="--pedals his_pedals.txt"
bash run.sh lineA 3 81 $L --line_hand 0.3 & A=$!; bash run.sh lineB 3 81 $L --line_hand 0.8 & C=$!; wait $A $C
bash run.sh ped2 3 81 $P & A=$!; bash run.sh both2 3 81 $L --line_hand 0.3 $P & C=$!; wait $A $C
bash run.sh bothB 3 81 $L --line_hand 0.8 $P & A=$!; bash run.sh lineB82 3 82 $L --line_hand 0.8 & C=$!; wait $A $C
kill $W; for n in lineA lineB ped2 both2 bothB lineB82; do bash judge.sh 6 versions/$n-3 versions/$n-end; done
