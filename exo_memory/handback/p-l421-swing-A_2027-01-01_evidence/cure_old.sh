# cure_old.sh: the same trials in the car that stands (k_1l)
cd /c/consonance-scratch/a-l421-out/swing; PG=C:/consonance-scratch/a-l420/driver/brain/page/page.txt; N=C:/consonance-scratch/c-l421-out/versions
while tasklist //FI "IMAGENAME eq acs.exe" | grep -qi acs.exe; do sleep 5; done
V="Z:/consonance/c-d1005/versions/H_calm5-end Z:/consonance/c-d1004/versions/K_more-1 $N/long_none-3 $N/l2_own-4 $N/l2_him-4"
for h in "0 0" "0.3 0" "0.6 0" "0 1"; do set -- $h; HOLD=$1 EVEN=$2 ./lip2.exe th_old.txt $PG $V > cureold_$1_$2.out 2>&1; done
