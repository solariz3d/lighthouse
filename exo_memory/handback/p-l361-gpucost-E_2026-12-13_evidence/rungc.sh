#!/bin/bash
# e-l361-gpucost: ONE launch of the per-effect bench under its own exclusive timing hold, with the install guard beside it.
# Usage: AC_ROOT=<AC folder> bash rungc.sh <tag> [VAR=value ...]
cd C:/consonance-scratch/e-l361-gpucost/ev
tag=$1; shift
grep -qi '"timing":true' C:/Consonance/data/heavy-run*.lock 2>/dev/null && { echo "HOLD: a timing lock"; exit 3; }
[ -e C:/Consonance/data/heavy-run.hold ] && { echo "HOLD: an exclusive hold"; exit 3; }
: > abort-$tag.out; node C:/consonance-scratch/e-l361-three/ev/abort.cjs > abort-$tag.out 2>&1 & AB=$!
env TAG=$tag "$@" node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --exclusive --timing --cmd "E L361 gpucost: per-effect bench $tag (1 launch)" -- node gpucost.cjs > $tag.out 2>&1
rc=$?; kill $AB 2>/dev/null; powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -like '*e-l361-three/ev/abort.cjs*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force }" 2>/dev/null; echo "$tag exit $rc $(date -u +%H:%M:%S) abort: $(cat abort-$tag.out)"
