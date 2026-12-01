#!/bin/sh
# run_cut16.sh (pane B, D683 read, item 4): t16 (a C: copy) cut at the crest of its 30-degree bank, s 3000, world axes, every set; local only.
B=C:/consonance-scratch/b-d683
cd $B
CUT_WORLD=1 CUT_WHAT="his t16 (the crest of its 30-degree bank)" node --max-old-space-size=8192 cut683.js $B/wt C:/consonance-scratch/b-d680/his/t16.t180track 3000 local-cut/t16-crest.svg local-cut/t16-crest.json > local-cut/t16-crest.out.txt 2>&1
node render683.js $B/wt local-cut/t16-crest.svg local-cut/t16-crest.png 950 1298 >> local-cut/t16-crest.out.txt 2>&1
echo cut done
