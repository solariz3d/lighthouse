local at,as=TH:see(TH.lips[1]),SK:see(SK.lips[1])
-- what was seen beside the table: Thunderhead climb +2, turn +2.5; Sakura climb +0.9, turn -7.5; and the table itself
for _,x in ipairs{{'th 344',TH,at,344},{'th 300',TH,at,300},{'th 400',TH,at,400},{'sk 287',SK,as,287},{'sk 250',SK,as,250},{'sk 330',SK,as,330}} do
  local L=x[2].jump:least(x[3],x[4]/3.6) say("%s: the hold %.2f",x[1],L.hold)
  for _,h in ipairs{L.hold} do local r={} for _,o in ipairs{{2,2.5},{1,0},{0,0},{.9,-7.5},{-1,-7.5},{-1,0}} do
    local s=x[2].jump:kicked(x[3],x[4]/3.6,math.min(1,h)) s.vy=s.vy+o[1] s.q=s.q+o[2] r[#r+1]=string.format('%5.1f/%2.0f/%5.1f/%4.1f',closed(x[2],x[3],s)) end
    say('  %.2f  %s',h,table.concat(r,'  ')) end end
local c0=os.clock() for i=1,200 do SK.jump:fly(as,SK.jump:kicked(as,80,.5),0,.2) end say('a flight costs %.3f ms',(os.clock()-c0)*5)
c0=os.clock() SK.jump:least(as,79.3) say('the hold, first look %.1f ms',(os.clock()-c0)*1000) c0=os.clock() SK.jump:least(as,79.3) say('the hold, later looks %.1f ms',(os.clock()-c0)*1000)
local s=SK.jump:kicked(as,80,.5) SK.jump:begin(as,'x') c0=os.clock() for i=1,40 do SK.jump.looks=0 SK.jump.down=nil SK.jump:air(s,.003) end say('a look in the air %.2f ms',(os.clock()-c0)*25)
