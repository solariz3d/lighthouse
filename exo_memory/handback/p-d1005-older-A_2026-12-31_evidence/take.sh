#!/bin/bash
# take.sh <folder of drives> <road id> <out>: does Bravo's own reader take them? One short lesson; prints what it found to teach
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /z/consonance/a-d1005/older; mkdir -p taken
nice -n 15 Z:/consonance/b-d1005/him/copy3.exe roads_his.txt C:/consonance-scratch/b-l420/driver/brain/page/page.txt taken $3 --drives $1 --road $2 --millions 0.2 --threads 1 "${@:4}" > taken/$3.log 2>&1; cut -c1-260 taken/$3.log | head -12
