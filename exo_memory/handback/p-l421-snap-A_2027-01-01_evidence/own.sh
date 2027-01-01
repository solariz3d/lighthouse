# own.sh <list name>..: the two lost drives and what the game held, network at the wheel, 64 cars; 3 side by side
PG=C:/consonance-scratch/a-l420/driver/brain/page/page.txt; N=C:/consonance-scratch/c-l421-out/versions; R=C:/consonance-scratch/e-l421-out/read; mkdir -p own; W=C:/consonance-scratch/a-l421-out
l() { case $1 in k_1n) echo $W/roads_k_1n.txt;; *) echo $W/snap/roads_$1.txt;; esac; }
for c in "$@"; do L=$(l $c)
echo "./snap.exe many $L $PG $N/l2_own-end $R/e_d421_ownend.tsv 4 480 250 280 300 320 340 360 380 400 410 420 430 440 450 > own/${c}_own.txt"
echo "./snap.exe many $L $PG $N/l2_him-4 $R/e_d421_him4.tsv 4 7440 7200 7280 7320 7360 > own/${c}_him.txt"
echo "./snap.exe many $L $PG $N/long_copy-4 $R/copy4p.tsv 2.5 99999 3350 3400 3425 3450 3475 3500 3525 3550 > own/${c}_copy.txt"
echo "./snap.exe many $L $PG Z:/consonance/c-d1004/versions/K_more-1 $R/kmore1-hot2.tsv 4 8700 8300 8400 8450 8500 8550 8600 8650 > own/${c}_Khot.txt"
echo "./snap.exe many $L $PG Z:/consonance/c-d1005/versions/H_calm5-end $R/hcalm5-hot2.tsv 4 8350 8180 8200 8220 8240 8260 8280 8300 > own/${c}_Hhot.txt"; done | xargs -P5 -d '\n' -I{} nice -n 15 bash -c '{}'
for k in own him copy Khot Hhot; do for c in "$@"; do echo "$c $k: $(tr '|' '\n' < own/${c}_$k.txt | grep -v ' at ' | sed 's/from //; s/lost //; s/, / /' | tr '\n' ';')"; done; done
