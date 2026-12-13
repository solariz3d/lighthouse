#!/bin/bash
# e-l361-load: ONE launch of the whole-load trace (e-l361-three/ev/trace.cjs, SKIPCYCLE) on a KEPT profile, under its own exclusive timing hold,
# with the install guard beside it. Usage: AC_ROOT=<AC folder> bash runload.sh <name> <tree t29|t30|t33> <profile dir>
cd C:/consonance-scratch/e-l361-three/ev
name=$1; tree=C:/consonance-scratch/e-l361-load/$2; prof=$3; O=C:/consonance-scratch/e-l361-load/ev
grep -qi '"timing":true' C:/Consonance/data/heavy-run*.lock 2>/dev/null && { echo "HOLD: a timing lock"; exit 3; }
[ -e C:/Consonance/data/heavy-run.hold ] && { echo "HOLD: an exclusive hold"; exit 3; }
: > $O/abort-$name.out; node C:/consonance-scratch/e-l361-three/ev/abort.cjs > $O/abort-$name.out 2>&1 & AB=$!
PROFILE=$prof SKIPCYCLE=1 node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --exclusive --timing --cmd "E L361 load: whole-load trace $name (1 launch, kept profile)" -- node trace.cjs $tree $O/$name.json > $O/$name.out 2>&1
rc=$?; kill $AB 2>/dev/null; powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -like '*e-l361-three/ev/abort.cjs*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force }" 2>/dev/null
echo "$name exit $rc $(date -u +%H:%M:%S) abort: $(cat $O/abort-$name.out)"
for d in $(cd "$prof" && find . -maxdepth 3 -type d \( -iname '*shadercache*' -o -iname '*dawn*' -o -iname 'GPUCache' -o -iname 'Code Cache' \) | sort); do echo "  cache $d files $(find "$prof/$d" -type f | wc -l) bytes $(du -sb "$prof/$d" | cut -f1)"; done
