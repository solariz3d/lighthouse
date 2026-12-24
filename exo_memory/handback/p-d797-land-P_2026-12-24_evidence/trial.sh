# bash trial.sh <name>: bake the checkout into scratch/<name>.bin, then every check of it side by side
A=C:/consonance-scratch/p-d797-land; O=C:/consonance-scratch/p-d797-out; E=C:/consonance-scratch/p-d797-ground-rec/exo_memory/handback/p-d797-ground-P_2026-12-24_evidence; n=$1; export LAND=$O/$n.bin NO_COLOR=1 NODE_NO_WARNINGS=1; cd $A
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "D797 land: trial bake" -- node tools/hub-land.cjs $LAND > $O/bake_$n.log 2>&1 || { echo BAKE FAILED; tail -20 $O/bake_$n.log; exit 1; }
grep -E "^[0-9.]+ s" $O/bake_$n.log | tail -3
run(){ k=$1; shift; ( "$@" > $O/c_${n}_$k.txt 2>&1; echo "exit $?" >> $O/c_${n}_$k.txt ) & }
run baked node $E/baked.cjs $A; run drain node $E/drain.cjs $A; run elsewhere node $E/elsewhere.cjs $A $LAND $O/main.bin; run seats node $O/seats_baked.cjs
for t in hub-circuit-land roadside-edges roadside-index; do ( cd app; NODE_OPTIONS="--require $E/shim.cjs" node --test --test-reporter=tap test/$t.test.js > $O/c_${n}_t_$t.txt 2>&1; echo "exit $?" >> $O/c_${n}_t_$t.txt ) & done; wait
for k in baked drain elsewhere seats; do echo "=== $k"; cut -c1-700 $O/c_${n}_$k.txt; done; for t in hub-circuit-land roadside-edges roadside-index; do echo "=== $t"; grep -E "^not ok|^# (pass|fail)|error:|exit" $O/c_${n}_t_$t.txt | cut -c1-600; done
