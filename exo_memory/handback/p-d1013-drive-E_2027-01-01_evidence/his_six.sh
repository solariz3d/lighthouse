#!/bin/bash
# his_six.sh: from C512-1, starts mostly out of the keeper's lap. F60.: its former self holds the stick, its foot is let go over half the practice. G61.: its former self lets go of both, to a tenth
cd Z:/consonance/e-d1013/drive; rm -f STOP
(while sleep 3; do [ $(powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)") -lt 8 ] && echo memory > STOP; done) & W=$!
sed 's#--begins begins_cup.txt#--begins begins_his.txt#' run.sh > run_f.sh; sed 's#--pull 3 --floor 3#--pull 1 --floor 0.1#; s#--fade 0.001#--fade 0.5#' run_f.sh > run_g.sh
P=""; R=0; for s in 1 2 3; do bash run_f.sh F60$s 60$s versions/C512-1 --foot_fade 0.5 & P="$P $!"; bash run_g.sh G61$s 61$s versions/C512-1 & P="$P $!"; done
for p in $P; do wait $p || R=$?; done; kill $W; exit $R
