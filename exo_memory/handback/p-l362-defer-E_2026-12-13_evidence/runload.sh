#!/bin/bash
# e-l362-defer: ONE launch of the whole-load trace (trace.cjs here) on a KEPT profile, under its own exclusive timing hold, the install guard beside it.
# Usage: AC_ROOT=<AC folder> bash runload.sh <name> <tree before|wt> <profile dir> [VAR=value ...]   (OPENWORLD=og|reflection, RATE=uncapped)
cd C:/consonance-scratch/e-l362-defer/ev
name=$1; tree=C:/consonance-scratch/e-l362-defer/$2; prof=$3; shift 3; O=C:/consonance-scratch/e-l362-defer/ev
tasklist //FI "IMAGENAME eq t180-track-builder.exe" //NH | grep -qi t180 && { echo "$name HOLD: his hub is running"; exit 3; }
: > $O/abort-$name.out; node $O/abort.cjs > $O/abort-$name.out 2>&1 & AB=$!
env PROFILE=$prof SKIPCYCLE=1 "$@" node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --exclusive --timing --cmd "E L362 defer: whole-load trace $name (1 launch, kept profile)" -- node trace.cjs $tree $O/$name.json > $O/$name.out 2>&1
rc=$?; kill $AB 2>/dev/null; powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -like '*e-l362-defer/ev/abort.cjs*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force }" 2>/dev/null
echo "$name exit $rc $(date -u +%H:%M:%S) abort: $(cat $O/abort-$name.out) | $(grep -E '^(OPEN|ITEMS|REFLECT)' $O/$name.out | cut -c1-200 | tr '\n' ' ')"
