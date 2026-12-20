// Board rows within 3 minutes after each graph-edge red, that speak of red / gate.
const fs = require('fs'); const readline = require('readline');
const T = [[1797445457666, 'D729 tools'], [1797449212711, 'D730 digest'], [1797695342912, 'D738 floor'], [1797695396021, 'D738 trim2'], [1797699237985, 'D739 redrow-review'], [1797699459633, 'D739 fresh']];
const rl = readline.createInterface({ input: fs.createReadStream('C:/Consonance/data/board.jsonl') });
rl.on('line', (l) => {
  if (!/red|RED/.test(l)) return; let o; try { o = JSON.parse(l); } catch { return; }
  for (const [t, name] of T) if (o.ts >= t - 5000 && o.ts <= t + 180000) {
    const s = String(o.text); const i = s.search(/RED|went red|is red|gate \w+: /);
    console.log('[' + name + ']', o.role, String(o.pane).slice(0, 8), s.slice(Math.max(0, i - 80), i + 320).replace(/\n/g, ' '));
  }
});
