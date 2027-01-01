#!/bin/bash
# build.sh: practise, the repository's exam, Charlie's lap exam (laps3) and the bend look (mix), all from b-l420 as it stands -> edge/exe
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; export CARGO_TARGET_DIR=C:/consonance-scratch/b-l421-out/target NO_COLOR=1; B=/c/consonance-scratch/b-l420/driver/brain; E=/c/consonance-scratch/b-l421-out/edge; set -e
(cd $B/net/lesson && cargo build --release -j 8 --bin practise); (cd $B/exam && cargo build --release -j 8); (cd $E/laps && cargo build --release -j 8); (cd $E/mix && cargo build --release -j 8)
T=/c/consonance-scratch/b-l421-out/target/release; cp $T/practise.exe $T/exam.exe $T/mix.exe $E/exe/; cp $T/laps2.exe $E/exe/laps3.exe; ls -la $E/exe; tasklist | grep -i acs.exe || echo no game
