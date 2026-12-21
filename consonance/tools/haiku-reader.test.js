'use strict';
// haiku-reader.js: every test stubs fetch at the boundary; none makes a live call. The fixture is
// fixtures/haiku-reader/sample.txt (12 lines); the rest are made in a temp dir and removed.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const R = require('./haiku-reader.js');

const FIX = path.join(__dirname, 'fixtures', 'haiku-reader');
const KEY = 'test-key-0123456789abcdef';
const ENV = { [R.KEY_VAR]: KEY };
const ON = () => ({ on: true, why: 'test: on' }); // the reader obeys the API-credit switch; every test below runs it on

function tmp() { return fs.mkdtempSync(path.join(os.tmpdir(), 'haiku-reader-')); }
function answer(ranges, extra = {}) {
  return {
    content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify({ ranges }) }],
    stop_reason: 'end_turn',
    usage: { input_tokens: 400, output_tokens: 30, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
    ...extra,
  };
}
function fetchOf(...replies) {
  const calls = [];
  const f = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    const r = replies[Math.min(calls.length - 1, replies.length - 1)];
    const status = r.status || 200;
    return new Response(typeof r.body === 'string' ? r.body : JSON.stringify(r.body), { status, headers: r.headers || {} });
  };
  f.calls = calls;
  return f;
}
async function run(opts) {
  const dir = tmp();
  const ledger = path.join(dir, 'usage.jsonl');
  try {
    const r = await R.read({ root: FIX, ledger, env: ENV, credit: ON, ...opts });
    const rows = fs.existsSync(ledger) ? fs.readFileSync(ledger, 'utf8').trim().split('\n').map((l) => JSON.parse(l)) : [];
    return { ...r, rows };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const sample = fs.readFileSync(path.join(FIX, 'sample.txt'), 'utf8').split(/\r?\n/);

test('a good answer quotes the chosen lines verbatim with their numbers, and nothing the model wrote', async () => {
  const fetchImpl = fetchOf({ body: answer([{ start: 4, end: 6 }, { start: 10, end: 10 }]) });
  const r = await run({ path: 'sample.txt', question: 'where is the limit set?', fetchImpl });
  assert.strictEqual(r.exitCode, 0, r.text);
  const lines = r.text.split('\n');
  assert.match(lines[0], /^haiku-reader: sample\.txt \(12 lines\) · ranges 4-6, 10 · 4 line\(s\) quoted$/);
  assert.deepStrictEqual(lines.slice(1, 5), [`4\t${sample[3]}`, `5\t${sample[4]}`, `6\t${sample[5]}`, `10\t${sample[9]}`]);
});

test('a good answer writes one usage row priced at the up-to-100K tier', async () => {
  const fetchImpl = fetchOf({ body: answer([{ start: 1, end: 1 }]) });
  const r = await run({ path: 'sample.txt', question: 'q', fetchImpl });
  assert.strictEqual(r.rows.length, 1);
  assert.deepStrictEqual([r.rows[0].input, r.rows[0].output, r.rows[0].tier, r.rows[0].usd], [400, 30, 'up-to-100K', (400 * 0.10 + 30 * 0.50) / 1e6]);
});

test('the request sends the numbered file, the question last, the pinned model and the key only in its header', async () => {
  const fetchImpl = fetchOf({ body: answer([]) });
  await run({ path: 'sample.txt', question: 'what is it?', fetchImpl });
  const { init, body } = fetchImpl.calls[0];
  assert.deepStrictEqual([body.model, init.headers['x-api-key'], body.messages[0].content.endsWith('Question: what is it?'),
    body.messages[0].content.includes(`\n7\t${sample[6]}\n`), init.body.includes(KEY)], ['claude-haiku-5-5', KEY, true, true, false]);
});

test('an empty answer says no line answers, and quotes nothing', async () => {
  const r = await run({ path: 'sample.txt', question: 'q', fetchImpl: fetchOf({ body: answer([]) }) });
  assert.deepStrictEqual([r.exitCode, r.text.split('\n')[1]], [0, '(no line answers the question: the model chose no range)']);
});

test('an out-of-range answer is an error naming the range, and no line is quoted', async () => {
  const r = await run({ path: 'sample.txt', question: 'q', fetchImpl: fetchOf({ body: answer([{ start: 2, end: 3 }, { start: 11, end: 13 }]) }) });
  assert.deepStrictEqual([r.exitCode, r.text], [1, 'haiku-reader ERROR: range 2 (11-13) is outside the lines sent, 1-12']);
});

test('prose instead of JSON is an error, never passed through', async () => {
  const prose = { content: [{ type: 'text', text: 'The limit is set on line 5.' }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 5 } };
  const r = await run({ path: 'sample.txt', question: 'q', fetchImpl: fetchOf({ body: prose }) });
  assert.deepStrictEqual([r.exitCode, r.text], [1, 'haiku-reader ERROR: the answer is not JSON (it began "The limit is set on line 5.")']);
});

test('a backwards or non-integer range is an error', async () => {
  const back = await run({ path: 'sample.txt', question: 'q', fetchImpl: fetchOf({ body: answer([{ start: 5, end: 4 }]) }) });
  const frac = await run({ path: 'sample.txt', question: 'q', fetchImpl: fetchOf({ body: answer([{ start: 1.5, end: 2 }]) }) });
  assert.deepStrictEqual([back.exitCode, frac.exitCode, /backwards/.test(back.text), /malformed/.test(frac.text)], [1, 1, true, true]);
});

test('an answer cut off at max_tokens is an error, not a partial list', async () => {
  const r = await run({ path: 'sample.txt', question: 'q', fetchImpl: fetchOf({ body: answer([{ start: 1, end: 1 }], { stop_reason: 'max_tokens' }) }) });
  assert.match(r.text, /^haiku-reader ERROR: the answer was cut off at max_tokens/);
});

test('a 429 is an error naming the status and retry-after, with its usage row written', async () => {
  const r = await run({ path: 'sample.txt', question: 'q',
    fetchImpl: fetchOf({ status: 429, headers: { 'retry-after': '20' }, body: { type: 'error', error: { type: 'rate_limit_error', message: 'slow down' } } }) });
  assert.deepStrictEqual([r.exitCode, r.text, r.rows.length, r.rows[0].status],
    [1, 'haiku-reader ERROR: the API answered HTTP 429 (retry-after 20 s): rate_limit_error: slow down', 1, 429]);
});

test('a 500 is an error naming the status, and is not retried', async () => {
  const fetchImpl = fetchOf({ status: 500, body: 'upstream exploded' });
  const r = await run({ path: 'sample.txt', question: 'q', fetchImpl });
  assert.deepStrictEqual([r.exitCode, r.text, fetchImpl.calls.length], [1, 'haiku-reader ERROR: the API answered HTTP 500: upstream exploded', 1]);
});

test('an error body that echoes the key is printed with the key scrubbed', async () => {
  const r = await run({ path: 'sample.txt', question: 'q', fetchImpl: fetchOf({ status: 401, body: `bad key ${KEY}` }) });
  assert.deepStrictEqual([r.text.includes(KEY), r.text.includes(`<${R.KEY_VAR}>`)], [false, true]);
});

test('a missing credential is refused by name, and no call is made', async () => {
  const fetchImpl = fetchOf({ body: answer([]) });
  const r = await run({ path: 'sample.txt', question: 'q', env: {}, fetchImpl });
  assert.deepStrictEqual([r.exitCode, r.text, fetchImpl.calls.length, r.rows.length],
    [2, `haiku-reader REFUSED: ${R.KEY_VAR} is not set in this process's environment; no call was made`, 0, 0]);
});

test('a path into the private folder is refused without echoing it, and no call is made', async () => {
  const dir = tmp();
  try {
    fs.mkdirSync(path.join(dir, 'consonance', 'private'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'consonance', 'private', 'note.txt'), 'x\n');
    const fetchImpl = fetchOf({ body: answer([]) });
    const r = await R.read({ path: 'consonance\\Private\\note.txt', question: 'q', root: dir, ledger: path.join(dir, 'u.jsonl'), env: ENV, credit: ON, fetchImpl });
    assert.deepStrictEqual([r.exitCode, r.text.includes('note.txt'), fetchImpl.calls.length], [2, false, 0]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('a missing file under the private folder is refused without echoing its path', async () => {
  const r = await run({ path: 'consonance/private/missing.txt', question: 'q', fetchImpl: fetchOf({ body: answer([]) }) });
  assert.deepStrictEqual([r.exitCode, r.text.includes('missing.txt'), r.text.includes('private folder')], [2, false, true]);
});

test('a junction whose target is the private folder is refused by its real path', async () => {
  const dir = tmp();
  try {
    fs.mkdirSync(path.join(dir, 'consonance', 'private'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'consonance', 'private', 'note.txt'), 'x\n');
    fs.symlinkSync(path.join(dir, 'consonance', 'private'), path.join(dir, 'door'), 'junction');
    const fetchImpl = fetchOf({ body: answer([]) });
    const r = await R.read({ path: 'door/note.txt', question: 'q', root: dir, ledger: path.join(dir, 'u.jsonl'), env: ENV, credit: ON, fetchImpl });
    assert.deepStrictEqual([r.exitCode, r.text, fetchImpl.calls.length], [2, 'haiku-reader REFUSED: the path resolves into the private folder (the path is not echoed)', 0]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('the private rule matches the forms mcp.rs matches (a substring rule, so privateer too) and not consonance/public', () => {
  assert.deepStrictEqual(
    ['C:/x/consonance/private/a.md', 'consonance/x/../private/a', 'consonance%5cprivate%5ca', 'consonance/private./a', 'exo/private/third_place/b', 'consonance/privateer/a', 'consonance/public/a']
      .map(R.pointsIntoPrivate),
    [true, true, true, true, true, true, false]);
});

test('a directory, a missing file and a binary file are each refused before any call', async () => {
  const dir = tmp();
  try {
    fs.writeFileSync(path.join(dir, 'bin.dat'), Buffer.from([0x50, 0x4b, 0x00, 0x01]));
    fs.mkdirSync(path.join(dir, 'sub'));
    const fetchImpl = fetchOf({ body: answer([]) });
    const go = (p) => R.read({ path: p, question: 'q', root: dir, ledger: path.join(dir, 'u.jsonl'), env: ENV, credit: ON, fetchImpl });
    const out = await Promise.all(['sub', 'nope.txt', 'bin.dat'].map(go));
    assert.deepStrictEqual([out.map((o) => o.exitCode), out.map((o) => /directory|no such file|binary/.test(o.text)), fetchImpl.calls.length],
      [[2, 2, 2], [true, true, true], 0]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('a file carrying a credential shape is refused, and nothing is sent', async () => {
  const dir = tmp();
  try {
    const shaped = ['sk', 'ant', 'api03', 'a'.repeat(30)].join('-'); // built here so no key-shaped literal sits in the repo
    fs.writeFileSync(path.join(dir, 'env.txt'), `ANTHROPIC_API_KEY=${shaped}\n`);
    const fetchImpl = fetchOf({ body: answer([]) });
    const r = await R.read({ path: 'env.txt', question: 'q', root: dir, ledger: path.join(dir, 'u.jsonl'), env: ENV, credit: ON, fetchImpl });
    assert.deepStrictEqual([r.exitCode, /credential's shape/.test(r.text), r.text.includes(shaped), fetchImpl.calls.length], [2, true, false, 0]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('a file over one chunk is split, each chunk sent its own lines, and the ranges are merged', async () => {
  const dir = tmp();
  try {
    const line = 'x'.repeat(999);                           // 1,000 chars a line with its newline
    const n = Math.ceil((R.CHUNK_EST_TOKENS * 2.5) / 1000) + 50; // just over one chunk
    fs.writeFileSync(path.join(dir, 'big.txt'), Array.from({ length: n }, () => line).join('\n') + '\n');
    const spans = R.chunk(Array.from({ length: n }, () => line));
    const fetchImpl = fetchOf({ body: answer([{ start: spans[0][1] - 1, end: spans[0][1] }]) }, { body: answer([{ start: spans[1][0], end: spans[1][0] + 1 }]) });
    const r = await R.read({ path: 'big.txt', question: 'q', root: dir, ledger: path.join(dir, 'u.jsonl'), env: ENV, credit: ON, fetchImpl });
    assert.deepStrictEqual([spans.length, fetchImpl.calls.length, r.exitCode, r.text.split('\n')[0].includes(`ranges ${spans[0][1] - 1}-${spans[1][0] + 1}`)], [2, 2, 0, true]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('a chunk answer naming a line from another chunk is out of range', async () => {
  const lines = Array.from({ length: 300 }, () => 'y'.repeat(999));
  const spans = R.chunk(lines, 50000);
  assert.throws(() => R.checkAnswer(answer([{ start: spans[1][0], end: spans[1][0] }]), spans[0]), /outside the lines sent/);
});

test('a file needing more than MAX_CHUNKS calls is refused before any call', async () => {
  const dir = tmp();
  try {
    const per = R.CHUNK_EST_TOKENS * 2.5;
    fs.writeFileSync(path.join(dir, 'huge.txt'), Array.from({ length: Math.ceil((R.MAX_CHUNKS + 1) * per / 1000) }, () => 'z'.repeat(999)).join('\n'));
    const fetchImpl = fetchOf({ body: answer([]) });
    const r = await R.read({ path: 'huge.txt', question: 'q', root: dir, ledger: path.join(dir, 'u.jsonl'), env: ENV, credit: ON, fetchImpl });
    assert.deepStrictEqual([r.exitCode, /the cap is 4/.test(r.text), fetchImpl.calls.length], [2, true, 0]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('the tier flips above 100,000 prompt tokens, cache tokens counted in the prompt', () => {
  const at = R.price({ input_tokens: 100000, output_tokens: 0 });
  const over = R.price({ input_tokens: 90000, cache_read_input_tokens: 10001, output_tokens: 1000 });
  assert.deepStrictEqual([at.tier, at.usd, over.tier, over.usd], ['up-to-100K', 0.01, 'over-100K', (90000 * 0.50 + 10001 * 0.05 + 1000 * 2.50) / 1e6]);
});

test('an answer quoting more than MAX_QUOTED_LINES lines is an error', async () => {
  const dir = tmp();
  try {
    fs.writeFileSync(path.join(dir, 'long.txt'), Array.from({ length: 400 }, (_, i) => `line ${i + 1}`).join('\n'));
    const r = await R.read({ path: 'long.txt', question: 'q', root: dir, ledger: path.join(dir, 'u.jsonl'), env: ENV, credit: ON, fetchImpl: fetchOf({ body: answer([{ start: 1, end: 400 }]) }) });
    assert.deepStrictEqual([r.exitCode, /chose 400 lines, over the cap of 300/.test(r.text)], [1, true]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('an empty question is refused', async () => {
  const r = await run({ path: 'sample.txt', question: '  ', fetchImpl: fetchOf({ body: answer([]) }) });
  assert.strictEqual(r.exitCode, 2);
});

// ---- the API-credit switch, and the shared caller `ask` ----
const OFF = () => ({ on: false, why: 'api_credit_helpers is absent from ~/.consonance.json' });
/** An env that counts every touch of the key's variable (get, has, descriptor). */
function countingEnv(base) {
  const touches = { n: 0 };
  const hit = (p) => { if (p === R.KEY_VAR) touches.n++; };
  const env = new Proxy(base, {
    get(t, p) { hit(p); return t[p]; },
    has(t, p) { hit(p); return p in t; },
    getOwnPropertyDescriptor(t, p) { hit(p); return Object.getOwnPropertyDescriptor(t, p); },
  });
  return { env, touches };
}

test('with the switch off the reader says so, makes no call and never reads the key', async () => {
  const fetchImpl = fetchOf({ body: answer([]) });
  const { env, touches } = countingEnv({ [R.KEY_VAR]: KEY });
  const r = await run({ path: 'sample.txt', question: 'q', env, credit: OFF, fetchImpl });
  assert.deepStrictEqual([r.exitCode, r.text, fetchImpl.calls.length, touches.n, r.rows.length],
    [2, 'haiku-reader off: the API-credit switch is off in Settings; no call was made (api_credit_helpers is absent from ~/.consonance.json)', 0, 0, 0]);
});

test('the switch is read before the arguments: an empty question with the switch off still answers off', async () => {
  const r = await run({ question: '', credit: OFF, fetchImpl: fetchOf({ body: answer([]) }) });
  assert.match(r.text, /^haiku-reader off: /);
});

test('a switch that throws is off, and nothing is called', async () => {
  const fetchImpl = fetchOf({ body: answer([]) });
  const r = await run({ path: 'sample.txt', question: 'q', credit: () => { throw new Error('boom'); }, fetchImpl });
  assert.deepStrictEqual([r.exitCode, /^haiku-reader off: .*\(the switch could not be read\)$/.test(r.text), fetchImpl.calls.length], [2, true, 0]);
});

test('a private path with the switch off gets the private refusal, not the off answer, and never reads the key', async () => {
  const fetchImpl = fetchOf({ body: answer([]) });
  const { env, touches } = countingEnv({ [R.KEY_VAR]: KEY });
  const r = await run({ path: 'consonance/private/no-such.md', question: 'q', env, credit: OFF, fetchImpl });
  assert.deepStrictEqual([r.exitCode, r.text, fetchImpl.calls.length, touches.n, r.rows.length],
    [2, 'haiku-reader REFUSED: the path points into the private folder (the path is not echoed)', 0, 0, 0]);
});

test('a junction into the private folder with the switch off is refused by its real path, not answered off', async () => {
  const dir = tmp();
  try {
    fs.mkdirSync(path.join(dir, 'consonance', 'private'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'consonance', 'private', 'note.txt'), 'x\n');
    fs.symlinkSync(path.join(dir, 'consonance', 'private'), path.join(dir, 'door'), 'junction');
    const fetchImpl = fetchOf({ body: answer([]) });
    const r = await R.read({ path: 'door/note.txt', question: 'q', root: dir, ledger: path.join(dir, 'u.jsonl'), env: ENV, credit: OFF, fetchImpl });
    assert.deepStrictEqual([r.exitCode, r.text, fetchImpl.calls.length], [2, 'haiku-reader REFUSED: the path resolves into the private folder (the path is not echoed)', 0]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('the reader goes out at effort high and its ledger row says job read and effort high', async () => {
  const fetchImpl = fetchOf({ body: answer([{ start: 1, end: 1 }]) });
  const r = await run({ path: 'sample.txt', question: 'q', fetchImpl });
  assert.deepStrictEqual([fetchImpl.calls[0].body.output_config.effort, r.rows[0].job, r.rows[0].effort], ['high', 'read', 'high']);
});

async function askRun(opts) {
  const dir = tmp();
  const ledger = path.join(dir, 'usage.jsonl');
  try {
    const r = await R.ask({ job: 'trim', prompt: 'pick the lines', ledger, env: ENV, credit: ON, ...opts });
    const rows = fs.existsSync(ledger) ? fs.readFileSync(ledger, 'utf8').trim().split('\n').map((l) => JSON.parse(l)) : [];
    return { ...r, rows };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

test('ask with the switch off returns off, makes no call and never reads the key', async () => {
  const fetchImpl = fetchOf({ body: answer([]) });
  const { env, touches } = countingEnv({ [R.KEY_VAR]: KEY });
  const r = await askRun({ env, credit: OFF, fetchImpl });
  assert.deepStrictEqual([r.ok, r.kind, fetchImpl.calls.length, touches.n, r.rows.length], [false, 'off', 0, 0, 0]);
});

test('ask with the switch on and no key falls back, naming the job once, with no call and no row', async () => {
  const fetchImpl = fetchOf({ body: answer([]) });
  const r = await askRun({ env: {}, fetchImpl });
  assert.deepStrictEqual([r.ok, r.kind, r.text.match(/fallback/g).length, r.text.includes('the trim job does what it did before'), fetchImpl.calls.length, r.rows.length],
    [false, 'no-key', 1, true, 0, 0]);
});

test('ask returns the parsed answer and writes one row with the job, effort high and the price', async () => {
  const fetchImpl = fetchOf({ body: answer([{ start: 2, end: 3 }]) });
  const r = await askRun({ schema: { type: 'object' }, fetchImpl });
  assert.deepStrictEqual([r.ok, r.json, fetchImpl.calls[0].body.model, fetchImpl.calls[0].body.output_config.effort, r.rows.length, r.rows[0].job, r.rows[0].effort, r.rows[0].usd],
    [true, { ranges: [{ start: 2, end: 3 }] }, 'claude-haiku-5-5', 'high', 1, 'trim', 'high', (400 * 0.10 + 30 * 0.50) / 1e6]);
});

test('ask refuses a prompt over the 100K line by estimate, before any call', async () => {
  const fetchImpl = fetchOf({ body: answer([]) });
  const r = await askRun({ prompt: 'w'.repeat(R.TIER_THRESHOLD * 2.5 + 10), fetchImpl });
  assert.deepStrictEqual([r.kind, /over the 100000 line/.test(r.text), fetchImpl.calls.length], ['refused', true, 0]);
});

test('ask refuses a job name that is not a plain lower-case name', async () => {
  const fetchImpl = fetchOf({ body: answer([]) });
  const got = await Promise.all(['', 'Trim', 'a b', 'x'.repeat(41)].map((job) => askRun({ job, fetchImpl })));
  assert.deepStrictEqual([got.map((g) => g.kind), fetchImpl.calls.length], [['refused', 'refused', 'refused', 'refused'], 0]);
});

test('ask refuses a prompt carrying a credential shape, and sends nothing', async () => {
  const shaped = ['sk', 'ant', 'api03', 'b'.repeat(30)].join('-');
  const fetchImpl = fetchOf({ body: answer([]) });
  const r = await askRun({ prompt: `log line ${shaped}`, fetchImpl });
  assert.deepStrictEqual([r.kind, r.text.includes(shaped), fetchImpl.calls.length], ['refused', false, 0]);
});

test('ask turns an HTTP error into kind error with its row written, the key scrubbed', async () => {
  const r = await askRun({ fetchImpl: fetchOf({ status: 401, body: `bad key ${KEY}` }) });
  assert.deepStrictEqual([r.ok, r.kind, r.text.includes(KEY), r.rows.length, r.rows[0].status, r.rows[0].job], [false, 'error', false, 1, 401, 'trim']);
});
