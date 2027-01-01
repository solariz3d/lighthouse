# the foot set flat by hand (asked over 0.2 and no brake) where the road asks under SIDE g to the side and the nose is under NOSE degrees: 96 cars, k_1, Thunderhead. bash wide.sh <version folder>
cd Z:/consonance/c-d1005; G=C:/consonance-scratch/c-l420/driver/brain/page/page.txt; r(){ GRID=1 WIDE=1 N=96 SEED=91000 T=1 env $2 nice -n 15 exe3/laps.exe air/th_k1.txt $G $V | tail -n +2 | cut -f1,3,4,5 | tr '\n' ' ' > air/w_$1; }; V=$1
r 0 A=1 & r 1 "FLAT=0.2 SIDE=1 NOSE=8" & r 2 "FLAT=0.2 SIDE=2 NOSE=8" & wait; r 3 "FLAT=0.2 SIDE=3 NOSE=12" & r 4 "FLAT=0.2 SIDE=5 NOSE=20" & r 5 "FLAT=0.2 SIDE=99 NOSE=99" & wait
i=0; for n in "as it is" "1 g, 8 deg" "2 g, 8 deg" "3 g, 12 deg" "5 g, 20 deg" "everywhere"; do echo "$n: $(cat air/w_$i)"; i=$((i+1)); done
