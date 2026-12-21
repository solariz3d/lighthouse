// legacycup.js <tree>: the legacy edge angle the readout shows as the cup, for the widths section 9's case starts and ends at
const path = require('path'), T = path.resolve(process.argv[2]);
const D = require(path.join(T, 'src/core/document.js')), TB = require(path.join(T, 'src/core/turnby.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
let d = D.createDoc('even'); d = TB.extendCorner(d, extendOptions({ length: 200, turn: 0, climb: 0, bank: 0, width: 12, turnAs: 'corner' }));
const P = d.pieces[0], r = D.channelAt(P, 'r', 0).v;
console.log(JSON.stringify({ family: P.family, hasCup: !!P.cup, r, at14_1259: D.legacyEdgeDeg(P.family, 14.1259, r), atMinus12_2261: D.legacyEdgeDeg(P.family, -12.2261, r), at12: D.legacyEdgeDeg(P.family, 12, r) }));
