# the land's own test files, each by itself, side by side in one heavy slot
cd C:/consonance-scratch/p-d799-land/app/test; T=C:/consonance-scratch/p-d799-out/land/${1:-tests}; mkdir -p $T; export NO_COLOR=1 NODE_NO_WARNINGS=1
r(){ local s=$SECONDS; timeout 300 node --test --test-reporter=tap $1.test.js > $T/$1.txt 2>&1; echo "$1 exit $? $(grep -E '^# (pass|fail)' $T/$1.txt | tr '\n' ' ')$((SECONDS-s)) s"; }
for f in ${2:-hub-circuit-land hub-ground hub-land hub-areas roadside-edges roadside-index roadside-ring hub-roads hub-roadside hub-ring-line}; do r $f & while [ $(jobs -r | wc -l) -ge 5 ]; do sleep 0.5; done; done; wait
