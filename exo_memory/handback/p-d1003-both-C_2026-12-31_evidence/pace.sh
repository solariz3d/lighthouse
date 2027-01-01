# bash pace.sh <n>: waits for P_cheap-n, P_cheaper-n, P_35-n (55 min at the most), then the nose at 3,104 by itself and the judge with t_9
cd Z:/consonance/c-d1003; P=C:/consonance-scratch/c-l420/driver/brain/page/page.txt; A="P_cheap-$1 P_cheaper-$1 P_35-$1"; for i in $(seq 1 1650); do n=0; for v in $A; do [ -f versions/$v/version.txt ] && n=$((n+1)); done; [ $n = 3 ] && break; sleep 2; done; sleep 2
for v in $A; do [ -f versions/$v/version.txt ] && nice -n 10 exe4/arrive.exe air/th_t9.txt $P 0 3104 3144 20 versions/$v | cut -c1-80 | grep -v ended; done; node air/judge9.js $A
