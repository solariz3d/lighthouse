#!/bin/bash
# 6 threads in all: two practices of 3 beside each other, then the judge
cd Z:/consonance/e-d1008; rm -f STOP; (while sleep 3; do [ $(powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)") -lt 8 ] && echo memory > STOP; done) & W=$!
bash run.sh plain 3 81 & A=$!; bash run.sh line30 3 81 --line his_line_habit.txt --line_pays 30 & B=$!; wait $A $B
bash run.sh line100 3 81 --line his_line_habit.txt --line_pays 100 & A=$!; bash run.sh pedals 3 81 --pedals his_pedals.txt & B=$!; wait $A $B
kill $W; bash judge.sh 6 versions/plain-end versions/line30-end versions/line100-end versions/pedals-end
