# run23.sh (pane P, D706): every scorer for B's car23 rows on one record.  m23b.js (car23b's model row and N) added for car23b. usage: sh run23.sh <rec dir> <cap csv> <csp log> <tag>  m23c.js (car23c: which side, W350) added.
R=$1; C=$2; LOG=$3; T=$4
: "${B706:?set B706 to the path of B's rec706.js (p-d706-readers-B evidence)}"; export B706
PR=/c/consonance-scratch/lines-l302/L-S2/ls2_landing1_capped_his_L.csv
CAR=1 node y23.js $R > y23_$T.out 2>&1
CAR=1 ALL=1 node y23.js $R > y23all_$T.out 2>&1
CAR=1 node side21.js $R > side_$T.out 2>&1
node score19f.js $R $PR > score19f_$T.out 2>&1
CAR=1 node lap11.js $R $T.json > lap_$T.out 2>&1
D=23 node score22c.js $R $C $LOG > score_$T.out 2>&1
CAR=1 node m23b.js $R > m23b_$T.out 2>&1
CAR=1 node m23c.js $R > m23c_$T.out 2>&1
echo done $T
