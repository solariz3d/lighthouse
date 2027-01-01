# bash m.sh <n>: waits for M_more-n and M_dear-n, then the places and the laps in both strict cars
cd Z:/consonance/c-d1004; for v in M_more-$1 M_dear-$1; do for i in $(seq 1 1500); do [ -f versions/$v/version.txt ] && break; sleep 2; done; done; sleep 1; node places.js M_more-$1 M_dear-$1; CAR=k1 node judge.js M_more-$1 M_dear-$1 | grep -v "^  [34]" | cut -c1-150
