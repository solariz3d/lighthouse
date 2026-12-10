#!/bin/sh
# scan.sh <repo> <base> <tip> <tag>: added lines + messages + names of base..tip, read only; prints counts, never matches of terms/cars
R=$1; B=$2; T=$3; G=$4; O=/c/consonance-scratch/p-d708/scan-$G
mkdir -p $O
git -C $R diff --no-color $B $T | grep -aE '^\+' | grep -av '^+++' > $O/added.txt
git -C $R log --format=%B $B..$T > $O/msgs.txt
git -C $R diff --name-only $B $T > $O/names.txt
cat $O/added.txt $O/msgs.txt $O/names.txt > $O/all.txt
# TRACKS: the private track and display-name list (kept out of the repo; held in the pane's own rules)
CRED='[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}|(^|[^a-z*])sk-[A-Za-z0-9]|ghp_[A-Za-z0-9]|github_pat_|AKIA[0-9A-Z]{16}|PRIVATE KEY|api[_-]?key\s*[:=]|password\s*[:=]'
echo "added lines $(wc -l < $O/added.txt), files $(wc -l < $O/names.txt)"
echo "cred $(grep -aEi "$CRED" $O/all.txt | grep -av '^Co-Authored-By: Claude [A-Za-z0-9 .]* <noreply@anthropic.com>$' | wc -l)"
echo "paths $(grep -acE 'AppData[\\/]|Users[\\/][A-Za-z0-9._-]*[\\/]' $O/all.txt)"
echo "tracks $(grep -aciE "$TRACKS" $O/all.txt)"
echo "values $(grep -acE "$VALUES" $O/all.txt)"   # VALUES: the his-value pattern (kept out of the repo; held in the pane's own rules)
echo "kn5/dds/acd files $(grep -aciE '\.(kn5|dds|acd)$' $O/names.txt)"
echo -n "terms "; node <scratchpad>/d684/terms.js C:/Consonance/private/d528/terms.txt $O/all.txt 2>&1 | tail -1
node /c/consonance-scratch/p-d708/cars.js $O/all.txt
