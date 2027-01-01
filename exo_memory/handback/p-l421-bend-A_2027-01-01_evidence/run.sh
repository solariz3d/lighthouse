# run.sh <jobs>: waits while a game is open
cd /c/consonance-scratch/a-l421-out/bend
while tasklist //FI "IMAGENAME eq acs.exe" | grep -qi acs.exe; do sleep 5; done
T=4 Q=4 N=24 nice -n 15 ../target/release/mix.exe C:/consonance-scratch/c-l421-out/th.txt C:/consonance-scratch/c-l420/driver/brain/page/page.txt $1 out
