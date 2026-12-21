'use strict';
// credit-switch.js: the home folder and the file read are stubbed; no test reads or writes the real ~/.consonance.json.
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { creditSwitch } = require('./credit-switch.js');

const HOME = path.join('X:', 'home');
function withFile(text) {
  const reads = [];
  const readFile = (p) => { reads.push(p); return text; };
  return { reads, readFile, homedir: () => HOME };
}
function failing(code) {
  return { homedir: () => HOME, readFile: () => { const e = new Error(`${code}: X:\\home\\.consonance.json`); e.code = code; throw e; } };
}

test('a JSON true turns the switch on, read from <home>/.consonance.json', () => {
  const s = withFile('{"data_dir":"D:/d","api_credit_helpers":true}');
  assert.deepStrictEqual([creditSwitch(s).on, s.reads], [true, [path.join(HOME, '.consonance.json')]]);
});

test('a JSON false is off and says it is false', () => {
  assert.deepStrictEqual(creditSwitch(withFile('{"api_credit_helpers":false}')), { on: false, why: 'api_credit_helpers is false in ~/.consonance.json' });
});

test('an absent key is off and says it is absent', () => {
  assert.deepStrictEqual(creditSwitch(withFile('{"run_preset":"turbo"}')), { on: false, why: 'api_credit_helpers is absent from ~/.consonance.json' });
});

test('a truthy value that is not a JSON true is off, naming its type', () => {
  const got = ['"true"', '1', '{}', 'null'].map((v) => creditSwitch(withFile(`{"api_credit_helpers":${v}}`)));
  assert.deepStrictEqual(got.map((g) => [g.on, g.why.replace('api_credit_helpers in ~/.consonance.json is ', '')]),
    [[false, 'a string, not a JSON true'], [false, 'a number, not a JSON true'], [false, 'a object, not a JSON true'], [false, 'null, not a JSON true']]);
});

test('a missing file is off and says the file does not exist', () => {
  assert.deepStrictEqual(creditSwitch(failing('ENOENT')), { on: false, why: '~/.consonance.json does not exist' });
});

test('an unreadable file is off, naming the error code and not the home path', () => {
  const s = creditSwitch(failing('EACCES'));
  assert.deepStrictEqual([s.on, s.why, s.why.includes('home')], [false, '~/.consonance.json could not be read (EACCES)', false]);
});

test('a file that is not JSON, or JSON that is not an object, is off', () => {
  const got = ['{not json', '[true]', 'true', ''].map((t) => creditSwitch(withFile(t)));
  assert.deepStrictEqual(got.map((g) => [g.on, g.why]), [
    [false, '~/.consonance.json is not valid JSON'], [false, '~/.consonance.json is not a JSON object'],
    [false, '~/.consonance.json is not a JSON object'], [false, '~/.consonance.json is not valid JSON']]);
});

test('a byte-order mark before the JSON is accepted, as the app writes UTF-8 either way', () => {
  assert.strictEqual(creditSwitch(withFile('\uFEFF{"api_credit_helpers":true}')).on, true);
});

test('a home folder that cannot be found is off', () => {
  const s = creditSwitch({ homedir: () => { throw Object.assign(new Error('no home'), { code: 'ENOENT' }); }, readFile: () => '{}' });
  assert.deepStrictEqual(s, { on: false, why: 'the home folder could not be found (ENOENT)' });
});
