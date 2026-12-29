// the sitting's two halves: Alpha's ways and the rain first, then the tour on the map with the winning way in it
import fs from 'node:fs';
const V='Z:/consonance/e-d990/visit/',A='Z:/consonance/a-d990/swift/',rd=(f)=>JSON.parse(fs.readFileSync(f)),w=(f,d)=>fs.writeFileSync(V+f,JSON.stringify(d,null,1));
w('ways_stops.json',rd(A+'ways_stops.json'));w('rain_stops.json',rd(A+'rain_stops.json'));
const p=(name,track,stops,more)=>({name,track:'G:/t180-land-trial/'+track,stops,hour:12,settle:4,watch:3,'load-limit':100,...more}),rain={weather:'sol_35_rain','tour-limit':90};
w('first.json',{parts:[p('ways','t180b_swift','ways_stops.json',{'tour-limit':420}),p('rain-today','t180b_land_a','rain_stops.json',rain),p('rain-ours','t180b_swift','rain_stops.json',{...rain,beside:'rain-today'})]});
const l=rd(V+'list.json');l.parts[1].track='G:/t180-land-trial/t180b_new_swift';w('second.json',l);
