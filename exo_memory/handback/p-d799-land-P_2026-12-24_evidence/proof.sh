# bash proof.sh <bin> <out folder>: every ground check on one baked land, side by side; run inside one heavy slot
B=$1; T=$2; W=C:/consonance-scratch/p-d799-land; mkdir -p $T; export NO_COLOR=1 NODE_NO_WARNINGS=1
r(){ n=$1; shift; local s=$SECONDS; timeout 100 "$@" > $T/$n.txt 2>&1; echo "$n exit $? $((SECONDS-s)) s"; }
r drift node C:/consonance-scratch/drift_proof.cjs $W $B & r panels node check.cjs $W $B & r tar node tar.mjs $B & r outside node outside.mjs $B & r teeth node teeth.mjs $B & r ends node ends.mjs & r hall node prof.cjs &
wait
