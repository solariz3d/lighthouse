#!/bin/sh
# pass2.sh (pane B, D685): the branch's ailine_vertical.test.js on the base tree (a copy, removed after) and on the branch; then the open lines' bytes, both trees
B=C:/consonance-scratch/b-d685; cd $B
cp redfirst.test.js base/test/ailine_vertical.test.js
(cd base && node --test test/ailine_vertical.test.js > ../red-base.tap 2>&1); git -C base checkout -q -- test/ailine_vertical.test.js; git -C base status --short > base-status.txt
(cd br && node --test test/ailine_vertical.test.js > ../red-br.tap 2>&1)
for d in $(node -e "for (const l of require('fs').readFileSync('all.out','utf8').split('\n')) if (l.includes('\"tree\":\"br\"') && l.includes('\"mode\":\"test\"') && l.includes('\"ai\"')) console.log(JSON.parse(l).doc)"); do
  f=br/test/fixtures/$d; [ -f "$f" ] || f=C:/consonance-scratch/b-d680/his/$d
  for t in base br; do node --max-old-space-size=6144 dump685.js $t "$f" test > /dev/null 2>> pass2.err; done
done
echo DONE > pass2.done
