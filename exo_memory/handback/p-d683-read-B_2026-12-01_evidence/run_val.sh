#!/bin/sh
# run_val.sh (pane B, D683 read, item 1): the checker's answer with the pass clearance on, base 3e4c4e4 against the branch 0dfbee3, his copies and the fixtures;
# a red control (underside 3 m) on the branch. Then the whole compare again.
B=C:/consonance-scratch/b-d683
H=C:/consonance-scratch/b-d680/his
N="node --max-old-space-size=8192"
cd $B
ALL="$(ls $H/t[0-2][0-9].t180track) $(ls wt/test/fixtures/*.t180track) $(ls wt/test/fixtures/F[1-8]*.core2.json)"
mkdir -p val
$N val683.js $B/base none val/base_none.json $ALL 2> val/base_none.log
$N val683.js $B/wt   none val/tip_none.json  $ALL 2> val/tip_none.log
$N val683.js $B/wt   deep val/tip_deep.json  $ALL 2> val/tip_deep.log
node cmp683.js $B > cmp683.out 2>&1
echo val done
