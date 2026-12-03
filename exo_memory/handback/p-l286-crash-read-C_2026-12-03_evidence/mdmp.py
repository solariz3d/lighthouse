# mdmp.py: read a Windows minidump (MINIDUMP_HEADER / MINIDUMP_DIRECTORY, as documented in minidumpapiset.h):
# the exception stream, the module list, the faulting thread's context (x64 CONTEXT: Rsp at 0x98, Rip at 0xF8) and its stack memory.
# Prints the exception code and address as module+offset, and every module-resident qword on the stack from Rsp up (a raw scan, not an unwind).
import struct, sys, json
def u16(b, o): return struct.unpack_from('<H', b, o)[0]
def u32(b, o): return struct.unpack_from('<I', b, o)[0]
def u64(b, o): return struct.unpack_from('<Q', b, o)[0]
def name_at(b, rva):
    n = u32(b, rva); return b[rva + 4: rva + 4 + n].decode('utf-16-le')
def read(path):
    b = open(path, 'rb').read()
    assert b[:4] == b'MDMP', 'not a minidump'
    nstreams, dirrva = u32(b, 8), u32(b, 12)
    streams = {}
    for i in range(nstreams):
        t, size, rva = struct.unpack_from('<III', b, dirrva + 12 * i)
        streams.setdefault(t, []).append((size, rva))
    mods = []
    size, rva = streams[4][0]
    n = u32(b, rva)
    for i in range(n):
        o = rva + 4 + 108 * i
        base, sz, csum, ts, nrva = u64(b, o), u32(b, o + 8), u32(b, o + 12), u32(b, o + 16), u32(b, o + 20)
        # VS_FIXEDFILEINFO at o+24: dwFileVersionMS at +8, LS at +12
        fms, fls = u32(b, o + 24 + 8), u32(b, o + 24 + 12)
        mods.append(dict(base=base, size=sz, checksum=csum, timestamp=ts, name=name_at(b, nrva), ver=f'{fms>>16}.{fms&0xffff}.{fls>>16}.{fls&0xffff}'))
    def where(a):
        for m in mods:
            if m['base'] <= a < m['base'] + m['size']: return m['name'].split(chr(92))[-1], a - m['base']
        return None, a
    size, rva = streams[6][0]
    tid = u32(b, rva)
    o = rva + 8
    code, flags, rec, addr, nparams = u32(b, o), u32(b, o + 4), u64(b, o + 8), u64(b, o + 16), u32(b, o + 24)
    params = [u64(b, o + 32 + 8 * k) for k in range(nparams)]
    ctxsize, ctxrva = u32(b, o + 152), u32(b, o + 156)
    rsp, rip = u64(b, ctxrva + 0x98), u64(b, ctxrva + 0xF8)
    # the faulting thread's stack memory, from the thread list
    size, rva = streams[3][0]
    n = u32(b, rva); stack = None
    for i in range(n):
        t = rva + 4 + 48 * i
        if u32(b, t) == tid:
            sstart, ssize, srva = u64(b, t + 24), u32(b, t + 32), u32(b, t + 36)
            stack = (sstart, b[srva: srva + ssize])
    scan = []
    if stack:
        sstart, mem = stack
        for off in range(max(0, rsp - sstart) & ~7, len(mem) - 7, 8):
            v = u64(mem, off); m, r = where(v)
            if m: scan.append((sstart + off, m, r))
    return dict(mods=mods, where=where, tid=tid, code=code, flags=flags, addr=addr, params=params, rip=rip, rsp=rsp, scan=scan)
if __name__ == '__main__':
    d = read(sys.argv[1])
    w = d['where']
    print(f"thread {d['tid']}; exception code 0x{d['code']:08X} flags 0x{d['flags']:X}; address {w(d['addr'])[0]}+0x{w(d['addr'])[1]:X}; rip {w(d['rip'])[0]}+0x{w(d['rip'])[1]:X}")
    print('params ' + ' '.join(f'0x{p:X}' for p in d['params']))
    for p in d['params'][1:2]:
        m, r = w(p); print(f'  param[1] (the data address, for an access violation): ' + (f'{m}+0x{r:X}' if m else f'0x{p:X} (no module)'))
    for m in d['mods']:
        if any(k in m['name'].lower() for k in ('dwrite', 'acs.exe')): print(f"module {m['name']} base 0x{m['base']:X} size 0x{m['size']:X} timestamp 0x{m['timestamp']:08X} checksum 0x{m['checksum']:08X} version {m['ver']}")
    print(f"modules {len(d['mods'])}; stack scan from rsp: {len(d['scan'])} module-resident qwords")
    for a, m, r in d['scan'][:40]: print(f'  [0x{a:X}] {m}+0x{r:X}')
    if len(sys.argv) > 2:
        for line in open(sys.argv[2], encoding='utf-8', errors='replace'):
            for tok in line.split():
                if len(tok) == 16 and all(c in '0123456789ABCDEF' for c in tok):
                    m, r = w(int(tok, 16)); print(f'log frame {tok}: ' + (f'{m}+0x{r:X}' if m else 'no module'))
