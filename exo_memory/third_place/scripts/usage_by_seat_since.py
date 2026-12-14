# Sum each seat's spend from the usage ledger since a fixed time (edit `since`, UTC). Restart-safe: per session, max minus min of the running cost.
# Run: python -I -X utf8 usage_by_seat_since.py C:\Consonance\data\usage-ledger.jsonl   (the Third Place, L, 2026-12-14)
import json, sys, collections
rows = []
for line in open(sys.argv[1], encoding='utf-8', errors='replace'):
    try: r = json.loads(line)
    except Exception: continue
    rows.append(r)
print('keys:', sorted(rows[-1].keys()))
since = '2026-12-14T06:29'   # 00:29 local, UTC-6
def ts(r): return r.get('t') or ''
seatkey = next((k for k in ('seat','pane','label','instance','cwd') if k in rows[-1]), None)
print('seat key:', seatkey)
tonight = [r for r in rows if str(ts(r)) >= since]
print('rows tonight:', len(tonight), 'first', ts(tonight[0]) if tonight else None, 'last', ts(tonight[-1]) if tonight else None)
by = collections.defaultdict(list)
for r in tonight: by[str(r.get(seatkey))].append(r)
tot = 0
for s, rs in sorted(by.items()):
    # spend = sum over sessions of (last - first) running cost, restart-safe
    sess = collections.defaultdict(list)
    for r in rs: sess[r.get('session') or r.get('session_id')].append(r)
    spend = 0.0; reqs = set(); cr = 0; cc = 0; out = 0
    for sid, xs in sess.items():
        cs = [x.get('cost_usd') for x in xs if isinstance(x.get('cost_usd'), (int, float))]
        if cs: spend += max(cs) - min(cs)
        for x in xs:
            k = (sid, x.get('cache_requests'), x.get('out'), x.get('cache_read'))
            if k in reqs: continue
            reqs.add(k); cr += x.get('cache_read') or 0; cc += x.get('cache_create') or 0; out += x.get('out') or 0
    tot += spend
    print(f'{s[-28:]:>28}  spend ${spend:7.2f}  requests {len(reqs):4d}  cache_read {cr/1e6:7.1f}M  cache_create {cc/1e6:6.2f}M  out {out/1e3:7.1f}k')
print('total tonight $%.2f' % tot)
p = [r.get('seven_day_pct') for r in tonight if r.get('seven_day_pct') is not None]
if p: print('seven_day_pct first', p[0], 'last', p[-1])
