#!/bin/bash
# 6 threads in all: two practices of 3 beside each other, then the judge. Ends itself if somebody's timing or exclusive hold stands.
cd Z:/consonance/e-d1008; rm -f STOP
(while sleep 3; do [ $(powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)") -lt 8 ] && echo memory > STOP; done) & W=$!
B="--held his_button.txt"; L="--line his_line.txt --line_pays 30 --line_hand 0.1"
export PB=30; bash runself.sh btn91 3 91 $B & A=$!; bash runself.sh btn92 3 92 $B & C=$!; wait $A $C
bash runself.sh lin91 3 91 $L & A=$!; PULL=10 bash runself.sh linS91 3 91 $L & C=$!; wait $A $C
bash runself.sh all91 3 91 $B $L & A=$!; bash runself.sh self91 3 91 & C=$!; wait $A $C
export -n PB; kill $W; for n in btn91 btn92 lin91 linS91 all91 self91; do bash judge.sh 6 versions/$n-3 versions/$n-end; done
