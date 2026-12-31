local ffi=require('ffi')
ffi.cdef[[void *place_open(const char*,const char*,const char*,const char*,float,int,float);int place_numbers(void);int place_index(const char*);void place_put(void*,double,float,float,float,float,float,float,float,float,float*);int place_step(void*,const float*,float*);]]
local function text(p) local f=assert(io.open(p,'rb'),p) local t=f:read('*a') f:close() return t end
local lib=ffi.load(DLL) local h=lib.place_open(FIG,text(PLANT),FILES,ID,1,SPR,0) assert(h~=nil)
local T,P=ffi.new('float[?]',lib.place_numbers()),ffi.new('float[5]') local function q(k) return tonumber(T[lib.place_index(k)]) end
local out,k,most={},0,{0,0,0,0,0}
for l in io.lines(DUMPF) do local v={} for x in l:gmatch('%S+') do v[#v+1]=tonumber(x) end
 if k==0 then lib.place_put(h,v[1],v[2],v[3],v[4],v[5],BEAT,DAMP,0,1,T) end
 local e={q'row'-v[1],q'd'-v[2],q'speed'-v[3],q'way'-v[4],q'nose'-v[5]} if k%100==0 and k<=2000 or k%2000==0 then out[#out+1]=string.format('%.1f s row %.0f: %.4f %.4f %.4f %.5f %.5f w %.3f/%.3f rpm %.0f/%.0f burn %.3f/%.3f gear %d/%d',k*.003,v[1],e[1],e[2],e[3],e[4],e[5],k>0 and q'weight_now'*9.81 or 0,v[6],q'rpm'*9200,v[12],q'burner',v[13],q'gear',v[11]) end
 local g=q'gear' P[0]=-v[7] P[1]=v[9]>0 and -v[9] or v[8] P[2]=v[10] P[3]=0 P[4]=g==0 and 0 or v[11]>g and 1 or v[11]<g and v[11]>=1 and -1 or 0
 if lib.place_step(h,P,T)~=0 then out[#out+1]='ended at '..k break end k=k+1 if k>MOST then break end end
return table.concat(out,'\\n')
