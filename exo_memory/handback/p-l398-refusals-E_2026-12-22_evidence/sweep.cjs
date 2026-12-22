// Old gate against new gate over every packet in the room's loop folder dated 2026-12-08 or later.
//   node sweep.cjs            -> as they sit on disk (each packet is its own prior)
//   node sweep.cjs --as-new   -> as if each were written new today (prior null)
const fs = require('fs'), path = require('path');
const OLD = require('C:/consonance-scratch/e-l398-base/consonance/hooks/tier-gate.js');
const NEW = require('C:/consonance-scratch/e-l398-refusals/consonance/hooks/tier-gate.js');
const LO = require('C:/consonance-scratch/e-l398-refusals/consonance/tools/lap-open.js');
const LOOP = 'C:/Consonance/lighthouse/exo_memory/loop';
const asNew = process.argv.includes('--as-new');
const names = fs.readdirSync(LOOP).filter((f) => /^packet_.*\.md$/i.test(f)).filter((f) => { const m = /(\d{4}-\d{2}-\d{2})/.exec(f); return m && m[1] >= '2026-12-08'; });
const rows = [];
let landings = 0;
for (const name of names) {
  const text = fs.readFileSync(path.join(LOOP, name), 'utf8');
  const prior = asNew ? null : text;
  const o = OLD.decide(text, { name }), n = NEW.decide(text, { name, prior });
  const l = NEW.decideLanding(text, { name, prior, lapLine: LO.lapLine, ...NEW.landingContext(LOOP) });
  if (NEW.isLanding(name, text)) landings++;
  const tierLine = (text.split(/\r?\n/).slice(0, 15).find((x) => /^\s*(?:[-*>]\s*)?(?:\*\*)?TIER/i.test(x)) || '').trim();
  rows.push({ name, old: o.decision, tier: n.decision, landing: l.decision, why: l.why || '', tierLine, reason: n.decision === 'deny' ? n.reason.split('\n')[0].replace(/^.*? is refused\. /, '') : '', lreason: l.decision === 'deny' ? l.reason.split('\n')[0].replace(/^.*? is refused\. /, '') : '' });
}
const changed = rows.filter((r) => r.old !== r.tier), land = rows.filter((r) => r.landing === 'deny');
console.log(`${asNew ? 'AS NEW' : 'ON DISK'}: ${rows.length} packets dated 2026-12-08 or later; old gate deny ${rows.filter((r) => r.old === 'deny').length}, new gate deny ${rows.filter((r) => r.tier === 'deny').length}; tier answer changed ${changed.length} (allow->deny ${changed.filter((r) => r.tier === 'deny').length}, deny->allow ${changed.filter((r) => r.tier === 'allow').length}); landing packets ${landings}, landing rule deny ${land.length}`);
const out = { asNew, changed, land, lap398: rows.filter((r) => /^packet_l398_/.test(r.name)) };
fs.writeFileSync(asNew ? 'as-new.json' : 'on-disk.json', JSON.stringify(out, null, 1));
for (const r of out.lap398) console.log(`  ${r.name}: old ${r.old}, new tier ${r.tier}, landing ${r.landing}${r.why ? ` (${r.why})` : ''}`);
if (!asNew) for (const r of changed) console.log(`  CHANGED ${r.name}: ${r.old} -> ${r.tier} | ${r.tierLine} | ${r.reason}`);
if (!asNew) for (const r of land) console.log(`  LANDING DENY ${r.name}: ${r.lreason}`);
