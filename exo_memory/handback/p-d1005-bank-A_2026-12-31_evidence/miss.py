# miss.py : over all drives, the push across the car had less what the practice car's sums say, towards the turn's inside (+ = the game holds more), by what might explain it
import numpy as np, glob, sys, os
K = np.array([4*5-k*(k+1) if k >= 0 else 4*5-(-k)*(-k-1) for k in range(-4, 4)], float); K = np.array([(20-k*(k+1)) for k in range(-4, 4)], float); K /= K.sum()
def sm(x): return np.convolve(np.convolve(x, K, 'same'), K[::-1], 'same')      # the slope of a fitted line, twice: what the way's turning went through
GR = np.array([0,5,2000,1.901,4000,1.779,6000,1.681,8000,1.595,10000,1.52,12000,1.456,14000,1.402,16000,1.358,18000,1.322,20000,1.292,22000,1.269,24000,1.25,26000,1.235]).reshape(-1, 2)
def load(name):
    f = 'read/%s.tsv' % name; h = open(f).readline().strip().split('\t'); a = np.loadtxt(f, skiprows=1, delimiter='\t'); return {k: a[:, i] for i, k in enumerate(h)}
def unevenness(d):      # what four unlike loads hold against four alike, by the tyre's own table
    l = np.stack([d['l%d' % i] for i in range(4)])*850; g = lambda x: np.interp(x, GR[1:, 0], GR[1:, 1]); m = l.mean(0); return (l*g(l)).sum(0)/np.maximum(4*m*g(m), 1)
D = [l.split() for l in open('drives.txt')]
def rows(names):
    R = []
    for n, tr in names:
        d = load(n); dt = np.diff(d['t'], append=d['t'][-1]+1); ok = np.ones(len(dt), bool); br = np.where(dt > .03)[0]
        for b in br: ok[max(0, b-10):b+11] = False
        ok[:10] = ok[-10:] = False; s = np.sign(d['nose']); o = {k: v for k, v in d.items()}; o['pg'] = sm(d['file_g']); o['pr'] = sm(d['file_r']); o['L'] = sm(d['load']); o['dL'] = np.gradient(o['L'], .012); o['un'] = sm(unevenness(d)*d['file_g'])-o['pg']; o['road_s'] = sm(d['road'])
        o['hopd'] = d['hop']; jolt = np.abs(d['onward']-d['along_g']) > 9; o['jolt'] = np.convolve(jolt, np.ones(17), 'same') > 0; o['name'] = np.array([n]*len(s)); o['track'] = np.array([tr[:5]]*len(s))
        ok &= (d['v'] > 40) & (d['flight'] == 0) & (np.abs(d['nose']) > .05); R.append({k: v[ok] for k, v in o.items()})
    return {k: np.concatenate([r[k] for r in R]) for k in R[0]}
if __name__ == '__main__':
    R = rows(D); s = np.sign(R['nose']); e = (R['across']-R['pg'])*s; er = (R['across']-R['pr'])*s; q = ~R['jolt']; print('rows', len(s), 'without jolts', q.sum())
    print('miss with the game\'s load, toward the nose\'s side: middle %.2f, size %.2f | with the road\'s press as load %.2f, %.2f' % (np.median(e[q]), np.sqrt(np.mean(e[q]**2)), np.median(er[q]), np.sqrt(np.mean(er[q]**2))))
    def by(nm, x, c, m=q):
        print(nm + ': ' + '  '.join('%g..%g %+.1f (%d)' % (a, b, np.median(e[m & (x >= a) & (x < b)]), (m & (x >= a) & (x < b)).sum()) for a, b in zip(c, c[1:]) if (m & (x >= a) & (x < b)).sum() > 60))
    for t in ('thund', 'sakur', 'eagle', 'centr'):
        m = q & (R['track'] == t); print('==', t, 'n %d middle %+.2f size %.2f' % (m.sum(), np.median(e[m]), np.sqrt(np.mean(e[m]**2)))); by(' load', R['L'], [0, 10, 20, 40, 60, 80, 100, 120, 140, 180], m); by(' load grows, per s', R['dL'], [-2000, -600, -300, -100, 100, 300, 600, 2000], m)
        by(' nose', abs(R['nose'])*57.3, [3, 8, 15, 20, 25, 30, 45, 90], m); by(' bank, side*sgn', R['side']*s, [-10, -6, -3, 0, 3, 6, 10], m); by(' way/side', R['way']*s, [-.5, -.2, -.1, -.03, .03, .1, .2, .5], m)
    X = np.stack([np.ones(len(s)), R['L']/50, R['dL']/500, R['un']*s, R['side']*s/5, R['way']*s*10, abs(R['nose'])*2, R['warp']*s*R['v']**2/10, R['pg']*s/50], 1); w = q; b, *_ = np.linalg.lstsq(X[w], e[w], rcond=None); p = X@b
    print('a straight sum of: 1, load/50, grows/500, uneven, side/5, way*10, nose*2, warp, push/50\n ', np.round(b, 2), 'size before %.2f after %.2f' % (np.std(e[w]), np.std((e-p)[w])))
    for i in range(1, X.shape[1]): b1 = np.linalg.lstsq(X[w][:, [0, i]], e[w], rcond=None)[0]; print('  alone', i, '%.2f' % np.std(e[w]-X[w][:, [0, i]]@b1), 'by', round(b1[1], 2))
