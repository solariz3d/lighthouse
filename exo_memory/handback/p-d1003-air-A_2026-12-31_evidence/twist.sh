#!/bin/bash
# twist.sh base | twist.sh <patch> <road list of the new car>: builds place/ clean at d7dab83, or with the patch on it, and asks both old car files the same questions; the raw answers go to tw/<base|with>. With a patch it also runs the tests, compares the answers byte for byte and lets the new car drive
set -o pipefail; cd Z:/consonance/a-d1003; G=C:/consonance-scratch/a-l420; T=Z:/consonance/a-d1003/tree
if [ "$1" = base ]; then n=base; else n=with; fi; o=tw/$n; mkdir -p $o
git -C $G archive d7dab83 driver/brain/place | tar -xm -C tree || exit 1
if [ $n = with ]; then git -C $T apply "$1" || { echo "THE PATCH DOES NOT APPLY"; exit 1; }; fi
find tree/driver/brain/place/src -name "*.rs" -exec touch {} +
if [ $n = base ]; then git -C $G diff --no-index --stat $G/driver/brain/place/src $T/driver/brain/place/src && echo "tree is d7dab83"; fi
[ $n = with ] && node build.js test --release --manifest-path $T/driver/brain/place/Cargo.toml 2>&1 | grep -E "^error|-->|FAILED|test result|panicked|warning: unused|built|stopped"
bash make.sh tw_$n; X=exe/tw_$n
D=Z:/consonance/e-d1002/drives; P=C:/consonance-scratch/c-l420/driver/brain/page/page.txt; V=Z:/consonance/c-d1002/versions2/S_hard-1
while tasklist | grep -qi '^acs\.exe'; do sleep 3; done
for c in b30 q4; do R=roads.txt; [ $c = q4 ] && R=roads_q4.txt
  $X/sides.exe $R $P $V 0 $D/e_d902_hard.tsv 2940 3000 3040 3070 > $o/${c}_thunder.txt 2>&1
  $X/sides.exe $R $P $V 2 $D/e_d902_hardeag.tsv 760 800 820 > $o/${c}_eagle.txt 2>&1
  $X/fall.exe $R 10 $D/e_d902_hfsak.tsv 700 2 > $o/${c}_sakura.txt 2>&1
  { grep ^figures $R; grep "^thunder\|^centrifuge|" $R; } > tw/$c.txt; T=4 N=24 $X/laps.exe tw/$c.txt $P $V > $o/${c}_laps.txt 2>&1
done
wc -c $o/*.txt
if [ $n = with ]; then for f in tw/base/*.txt; do b=$(basename $f); cmp $f $o/$b && echo "same: $b"; done
  { grep "^figures\|^thunder" $2; } > tw/new.txt; T=4 N=24 $X/laps.exe tw/new.txt $P $V | tee tw/new_laps.txt; fi
date
