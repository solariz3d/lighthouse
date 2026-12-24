#!/bin/sh
# bundle.sh <repo> <out file> <excluded shas, commas> <branches, commas>: one git bundle of the named branches at their heads, without what the excluded
# commits already hold. It checks the bundle, reads every head back from it and compares it with the branch, and gives size and sha256.
sh "C:/Users/zackn/AppData/Local/Temp/claude/s/174290222230/scratchpad/guard.sh" || exit 5
R="$1"; F="$2"; X=$(echo "$3" | tr ',' ' '); H=$(echo "$4" | tr ',' ' ')
[ -n "$H" ] || { echo "usage: bundle.sh <repo> <out file> <excluded shas, commas> <branches, commas>"; exit 2; }
cd "$R" || exit 1
refs=""; for b in $H; do git rev-parse --verify -q "refs/heads/$b" > /dev/null || { echo "BUNDLE: no branch $b"; exit 3; }; refs="$refs refs/heads/$b"; done
nots=""; for x in $X; do git cat-file -e "$x^{commit}" || { echo "BUNDLE: no commit $x"; exit 3; }; nots="$nots ^$x"; done
echo "BUNDLE: made $(date +%H:%M:%S) from $(pwd)"
rm -f "$F"; git bundle create "$F" $nots $refs 2>&1 | tail -2 | cut -c1-200
[ -s "$F" ] || { echo "BUNDLE: nothing written"; exit 4; }
git bundle verify "$F" 2>&1 | tail -4 | cut -c1-200
bad=0; for b in $H; do in=$(git bundle list-heads "$F" | awk -v r="refs/heads/$b" '$2==r {print $1}'); is=$(git rev-parse "refs/heads/$b"); [ "$in" = "$is" ] && echo "  $b $in (the same as the branch)" || { echo "  $b IN THE BUNDLE $in, THE BRANCH $is"; bad=1; }; done
echo "BUNDLE: heads in it $(git bundle list-heads "$F" | wc -l), asked $(echo $H | wc -w); commits $(git rev-list --count $nots $refs)"
echo "BUNDLE: $(wc -c < "$F") B, sha256 $(sha256sum "$F" | sed 's#^\\##' | cut -c1-64)"
exit $bad
