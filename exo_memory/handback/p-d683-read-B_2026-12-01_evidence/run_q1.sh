#!/bin/sh
# run_q1.sh (pane B, D683 read, item 1, prove it): the export's whole files and the preview's edge chunks, base 3e4c4e4 against the branch 0dfbee3, his copies and
# the fixtures. Through heavy-run by the caller. Trimmed 08:28Z (his game on the CPU, about 3x slower): the full set for none only; explicit and the controls on FEW.
B=C:/consonance-scratch/b-d683
H=C:/consonance-scratch/b-d680/his
N="node --max-old-space-size=8192"
cd $B
ALL="$(ls $H/t[0-2][0-9].t180track) $(ls wt/test/fixtures/*.t180track)"
FEW="$H/t08.t180track $H/t10.t180track $H/t16.t180track $(ls wt/test/fixtures/*.t180track)"
mkdir -p q1 pv
$N q1.js $B/base none     q1/base_none.json     $ALL 2> q1/base_none.log
$N q1.js $B/wt   none     q1/tip_none.json      $ALL 2> q1/tip_none.log
$N q1.js $B/base explicit q1/base_explicit.json $FEW 2> q1/base_explicit.log
$N q1.js $B/wt   explicit q1/tip_explicit.json  $FEW 2> q1/tip_explicit.log
$N q1.js $B/base none     q1/base_none_again.json $FEW 2> q1/base_again.log
$N q1.js $B/wt   thin     q1/tip_thin.json      $FEW 2> q1/tip_thin.log
$N q1.js $B/wt   flat     q1/tip_flat.json      $FEW 2> q1/tip_flat.log
$N prev683.js $B/base none     pv/base_none.json     $ALL 2> pv/base_none.log
$N prev683.js $B/wt   none     pv/tip_none.json      $ALL 2> pv/tip_none.log
$N prev683.js $B/base explicit pv/base_explicit.json $FEW 2> pv/base_explicit.log
$N prev683.js $B/wt   explicit pv/tip_explicit.json  $FEW 2> pv/tip_explicit.log
$N prev683.js $B/wt   flat     pv/tip_flat.json      $FEW 2> pv/tip_flat.log
node cmp683.js $B > cmp683.out 2>&1
echo done
