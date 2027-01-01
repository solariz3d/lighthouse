# look.sh <after> <name>
[ -f /c/Consonance/data/heavy-run.hold ] && exit 0
D=Z:/consonance/b-d1007; n=0
for l in w060,w106,w012,w254,w305,w017 w289,w290,w124,w222,w214,w116 w080,w152,w098,w089,w198,w280 w149,w150,w157,w283,w046,w020-far; do n=$((n+1)); node --no-warnings $D/pair.cjs $D/before.bin $1 $D/$2_$n.png $l & done; wait
