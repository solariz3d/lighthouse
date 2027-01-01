#!/bin/bash
# batchB.sh: three seeds from seed 102, its former self as teacher, the parent in his place on three stretches; then all judged on both roads, waiting for the game to close
cd Z:/consonance/c-d1011; T=thunderhead_raceway__no_dogbowls; export WAIT=1
bash three.sh B 211 exeB versions/joinw102-end versions/joinw102-end --but versions/parent --but_rows $T:1800-2400,$T:4000-4800,$T:7200-7800 || exit 1
bash both.sh versions/B211-end versions/B212-end versions/B213-end versions/A203-end versions/parent versions/joinw102-end
