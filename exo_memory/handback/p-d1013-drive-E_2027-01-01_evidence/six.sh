#!/bin/bash
# six.sh: three seeds from P401-end (P50.), three from C312-end (C51.), each its own teacher, one thread each. Stops itself under 8 GB of free memory
cd Z:/consonance/e-d1013/drive; rm -f STOP
(while sleep 3; do [ $(powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)") -lt 8 ] && echo memory > STOP; done) & W=$!
P=""; R=0; for s in 1 2 3; do bash run.sh P50$s 50$s versions/P401-end & P="$P $!"; bash run.sh C51$s 51$s versions/C312-end & P="$P $!"; done
for p in $P; do wait $p || R=$?; done; kill $W; exit $R
