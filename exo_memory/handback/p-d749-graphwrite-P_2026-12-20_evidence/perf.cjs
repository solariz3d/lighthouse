// usage: node perf.cjs <gate.js> <registry dir> — time decide() on large commands against the real registry (30 rows)
const G = require(require('path').resolve(process.argv[2]));
const reg = G.readRegistry(process.argv[3]);
const body = Array.from({ length: 4000 }, (_, i) => `line ${i}: see exo_memory/loop/graph_D749.json and $x > y; it's "quoted" \`tick\``).join('\n');
const cases = {
  'heredoc 4000 lines': `cat > notes.md <<'EOF'\n${body}\nEOF\nnode notes.js`,
  'bash heredoc 4000 lines': `bash <<'EOF'\n${body.replace(/`/g, '')}\nEOF`,
  '2000 clauses': Array.from({ length: 2000 }, (_, i) => `cat exo_memory/loop/graph_D749.json > /tmp/o${i}.json`).join('; '),
};
for (const [name, cmd] of Object.entries(cases)) {
  const t0 = process.hrtime.bigint();
  const d = G.decide({ tool_name: 'Bash', tool_input: { command: cmd }, session_id: 's' }, reg, {});
  console.log(name, (cmd.length / 1024).toFixed(0) + ' KB', d.decision, Number(process.hrtime.bigint() - t0) / 1e6 + ' ms');
}
