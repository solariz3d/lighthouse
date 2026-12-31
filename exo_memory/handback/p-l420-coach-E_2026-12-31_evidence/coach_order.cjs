// the coach at 0.8 beside the 0.9 it was driven at, in the pinned practice car; the car file is of the kind that never saw the track
const fs=require('fs'),O='C:/consonance-scratch/e-l420-out',F='C:/consonance-scratch/lib-swarm2-1231/JOIN/after4/',R='C:/consonance-scratch/lib-swarm3-1231/9/rot/',D='C:/consonance-scratch/e-l418-out/';
const d=(name,id,rot,car)=>({name,line:'round',most:99,id,files:F+id,plantCar:R+rot+'.txt',car});
fs.writeFileSync(O+'/coach_order.json',JSON.stringify({one:'C:/consonance-scratch/l-one/driver/one',dll:O+'/target/release/place.dll',exe:O+'/target/release/practice.exe',drives:[
 d('sakura_08','sakura_speedway',3,O+'/s80/cars/e_d420_sakura_08/data'),d('sakura_09','sakura_speedway',3,D+'drive3/car/cars/e_d418_sak09/data'),
 d('centrifuge_08','centrifuge',4,O+'/c80/cars/e_d420_centrifuge_08/data'),d('centrifuge_09','centrifuge',4,D+'drive4/car/cars/e_d418_cen09/data'),
 d('thunderhead_08','thunderhead_raceway__no_dogbowls',2,D+'drive2/car/cars/e_d418_throw08/data')]},null,1));
