// lowpri.js <script> [args...]: run a node script at BelowNormal priority (Windows: a child started from a BELOW_NORMAL process inherits the class, so the headless browser is lowered too)
const os = require('os'), path = require('path');
os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL);
console.error(`lowpri: pid ${process.pid} priority ${os.getPriority(0)} (BelowNormal is ${os.constants.priority.PRIORITY_BELOW_NORMAL})`);
const [script, ...rest] = process.argv.slice(2);
process.argv = [process.argv[0], path.resolve(script), ...rest];
require(path.resolve(script));
