const look = (label, more) => ({ label: label + ' against look 0', on: 'W.mirror.look(3)' + more, off: 'W.mirror.look(0)' });
const round = [look('look 3', ''), look('look 3, mirror 0.7', '; W.mirror.size(0.7)'), look('look 3, mirror half', '; W.mirror.size(0.5)'), { label: 'hidden cars left out, look 0', on: 'W.mirror.look(0); window.__allCars = false', off: 'W.mirror.look(0); window.__allCars = true' }];
require('fs').writeFileSync(__dirname + '/tries.json', JSON.stringify([...round, ...round, ...round]));
