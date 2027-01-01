#!/bin/bash
# judge.sh <label> <threads> <roads: w|x> <starts file> <cars> <version> [pace options..]: one judged line a start. Waits for no one: refuses under a hold or with the game open
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --status >/dev/null || { echo "a hold stands"; exit 9; }
if tasklist | grep -qi '^acs.exe'; then [ -n "$WAIT" ] || { echo "game open"; exit 9; }; while tasklist | grep -qi '^acs.exe'; do sleep 5; done; fi
cd Z:/consonance/c-d1011; export MASS=872; N=$1 T=$2 R=$3 S=$4 K=$5 V=$6; shift 6
target/release/pace.exe roads/$R.txt C:/consonance-scratch/c-l420/driver/brain/page/page.txt $V --starts $S --cars $K --threads $T --spread 0.35 --seed ${SEED:-91000} "$@" > out/j_$N.json 2> out/j_$N.err || { echo "$N FAILED"; cat out/j_$N.err; exit 1; }
node tools/sum.cjs $N < out/j_$N.json
