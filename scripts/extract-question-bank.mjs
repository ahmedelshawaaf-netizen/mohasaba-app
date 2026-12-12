// Extract static banks from App.js -> seed SQL OUTSIDE repo (answers must never be committed).
// Usage: node scripts/extract-question-bank.mjs [out.sql]  (default /tmp/mohasabak-bank-seed.sql)
import fs from 'fs';
const src=fs.readFileSync(new URL('../App.js',import.meta.url),'utf8');
function grab(name){const i=src.indexOf('const '+name);if(i<0)return null;let j=src.indexOf('=',i)+1;let d=0,inS=null,esc=false;
 for(let k=j;k<src.length;k++){const c=src[k];if(inS){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===inS)inS=null;continue;}
  if(c==='"'||c==="'"||c==='`'){inS=c;continue;} if('[{('.includes(c))d++; if(']})'.includes(c)){d--;if(d===0)return eval('('+src.slice(j,k+1)+')');}} return null;}
const rows=[];let n=0;const add=(bank,role,topic,q,options,answer,why,band,kind)=>{if(q&&Array.isArray(options)&&options.length>=3&&Number.isInteger(answer))rows.push({id:bank+'-'+(++n),bank,role_key:role||null,topic:topic||null,question:String(q),options,answer,why:why||null,band:band||null,kind:kind||null});};
for(const x of grab('LESSON_QS')||[])add('lesson',null,x.lesson,x.q,x.options,x.answer,x.why);
for(const x of grab('ENG_BANK')||[])add('english',null,x[0]+'/'+x[1],x[2],x[3],x[4],x[5]);
for(const x of grab('INT_QS')||[])add('interview',null,x[2],x[3],[x[4],x[5],x[6],x[7]],0,x[8],x[1]);
for(const x of grab('INT_EXTRA')||[])add('interview',null,x[2],x[3],[x[4],x[5],x[6],x[7]],0,x[8],x[1]);
for(const x of grab('ENTRIES')||[])add('entries',null,null,x.q,x.options,x.answer,x.why);
for(const x of grab('READY_CASES')||[])add('ready',null,x[0],x[3],[x[4],x[5],x[6],x[7]],0,x[8],x[1]);
const exp=grab('EXP_BANK')||{};
for(const [role,b] of Object.entries(exp)){const tuple=(t,kind,band)=>add('exp',role,t[0],t[1],[t[2],t[3],t[4],t[5]],0,t[6],band,kind);
 (b.chains||[]).forEach(ch=>ch.forEach((t,i)=>tuple(t,'chain',[1,3,5,10][i])));
 (b.singles||[]).forEach(t=>tuple(t,'scenario',5));(b.traps||[]).forEach(t=>tuple(t,'trap',5));(b.lower||[]).forEach(t=>tuple(t,'lower',1));}
for(const t of grab('EXP_EGYPT_QS')||[])add('exp-egypt',null,t[0],t[1],[t[2],t[3],t[4],t[5]],0,t[6]);
for(const x of grab('EXP_ACCOUNTANT')||[])add('exp',x.role,x.t?.[0],x.t?.[1],[x.t?.[2],x.t?.[3],x.t?.[4],x.t?.[5]],0,x.t?.[6],x.band,'scenario');
const esc=s=>s==null?'null':"'"+String(s).replace(/'/g,"''")+"'";
const sql=rows.map(r=>`insert into public.question_bank(id,bank,role_key,topic,question,options,answer,why,band,kind) values (${esc(r.id)},${esc(r.bank)},${esc(r.role_key)},${esc(r.topic)},${esc(r.question)},${esc(JSON.stringify(r.options))}::jsonb,${r.answer},${esc(r.why)},${r.band??'null'},${esc(r.kind)}) on conflict(id) do update set question=excluded.question,options=excluded.options,answer=excluded.answer,why=excluded.why;`).join('\n');
const out=process.argv[2]||'/tmp/mohasabak-bank-seed.sql';fs.writeFileSync(out,sql+'\n');
const by={};rows.forEach(r=>by[r.bank]=(by[r.bank]||0)+1);
console.log(JSON.stringify({total:rows.length,by,out}));
