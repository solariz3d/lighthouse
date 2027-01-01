// preload: room.readMesh of the driver's tree gives the ground made from the road file (tools/road.js), for a track whose own files are not on this machine
const room = require('C:/consonance-scratch/a-l420/driver/race/room.js'), { ground } = require('C:/consonance-scratch/a-l421-out/tools/road.js'), [d, i] = process.env.GROUND.split('|'); let m = null;
room.readMesh = () => m || (m = ground(d, i));
