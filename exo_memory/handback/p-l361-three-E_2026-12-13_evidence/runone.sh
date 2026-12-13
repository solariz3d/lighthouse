#!/bin/bash
# e-l361-three: ONE launch of the whole-load trace under its own exclusive timing hold, with the install guard beside it (the chair, 08:12Z: the
# remaining launches one at a time, the board read before each new hold). Usage: AC_ROOT=<AC folder> bash runone.sh <name> before|after [VAR=value ...]
cd C:/consonance-scratch/e-l361-three/ev
name=$1; case $2 in before) tree=C:/consonance-scratch/e-l361-switch/main60;; after) tree=C:/consonance-scratch/e-l361-three/wt;; *) echo "tree?"; exit 2;; esac; shift 2
grep -qi '"timing":true' C:/Consonance/data/heavy-run.lock 2>/dev/null && { echo "HOLD: a timing lock"; exit 3; }
[ -e C:/Consonance/data/heavy-run.hold ] && { echo "HOLD: an exclusive hold"; exit 3; }
: > abort-$name.out; node C:/consonance-scratch/e-l361-three/ev/abort.cjs > abort-$name.out 2>&1 & AB=$!
env "$@" node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --exclusive --timing --cmd "E L361 three: whole-load trace $name (1 launch)" -- node trace.cjs $tree $name.json > $name.out 2>&1
rc=$?; kill $AB 2>/dev/null; powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -like '*e-l361-three/ev/abort.cjs*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force }" 2>/dev/null; echo "$name exit $rc $(date -u +%H:%M:%S) abort: $(cat abort-$name.out)"
