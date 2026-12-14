#!/bin/bash
# e-l362-load: after the outlets stills (waitrun.sh) are done, the touched files' browser tests (5 files: an exclusive hold, not timing), then the after series
cd C:/consonance-scratch/e-l362-load/ev
others() { powershell.exe -NoProfile -Command "@(Get-CimInstance Win32_Process -Filter \"Name='bash.exe'\" | Where-Object { \$_.CommandLine -match 'waitrun\.sh' }).Count" | tr -d "\r"; }
w=0; while [ "$(others)" != "0" ]; do sleep 30; w=$((w+30)); [ $w -ge 28800 ] && { echo "GAVE UP waiting on the outlets run"; exit 4; }; done; echo "queue clear $(date -u +%H:%M:%S)"
hub() { tasklist //FI "IMAGENAME eq t180-track-builder.exe" //NH | grep -qi t180; }
w=0; while hub || grep -qi timing C:/Consonance/data/heavy-run*.lock 2>/dev/null || [ -e C:/Consonance/data/heavy-run.hold ]; do sleep 15; w=$((w+15)); [ $w -ge 21600 ] && { echo "GAVE UP on the hold"; exit 4; }; done
cd C:/consonance-scratch/e-l362-load/wt
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --exclusive --cmd "E L362 load: the touched files' tests (5 browser files)" -- node --test app/test/home-drive-arrows.test.js app/test/home-world-connect.test.js app/test/home-world-light.test.js app/test/home-world-pick.test.js app/test/home-world-ringlight.test.js > C:/consonance-scratch/e-l362-load/ev/tests-after.out 2>&1
echo "tests exit $? $(grep -E '^# (pass|fail|skipped)' C:/consonance-scratch/e-l362-load/ev/tests-after.out | tr '\n' ' ')"
cd C:/consonance-scratch/e-l362-load/ev && bash series.sh wt after
