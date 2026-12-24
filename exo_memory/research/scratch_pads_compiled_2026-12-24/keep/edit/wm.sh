#!/bin/bash
# wm.sh <path>...: a file two branches both changed inside one long line, merged piece by piece (words, not lines). Exit 1 and nothing written where the two changed the same words BASE=<sha> names the common base (two bases make git invent one with clash marks in it)
T=$(mktemp -d); R=0; for f in "$@"; do
for k in 1 2 3; do { [ $k = 1 ] && [ -n "$BASE" ] && git show "$BASE:$f" || git show ":$k:$f"; } | perl -0pe 's/\r//g; s/\n/\x01/g; s/(\W)/$1\n/g' > $T/$k; done
if git merge-file -p --diff3 -L ours -L was -L theirs $T/2 $T/1 $T/3 > $T/out; then perl -0pe 's/\n//g; s/\x01/\r\n/g' $T/out > "$f"; [ -n "$NOADD" ] || git add "$f"; echo "$f merged"; else echo "$f: STILL CLASHES"; grep -c '^<<<<<<<' $T/out; perl -0ne 'while (/^<<<<<<< ours\n(.*?)^\|\|\|\|\|\|\| was\n(.*?)^=======\n(.*?)^>>>>>>> theirs\n/gms) { my @p = map { s/\n//gr =~ s/\x01/\\n/gr } ($1, $2, $3); print "OURS   $p[0]\nWAS    $p[1]\nTHEIRS $p[2]\n--\n"; }' $T/out | cut -c1-1500; R=1; fi; done; rm -rf $T; exit $R
