# ab.sh <tag> <rounds> <seconds> [NAME=value,..]: old and new by turns, the same program and the same folder
O=C:/consonance-scratch/e-d863-out; D=home/world/outside/desert.js; T="node $O/minute.cjs --folder $O/run-base --seconds $3"
for k in $(seq 1 $2); do $T --name $1_old$k --swap $O/old --files $D; $T --name $1_new$k --swap C:/consonance-scratch/e-d812-whole --files $D,home/world/outside/turns.js ${4:+--set $4}; done
