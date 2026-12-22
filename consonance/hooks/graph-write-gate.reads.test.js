'use strict';
// graph-write-gate.js: reads that must pass (a comment beside them, a temp folder of the command's own), each with the writes nearest to it
// that must not. Run: node --test consonance/hooks/graph-write-gate.reads.test.js
const test = require('node:test');
const assert = require('node:assert');
const G = require('./graph-write-gate.js');

const REG = { rows: [{ lap: 'L9', path: 'exo_memory/loop/graph_l9.json', digest: 'abc' }], bad: 0 };
const F = 'exo_memory/loop/graph_L9.json';
const says = (command, tool = 'Bash') => G.decide({ tool_name: tool, tool_input: { command }, session_id: 's' }, REG, { CONSONANCE_PANE: 'p' }).decision;
const all = (want, rows) => { for (const [c, tool] of rows) assert.strictEqual(says(c, tool), want, `${tool || 'Bash'}: ${JSON.stringify(c)}`); };

test('a comment beside a read is not a command, in both shells', () => all('allow', [
  [`# which pane is next -> graph_L9.json\ncat ${F}`],
  [`cat ${F} # not > graph_L9.json`],
  [`cat ${F}; # rm graph_L9.json; tee graph_L9.json\nls`],
  [`# it's a read -> graph_L9.json\ncat ${F}`],
  [`# lap -> graph_L9.json\nGet-Content ${F}`, 'PowerShell'],
  [`Get-Content ${F} # don't Set-Content; echo > graph_L9.json`, 'PowerShell'],
]));

test('a # that starts no comment hides no write after it', () => all('deny', [
  [`echo "# note" > ${F}`],
  [`echo '# note' > ${F}`],
  [`echo a#b > ${F}`],
  [`echo a\\ #b > ${F}`],
  [`echo \\# > ${F}`],
  [`echo $# > ${F}`],
  [`echo ${'${#x}'} > ${F}`],
  [`echo ${'${x/ #a/b}'} > ${F}`],
  [`echo } ${'${x/ #a/b}'} > ${F}`],
  [`echo \`ls # x\` > ${F}`],
  [`echo $'it\\' # ' > ${F}`.replace("# ' >", '# >')],
  [`echo "# note" | Set-Content ${F}`, 'PowerShell'],
  [`echo \u2018a # b\u2019 > ${F}`, 'PowerShell'],
  [`echo a\u00a0#b > ${F}`],
  [`cmd --% /c echo a # > ${F}`, 'PowerShell'],
  [`echo a\`  #b > ${F}`.replace('`  #', '` #'), 'PowerShell'],
]));

test('a comment ends with its line, and what is before or under it is still read', () => all('deny', [
  [`# a note\necho {} > ${F}`],
  [`# a note \\\necho {} > ${F}`],
  [`echo {} > ${F} # a note`],
  [`cat notes.md # a note\r\nrm ${F}`],
  [`bash -c "# a note\nrm ${F}"`],
  [`cat > x.md <<EOF # a note\n# it's text\nEOF\nrm ${F}`],
  [`cat > x.md <<\\EOF\n# don't\nit's text\nEOF\nrm ${F}`],
  [`# a note\nSet-Content ${F} '{}'`, 'PowerShell'],
  [`@'\n# don't\nit's text\n'@ | Out-File x.md\nSet-Content ${F} '{}'`, 'PowerShell'],
]));

test('a read beside the removal of the command\'s own temp folder is not refused', () => all('allow', [
  [`T=$(mktemp -d); node tools/x.js ${F} > "$T/out"; rm -rf "$T"`],
  [`T="$(mktemp -d)" && cp ${F} "$T/g.json" && node x.js "$T/g.json"; rm -rf ${'${T}'}`],
  [`cd /w\nT=$(mktemp)\ncat ${F} > $T\nrm -f $T`],
]));

test('a temp variable that could hold anything else is still refused', () => all('deny', [
  [`T=$(mktemp -d); T=exo_memory/loop; cat ${F}; rm -rf "$T"`],
  [`T=$(mktemp -d); T=$(cat list); cat ${F}; rm -rf "$T"`],
  [`T=$(mktemp -d); read T < list; cat ${F}; rm -rf "$T"`],
  [`T=$(mktemp -d); T+=/../x; cat ${F}; rm -rf "$T"`],
  [`T=$(mktemp -d); for T in a b; do ls; done; cat ${F}; rm -rf "$T"`],
  [`T=$(mktemp -d); . ./env.sh; cat ${F}; rm -rf "$T"`],
  [`T=$(mktemp -d); eval "$X"; cat ${F}; rm -rf "$T"`],
  [`test -n "$T" || T=$(mktemp -d); cat ${F}; rm -rf "$T"`],
  [`mktemp() { echo exo_memory/loop; }; T=$(mktemp); cat ${F}; rm -rf "$T"`],
  [`function mktemp { echo exo_memory/loop; }; T=$(mktemp); cat ${F}; rm -rf "$T"`],
  [`T=$(mktemp -d); cat ${F}; rm -rf "$T/.."`],
  [`T=$(mktemp -d); cat ${F}; rm -rf "$T/$X"`],
  [`T=$(mktemp -d); cat ${F}; rm -rf "$T" "$U"`],
  [`T=$(mktemp -d); rm -rf "$T" ${F}`],
  [`T=$(mktemp -d); cp $T/g.json ${F}`],
  [`T=$(cat list); cat ${F}; rm -rf "$T"`],
  [`T=$(mktemp -d; echo x); cat ${F}; rm -rf "$T"`],
]));
