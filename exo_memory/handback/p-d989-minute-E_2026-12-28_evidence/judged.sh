cd /c/consonance-scratch/e-d988-rec; . Z:/consonance/r-d988/env.sh; D=Z:/consonance/e-d989/fair; mkdir -p $D
timeout 176 node consonance/benches/bench.js use frame-times --checkouts C:/consonance-scratch/e-d988 --holds yes --window 2560x1440 --clock now --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --holds-screen 2.77 --holds-seconds 60,60,0 --out $D > $D/log.txt 2>&1; echo "exit $?"
