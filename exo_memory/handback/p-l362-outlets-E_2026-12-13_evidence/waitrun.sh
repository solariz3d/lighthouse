#!/bin/bash
# e-l362-outlets: wait (up to 6 h) until his hub has been closed 240 s and no hold or timing lock stands, then the before and after sheets, one held launch each.
cd C:/consonance-scratch/e-l362-outlets/ev
hub() { tasklist //FI "IMAGENAME eq t180-track-builder.exe" //NH | grep -qi t180; }
busy() { grep -qi timing C:/Consonance/data/heavy-run*.lock 2>/dev/null || [ -e C:/Consonance/data/heavy-run.hold ]; }
end=$(( $(date +%s) + 21600 )); quiet=0
while [ $(date +%s) -lt $end ]; do
  if hub || busy || tasklist //NH | grep -qi '^acs.exe'; then quiet=0; else quiet=$((quiet+10)); fi
  [ $quiet -ge 240 ] && break; sleep 10
done
[ $quiet -ge 240 ] || { echo "GAVE UP: hub or hold never quiet for 240 s"; exit 4; }
export AC_ROOT=${AC_ROOT:?set AC_ROOT to the AC folder}
bash runtb.sh gb MODE=sheet ONLY=3 BENCH_APP=C:/consonance-scratch/e-l362-outlets/before/app
hub && { echo "STOP: his hub opened"; exit 5; }
bash runtb.sh ga MODE=sheet ONLY=3 BENCH_APP=C:/consonance-scratch/e-l362-outlets/wt/app
