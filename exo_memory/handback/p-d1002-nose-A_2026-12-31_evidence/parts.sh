export PATH=$PATH:/c/Users/nname/.cargo/bin; J=/z/consonance/a-d1002/judge; cd $J/split/coach; CARGO_TARGET_DIR=$J/target_split cargo build --release -j 1 2>&1 | grep -E "^(error|warning)|-->|Finished" | head
cd ../../../nose; grep -E "^(figures|centrif)" four.txt > cen.txt
for s in 0,0,0 1,0,0 0,1,0 0,0,1 1,1,1; do echo "== nose at speed, nose in neutral, push in neutral: $s"; SPLIT=$s $J/target_split/release/ask.exe Z:/consonance/a-d1002/nose/cen.txt alone 8 --springs 1 --threads 1 2>&1 | grep -E "lost|near|coach:"; done
