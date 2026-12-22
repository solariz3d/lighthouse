# one.sh <name>: facts git and the disk hold about one worktree, read only
d="C:/consonance-scratch/$1"; o="/tmp/ref/$(echo $1 | tr / _).txt"
g=$(git -C "$d" rev-parse --git-dir); g=$(cygpath -u "$g")
{ echo "## $1"
echo "head=$(git -C "$d" rev-parse --short=9 HEAD) branch=$(git -C "$d" symbolic-ref -q --short HEAD || echo detached)"
echo "sparse=$(git -C "$d" config --worktree core.sparseCheckout 2>/dev/null) $(head -5 "$g/info/sparse-checkout" 2>/dev/null | tr '\n' ' ')"
echo "locked=$([ -f "$g/locked" ] && cat "$g/locked")"
echo "log:"; awk -F'\t' '{split($1,a," "); print substr(a[1],1,9), substr(a[2],1,9), $2}' "$g/logs/HEAD" | cut -c1-130 | awk 'NR<=3{print} {l[NR]=$0} END{for(i=(NR>5?NR-1:4);i<=NR;i++)print l[i]; print "n="NR}'
echo "first=$(head -1 "$g/logs/HEAD" | grep -oE '[0-9]{10} [-+][0-9]{4}' | head -1 | cut -d' ' -f1 | xargs -I{} date -u -d @{} +%m-%dT%H:%MZ)"
echo "branchlog=$(b=$(git -C "$d" symbolic-ref -q --short HEAD); [ -n "$b" ] && git -C "$d" reflog show "$b" --format='%gs' 2>/dev/null | tail -1)"
echo "not_on_any_remote=$(awk '{print $2}' "$g/logs/HEAD" | sort -u | while read s; do [ -z "$(git -C "$d" branch -r --contains $s 2>/dev/null | head -1)" ] && git -C "$d" log -1 --format='%h %s' $s | cut -c1-100; done | tr '\n' '|')"
echo "ignored=$(git -C "$d" status --porcelain --ignored | cut -c1-120 | tr '\n' ';')"
b=$(basename "$d"); p=$(dirname "$d"); [ "$p" = C:/consonance-scratch ] && ls -d "$d"-* 2>/dev/null | tr '\n' ' ' || ls "$p" | tr '\n' ' '
echo; } > $o 2>&1
