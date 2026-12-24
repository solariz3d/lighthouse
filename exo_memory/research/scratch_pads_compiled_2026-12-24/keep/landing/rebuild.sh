#!/bin/sh
# The landing's chain made again BESIDE the tree with the land as ONE commit that holds P's last sha: rebuild.sh <P's last full sha> <branch to make>.
# The land commit's tree is my land commit with P's change since 73bc24a6 on it, its parent the five stops; every later commit is put on again
# with its own message and its merge shape. Then a check that could fail: the end's tree must be the old end's tree with P's change on it.
S="C:/Users/zackn/AppData/Local/Temp/claude/s/174290222230/scratchpad"; O=C:/consonance-scratch/r-l405-out
sh "$S/guard.sh" || exit 5
PF="$1"; BR="$2"; [ -n "$BR" ] || { echo "usage: rebuild.sh <P's last full sha> <branch>"; exit 2; }
cd C:/consonance-scratch/r-l405-landing || exit 1
STOPS=2531ff0d1bdbbc8132f11d827e6147669966d565; PB=73bc24a68ac59300e4e71466745cdb5530da0a9c; LAND=4b253340befc7af71ad0787b90bf56ef28f6c51b
RING=644337453c73ad9025b351b5b7651ed14a69293c; SHOTS=6f3185014d51a8154c405585da3f1875bd57618e; PICK=4acd21235314b673c788c55f0e5a161e5c6e1a83
STONES=1697b34138312f3c382506468f2ff13ee597c373; CIRC=ce6774f33b6642b9daff0a345fb8907fb458166c; ROCKS=f9c44b7f971dcd6fc4dfc932a163885ad482eb60
tip() { git rev-parse "$BR"; }
step() { "$@" | grep -E "^BESIDE: (joined|DOES|conflict|[0-9a-f]{40} ->)" | cut -c1-230; return ${PIPESTATUS[0]}; }
if [ "$PF" = "$PB" ]; then git branch -f "$BR" "$LAND"; echo "the land commit stays as it is"; else
  PARENT=$STOPS step sh "$S/land-beside.sh" $PB "$PF" $LAND "$S/msg-join.txt" "$BR" || { echo "REBUILD: stopped at the land"; exit 4; }; fi
step sh "$S/land-beside.sh" $LAND $RING "$(tip)" "=$RING" "$BR" || { echo "REBUILD: stopped at the Ring"; exit 4; }
EXTRA=0667227081fd9a2d7ec86116c6f9d09d70140c92 step sh "$S/land-beside.sh" $RING $SHOTS "$(tip)" "=$SHOTS" "$BR" || { echo "REBUILD: stopped at the shots"; exit 4; }
EXTRA=282d3b19e89a41d703970fe892522451c3075a15 step sh "$S/land-beside.sh" $SHOTS $PICK "$(tip)" "=$PICK" "$BR" || { echo "REBUILD: stopped at the picker"; exit 4; }
step sh "$S/land-beside.sh" $PICK $STONES "$(tip)" "=$STONES" "$BR" || { echo "REBUILD: stopped at the stones"; exit 4; }
step sh "$S/land-beside.sh" $STONES $CIRC "$(tip)" "=$CIRC" "$BR" || { echo "REBUILD: stopped at the circuit"; exit 4; }
step sh "$S/land-beside.sh" $STONES $ROCKS "$(tip)" "=$ROCKS" "$BR" || { echo "REBUILD: stopped at the rocks"; exit 4; }
# the old end: the circuit, then the rocks, on the chain as it was
step sh "$S/land-beside.sh" $STONES $ROCKS $CIRC "=$ROCKS" r-l405-oldend || { echo "REBUILD: the old end could not be made"; exit 4; }
want=$(git merge-tree --write-tree --merge-base=$PB r-l405-oldend "$PF" | head -1)
echo "REBUILD: tip $(tip)"
git log --first-parent --format='  %h | %p | %s' 271ebaceb6365187008f5c8bf0b5470e15a30af2.."$BR" | cut -c1-130 | head -9
echo "REBUILD: the end's tree $(git rev-parse "$BR^{tree}") ; the old end with P's change on it $want ; $([ "$(git rev-parse "$BR^{tree}")" = "$want" ] && echo SAME || echo DIFFERENT)"
echo "REBUILD: the land commit: parents $(git log -1 --format=%p "$BR~6") ; its land files $(git ls-tree -r -l "$BR~6" | grep -E 'outside/land_[12]\.bin' | awk '{print $4}' | tr '\n' ' ') ; P's own $(git ls-tree -r -l "$PF" | grep -E 'outside/land_[12]\.bin' | awk '{print $4}' | tr '\n' ' ')"
echo "REBUILD: blobs over 5 MB that origin lacks: $(git rev-list --objects 271ebaceb6365187008f5c8bf0b5470e15a30af2.."$BR" | git cat-file --batch-check='%(objecttype) %(objectsize) %(rest)' | awk '$1=="blob" && $2>5000000 {print $2" "$3}' | tr '\n' ';')"
