#!/bin/bash
# e-l362-outlets: ONE launch of the turbine contact-sheet bench (tb.cjs, from O's) under an exclusive heavy-run hold, the install/launch guard beside it.
# Usage: AC_ROOT=<AC folder> bash runtb.sh <tag> [VAR=value ...]   (BENCH_APP picks the tree: before or after)
cd C:/consonance-scratch/e-l362-outlets/ev
tag=$1; shift
w=0; while grep -qi timing C:/Consonance/data/heavy-run*.lock 2>/dev/null || [ -e C:/Consonance/data/heavy-run.hold ]; do sleep 10; w=$((w+10)); [ $w -ge 3600 ] && { echo "HOLD: an hour waiting"; exit 3; }; done
tasklist //FI "IMAGENAME eq t180*" //NH | grep -qi t180 && { echo "HOLD: his hub is running"; exit 3; }
: > abort-$tag.out; node C:/consonance-scratch/e-l362-outlets/ev/abort.cjs > abort-$tag.out 2>&1 & AB=$!
env TAG=$tag "$@" node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --exclusive --cmd "E L362 outlets: turbine sheet $tag (1 launch, stills)" -- node tb.cjs > $tag.out 2>&1
rc=$?; kill $AB 2>/dev/null; powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -like '*e-l362-outlets/ev/abort.cjs*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force }" 2>/dev/null; echo "$tag exit $rc $(date -u +%H:%M:%S) abort: $(cat abort-$tag.out)"
