#!/bin/bash
# L362 defer (E): per launch, the frame median, the lift, the last car's arrival, and the lift's wait after it (lift - cars last).
# The load lap's after series (f7bc8127a, the base), the defer's first series (parallel far compiles, racing), its second (the queue, as committed).
cd C:/consonance-scratch
for f in e-l362-load/ev/after2.out e-l362-defer/ev/series.out e-l362-defer/ev/series2.out; do echo "== $f"
  grep -E "(pick|open)60-[0-9] exit 0" $f | sed -E 's/^([a-z0-9-]+) exit.*median ([0-9.]+).*lift ([0-9.]+) s \| cars 14 last at ([0-9.]+).*/\1 \2 \3 \4/' |
  awk '{printf "%-18s frameMed %s lift %s carsLast %s gap %.3f\n",$1,$2,$3,$4,$3-$4}'; done
