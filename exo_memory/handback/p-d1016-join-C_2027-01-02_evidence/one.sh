#!/bin/bash
# bash one.sh <name> <program...>: one hidden hub of the join, in a gap without the game; begun again when the game cuts it
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core; J=Z:/consonance/c-d1016/join; W=C:/consonance-scratch/c-d988; N=$1; shift
BUGS=(); [ -n "$FAULT" ] && BUGS=(--bug "$FAULT"); open() { tasklist | grep -qiE '^(acs|t180-track-builder)\.exe'; }
[ -f $J/$N.ok ] && { echo "$N: there already"; exit 0; }
for try in 1 2 3 4; do
  q=0; until [ $q -ge 4 ]; do if open || ! node $J/closed.js; then q=0; else q=$((q+1)); fi; sleep 5; done
  echo "$(date +%T) $N begins"; node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run $PRIO --on C:/consonance-scratch/one-hidden-hub --reads $W $EXTRA --gb 4 "${BUGS[@]}" --cmd "C D1016 join: $N" -- node C:/consonance-scratch/a-d862-out/guard.cjs "$@" > $J/$N.log 2>&1; c=$?
  echo "$(date +%T) $N exit $c"; [ $c = 0 ] && { touch $J/$N.ok; exit 0; }; open || exit $c
done; exit 1
