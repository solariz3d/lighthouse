# bake.sh <name>: a whole bake to scratch, then what moved, the pictures and the weight, side by side
[ -f /c/Consonance/data/heavy-run.hold ] && exit 0
D=Z:/consonance/b-d1007; cd /c/consonance-scratch/b-d988
LAND_THREADS=7 node --no-warnings /c/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "D1007 land: whole bake $1" -- "$(cygpath -w "$(command -v node)")" --no-warnings tools/hub-land.cjs $D/$1.bin > $D/$1.log 2>&1
[ -f $D/$1.bin ] || { tail -25 $D/$1.log; exit 1; }
mkdir -p $D/$1; cp $D/$1.bin $D/$1/land_1.bin
node --no-warnings C:/consonance-scratch/c-d988/tools/land/stands.cjs $D/before $D/$1 > $D/$1.stands.txt 2>&1 &
bash $D/look.sh $D/$1.bin $1 &
node --no-warnings $D/sheets.cjs $D/$1.bin > $D/$1.sheets.txt 2>&1 &
node --no-warnings $D/way.cjs $D/$1.bin > $D/$1.way.txt 2>&1 & wait; cat $D/$1.way.txt
grep -v '^(' $D/$1.log | tail -9; cut -c1-200 $D/$1.stands.txt | head -45; tail -1 $D/$1.stands.txt
head -14 $D/$1.sheets.txt
