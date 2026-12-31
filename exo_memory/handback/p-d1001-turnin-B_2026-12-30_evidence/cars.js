// the drives of D1000 by short name: a1 the 0.84 car on the old table, a2 on the new
const A='G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/',fs=require('fs');
const one=(c,d)=>{const W='Z:/consonance/e-d1000/whole/',C=`${W}${c}/cars/e_d999w_${c}/data/`,I='thunderhead_raceway__no_dogbowls';return{line:C+`t180_profile_${I}.csv`,up:C+`t180_up_${I}.csv`,speeds:C+`t180_speeds_${I}.csv`,run:W+'drives/'+d+'/runs/'+fs.readdirSync(W+'drives/'+d+'/runs')[0],track:A+'thunderhead_raceway'}};
module.exports={a1:one('t84o','1-thunderhead'),a2:one('t84n','2-thunderhead-air')};
