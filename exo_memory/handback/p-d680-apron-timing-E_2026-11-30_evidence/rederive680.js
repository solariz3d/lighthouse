// rederive680.js (pane E, D680): the corrected row 2 and row 3 measures, from each open's RAW record (open680.js's posts and answers by id), written as
// opens-corrected.jsonl in opens.jsonl's shape (only `derived` replaced), so analyse680opens.js reads it unchanged. Registered mid-S1, before any scoring
// (the amendment in p-d680-apron-timing-E_2026-11-30.md): round 1 showed the EMPTY start document gets an edge job of its own when the page's set comes first.
//   right edge      the first answer to a DRESSED edge job WITH chunks (n > 0): the restored track's edge, from the click and from navigation
//   track jobs      edge jobs whose answer has chunks, plus any undressed job posted after the track's first update (roadAt) that never answered
//   fired (row 3)   a track job posted without the set
//   empty jobs      edge jobs answered with 0 chunks (the empty start document), with their answer times
// usage: node rederive680.js <session dir>
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const rows = fs.readFileSync(path.join(dir, 'opens.jsonl'), 'utf8').trim().split(/\r?\n/).map((l) => JSON.parse(l));
const out = [];
for (const r of rows) {
  const f = path.join(dir, 'opens', `open-${String(r.k).padStart(2, '0')}-${r.label}-${r.track}.json`);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  const posts = j.edgePosts || [], ans = new Map((j.answers || []).filter((a) => /edgeworker/.test(a.url || '')).map((a) => [a.id, a]));
  const withChunks = posts.filter((p) => ans.has(p.id) && ans.get(p.id).n > 0);
  const lateUnanswered = posts.filter((p) => !ans.has(p.id) && j.roadAt !== null && p.at >= j.roadAt - 1000);
  const track = [...withChunks, ...lateUnanswered].sort((a, b) => a.at - b.at);
  const empty = posts.filter((p) => ans.has(p.id) && ans.get(p.id).n === 0);
  const right = withChunks.find((p) => p.textures), a = right ? ans.get(right.id) : null;
  const c = j.clickAt;
  const d = {
    roadFromClick: j.roadAt !== null ? Math.round(j.roadAt - c) : null,
    dressedAnswerFromClick: a ? Math.round(a.at - c) : null,
    dressedAnswerFromNav: a ? Math.round(a.at) : null,
    drawnFromClick: j.drawnAt !== null && j.drawnAt !== undefined ? Math.round(j.drawnAt - c) : null,
    jobMs: a ? a.ms : null,
    jobs: track.length,
    undressedPosts: track.filter((p) => !p.textures).length,
    firstPostFromClick: track.length ? Math.round(track[0].at - c) : null,
    firstPostDressed: track.length ? track[0].textures : null,
    allEdgeJobs: posts.length,
    emptyJobs: empty.map((p) => ({ dressed: p.textures, postedFromClick: Math.round(p.at - c), answeredMs: Math.round(ans.get(p.id).at - p.at) })),
    controlFirstUndressed: posts.length ? posts[0].textures === false : null,   // 37ddc15's control: its very first edge job (any document) goes undressed, as built
    texFirstAt: j.tex && j.tex.length ? Math.round(j.tex[0]) : null,
    undersideTris: a ? (a.tris.UNDERSKIN_ || 0) : null,
  };
  out.push({ ...r, derived: d });
}
fs.writeFileSync(path.join(dir, 'opens-corrected.jsonl'), out.map((x) => JSON.stringify(x)).join('\n') + '\n');
for (const x of out) console.log(`${x.k} ${x.label} ${x.track}: edge ${x.derived.dressedAnswerFromClick} ms from the click (job ${x.derived.jobMs} ms, underside ${x.derived.undersideTris}); track jobs ${x.derived.jobs} (${x.derived.undressedPosts} undressed); all edge jobs ${x.derived.allEdgeJobs}; empty ${JSON.stringify(x.derived.emptyJobs)}; road ${x.derived.roadFromClick}`);
