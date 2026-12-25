// one aerial picture per place: 240 m wide, north up, from the USGS National Map (NAIP, public domain)
const fs = require('fs');
const P = { a_313_191: [38.672507, -109.686388], b_211_191: [38.074265, -109.350250], c_316_261: [37.198771, -109.878999], d_275_95: [37.581501, -109.914245], e_96_128: [38.683643, -109.422708], f_24_1012: [38.630658, -110.566596], g_harts_211: [37.995794, -109.479130], h_276: [37.928163, -110.583292] };
const W = 240, H = 135;
Promise.all(Object.entries(P).map(async ([n, [la, lo]]) => { const dy = H / 2 / 111320, dx = W / 2 / 111320 / Math.cos(la * Math.PI / 180);
  const u = `https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage?bbox=${lo - dx},${la - dy},${lo + dx},${la + dy}&bboxSR=4326&imageSR=26912&size=1600,900&format=jpg&f=image`;
  try { const r = await fetch(u, { signal: AbortSignal.timeout(45000) }), b = Buffer.from(await r.arrayBuffer()); fs.writeFileSync(`real/${n}.jpg`, b); console.log(n, r.status, r.headers.get('content-type'), b.length); } catch (e) { console.log(n, e.message); } }));
