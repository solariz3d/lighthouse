#!/bin/sh
# run_page.sh (pane B, D683 read, items 2 and 4): the page used like him on his closed banked copy t16 (bank 30 deg from 2000 to 5000 m), PART 7 of page683.js.
B=C:/consonance-scratch/b-d683
cd $B
node C:/Users/nname/Desktop/lighthouse/consonance/tools/leftovers.js --json > local-page/leftovers-before.json 2>&1
PART=7 SPOT=3000 KN5DIR=$B/local-page/kn5 node --max-old-space-size=8192 page683.js $B/wt $B/base $B/local-page C:/consonance-scratch/b-d680/his/t16.t180track C:/consonance-scratch/b-d680/his/t08.t180track $B/wt/test/fixtures/level-end-2026-11-09.t180track > local-page/page.log 2>&1
node C:/Users/nname/Desktop/lighthouse/consonance/tools/leftovers.js --json > local-page/leftovers-after.json 2>&1
node --max-old-space-size=8192 post7.js $B/wt $B/local-page/page680.json $B/local-page/kn5 > local-page/post7.out.txt 2>&1
echo page done
