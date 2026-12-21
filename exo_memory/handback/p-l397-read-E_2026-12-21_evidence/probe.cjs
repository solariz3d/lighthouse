const path = require('path'), fs = require('fs'), os = require('os');
const root = process.argv[2];
const { ask, read, KEY_VAR } = require(path.join(root, 'consonance/tools/haiku-reader.js'));
const { creditSwitch } = require(path.join(root, 'consonance/tools/credit-switch.js'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'e-l397-probe-'));
const cases = { absent: '{"data_dir":"x"}', false_: '{"api_credit_helpers":false}', str: '{"api_credit_helpers":"true"}', one: '{"api_credit_helpers":1}', arr: '{"api_credit_helpers":[true]}', obj: '{"api_credit_helpers":{"on":true}}', notjson: '{api_credit_helpers:true}', dupFalseLast: '{"api_credit_helpers":true,"api_credit_helpers":false}', on: '{"api_credit_helpers":true}' };
(async () => {
  for (const [name, text] of Object.entries(cases)) {
    const home = path.join(tmp, name); fs.mkdirSync(home); fs.writeFileSync(path.join(home, '.consonance.json'), text);
    const credit = () => creditSwitch({ homedir: () => home });
    let keyReads = 0, fetches = 0;
    const env = new Proxy({ [KEY_VAR]: '' }, { get(t, k) { if (k === KEY_VAR) keyReads++; return t[k]; } });
    const fetchImpl = async () => { fetches++; throw new Error('no'); };
    const a = await ask({ job: 'probe', prompt: 'x', env, fetchImpl, credit, ledger: path.join(tmp, 'l.jsonl') });
    const r = await read({ path: 'consonance/tools/credit-switch.js', question: 'q', root, env, fetchImpl, credit, ledger: path.join(tmp, 'l.jsonl') });
    console.log(name.padEnd(13), 'ask', a.kind.padEnd(7), 'read exit', r.exitCode, 'keyReads', keyReads, 'fetches', fetches, '|', (a.text || '').slice(0, 70));
  }
  fs.rmSync(tmp, { recursive: true, force: true });
})();
