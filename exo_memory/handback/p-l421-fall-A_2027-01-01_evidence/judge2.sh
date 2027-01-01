# judge2.sh <car>..: 5 pieces side by side: the network at the wheel from the game's state; what the game held; whole laps of three versions, 96 cars from the spawn and the grid
cd /c/consonance-scratch/a-l421-out/fall; PG=C:/consonance-scratch/a-l420/driver/brain/page/page.txt; W=C:/consonance-scratch/a-l421-out; N=C:/consonance-scratch/c-l421-out/versions; D=C:/consonance-scratch/e-l421-out/read/e_d421_him4.tsv; DK=Z:/consonance/e-d1003/drives/e_d903_kmore1.tsv
while tasklist //FI "IMAGENAME eq acs.exe" | grep -qi acs.exe; do sleep 5; done
K=Z:/consonance/c-d1004/versions/K_more-1; H=Z:/consonance/c-d1005/versions/H_calm5-end; job() { echo "$@"; }
{ for c in "$@"; do l=$W/fall/roads_$c.txt
for v in "him $N/l2_him-4" "K $K" "H $H"; do set -- $v; for g in "H 91000" "H 91300" "G 92000" "G 92300"; do job "./fall.exe laps $l $PG $2 48 ${g#* } ${g% *} 8900 5990 7440 > lap2_${c}_$1_${g% *}_${g#* }.tsv"; done; done
[ $c = old ] && continue
job "./fall.exe many $l $PG $N/l2_him-4 $D 4 7440 7200 7320 7340 7360 7380 7400 7440 7480 > j_${c}_him.txt"
job "./fall.exe many $l $PG $K $DK 4 7440 7200 7320 7360 7400 7440 > j_${c}_K.txt"
job "./fall.exe many $l $PG $N/l2_him-4 $D 4 6000 5820 5860 5900 > j_${c}_him5.txt"
job "./fall.exe many $l $PG $N/l2_him-4 $D 2.5 99999 $(seq -s' ' 300 350 7000) > held_${c}_him_a.txt"
job "./fall.exe many $l $PG $N/l2_him-4 $D 2.5 99999 $(seq -s' ' 475 350 7000) > held_${c}_him_b.txt"
job "./fall.exe many $l $PG $K $DK 2.5 99999 $(seq -s' ' 300 350 9000) > held_${c}_K_a.txt"
done; } | xargs -P5 -d '\n' -I{} nice -n 15 bash -c '{}'
