# bash spin.sh <version>.. : Bravo's car with the breaking rear axle (q_4), as an exam: 64 cars put down as the real one was before the spin of row 3089, the version at the wheel (its memory filled by that drive's pages); then two places the game brought through
cd Z:/consonance/b-d1002/spin; P=C:/consonance-scratch/c-l420/driver/brain/page/page.txt; O=Z:/consonance/c-d1002/g3
sed "s#Z:/consonance/b-d1002/carfile/files/b30#Z:/consonance/b-d1002/spin/files/q_4#" ../carfile/roads_all_b30.txt > $O/spin_roads.txt
T=$(( $(grep -v "^figures" $O/spin_roads.txt | grep -n "^thunder" | head -1 | cut -d: -f1) - 1 ))
one(){ nice -n 15 target/release/examples/lost.exe $O/spin_roads.txt $P Z:/consonance/c-d1002/versions2/$1 $T Z:/consonance/e-d1002/drives/e_d902_np1.tsv 3 3000 3040 3070 1100 2300 2>&1 | grep -E "^row|rror|panic" | sed "s/^/$1 /"; }
for v in "$@"; do one $v > $O/spin_$v.txt & done; wait; for v in "$@"; do cut -c1-170 $O/spin_$v.txt; done
