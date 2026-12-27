#!/bin/bash
# three.sh: inside the hold: the two mends made two commits, then base, first mend and both mends timed, each its second opening
set -e
R=C:/consonance-scratch; W=$R/e-d812-whole; O=$R/e-d850-out; F=app/home/world/world.js
[ -n "$CONSONANCE_HEAVY_RUN_TOKEN" ] || { echo "no hold"; exit 1; }
cd $W; [ "$(git branch --show-current)" = e-d850-opens ] || { echo "wrong branch"; exit 1; }
if [ "$(git rev-parse --short=8 HEAD)" = 410c39f4 ]; then
  node --check --input-type=module < $F; node --check --input-type=module < app/home/world/themes/solar_carpark.js
  cp $F $O/world.tip.js; git show HEAD:$F | sed 's/\r$//' | sed 's/$/\r/' > $F; node $O/mend1.cjs $F
  sed -i -e 's/And THE OTHER FORM of every car (L361, his 18:07: "it stutters osmetimes on the regular showroom when cycling between cars"): each stands/And THE OTHER FORM of every car: each stands/' -e "s/ (E's trace on 38ba12291: 5 stalls of/ (5 stalls of/" $F
  node --check --input-type=module < $F
  printf '%s\n' "Every car stands before the hub's first picture, and all of them are compiled at once" "" "The first picture waited for nine cars read, compiled and turned in one after another, and then for each" "bay's other light form, also one after another. Their files are asked for before the building goes up, and" "one compile makes them all with the rest of the scene." "" "Seat: E" "" "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" > $O/m1.txt
  git commit -q -F $O/m1.txt -- $F
  cp $O/world.tip.js $F
  printf '%s\n' "The desert's sums begin before the scan, and an opening's compile no longer waits half its time" "" "The worker that has the desert was started only when the cars were known. And three works 8 ms and then waits" "for the next frame: under the opening film, where nobody needs those frames, it now works 24." "" "Seat: E" "" "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" > $O/m2.txt
  git commit -q -F $O/m2.txt -- $F app/home/world/themes/solar_carpark.js
fi
git log --oneline -3; git status --short | head -5
[ -z "$(git -C $R/e-d801-dishes status --porcelain)" ] || { echo "e-d801-dishes is not clean"; exit 1; }
git -C $R/e-d801-dishes switch -q --detach "$(git rev-parse HEAD~1)"
set +e
bash $O/pair.sh open1 e-d809-time e-d801-dishes e-d812-whole
