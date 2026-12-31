#!/bin/bash
# brain_go.sh <car name>: wait (90 s at most) for a calm machine, drive once, then the first look and the table of decisions, side by side
[ $(date +%H%M) -le 0725 ] || { echo "NOT STARTED: past 07:25"; exit 1; }
D=C:/consonance-scratch/b-l420-out/car/$1; S=C:/consonance-scratch/b-l420/driver/brain/seat; O=C:/consonance-scratch/e-l420-out
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do c=$(powershell -NoProfile -Command "(Get-Counter '\Processor(_Total)\% Processor Time' -SampleInterval 2).CounterSamples[0].CookedValue -as [int]"); echo "$(date +%T) cpu $c"; [ "${c:-100}" -lt 55 ] && break; sleep 4; done
bash $D/go.sh 2>&1 | tail -8; date
r=$D/runs/C-1-$1
node $S/seat_look.js $r 4 > $O/$1.look 2>&1 & node $S/seat_read.js $r $O/$1.tsv > $O/$1.tsvlog 2>&1 & wait
tail -3 $D/work/queue.log | cut -c1-500; ls -la $r; tasklist | grep -iE '^(acs|content)'; cat $O/$1.look | cut -c1-260
