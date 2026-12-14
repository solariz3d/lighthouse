#!/bin/bash
# e-l362-heliostat: wait (up to 6 h) until his hub has been closed 240 s and no hold or timing lock stands; then ONE launch of the 4 stills (an exclusive
# hold), then ONE GPU timing row each of the Showroom (og, for the delta) and the Heliostat (exclusive TIMING holds); the install guard beside each.
cd C:/consonance-scratch/e-l362-heliostat/ev
hub() { tasklist //FI "IMAGENAME eq t180-track-builder.exe" //NH | grep -qi t180; }
busy() { grep -qi timing C:/Consonance/data/heavy-run*.lock 2>/dev/null || [ -e C:/Consonance/data/heavy-run.hold ]; }
others() { powershell.exe -NoProfile -Command "@(Get-CimInstance Win32_Process -Filter \"Name='bash.exe'\" | Where-Object { \$_.CommandLine -match 'waitrun\.sh|series\.sh|after2?\.sh' }).Count" | tr -d "\r"; }
w=0; while [ "$(others)" != "0" ]; do sleep 30; w=$((w+30)); [ $w -ge 28800 ] && { echo "GAVE UP waiting on the outlets and load runs"; exit 4; }; done; echo "queue clear $(date -u +%H:%M:%S)"
end=$(( $(date +%s) + 21600 )); quiet=0
while [ $(date +%s) -lt $end ]; do if hub || busy || tasklist //NH | grep -qi '^acs.exe'; then quiet=0; else quiet=$((quiet+10)); fi; [ $quiet -ge 240 ] && break; sleep 10; done
[ $quiet -ge 240 ] || { echo "GAVE UP"; exit 4; }
: "${AC_ROOT:?set AC_ROOT to the AC folder}"
one() { local tag=$1 kind=$2; shift 2; hub && { echo "STOP: his hub opened"; exit 5; }
  : > abort-$tag.out; node C:/consonance-scratch/e-l362-heliostat/ev/abort.cjs > abort-$tag.out 2>&1 & AB=$!
  env TAG=$tag "$@" node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --exclusive $kind --cmd "E L362 heliostat: $tag (1 launch)" -- node ${SCRIPT} > $tag.out 2>&1
  echo "$tag exit $? $(date -u +%H:%M:%S) abort: $(cat abort-$tag.out) | $(tail -c 300 $tag.out | tr '\n' ' ')"; kill $AB 2>/dev/null; }
SCRIPT=hs.cjs one ${1:-hs1} "" WORLD=solar_heliostat
[ -n "$STILLS_ONLY" ] && exit 0
SCRIPT=gpucost.cjs one gc_og --timing MODE=time SETS=none ROUNDS=4 BLOCK=2 WORLD=og
SCRIPT=gpucost.cjs one gc_helio --timing MODE=time SETS=none ROUNDS=4 BLOCK=2 WORLD=solar_heliostat
