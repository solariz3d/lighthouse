'use strict';
/* credit-switch.js — the API-credit switch, read from the tools' side.
 *
 *   const { creditSwitch } = require('./credit-switch.js');
 *   const { on, why } = creditSwitch();
 *
 * THE KEY is `api_credit_helpers` in ~/.consonance.json, written by the Settings tab. Only a JSON `true` is ON. Absent,
 * `false`, any other type, a missing file, an unreadable file, a file that is not JSON or not a JSON object: OFF. This is
 * main.rs's own rule for the key (Config's `api_credit_helpers` and its `matches!(.., Some(Value::Bool(true)))` read in
 * parse_config), so the app and the tools cannot disagree about a value. OFF is the safe side: with it off nothing calls the API.
 *
 * `why` always says which case it was, so an OFF the user did not expect can be traced. It names the file as
 * `~/.consonance.json` and a read failure by its error code only, so no home path is printed.
 *
 * `homedir` and `readFile` are the seams the tests stub; this module writes nothing.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const SWITCH_KEY = 'api_credit_helpers';
const FILE_LABEL = '~/.consonance.json';

function creditSwitch({ homedir = os.homedir, readFile = (p) => fs.readFileSync(p, 'utf8') } = {}) {
  let home;
  try { home = homedir(); } catch (e) { return { on: false, why: `the home folder could not be found (${e && e.code ? e.code : 'error'})` }; }
  if (typeof home !== 'string' || !home) return { on: false, why: 'the home folder could not be found' };
  let raw;
  try { raw = readFile(path.join(home, '.consonance.json')); } catch (e) {
    if (e && e.code === 'ENOENT') return { on: false, why: `${FILE_LABEL} does not exist` };
    return { on: false, why: `${FILE_LABEL} could not be read (${e && e.code ? e.code : 'error'})` };
  }
  let cfg;
  try { cfg = JSON.parse(String(raw).replace(/^\uFEFF/, '')); } catch (_) { return { on: false, why: `${FILE_LABEL} is not valid JSON` }; }
  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) return { on: false, why: `${FILE_LABEL} is not a JSON object` };
  if (!Object.prototype.hasOwnProperty.call(cfg, SWITCH_KEY)) return { on: false, why: `${SWITCH_KEY} is absent from ${FILE_LABEL}` };
  const v = cfg[SWITCH_KEY];
  if (v === true) return { on: true, why: `${SWITCH_KEY} is true in ${FILE_LABEL}` };
  if (v === false) return { on: false, why: `${SWITCH_KEY} is false in ${FILE_LABEL}` };
  return { on: false, why: `${SWITCH_KEY} in ${FILE_LABEL} is ${v === null ? 'null' : `a ${typeof v}`}, not a JSON true` };
}

module.exports = { creditSwitch, SWITCH_KEY };
