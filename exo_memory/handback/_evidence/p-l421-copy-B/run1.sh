#!/bin/bash
cd /c/consonance-scratch/b-l421-out
bash both.sh both1 --millions 10 --threads 4 & bash both.sh both5 --millions 10 --threads 4 --override 5 & wait
bash look.sh 1 versions/both1-best versions/both5-best Z:/consonance/b-d1005/him/versions/him2-best; date +%T
