#!/bin/bash
# the series: profile S warmed by the build before train 30 (t29), copied (never linked) to S30 and S33; then, interleaved, each tree's first launch
# after "install" and its second launch on its own copy. Stops at the first refused hold.
cd C:/consonance-scratch/e-l361-load/ev; P=C:/consonance-scratch/e-l361-load/prof; R=$1
bash runload.sh seed$R t29 $P/S$R || exit
cp -r $P/S$R $P/S30-$R && cp -r $P/S$R $P/S33-$R || exit
for step in "t30 1" "t33 1" "t30 2" "t33 2"; do set -- $step; bash runload.sh ${1}-r$R-l$2 $1 $P/S${1#t}-$R || exit; done
