// node quick.js <plan.json> <stop HH:MM>   made from learn.js by mkquick.cjs: plan.lessons {name: {option: value}} beside each other, same seeds; one gear rule.
// node learn.js <plan.json> <stop HH:MM>   practice runs two at a time, 7 threads each, and their exam. Takes up where it stopped; <tag>.txt says all, <tag>.json holds every figure.
// plan: {tag, exe: folder with practise.exe and laps5.exe, roads: the car list, parents: [..], gears: [..], seeds: [..], extra: {option: value}, side: how many runs at once (2), threads: for each (7)}
// Every run is judged in the gears it learned with. CHOICE: all four versions of a run and the parent, 384 cars. FRESH: the best of each run and the parents, 768 cars, the same starts for all, none used to choose.
const fs = require('fs'), os = require('os'), { spawn, execFileSync } = require('child_process')
const O = 'C:/consonance-scratch/c-l421-out/', V = O + 'versions/', L = O + 'learn/', P = 'C:/consonance-scratch/c-l420/driver/brain/page/page.txt'
const plan = JSON.parse(fs.readFileSync(process.argv[2])), m = /^(\d\d):(\d\d)$/.exec(process.argv[3] || ''); if (!m) throw new Error('HH:MM')
const STOP = new Date().setHours(+m[1], +m[2], 0, 0), KEPT = ['2', '3', '4', 'end'], MILLIONS = plan.millions || 6
for (const k of ['tag', 'exe', 'roads', 'parents', 'gears', 'seeds', 'lessons']) if (!plan[k]) throw new Error('the plan has no ' + k)
const EXE = L + plan.exe + '/exe/', LIST = `${L}${plan.tag}_list.txt`, r = fs.readFileSync(plan.roads, 'utf8').split(/\r?\n/); if (!r[1].startsWith('thunderhead')) throw new Error('the list begins otherwise'); fs.writeFileSync(LIST, r[0] + '\n' + r[1] + '\n')
const base = { teacher: 'C:/consonance-scratch/b-l421-out/versions/both1-best', ways: O + 'ways_th_o.txt,' + O + 'ways_g.txt', button: 'ways', stick_chance: 0.02, kept: 'sakura_speedway', springs: 1, grip: 'own', places: 16, cars: 20, batch: 16, threads: plan.threads || 7, millions: MILLIONS, judge: 0.05, chance: 1, lost: 558, pull: 0.3, floor: 0.3, pull_button: 1, fade: 0.001, flat: 1, to_flat: 0.5, calm: 2,
  slides: 0.5, swing: 1, spread: 1, again: 0.5, slower: 0.5, stand: 0.03, brake: 600, begins: O + 'begins_long.txt', begins_share: 0.6, feed: 'OWN', blind: 8, aside: 'acs.exe', ...plan.extra }
