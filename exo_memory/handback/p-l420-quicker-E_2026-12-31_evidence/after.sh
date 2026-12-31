#!/bin/bash
# after.sh <drive> <old run to lay beside>: everything read off a finished drive, side by side at once
cd C:/consonance-scratch/e-l420-out; D=drive$1; r=$(ls -d C:/consonance-scratch/e-l420-out/$D/runs/C-1-*); l=C:/consonance-scratch/e-l420-out/drive84/car/line
bash drive.read.sh $r $l > $D.read 2>&1 &
node alike.js $l "$2" $r > $D.alike 2>&1 &
node ../e-l418-out/game.js $r $l/t180_profile_*.csv $l/t180_up_*.csv 7216 7408 24 > $D.bend 2>&1 &
node foot.js $l $r > $D.foot 2>&1; wait; date; tail -2 $D/work/queue.log; cat $D.alike $D.bend $D.foot; grep -E '^C-1|^  off|^LAP 1|^how far|^the JUMP|FALL|^nearest to an|^thrown off' $D.read | cut -c1-420; tasklist | grep -iE '^(acs|content)'; true
