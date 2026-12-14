#!/bin/bash
# e-l362-load: requeued after P's train 42 install (posted 00:32:47Z): not before 00:38Z, then 240 s with no hub, no hold, no timing lock, no build lock; then the after series (tests already passed, tests-after.out)
cd C:/consonance-scratch/e-l362-load/ev
until [ "$(date -u +%H%M)" -ge 0038 ] && [ "$(date -u +%H)" -lt 12 ]; do sleep 20; done
hub() { tasklist //FI "IMAGENAME eq t180-track-builder.exe" //NH | grep -qi t180; }
busy() { ls C:/Consonance/data/heavy-run*.lock >/dev/null 2>&1 || [ -e C:/Consonance/data/heavy-run.hold ]; }
end=$(( $(date +%s) + 21600 )); quiet=0
while [ $(date +%s) -lt $end ]; do if hub || busy; then quiet=0; else quiet=$((quiet+10)); fi; [ $quiet -ge 240 ] && break; sleep 10; done
[ $quiet -ge 240 ] || { echo "GAVE UP"; exit 4; }
echo "quiet from $(date -u +%H:%M:%S)"
bash series.sh wt after