const say = s => { const t = new Date().toTimeString().slice(0, 8) + ' ' + s; console.log(t); fs.appendFileSync(`${L}${plan.tag}.txt`, t + '\n') }, rest = s => new Promise(k => setTimeout(k, s * 1e3)), free = () => os.freemem() / 2 ** 30
const game = () => /acs\.exe/i.test(execFileSync('tasklist', ['/FI', 'IMAGENAME eq acs.exe'], { windowsHide: true }).toString())
const mid = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN }
function read(into, v) {
  const b = JSON.parse(fs.readFileSync(`${L}judged/${into}/judge/${v}.json`)), q = x => b[Object.keys(b).find(n => n.startsWith(x + ' thunder'))], h = q('H'), g = q('G'), all = [...h, ...g], T = p => p.flatMap(c => c.times), S = (p, i) => p.reduce((x, c) => x + c.s[i], 0), cars = all.reduce((x, c) => x + c.cars, 0), falls = {}
  all.flatMap(c => c.falls).forEach(r => { const k = Math.floor(r / 100) * 100; falls[k] = (falls[k] || 0) + 1 })
  return { v, cars, laps: +(T(all).length / cars * 192).toFixed(1), spawn: mid(T(h)), grid: mid(T(g)), s: +((mid(T(h)) + mid(T(g))) / 2).toFixed(2), button: [S(h, 2) / S(h, 0) * 100, S(g, 2) / S(g, 0) * 100].map(x => +x.toFixed(0)), part: +(S(all, 4) / S(all, 0) * 100).toFixed(0), falls: Object.entries(falls).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x.join(':')).join(' ') }
}
const line = r => `${r.v} laps ${r.laps} of 192 (${r.cars} cars), ${r.s} s (spawn ${r.spawn.toFixed(1)}, grid ${r.grid.toFixed(1)}), button ${r.button.join('/')} %, part gas ${r.part} %, falls ${r.falls}`
const exam = (into, gears, seed0, quarters, vs) => new Promise((ok, no) => {
  into = plan.tag + '/' + into + '_' + gears; let s = ''
  const c = spawn(process.execPath, [L + 'exam_l.js', ...vs], { env: { ...process.env, EXE: EXE + 'laps5.exe', LIST, GEARS: gears, SEED0: String(seed0), INTO: into, SHARE: '0.35', ONLY: 'H:thunder,G:thunder', QUARTERS: String(quarters), JOBS: '14' }, windowsHide: true })
  c.stdout.on('data', d => s += d); c.stderr.on('data', d => s += d); c.on('close', x => x === 0 ? ok(vs.map(v => read(into, v))) : no(new Error(`exam ${into}: exit ${x} ${s.slice(-400)}`)))
})
let quiet = 0; const still = () => { if (game()) { quiet = 0; return false } quiet = quiet || Date.now(); return Date.now() - quiet > 45e3 }
let gate = Promise.resolve()
const room = need => { const g = gate.then(async () => { let n = 0; while (!still() || free() < need) { if (Date.now() > STOP) return false; if (n++ % 60 === 0) say(`waits: ${free().toFixed(1)} GB free${game() ? ', the game is open' : ''}`); await rest(2) } return true }); gate = g.then(x => x ? rest(8) : 0); return g }
async function practise(name, from, gears, seed, lesson) {
  const stop = `${L}STOP_${name}`; if (fs.existsSync(`${V}${name}-end/weights.txt`)) return true
  for (;;) {
    if (!await room(9.5)) return false; fs.rmSync(stop, { force: true }); const f = fs.openSync(`${V}${name}.log`, 'a'), o = { from: V + from, ...base, ...lesson, seed, stop }
    const c = spawn(EXE + 'practise.exe', [plan.roads, P, V.slice(0, -1), name, ...Object.entries(o).flatMap(([a, b]) => ['--' + a, String(b)])], { stdio: ['ignore', f, f], env: { ...process.env, GEARS: gears }, windowsHide: true }); try { os.setPriority(c.pid, os.constants.priority.PRIORITY_BELOW_NORMAL) } catch {}
    const w = setInterval(() => { if (fs.existsSync(stop)) return; if (Date.now() > STOP) fs.writeFileSync(stop, 'clock\n'); else if (free() < 8) { say(`${name}: ${free().toFixed(1)} GB free, stops and goes on`); fs.writeFileSync(stop, 'memory\n') } }, 1000)
    const x = await new Promise(k => c.on('close', k)); clearInterval(w); fs.closeSync(f); if (x === 0) return true; if (x !== 3) throw new Error(`${name}: exit ${x}`); if (Date.now() > STOP) return false
  }
}
;(async () => {
  const all = { plan, start: {}, runs: [] }, save = () => { const F = `${L}${plan.tag}.json`; fs.writeFileSync(F + '.new', JSON.stringify(all, null, 1)); fs.renameSync(F + '.new', F) }
  say(`begins: ${JSON.stringify({ ...plan })}`); if (!await room(9)) throw new Error('no room before the stop')
  for (const g of plan.judge_gears || plan.gears) { all.start[g] = await exam('fresh', g, 7000000, 16, plan.parents); all.start[g].forEach(x => say(`START in ${g}: ${line(x)}`)); save() }
  const jobs = plan.seeds.flatMap(seed => plan.parents.flatMap((p, i) => Object.keys(plan.lessons).map(w => ({ name: `${plan.tag}_${w}${i}_${seed}`, from: p, gears: plan.gears[0], lesson: w, seed: seed * 10 + i })))); let i = 0
  const went = await Promise.allSettled(Array.from({ length: plan.side || 2 }, async () => { while (i < jobs.length && Date.now() < STOP) { const j = jobs[i++], t = Date.now(); if (!await practise(j.name, j.from, j.gears, j.seed, plan.lessons[j.lesson])) { say(`${j.name}: stopped by the clock, not counted`); continue } j.done = true; say(`${j.name}: practised from ${j.from}, lesson ${j.lesson}, ${((Date.now() - t) / 6e4).toFixed(1)} min`) } }))
  went.filter(x => x.status === 'rejected').forEach(x => say('FAILED ' + x.reason))
  const done = jobs.filter(j => j.done); if (!await room(9)) throw new Error('no room for the exam')
  for (const g of plan.gears) { const D = done.filter(j => j.gears === g); if (!D.length) continue
    const c = await exam('choice', g, 8000000, 8, [...plan.parents, ...D.flatMap(j => KEPT.map(k => `${j.name}-${k}`))]), of = v => c.find(x => x.v === v)
    plan.parents.forEach(p => say(`CHOICE in ${g}, parent: ${line(of(p))}`))
    for (const j of D) { const h = of(j.from), vs = KEPT.map(k => of(`${j.name}-${k}`)), worth = n => (h.s - n.s) + (n.laps - h.laps) / (n.laps >= h.laps ? 20 : 8); vs.forEach(x => say(`  ${line(x)}`)); j.parent = h; j.choice = vs; j.mean = { laps: vs.reduce((a, x) => a + x.laps - h.laps, 0) / 4, s: vs.reduce((a, x) => a + x.s - h.s, 0) / 4 }; j.best = [...vs].sort((a, b) => worth(b) - worth(a))[0].v; say(`RUN ${j.name} (${g}, from ${j.from}): the mean of its four ${j.mean.laps.toFixed(1)} laps, ${j.mean.s.toFixed(2)} s beside its parent; best ${j.best}`) }
    const f = await exam('fresh', g, 7000000, 16, D.map(j => j.best)); D.forEach((j, k) => { j.fresh = f[k]; say(`FRESH in ${g}: ${line(f[k])}`) }); all.runs.push(...D); save() }
  say('over'); process.exitCode = done.length === jobs.length ? 0 : 1
})().catch(e => { say('FAILED ' + e); process.exit(1) })
