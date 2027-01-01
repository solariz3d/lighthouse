#!/bin/bash
# three seeds of one practice, 2 threads each, in the car that can spin with the gear rule and the mended landing; then each judged beside its parent, Thunderhead and Centrifuge. Ends itself on low memory
cd Z:/consonance/e-d1008; rm -f STOP
(while sleep 3; do [ $(powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)") -lt 8 ] && echo memory > STOP; done) & W=$!
for s in 101 102 103; do M=5 bash runjoin.sh join$s 2 $s & P="$P $!"; done; wait $P; kill $W
rm -f STOP; echo "now in k_1w with the gear rule $(date +%T)"
(while sleep 3; do [ $(powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)") -lt 8 ] && echo memory > STOP; done) & W=$!
P=""; for s in 101 102 103; do M=5 bash runjoinw.sh joinw$s 2 $s & P="$P $!"; done; wait $P; kill $W
