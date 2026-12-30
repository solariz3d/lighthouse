# bash r.sh <track th|cf|sk> <hands lua or -> <hands_road args...>
[ -f /c/Consonance/data/heavy-run.hold ] && exit 9
W=C:/consonance-scratch/b-d994/driver/real; N=$1 H=$2; shift 2; [ "$H" = - ] && H=$W/t180_hands.lua
case $N in th) T=thunderhead_raceway Y=no_dogbowls I=${T}__$Y;; cf) T=centrifuge Y= I=$T;; sk) T=sakura_speedway Y= I=$T;; esac
C=Z:/consonance/e-d995/whole/$N/cars/e_d995_$N/data; G=Z:/consonance/b-d996/ground_$N.txt
node $W/hands_road.js --line $C/t180_profile_$I.csv --up $C/t180_up_$I.csv --steer $C --tree Z:/consonance/p-d987/builder --track G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/$T --layout "$Y" --ground $G --speeds ${SP:-$C/t180_speeds_$I.csv} --hands $H "$@" 2>&1
