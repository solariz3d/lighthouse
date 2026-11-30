#!/bin/sh
# run_q1.sh (pane B, D680 role 3, Q1): the export's whole files, base 0ba1da9 against the branch 1520a7d. Through heavy-run by the caller.
set -e
B=C:/consonance-scratch/b-d680
N="node --max-old-space-size=8192 $B/q1.js"
cd $B
ALL="$(ls his/t[0-2][0-9].t180track | grep -v t27) $(ls wt/test/fixtures/*.t180track)"
mkdir -p q1
$N $B/base none  q1/base_none.json  $ALL 2> q1/base_none.log
$N $B/wt   none  q1/tip_none.json   $ALL 2> q1/tip_none.log
$N $B/base w3    q1/base_w3.json    $ALL 2> q1/base_w3.log
$N $B/wt   w3    q1/tip_w3.json     $ALL 2> q1/tip_w3.log
$N $B/base none  q1/base_none_again.json his/t08.t180track his/t10.t180track his/t16.t180track 2> q1/base_again.log
$N $B/wt   thin  q1/tip_thin.json   his/t08.t180track his/t10.t180track his/t16.t180track 2> q1/tip_thin.log
$N $B/wt   steep q1/tip_steep.json  his/t08.t180track his/t10.t180track his/t16.t180track 2> q1/tip_steep.log
echo done
