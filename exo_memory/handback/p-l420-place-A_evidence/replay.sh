# replay.sh <dump> <plantCar> <files> <id> <springs> <beat> <damp> <steps>
cd C:/consonance-scratch/a-l420-out; f=rp_$$.lua; FIG=$(node ../a-l420/driver/brain/place/figures.cjs C:/consonance-scratch/e-l418-out/drive2/car/cars/e_d418_throw08/data)
{ echo "DLL,DUMPF,PLANT,FILES,ID,SPR,BEAT,DAMP,MOST='C:/consonance-scratch/a-l420-out/target/release/place.dll','$1','$2','$3','$4',$5,$6,$7,$8"; echo "FIG=[[$FIG]]"; cat replay.lua; } > $f; powershell -NoProfile -ExecutionPolicy Bypass -File ../a-l420/harness/tools/luarun.ps1 $f | sed 's/\\n/\n/g'; rm $f
