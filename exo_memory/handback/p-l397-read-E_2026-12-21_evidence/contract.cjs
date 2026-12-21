const path = require('path'), fs = require('fs'), os = require('os');
const root = process.argv[2];
const { ask } = require(path.join(root, 'consonance/tools/haiku-reader.js'));
const { pace, format } = require(path.join(root, 'consonance/tools/credit-pace.js'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'e-l397-contract-'));
const ledger = path.join(tmp, 'experiments', 'haiku-reader', 'usage.jsonl');
fs.mkdirSync(path.dirname(ledger), { recursive: true });
let sent;
const fetchImpl = async (url, init) => { sent = JSON.parse(init.body); return new Response(JSON.stringify({ content: [{ type: 'text', text: 'ok' }], stop_reason: 'end_turn', usage: { input_tokens: 30000, output_tokens: 1000 } }), { status: 200 }); };
(async () => {
  const r = await ask({ job: 'probe', prompt: 'hello', env: { CONSONANCE_HAIKU_API_KEY: 'stub-value-for-probe' }, fetchImpl, credit: () => ({ on: true, why: 'probe' }), ledger, now: () => new Date('2026-12-21T12:00:00Z') });
  console.log('ask', r.ok, 'effort sent', sent.output_config.effort, 'model', sent.model, 'max_tokens', sent.max_tokens);
  const row = JSON.parse(fs.readFileSync(ledger, 'utf8').trim());
  console.log('row keys', Object.keys(row).join(','));
  console.log('row ts', row.ts, 'usd', row.usd, 'job', row.job, 'effort', row.effort, 'status', row.status);
  console.log(format(pace(ledger, new Date('2026-12-21T12:00:00Z'))));
  fs.rmSync(tmp, { recursive: true, force: true });
})();
