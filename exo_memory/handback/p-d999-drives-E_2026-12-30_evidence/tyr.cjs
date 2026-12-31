// share of the tyres used, most in each place of 50 rows, first lap, over 1.05: node tyr.cjs <run>
const W='C:/consonance-scratch/e-d994/driver/real/',{record}=require(W+'real_record.js'),{tyres}=require(W+'real_lapread.js'),run=process.argv[2],R=record(run),B={};let pk=0,lap=1;
for(const s of tyres(R,run)){if(s.row<pk-3000)lap++;pk=s.row;if(lap>1)break;const k=Math.floor(s.row/50)*50;if(!B[k]||s.used>B[k].used)B[k]=s}
const v=Object.values(B);console.log(run.split('/').pop(),'places',v.length,'over 100 %',v.filter(x=>x.used>1).length,'| over 108 %:',v.filter(x=>x.used>1.08).sort((a,b)=>b.used-a.used).map(x=>`r${x.row} ${(x.used*100).toFixed(0)}% ${x.kmh.toFixed(0)}`).join(', '));
