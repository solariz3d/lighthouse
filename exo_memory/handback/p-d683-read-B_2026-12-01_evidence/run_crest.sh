#!/bin/sh
# run_crest.sh (pane B, D683 read, item 4): the crest of t16's bank at s 3000, shot from outside above and behind the high edge, per setting PART 7 saved.
B=C:/consonance-scratch/b-d683
cd $B
mkdir -p local-crest
P7JSON=$B/local-page/page680.json PART=8 CREST_S=3000 node --max-old-space-size=8192 page683.js $B/wt $B/base $B/local-crest C:/consonance-scratch/b-d680/his/t16.t180track C:/consonance-scratch/b-d680/his/t08.t180track $B/wt/test/fixtures/level-end-2026-11-09.t180track > local-crest/page.log 2>&1
mkdir -p local-crest500
P7JSON=$B/local-page/page680.json PART=8 CREST_S=500 TAGS=default,u1 node --max-old-space-size=8192 page683.js $B/wt $B/base $B/local-crest500 C:/consonance-scratch/b-d680/his/t16.t180track C:/consonance-scratch/b-d680/his/t08.t180track $B/wt/test/fixtures/level-end-2026-11-09.t180track > local-crest500/page.log 2>&1
node C:/Users/nname/Desktop/lighthouse/consonance/tools/leftovers.js --json > local-crest/leftovers-after.json 2>&1
echo crest done
