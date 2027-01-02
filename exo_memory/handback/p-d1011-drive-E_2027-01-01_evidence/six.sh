#!/bin/bash
# six.sh: three seeds from the parent (P), three from Charlie's (C, the parent teaching two stretches), side by side, one thread each. Stops itself under 8 GB of free memory
cd Z:/consonance/e-d1011/drive; rm -f STOP; T=thunderhead_raceway__no_dogbowls
(while sleep 3; do [ $(powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)") -lt 8 ] && echo memory > STOP; done) & W=$!
P=""; R=0; for s in 1 2 3; do bash run.sh P30$s 30$s versions/parent & P="$P $!"; bash run.sh C31$s 31$s versions/B212-3 --but versions/parent --but_rows $T:1800-2400,$T:4000-5000 & P="$P $!"; done
for p in $P; do wait $p || R=$?; done; kill $W; exit $R
