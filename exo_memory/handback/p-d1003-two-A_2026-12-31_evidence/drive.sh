#!/bin/bash
# drive.sh <order> ... : pairs in the game, one after another; stops where his folders are not said to be the same or a start is refused
A=Z:/consonance/a-d1003/two; W=Z:/consonance/b-d1002/work
one() { local N=$1; [ -e /c/Consonance/data/heavy-run.hold ] && { echo "a hold stands"; exit 1; }; [ -e $A/STOP ] && { echo "my STOP file"; exit 1; }; [ -e $A/runs/$N ] && { echo "$N driven before"; return; }
 bash Z:/consonance/e-d1002/may_start.sh || { echo "NOT STARTED $N"; exit 1; }; echo "$N starts $(date +%T)"
 node C:/consonance-scratch/a-l420/harness/tools/queue987.js $A/q/$N $A/runs $W --store Z:/consonance/b-d1002/store --until "$(date -u -d '+900 seconds' +%Y-%m-%dT%H:%M:%SZ)" --heavy <lighthouse>/consonance/tools/heavy-run.js --once > $A/read/$N.out 2>&1
 echo "$N ended $(date +%T)"; grep -E "end reason|REFUSED|DIFFER|NOT |rror" $A/read/$N.out | cut -c1-330; grep -q "his folders the same" $A/read/$N.out || { echo "STOP: no word that his folders are the same"; exit 1; }; }
for n in "$@"; do one $n; done; echo "ROW DONE $(date +%T)"
