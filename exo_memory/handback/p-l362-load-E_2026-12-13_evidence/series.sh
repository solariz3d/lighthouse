#!/bin/bash
# e-l362-load: wait (up to 6 h) until his hub has been closed 240 s and no hold or timing lock stands, then one series on tree $1 (before|wt), tag $2:
# a warm-up launch (not counted), 3 x (the pick at 60 Hz, the open into the Reflection Point at 60 Hz), then one of each uncapped (his 165 Hz stand-in)
cd C:/consonance-scratch/e-l362-load/ev
tree=$1; tag=$2; prof=C:/consonance-scratch/e-l362-load/prof-$tag
hub() { tasklist //FI "IMAGENAME eq t180-track-builder.exe" //NH | grep -qi t180; }
busy() { grep -qi timing C:/Consonance/data/heavy-run*.lock 2>/dev/null || [ -e C:/Consonance/data/heavy-run.hold ]; }
wait_quiet() { local end=$(( $(date +%s) + 21600 )) quiet=0
  while [ $(date +%s) -lt $end ]; do if hub || busy || tasklist //NH | grep -qi '^acs.exe'; then quiet=0; else quiet=$((quiet+10)); fi; [ $quiet -ge 240 ] && return 0; sleep 10; done; return 1; }
: "${AC_ROOT:?set AC_ROOT to the AC folder}"
wait_quiet || { echo "GAVE UP: never quiet for 240 s"; exit 4; }
run() { hub && { echo "STOP: his hub opened"; exit 5; }; bash runload.sh "$@"; }
run $tag-warm $tree $prof OPENWORLD=og
for r in 1 2 3; do run $tag-pick60-$r $tree $prof OPENWORLD=og; run $tag-open60-$r $tree $prof OPENWORLD=reflection; done
run $tag-pickU $tree $prof OPENWORLD=og RATE=uncapped
run $tag-openU $tree $prof OPENWORLD=reflection RATE=uncapped
echo "series $tag done $(date -u +%H:%M:%S)"
