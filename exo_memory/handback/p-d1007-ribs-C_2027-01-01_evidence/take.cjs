// take.cjs <agent id> <out name>: a reader's lines, word for word, from the last answer
const fs=require('fs'),T=`C:/Users/nname/.claude/projects/C--Consonance-instances-sibling-0845a868/0845a868-38f2-4cc2-b45a-431e0c088fb1/subagents/agent-${process.argv[2]}.jsonl`;let best='';
for(const l of fs.readFileSync(T,'utf8').split('\n')){let e;try{e=JSON.parse(l)}catch{continue}const c=e.message&&e.message.role==='assistant'&&e.message.content;if(Array.isArray(c))for(const p of c)if(p.type==='text'&&/^p01\|/m.test(p.text))best=p.text;}
if(!best)throw Error('no lines');fs.writeFileSync(`Z:/consonance/c-d1007/ribs/${process.argv[3]}.txt`,best);console.log(process.argv[3],(best.match(/^p\d+\|/gm)||[]).length);
