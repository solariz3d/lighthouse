const W='src/export/worldwrite.js',H='src/export/worldhit.js',P='src/export/worldplace.js',D='src/export/desertground.js',L='src/export/worldland.js';
module.exports=[
['20 seats are climbed',H,'STEP = 0.3,','STEP = 0.5,'],
['30 a slope ends where it is steep',H,'const l = slopeOf(q);','const l = [];'],
['31 triangles that share a corner are not one slope',H,'else n = n ? one(n, c) : root(c);','else n = n || { up: null };'],
['32 falling is not told',H,'if (!is || land >= y - ON ||','if (true || land >= y - ON ||'],
['33 a paved-over ramp is called a fall',H,'(own && own.some((q) => q[1] && q[0] <= y + ON))','false'],
['34 a rim of a centimetre is a wall',W,'> LOW) side.push','> 0) side.push'],
['35 what looks down is dropped',W,'else if (v < -UP || ','else if ('],
['36 the joined far copy is read near',P,'if (!(home.getW(v[0]) > 0)) ix.push(...v);','ix.push(...v);'],
['37 it is gone from the far version too',P,'far ? shapeOf(W, g, d) :','far ? apart(g, shapeOf(W, g, d)) :'],
['38 the land is the gravel trap',L,'`1${KEY}_LAND_','`1SAND_LAND_'],
['39 the desert drags',D,'DAMPING: 0.01,','DAMPING: 0.1,'],
['40 it is put after what is no surface',D,'return at === undefined ?','return true ?'],
['41 two points over the limit',W,'limit: LIMIT - 2,','limit: LIMIT,']];
