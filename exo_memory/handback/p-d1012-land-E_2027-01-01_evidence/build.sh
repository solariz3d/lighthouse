#!/bin/bash
# build.sh <plan folder> <name> <limit s>: the bench's car (C312-end) and its order. Starts nothing
set -e
O=Z:/consonance/e-d1006; S=C:/consonance-scratch; P=$1; N=$2; LIM=$3
SET="TOP_RPM=5 --set FIRST_NOSE=15 --set driver=t180_bench --set BEND_ROW=3980 --set LOG_ROW=5000 --file $S/e-l420/driver/real/t180_bench.lua --file $P/bench_memory.txt" \
 bash $O/carg.sh Z:/consonance/e-d1011/drive/versions/C312-end/weights.txt $N thunderhead_raceway__no_dogbowls hotlap-pits $S/l416-base/lines/t180_pit_thunderhead_raceway__no_dogbowls.csv | grep -vE '^ |^[0-9]+:'
node -e "const fs=require('fs'),f='$O/car/$N/queue/E-1-$N/order.json',o=JSON.parse(fs.readFileSync(f));for(const k of ['END_AT','END_AFTER_M','END_OFF_S','END_ROW'])delete o.run_ini[k];o.run_ini.BENCH='$P/bench.txt';o.limit_s=$LIM;o.film_s=$LIM+20;fs.writeFileSync(f,JSON.stringify(o,null,1))"
# go.sh opens the queue for the order's own limit and ten minutes: the limit was changed after it was written
sed -i -E "s/\+[0-9]+ seconds/+$((LIM+600)) seconds/" $O/car/$N/go.sh; grep -o '+[0-9]* seconds' $O/car/$N/go.sh
node $S/e-l420/driver/real/bench_try.js $O/car/$N/car/cars/$N thunderhead_raceway__no_dogbowls $P/bench.txt
