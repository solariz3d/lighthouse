#!/bin/bash
# hide.sh: two copies that never saw a piece of the road, looked at on that piece beside one that did; then a few minutes' worth of practice from a copy, to see that it is taken
cd /z/consonance/b-d1005/him; export EXE=copy3 LIKE=like3
bash c2.sh hid_a --millions 2 --threads 2 --hide 3000:4500 & bash c2.sh hid_b --millions 2 --threads 2 --hide 6000:7500 & wait
bash like.sh hid_a versions/hid_a-best versions/him2-best --rows 3000:4500 --cars 1 & bash like.sh hid_b versions/hid_b-best versions/him2-best --rows 6000:7500 --cars 1 &
nice -n 15 ./practise1.exe th.txt C:/consonance-scratch/b-l420/driver/brain/page/page.txt versions taken --from versions/him2-best --springs 1 --grip own --places 2 --cars 16 --threads 2 --judge 0.1 --pull 0 --floor 0 --lost 558 --millions 0.3 --feed OWN > taken.log 2>&1 & wait
