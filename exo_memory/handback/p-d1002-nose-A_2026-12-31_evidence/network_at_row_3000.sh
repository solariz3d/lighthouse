export PATH=$PATH:/c/Users/nname/.cargo/bin; cd /z/consonance/a-d1002/nose/tree/driver/brain/net/lesson
CARGO_TARGET_DIR=/z/consonance/a-d1002/nose/target cargo build --release -j 1 2>&1 | grep -E "^(error|warning)|-->|Finished" | head -20
cd /z/consonance/a-d1002/nose; V=Z:/consonance/c-d1002/versions2; P=C:/consonance-scratch/c-l420/driver/brain/page/page.txt; Q5=C:/consonance-scratch/c-l420-out/practice1/versions/P5-3
for s in 0,0,0 0,1,1 0.5,1,1 1,1,1; do echo "== nose at speed, neutral nose, neutral push $s"; SPLIT=$s target/release/bend.exe Z:/consonance/a-d1002/roads_all_tyres.txt $P thunderhead_raceway__no_dogbowls $V/N_plain-1 $Q5 coach --row 3000 --kmh 293 --to 3300 --each 50 --starts 64 --seconds 6 2>&1 | cut -c1-200; done
