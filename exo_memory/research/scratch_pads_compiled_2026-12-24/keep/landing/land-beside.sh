#!/bin/sh
# One piece as ONE commit with one parent, on top of a tip, made BESIDE the tree: objects only, no checkout and no worktree's index is touched
# (for when a run is reading the tree). Only what the piece changed over its base goes in.
# land-beside.sh <the piece's base sha> <the piece's sha> <the tip it goes on> <message file> <branch to set to the new commit>
# A conflicted text file is joined word by word from the three commits; one that does not join stops it (exit 4). Stops on a hold. Sends nothing.
S="C:/Users/zackn/AppData/Local/Temp/claude/s/174290222230/scratchpad"
sh "$S/guard.sh" || exit 5
R=C:/consonance-scratch/r-l405-landing; O=C:/consonance-scratch/r-l405-out
BASE="$1"; SHA="$2"; TIP="$3"; MSG="$4"; BR="$5"
# Settings by the environment: PARENT=<sha> the new commit's parent when it is not the tip (the tree is still the tip's with the piece on it); EXTRA=<sha> a second
# parent, to keep a merge's shape; and a message given as =<commit> is that commit's own message.
case "$MSG" in =*) git -C "$R" log -1 --format=%B "${MSG#=}" > "$O/beside.msg" || exit 2; MSG="$O/beside.msg" ;; esac
[ -n "$BR" ] && [ -f "$MSG" ] || { echo "usage: land-beside.sh <base> <piece> <tip> <message file> <branch>"; exit 2; }
cd "$R" || exit 1
for c in "$BASE" "$SHA" "$TIP"; do git cat-file -e "$c^{commit}" || { echo "no such commit: $c"; exit 2; }; done
git merge-base --is-ancestor "$BASE" "$SHA" || { echo "the base is not under the piece"; exit 2; }
out=$(git merge-tree --write-tree --merge-base="$BASE" --name-only "$TIP" "$SHA"); rc=$?
tree=$(printf '%s\n' "$out" | head -1)
[ "$rc" -le 1 ] && git cat-file -e "$tree^{tree}" || { echo "the trial merge failed (rc $rc)"; printf '%s\n' "$out" | head -5; exit 1; }
conf=$(printf '%s\n' "$out" | sed -n '2,$p' | sed '/^$/,$d')
export GIT_INDEX_FILE="$O/beside.index"; rm -f "$GIT_INDEX_FILE"
git read-tree "$tree" || exit 1
for f in $conf; do
  d="$O/beside-merge/$(printf '%s' "$f" | tr '/' '_')"; rm -rf "$d"
  if node "$S/wordmerge.js" "$R" "$f" "$d" "$BASE" "$TIP" "$SHA" > "$O/beside-wm.out" 2>&1 && [ -f "$d/merged" ]; then
    mode=$(git ls-tree "$TIP" -- "$f" | cut -d' ' -f1); b=$(git hash-object -w "$d/merged") || exit 1
    git update-index --cacheinfo "${mode:-100644},$b,$f" || exit 1; echo "BESIDE: joined word by word: $f"
  else echo "BESIDE: DOES NOT JOIN word by word: $f | $(head -2 "$O/beside-wm.out" | cut -c1-200 | tr '\n' ' ')"; unset GIT_INDEX_FILE; exit 4; fi
done
new=$(git write-tree) || exit 1
unset GIT_INDEX_FILE
m=$(git diff --name-only "$TIP" "$new" | while read -r f; do git cat-file -e "$new:$f" 2>/dev/null && git show "$new:$f" | grep -q -E '^(<<<<<<< |>>>>>>> )' && echo "$f"; done | head -3)
[ -z "$m" ] || { echo "BESIDE: conflict markers in: $m"; exit 4; }
c=$(git commit-tree "$new" -p "${PARENT:-$TIP}" ${EXTRA:+-p "$EXTRA"} -F "$MSG") || exit 1
git branch -f "$BR" "$c" || exit 1
echo "BESIDE: $TIP -> $c on branch $BR | parents: $(git log -1 --format=%p $c) | $(git log -1 --format=%s $c | cut -c1-100)"
echo "BESIDE: files changed over the tip: $(git diff --name-only "$TIP" "$c" | wc -l); the piece changed over its base: $(git diff --name-only "$BASE" "$SHA" | wc -l); in one list and not the other: $(git diff --name-only "$TIP" "$c" | sort > "$O/beside.a"; git diff --name-only "$BASE" "$SHA" | sort > "$O/beside.b"; comm -3 "$O/beside.a" "$O/beside.b" | tr -d '\t' | tr '\n' ' ')"
n=0; k=0; for f in $(git diff --name-only "$BASE" "$SHA"); do n=$((n+1)); [ "$(git rev-parse "$c:$f" 2>/dev/null)" = "$(git rev-parse "$SHA:$f" 2>/dev/null)" ] && k=$((k+1)); done
echo "BESIDE: of the piece's $n files, $k are the piece's own blob in the result (the rest were joined with the tip's)"
