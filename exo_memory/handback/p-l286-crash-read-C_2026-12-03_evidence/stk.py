import sys, struct
sys.path.insert(0, '.')
import mdmp
for p in sys.argv[1:]:
    b = open(p, 'rb').read()
    d = mdmp.read(p)
    n = mdmp.u32(b, 8); dr = mdmp.u32(b, 12)
    st = {}
    for i in range(n):
        t, size, rva = struct.unpack_from('<III', b, dr + 12 * i); st.setdefault(t, []).append((size, rva))
    print(p, 'streams', sorted(st))
    size, rva = st[3][0]; k = mdmp.u32(b, rva)
    for i in range(k):
        t = rva + 4 + 48 * i
        if mdmp.u32(b, t) == d['tid']:
            s0, sz, srva, crva = mdmp.u64(b, t + 24), mdmp.u32(b, t + 32), mdmp.u32(b, t + 36), mdmp.u32(b, t + 44)
            print(f"  thread stack 0x{s0:X}..0x{s0+sz:X} ({sz} B); exception rsp 0x{d['rsp']:X}; thread-list ctx rsp 0x{mdmp.u64(b, crva+0x98):X} rip {d['where'](mdmp.u64(b, crva+0xF8))}")
            mem = b[srva:srva+sz]; hits = []
            for off in range(0, sz - 7, 8):
                v = mdmp.u64(mem, off); m, r = d['where'](v)
                if m and r: hits.append((s0 + off, m, r))
            print(f"  non-base module-resident qwords in the whole captured stack: {len(hits)}")
            for a, m, r in hits[:30]: print(f'   [0x{a:X}] {m}+0x{r:X}')
