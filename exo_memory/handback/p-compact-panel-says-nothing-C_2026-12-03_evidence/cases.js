const vm = require('vm'), fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
function run(seats) {
  let html = ''; const body = { set innerHTML(v) { html = v; }, get innerHTML() { return html; }, querySelector: () => ({}) };
  let clickFn; const btn = { addEventListener: (_, f) => { clickFn = f; } };
  const root = { hidden: true, querySelector: () => body };
  const ctx = { document: { getElementById: (id) => (id === 'close-small' ? root : btn), addEventListener() {} },
    escapeHtml: (s) => String(s), window: { __TAURI__: { event: { listen() {} } } },
    inv: async (c) => (c === 'close_small_plan' ? { warmMin: 50, big: 300000, seats } : null), setInterval, clearInterval };
  vm.runInNewContext(src, ctx);
  return clickFn().then(() => (html.match(/cs-summary-line[^>]*><b>([^<]*)/) || [])[1] + ' | buttons: ' + (html.match(/<button[^>]*>[^<]*/g) || []).map((b) => b.replace(/<[^>]*>/, '')).join(', '));
}
const s = (name, context, action, note) => ({ name, ageMin: 5, context, action, reason: action === 'cut' ? 'warm' : 'x', note });
(async () => {
  console.log(await run([s('A', 100000, 'skip')]));
  console.log(await run([s('main', 662000, 'cut'), s('A', 100000, 'skip')]));
  console.log(await run([s('main', 662000, 'cut'), s('O', 935000, 'skip', 'not cut now; cut before its next dispatch'), s('librarian', 400000, 'skip', 'stays large until woken')]));
  console.log(await run([s('B', 500000, 'cut'), s('main', 662000, 'cut'), s('X', null, 'skip')]));
})();
