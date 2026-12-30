// the measuring chooser: alone, it drives in every corner one of the found lines, by a plan over the laps, and its own line on the others
const fs=require('fs');let t=fs.readFileSync('C:/consonance-scratch/b-l416/driver/race/t180_choose.lua','utf8').replace(/\r\n/g,'\n');
if(!/return C\s*$/.test(t))throw 1;
t=t.replace(/return C\s*$/,`
local plain = C.step
function C.step(st, me, others, dt)
  if not st.L then prepare(st, me.target); study(st, me.target) end
  if not st.plan then
    st.plan = {}; st.lap = 1
    for i, c in ipairs(st.corners) do if c.clear then
      local list = {}
      for _, l in ipairs(c.lines) do list[#list + 1] = l end
      local s = c.turn > 0 and 1 or -1
      list[#list + 1] = { a = -s, b = s, c = -s, d1 = 200, d2 = 220, name = 'classic ' .. c.at }
      st.plan[#st.plan + 1] = { c = c, list = list, i = i }
    end end
  end
  if st.lastRow and st.lastRow > 0.8 * st.n and me.row < 0.2 * st.n then st.lap = st.lap + 1 end
  st.lastRow = me.row
  if me.air or not me.settled then return st.way end
  if st.way and st.ends[st.way.off] then st.ends[st.way.off](me.row) end
  if st.way and abs(st.way.off(me.row) - me.off) > 3 then C.rest(st) end
  local pick
  for q, p in ipairs(st.plan) do
    local d = signed(st, me.row - p.c.at)
    local l = p.list[floor(st.lap / 2)]
    if st.lap >= 2 and (st.lap + q) % 2 == 0 and l and d > -l.d1 - 130 and d < min(p.c.to - p.c.at, l.d2 + 100) then pick = pick or { p = p, l = l } end
  end
  local v = max(me.v, 1)
  if pick then
    if st.name ~= pick.l.name then
      local m = me.row + signed(st, pick.p.c.at - me.row)
      local base = through(st, me.own, m, pick.l)
      local off = makeWay(st, base, me, 130, me.off, max(-0.04, min(0.04, (me.voff or 0) / v)))
      st.name, st.way = pick.l.name, { off = off, pace = 1, why = 'MEAS ' .. pick.l.name:gsub(',', '') }
      st.way.speed = speedOf(st, me, off)
    end
    return st.way
  end
  if st.way and st.name ~= 'back' then
    st.name = 'back'
    st.way = { off = makeWay(st, me.own, me, 150, me.off, max(-0.04, min(0.04, (me.voff or 0) / v)), true), pace = 1, why = 'MEAS back' }
  end
  if st.way and abs(me.off - me.own(me.row)) < 0.3 then C.rest(st) end
  return st.way
end
return C
`);
fs.writeFileSync(__dirname+'/choose_meas.lua',t);
fs.writeFileSync(__dirname+'/settings.txt','# one car alone that drives other lines through the corners, to measure them\n* sees=1 block=1 hard=0.5 probe=0\n1 line=11 entry=1 exit=1\n');
