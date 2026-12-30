# bash hr.sh <th|cf|cw> <pace> <rows> [more]: one stretch at the table's speeds, one line
[ -f /c/Consonance/data/heavy-run.hold ] && exit 9
N=$1 P=$2 K=$3; shift 3; case $N in th) C=th80o T=thunderhead_raceway Y=no_dogbowls I=thunderhead_raceway__no_dogbowls;; cf) C=cf80 T=centrifuge Y= I=centrifuge;; cw) C=cf80w T=centrifuge Y= I=centrifuge;; esac
D=Z:/consonance/e-d997/whole/$C/cars/e_d997_$C/data
[ -f gr_$N.txt ] || cp hl_${N}_0.8_a/ground.txt gr_$N.txt
echo "$N $P $* | $(node C:/consonance-scratch/b-d994/driver/real/hands_road.js --line $D/t180_profile_$I.csv --up $D/t180_up_$I.csv --steer $D --tree Z:/consonance/p-d987/builder --track G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/$T --layout "$Y" --ground Z:/consonance/b-d998/gr_$N.txt --speeds $D/t180_speeds_$I.csv --pace $P --rows $K --every 0 "$@" 2>&1 | grep -v -i warning | cut -c1-240)"
