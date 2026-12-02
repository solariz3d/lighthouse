#!/bin/sh
# runall.sh (pane B, D685): every fixture document and his 27 copies, lap and test export, on the base and the branch tree; one JSON row each
B=C:/consonance-scratch/b-d685; cd $B; : > all.out
for f in br/test/fixtures/F[1-9]-*.json br/test/fixtures/*.t180track br/test/fixtures/finish-banked-end-leaves-road.core2.json C:/consonance-scratch/b-d680/his/t*.t180track; do
  for t in base br; do node --max-old-space-size=6144 build685.js $t "$f" lap test | sed "s/^{/{\"tree\":\"$t\",/" >> all.out 2>> all.err; done
done
echo DONE >> all.out
