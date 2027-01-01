# jumps.py <out.npz> : every jump over a road's gap in the game's own recordings (run folders, our older drivers) and in his: place in the road's frame at the lip and at the landing,
# the nose's direction, the wheels' loads where they are written. Picks run folders by the track in the head, reads only rows near the gap. Three at a time.
import sys, os, glob, math, numpy as np
from multiprocessing import Pool
ROADS = 'Z:/consonance/a-d1002/ground/road/t180_one_%s_road.txt'
TR = {'thunderhead_raceway': 'thunderhead_raceway__no_dogbowls', 'sakura_speedway': 'sakura_speedway', 'ohyeah2389_t180testtrack': 'ohyeah2389_t180testtrack', 'coast': 'coast'}
def road(id):
    o = {}; S = []
    for l in open(ROADS % id):
        if '=' in l: k, v = l.rstrip('\n').split('=', 1); o[k] = v
        elif ',' in l: S.append([float(x) for x in l.split(',')])
    S = np.array(S); return [(int(a), int(b), S[int(a) // int(o['every'])], S[-(-int(b) // int(o['every']))]) for a, b in (x.split(':') for x in o['lips'].split())]
def head(f):
    with open(f, 'rb') as q: t = q.read(6000).decode('latin1')
    o = {}
    for l in t.split('\n'):
        p = l.rstrip('\r').split('\t')
        if p[0] == 'H' and len(p) > 2: o.setdefault(p[1], p[2:])
    return o
def pick(c, k): return [c.index(x) for x in k]
def job(a):
    kind, name, files, tr = a; A = []; lips = road(TR[tr]); near = [(z[2][0], z[2][2], z[3][0], z[3][2], math.dist(z[2][:3:2], z[3][:3:2]) + 130) for z in lips]; c = None
    for f in files:
        with open(f, encoding='latin1') as q:
            for l in q:
                if l[0] == 'H':
                    p = l.rstrip().split('\t')
                    if p[1] == 'cols_S': c = p[2].split(','); ix = pick(c, ['x', 'z', 't']); want = ['t', 'x', 'y', 'z'] + (['hdg', 'pitch', 'roll', 'lk0', 'lk1', 'lk2', 'lk3', 'kmh', 'steer', 'gas'] if kind == 'run' else ['lx', 'ly', 'lz', 'vx', 'vy', 'vz', 'btn', 'kmh', 'steer', 'gas']); wx = pick(c, want)
                    continue
                if c is None or l[0] != ('A' if kind == 'run' else 'S'): continue
                p = l.rstrip().split('\t')
                if len(p) <= max(wx) + 1 or (kind == 'run' and p[2] != '1'): continue
                try: x, z = float(p[1 + ix[0]]), float(p[1 + ix[1]])
                except ValueError: continue
                if any(math.hypot(x - n[0], z - n[1]) + math.hypot(x - n[2], z - n[3]) < 2 * n[4] - 130 for n in near):
                    try: A.append([float(p[1 + i]) for i in wx])
                    except ValueError: pass
    out = []
    if len(A) < 20: return name, out
    A = np.array(A); cut = np.flatnonzero((np.diff(A[:, 0]) > .5) | (np.diff(A[:, 0]) <= 0)) + 1
    for B in np.split(A, cut):
        if len(B) < 20: continue
        for a0, b0, L, N in lips:
            s = (B[:, 1:4] - L[:3]) @ L[3:6]; e = (B[:, 1:4] - N[:3]) @ N[3:6]
            if s[0] < 0 and e[-1] > 0 and (np.diff(s[s < 20]) > -1).all(): out.append((tr, a0, B))
    return name, out
if __name__ == '__main__':
    J = []; seen = set()
    for lst, top in (('recs.txt', 'Z:/consonance/'), ('recs_c.txt', 'C:/consonance-scratch/')):
        for r in open(lst).read().split('\n'):
            if not r: continue
            fs = sorted(glob.glob(top + r[2:] + '/*.tsv'))
            if not fs: continue
            h = head(fs[0]); tr = (h.get('track') or [''])[0]; key = (tuple(h.get('run', [''])), sum(os.path.getsize(f) for f in fs))
            if tr in TR and key not in seen: seen.add(key); J.append(('run', r[2:], fs, tr))
    for f in sorted(glob.glob('C:/consonance-scratch/lib-s125/his_1230/*.tsv')):
        tr = (head(f).get('track') or [''])[0]
        if tr in TR: J.append(('his', os.path.basename(f)[:17], [f], tr))
    print(len(J), 'recordings'); names = []; keep = {}
    with Pool(3) as p:
        for (kind, *_), (n, o) in zip(J, p.imap(job, J, chunksize=1)):
            for tr, a, B in o: keep['j%d' % len(names)] = B; names.append((kind, n, tr, a))
            print(kind, n[:90], len(o), flush=True)
    np.savez(sys.argv[1], names=np.array(names, dtype=object), **keep); print(len(names), 'jumps')
