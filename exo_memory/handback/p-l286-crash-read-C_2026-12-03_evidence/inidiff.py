# inidiff.py: two ini files as sections and keys; prints sections and keys only in one, and values that differ
import sys
def parse(p):
    d, sec, order = {}, None, []
    for raw in open(p, encoding='utf-8-sig', errors='replace'):
        l = raw.strip()
        if not l or l.startswith(';'): continue
        if l.startswith('[') and l.endswith(']'): sec = l[1:-1]; d.setdefault(sec, {}); order.append(sec); continue
        if '=' in l: k, v = l.split('=', 1); d.setdefault(sec, {})[k.strip()] = v.strip()
    return d, order
a, ao = parse(sys.argv[1]); b, bo = parse(sys.argv[2])
print(f'A {sys.argv[1]}: {len(a)} sections, {sum(len(x) for x in a.values())} keys')
print(f'B {sys.argv[2]}: {len(b)} sections, {sum(len(x) for x in b.values())} keys')
for s in ao:
    if s not in b: print(f'section only in A: [{s}] ({len(a[s])} keys)')
for s in bo:
    if s not in a: print(f'section only in B: [{s}] ' + ', '.join(f'{k}={v}' for k, v in b[s].items()))
for s in ao:
    if s in b:
        for k in a[s]:
            if k not in b[s]: print(f'[{s}] {k} only in A (={a[s][k]})')
            elif a[s][k] != b[s][k]: print(f'[{s}] {k}: A {a[s][k]!r} -> B {b[s][k]!r}')
        for k in b[s]:
            if k not in a[s]: print(f'[{s}] {k} only in B (={b[s][k]})')
