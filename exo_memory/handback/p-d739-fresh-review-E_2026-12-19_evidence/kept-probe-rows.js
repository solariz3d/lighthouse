// E's rows (D739 fresh-review): the builder's respawn, as main.rs retire_respawn sends it: NO pane-respawning, only pane-reopened.
async function builderFresh(pane, app, id, start, { lateWord = false } = {}) {
  app.paneOutput(pane.p, oldSession);
  await parsed(pane.p.term);
  app.paneOutput(pane.p, start + 'the new session');
  await parsed(pane.p.term);
  if (lateWord) app.waitPasses();
  app.onPaneReopened({ pane: id, resume: false });
  await parsed(pane.p.term);
  return bufferText(pane.p.term);
}
const kept = (text) => text.indexOf('the last reply: D739') >= 0;
t('CONTROL housed seat, late word: kept', async () => { const pane = realPane('librarian'); const app = load(pane, 'LIB'); assertKeptInOrder(await freshAfterHandOff(pane, app, 'LIB', conptyStart(10), { lateWord: true })); });
t('builder fresh start, prompt word: last reply kept', async () => { const pane = realPane('committee'); const app = load(pane, 'B'); assert.ok(kept(await builderFresh(pane, app, 'B', conptyStart(10)))); });
t('builder fresh start, late word: last reply kept', async () => { const pane = realPane('committee'); const app = load(pane, 'B'); assert.ok(kept(await builderFresh(pane, app, 'B', conptyStart(10), { lateWord: true })), 'LOST'); });
t('builder fresh start, bare start: last reply kept', async () => { const pane = realPane('committee'); const app = load(pane, 'B'); assert.ok(kept(await builderFresh(pane, app, 'B', bareStart(10))), 'LOST'); });
