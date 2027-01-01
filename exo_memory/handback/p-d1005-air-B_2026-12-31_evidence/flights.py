# flights.py <out.npz> : every flight of our drives: from the last row with a wheel loaded to the first with one again, 0.3 s or longer. Three files at a time.
# a flight = the rows from 0.25 s before the wheels leave to 0.6 s after they touch; columns as KEEP. Says one line a flight.
import sys, glob, os, numpy as np
from multiprocessing import Pool
KEEP = 't row d x y z v nose yaw h load0 load1 load2 load3 stick foot override jacks phase pitch roll turbine burner rpm'.split()
def read(f):
    with open(f) as q:
        h = q.readline().rstrip('\n').split('\t'); ix = [h.index(k) for k in KEEP]; top = max(ix) + 1; o = []
        for l in q:
            w = l.split('\t', top)
            if len(w) < top: continue
            try: o.append([float(w[i] or 'nan') for i in ix])
            except ValueError: continue
    return np.array(o)
def one(f):
    try: A = read(f)
    except (ValueError, StopIteration) as e: return f, None, str(e)
    if len(A) < 50: return f, None, 'short'
    off = (np.nan_to_num(A[:, 10:14]).max(1) <= 0) & (A[:, 6] > 30); out = []; i = 0
    while i < len(off):
        if not off[i]: i += 1; continue
        j = i
        while j + 1 < len(off) and off[j + 1]: j += 1
        if A[j, 0] - A[i, 0] >= .3: out.append((i, j, A[max(0, i - 21):j + 50].copy(), min(i, 21)))
        i = j + 1
    return f, out, ''
if __name__ == '__main__':
    fs = sorted(glob.glob('Z:/consonance/e-d100[23]/drives/*.tsv')); keep = []; names = []
    with Pool(3) as p:
        for f, o, why in p.imap(one, fs):
            n = os.path.basename(f)[:-4]
            if o is None: print(n, 'NOT READ', why); continue
            for i, j, R, a in o:
                b = a + j - i; F = R[a:b + 1]; d = np.degrees; keep.append(R); names.append((n, a, b))
                T = F[:, 0] - F[0, 0]; q = lambda y: np.polyfit(T, y, 1)[0]
                print('%-18s row %7.1f-%7.1f %.2f s v %3.0f d %5.1f>%5.1f nose %6.1f>%6.1f rate %6.1f yaw first %6.1f mid %6.1f last %6.1f before %6.1f pitch %5.1f>%5.1f roll %5.1f>%5.1f stick %.2f jacks %d' % (n, F[0, 1], F[-1, 1], T[-1], F[0, 6] * 3.6, F[0, 2], F[-1, 2], d(F[0, 7]), d(F[-1, 7]), d(q(F[:, 7])), d(F[0, 8]), d(F[len(F) // 2, 8]), d(F[-1, 8]), d(R[max(0, a - 8), 8]), d(F[0, 19]), d(F[-1, 19]), d(F[0, 20]), d(F[-1, 20]), np.abs(F[:, 14]).max(), F[:, 17].max() > 0))
    np.savez(sys.argv[1], names=np.array(names, dtype=object), **{'f%d' % i: r for i, r in enumerate(keep)})
