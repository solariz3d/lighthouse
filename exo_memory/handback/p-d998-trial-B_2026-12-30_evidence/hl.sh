# bash hl.sh <th|cf|cw> <pace> <tag> [more]: once round at the table's speeds
[ -f /c/Consonance/data/heavy-run.hold ] && exit 9
N=$1 P=$2 G=$3; shift 3; case $N in th) C=th80o T=thunderhead_raceway Y=no_dogbowls;; cf) C=cf80 T=centrifuge Y=;; cw) C=cf80w T=centrifuge Y=;; esac
node C:/consonance-scratch/b-d994/driver/real/hands_lap.js --car Z:/consonance/e-d997/whole/$C/cars/e_d997_$C/data --tree Z:/consonance/p-d987/builder --track G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/$T --layout "$Y" --pace $P --out Z:/consonance/b-d998/hl_${N}_${P}_$G "$@" 2>&1 | grep -v -i warning
