const fs=require('fs'),R='C:/consonance-scratch/e-d952-out/trial/app/home/world/';
const one=(f,a,b)=>{const t=fs.readFileSync(R+f,'utf8'),n=t.split(a).length-1;if(n!==1)throw new Error(f+' '+n);fs.writeFileSync(R+f,t.replace(a,()=>b));console.log('ok',f)};
one('hub/garden_wild.js','{ object: {}, geometry: builder.geometry }','{ object: {}, geometry: builder.geometry, needsPreviousData: () => builder.needsPreviousData() }');
one('outside/shaderhold.js',"if (!nodes || typeof nodes.getForRenderAsync !== 'function') throw","if (nodes && !nodes.getForRenderAsync) return { during: async (run) => run(), close: () => {} };   /* TRIAL: r188 has no such stage to hold */ if (!nodes || typeof nodes.getForRenderAsync !== 'function') throw");
