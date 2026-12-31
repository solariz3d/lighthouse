# bash both.sh <n>: waits for S_hard-n and S_lap-n (55 min at the most), then the harder laps and the spin exam
V=Z:/consonance/c-d1002/versions2; for i in $(seq 1 1650); do [ -f $V/S_hard-$1/version.txt ] && [ -f $V/S_lap-$1/version.txt ] && break; sleep 2; done; sleep 2
node Z:/consonance/c-d1002/g3/hard.js S_hard-$1 S_lap-$1; bash Z:/consonance/c-d1002/g3/spin.sh S_hard-$1 S_lap-$1 | grep "row 30" | cut -d'|' -f1,3
