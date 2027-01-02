#!/bin/bash
# three.sh <name> <first seed> <exe folder> <from> <teacher> [options]: three seeds side by side, 2 threads each. Stops itself with versions kept when memory falls under 8 GB
cd Z:/consonance/c-d1011; rm -f STOP; B=$1 S=$2; shift 2
(while sleep 3; do [ $(powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)") -lt 8 ] && echo memory > STOP; done) & W=$!
P=""; R=0; for i in 0 1 2; do s=$((S+i)); bash run.sh $B$s 2 $s "$@" & P="$P $!"; done; for p in $P; do wait $p || R=$?; done; kill $W; exit $R
