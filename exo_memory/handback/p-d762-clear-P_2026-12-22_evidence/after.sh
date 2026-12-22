#!/bin/bash
# D762 clear, after: what went, what stayed, and that nothing else did. Reads only.
T=C:/consonance-scratch/p-d762-ev; E=$(cd "$(dirname "$0")" && pwd); cd C:/Users/nname/Desktop/lighthouse
git fsck --connectivity-only > $T/fsck-after.txt 2>&1 & F=$!
echo "removed rows: $(cut -f2 $E/removed.tsv | grep -cx removed)  stopped rows: $(grep -c STOPPED $E/removed.tsv)"
n=0; while read -r p; do [ -e "$p" ] && { echo "still here: $p"; n=$((n+1)); }; done < $E/paths.txt; echo "listed folders still on disk: $n"
git worktree list --porcelain | grep '^worktree' | cut -c10- | sort > $T/wt-after.txt; echo "worktrees before $(wc -l < $T/wt-before.txt) after $(wc -l < $T/wt-after.txt)"
while read -r w; do [ -d "$w" ] || echo "registered, not on disk: $w"; done < $T/wt-after.txt
echo "worktrees gone but not on the list:"; comm -23 $T/wt-before.txt $T/wt-after.txt | grep -vxF -f $E/paths.txt
echo "top-level entries gone but not on the list:"; ls C:/consonance-scratch | sort | comm -23 $T/ls-before.txt - | sed 's#^#C:/consonance-scratch/#' | grep -vxF -f $E/paths.txt
echo "half-removed names:"; ls -d C:/consonance-scratch/*going C:/consonance-scratch/*/*going 2>/dev/null
git for-each-ref refs/heads --format='%(refname) %(objectname)' > $T/refs-after.txt
echo "branches missing since before:"; cut -d' ' -f1 $T/refs-before.txt | sort | comm -23 - <(cut -d' ' -f1 $T/refs-after.txt | sort)
wait $F; echo "fsck exit $?"; for x in before after; do echo "fsck $x: $(cut -d' ' -f1,2 $T/fsck-$x.txt | sort | uniq -c | tr '\n' ';')"; done
grep -vi dangling $T/fsck-after.txt; df -B1 /c | tail -1
