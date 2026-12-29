#!/bin/bash
# series.sh <name:tenths of a GB wanted free>...: one opening after another inside one hold
cd /c/consonance-scratch/e-l405-rec || exit 2; N=/c/consonance-scratch/e-l414-out
avail() { powershell -NoProfile -NonInteractive -Command "[math]::Round((Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory).AvailableBytes/1e8)"; }
for p in "$@"; do n=${p%%:*}; need=${p##*:}
  [ -e $N/STOP ] && { echo "called off"; exit 1; }
  for i in 1 2 3 4 5 6; do a=$(avail); [ "$a" -ge "$need" ] && break; sleep 5; done; echo "$(date +%T) $n: $a tenths of a GB free, wanted $need"; [ "$a" -ge "$need" ] || { echo "$n: SKIPPED, no room"; continue; }
  node --no-warnings consonance/benches/bench.js use world/in-assetto --list C:/consonance-scratch/e-l414-out/near/one_$n.json --visit-limit 20 --least-free 2 --tries 1 --stop-file C:/consonance-scratch/e-l414-out/STOP --documents "C:/Users/zackn/OneDrive/Documents/Assetto Corsa" --seat E --out C:/consonance-scratch/e-l414-out/near/run_$n
done; echo "ROUND OVER $(date +%T)"
