// O L365 stage 1b, round 3: a re-bake the minute the sun comes up (not up to REBAKE_MS on last evening's maps); W.solar.digest() for the parity check
module.exports = [
  ["    if (now - lastSky > 60000) { lastSky = now; sky = lightAt(clockNow()); applySky(sky); }\n",
   "    if (now - lastSky > 60000) { lastSky = now; const was = sunLit(sky); sky = lightAt(clockNow()); applySky(sky); if (!was && sunLit(sky) && !clockOver && !sunOver) rebake(); }   // sunrise: its maps at once\n"],
  ["    info: () => ({ rr: +rr.toFixed(2),",
   "    digest: () => { let h = 2166136261 >>> 0; for (const a of [visTex.image.data, plTex.image.data]) for (let k = 0; k < a.length; k++) h = Math.imul(h ^ a[k], 16777619) >>> 0;   // FNV-1a over the maps shown (the parity check)\n      return { maps: h.toString(16), bayV: bayV.map((v) => +v.toFixed(4)), fading: !!fade, baking: !!baking }; },\n    info: () => ({ rr: +rr.toFixed(2),"],
];
