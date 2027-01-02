#!/bin/bash
# same.sh: the program before and after the change, same seed, no new option: the weights must be the same but for the version's name
cd Z:/consonance/c-d1011; export M=0.3; bash run.sh same_old 3 7 exeA versions/parent versions/parent & bash run.sh same_new 3 7 exeB versions/parent versions/parent & wait
for v in old new; do ls versions | grep -c same_$v-at; sed "s/same_$v/X/g" versions/same_$v-end/weights.txt | sha256sum; done
