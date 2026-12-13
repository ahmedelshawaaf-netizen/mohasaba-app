// Server exam: bank + generators + thresholds + scoring stay on Supabase.
// Client receives only the questions it needs, options shuffled, NO answer/why.
//
// FAIL-CLOSED GATES (2026-12-13 strict review, local source only — not deployed):
// - Hiring bank ('exp') is BLOCKED with 503 until EXAM_BLUEPRINT_READY=true is
//   set deliberately: the server draw does not yet match the local blueprint
//   (chains/quotas/sector/criteria), so it must not pose as the same measure.
// - 'exp' additionally requires: explicit country (no Saudi default), valid
//   role, companyId, and an ACTIVE membership in that company. Egypt never
//   receives Saudi rows (bank filtered by country or neutral/null only).
// - One active session per user/company, max 5 starts/hour, 2h expiry.
// - Submit returns NO score to candidate/employee — only {received:true}.
//   Score is readable only via action 'result' by manager/reviewer of the
//   same company. No answer key is ever returned.
//
// SQL/PostgREST injection hardening (2026-12-14, local only — not deployed):
// This function uses the service role (bypasses RLS), so every identifier is
// allowlisted and every value is validated, then URLSearchParams-encoded.
// No user value is concatenated into SQL or a PostgREST filter expression;
// the former or=(country.eq.<input>,...) construction is removed entirely.
import { generateServerQuestions } from "./generators.ts";
const cors={"Access-Control-Allow-Origin":"https://ahmedelshawaaf-netizen.github.io","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(b:unknown,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
const shuffle=<T,>(a:T[])=>a.map(v=>[Math.random(),v] as const).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const GEN_KIND:Record<string,string>={exp:"exp",lesson:"lesson",entries:"lesson",cma:"cma",ready:"ready"};
const BANKS=new Set(Object.keys(GEN_KIND));
const EXP_ROLES=new Set(["general","fin","cost","acctMgr","finMgr","inventory","treasury","tax","audit","ap","ar","payroll","bank","fixedAssets","reporting"]);
const UUID_RE=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isUuid=(v:unknown):v is string=>typeof v==="string"&&UUID_RE.test(v);
const isRecord=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const boundedText=(v:unknown,max:number)=>typeof v==="string"&&v.trim().length>0&&v.trim().length<=max&&!/[\u0000-\u001f\u007f]/.test(v)?v.trim():null;

// Structured PostgREST access: table/column/operator allowlists only.
// Values travel as encoded query parameters or JSON bodies (parameterized by
// PostgREST/Postgres), never as SQL text.
const DB_TABLES:Record<string,{columns:string[],methods:string[]}> = {
  memberships:{columns:["company_id","user_id","role","status"],methods:["GET"]},
  exam_sessions:{columns:["id","user_id","company_id","role_key","claimed_years","question_ids","answer_map","score","created_at","submitted_at"],methods:["GET","POST","PATCH"]},
  question_bank:{columns:["id","bank","role_key","country","topic","question","options","answer","band","kind","active"],methods:["GET"]},
  exam_thresholds:{columns:["claimed_years","overall","band","depth","label"],methods:["GET"]},
};
const DB_OPERATORS=new Set(["eq","gt","is"]);
type DbFilter=[string,string,unknown];
function dbPath(table:string,select:string[],filters:DbFilter[]=[],limit?:number){
  const spec=Object.prototype.hasOwnProperty.call(DB_TABLES,table)?DB_TABLES[table]:null;
  if(!spec||select.some(c=>!spec.columns.includes(c)))throw new Error("db-identifier-not-allowed");
  const params=new URLSearchParams();
  params.set("select",select.join(","));
  for(const [column,operator,value] of filters){
    if(!spec.columns.includes(column)||!DB_OPERATORS.has(operator))throw new Error("db-filter-not-allowed");
    if(operator==="is"){
      if(value!==null)throw new Error("db-filter-invalid");
      params.append(column,"is.null");
      continue;
    }
    if((column==="id"||column.endsWith("_id"))&&!isUuid(value))throw new Error("db-uuid-invalid");
    if(!["string","boolean","number"].includes(typeof value)||(typeof value==="number"&&!Number.isFinite(value)))throw new Error("db-filter-value-invalid");
    const v=typeof value==="string"?boundedText(value,256):String(value);
    if(v===null)throw new Error("db-filter-value-invalid");
    params.append(column,operator+"."+v);
  }
  if(limit!==undefined){
    if(!Number.isInteger(limit)||limit<1||limit>500)throw new Error("db-limit-invalid");
    params.set("limit",String(limit));
  }
  return table+"?"+params.toString();
}

async function readBoundedBody(req:Request,maxBytes:number){
  if(!req.body)return "";
  const reader=req.body.getReader(); const chunks:Uint8Array[]=[]; let total=0;
  while(true){
    const {done,value}=await reader.read();
    if(done)break;
    total+=value.byteLength;
    if(total>maxBytes){await reader.cancel().catch(()=>{});return null;}
    chunks.push(value);
  }
  const merged=new Uint8Array(total); let offset=0;
  for(const chunk of chunks){merged.set(chunk,offset);offset+=chunk.byteLength;}
  return new TextDecoder().decode(merged);
}
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response(null,{headers:cors});
  if(req.method!=="POST")return json({error:"method"},405);
  if(!(req.headers.get("content-type")||"").toLowerCase().includes("application/json"))return json({error:"content-type"},415);
  const declaredLength=Number(req.headers.get("content-length")||0);
  if(declaredLength>32768)return json({error:"body-too-large"},413);
  const url=Deno.env.get("SUPABASE_URL")||"", svc=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
  if(!url||!svc)return json({error:"server-not-configured"},503);
  const auth=req.headers.get("Authorization")||"";
  if(!/^Bearer [A-Za-z0-9._-]{20,4096}$/.test(auth))return json({error:"unauthorized"},401);
  const who=await fetch(url+"/auth/v1/user",{headers:{Authorization:auth,apikey:svc}}).catch(()=>null);
  if(!who||!who.ok)return json({error:"unauthorized"},401);
  const user=await who.json().catch(()=>null);
  const uid=user&&user.id;
  if(!isUuid(uid))return json({error:"unauthorized"},401);
  const db=async(table:string,init:RequestInit&{select?:string[],filters?:DbFilter[],limit?:number}={})=>{
    const method=init.method||"GET";
    const spec=Object.prototype.hasOwnProperty.call(DB_TABLES,table)?DB_TABLES[table]:null;
    if(!spec||!spec.methods.includes(method))throw new Error("db-method-not-allowed");
    const path=method==="POST"&&!init.select?table:dbPath(table,init.select||spec.columns,init.filters||[],init.limit);
    const {select: _select,filters: _filters,limit: _limit,...rest}=init;
    return fetch(url+"/rest/v1/"+path,{...rest,method,headers:{apikey:svc,Authorization:"Bearer "+svc,"Content-Type":"application/json",Prefer:"return=representation",...(init.headers||{})}});
  };
  const dbJson=async(table:string,init:RequestInit&{select?:string[],filters?:DbFilter[],limit?:number}={})=>{
    const res=await db(table,init);
    const data=await res.json().catch(()=>null);
    return {res,data};
  };
  const rawBody=await readBoundedBody(req,32768);
  if(rawBody===null)return json({error:"body-too-large"},413);
  let body:Record<string,unknown>;
  try{const parsed=JSON.parse(rawBody||"{}"); if(!isRecord(parsed))return json({error:"bad-json"},400); body=parsed;}
  catch{return json({error:"bad-json"},400);}
  const membership=async(companyId:string)=>{
    if(!isUuid(companyId))return null;
    const {data:rows}=await dbJson("memberships",{select:["role","status"],filters:[["company_id","eq",companyId],["user_id","eq",uid]],limit:1});
    const m=Array.isArray(rows)?rows[0]:null;
    return m&&m.status==="active"?m:null;
  };
  if(body.action==="start"){
    const bank=body.bank==null?"exp":body.bank;
    const role=body.role==null?"":body.role;
    const count=body.count==null?20:body.count;
    const source=body.source==null?"auto":body.source;
    const countryRaw=body.country==null?"":boundedText(body.country,40);
    if(typeof bank!=="string"||!BANKS.has(bank))return json({error:"bank-invalid"},400);
    if(typeof role!=="string"||(role!==""&&!EXP_ROLES.has(role)))return json({error:"role-invalid"},400);
    if(!Number.isInteger(count)||(count as number)<5||(count as number)>40)return json({error:"count-invalid"},400);
    if(!["auto","generated","bank"].includes(String(source)))return json({error:"source-invalid"},400);
    if(body.country!=null&&(!countryRaw||!/^[A-Za-z\u0621-\u064A -]+$/.test(countryRaw)))return json({error:"country-invalid"},400);
    const country=countryRaw||"";
    if(body.claimedYears!=null&&(!Number.isInteger(body.claimedYears)||![1,3,5,10].includes(body.claimedYears)))return json({error:"claimed-years-invalid"},400);
    let companyId:string|null=null;
    if(bank==="exp"){
      if(Deno.env.get("EXAM_BLUEPRINT_READY")!=="true")
        return json({error:"blueprint-not-ready",detail:"server exam blueprint does not match local measurement yet"},503);
      if(!country)return json({error:"country-required"},400); // never default to Saudi
      if(!EXP_ROLES.has(role))return json({error:"role-invalid"},400);
      if(![20,30].includes(count as number))return json({error:"count-invalid"},400);
      if(!isUuid(body.companyId))return json({error:"company-required"},400);
      companyId=body.companyId;
      const m=await membership(companyId);
      if(!m)return json({error:"company-membership-required"},403);
    }
    // Session claim is atomic in start_exam_session (advisory lock + count +
    // active-session check + insert in one transaction). A count-then-insert
    // here would race under parallel starts. Until that migration is applied
    // the RPC call below fails closed with 503.
    type Q={id:string,topic:string|null,q:string,options:string[],answer:number,band:number|null,kind:string|null};
    let picked:Q[]=[];
    if(source!=="generated"){
      const baseFilters:DbFilter[]=[["bank","eq",bank],["active","eq",true]];
      if(role)baseFilters.push(["role_key","eq",role]);
      // Two parameterized queries instead of an or=(...) expression: exact
      // country rows plus neutral rows. Egypt still never receives Saudi rows.
      const countryFilters:DbFilter[][]=country
        ?[[...baseFilters,["country","eq",country]],[...baseFilters,["country","is",null]]]
        :[baseFilters];
      const rows:any[]=[];
      for(const filters of countryFilters){
        const {data}=await dbJson("question_bank",{select:["id","topic","question","options","answer","band","kind"],filters,limit:500});
        if(Array.isArray(data))rows.push(...data);
      }
      const unique=new Map(rows.map((r:any)=>[r.id,r]));
      picked=shuffle([...unique.values()]).slice(0,count as number).map((r:any)=>({id:r.id,topic:r.topic,q:r.question,options:r.options,answer:r.answer,band:r.band,kind:r.kind}));
    }
    if(picked.length<(count as number)&&source!=="bank"&&GEN_KIND[bank]){
      const seen=new Set(picked.map(p=>p.q));
      for(const g of generateServerQuestions(GEN_KIND[bank],(count as number)-picked.length,role,country)){
        if(!seen.has(g.q))picked.push(g);
      }
      picked=shuffle(picked);
    }
    if(picked.length<(count as number))return json({error:"bank-not-seeded",available:picked.length},503);
    const answerMap:Record<string,number>={}; const questions=picked.map((r)=>{
      const order=shuffle(r.options.map((_:any,i:number)=>i));
      answerMap[r.id]=order.indexOf(r.answer);
      return {id:r.id,topic:r.topic,q:r.q,options:order.map((i:number)=>r.options[i]),band:r.band,kind:r.kind};
    });
    const claimRes=await fetch(url+"/rest/v1/rpc/start_exam_session",{method:"POST",headers:{apikey:svc,Authorization:"Bearer "+svc,"Content-Type":"application/json"},body:JSON.stringify({p_user:uid,p_company:companyId,p_bank:bank,p_role:role||null,p_claimed_years:body.claimedYears==null?null:body.claimedYears,p_question_ids:picked.map((r)=>r.id),p_answer_map:answerMap})}).catch(()=>null);
    const claim=claimRes?await claimRes.json().catch(()=>null):null;
    if(!claimRes||!claimRes.ok||!claim||!isUuid(claim.session_id)){
      const msg=claim&&typeof claim.message==="string"?claim.message:"";
      if(msg.includes("rate-limit"))return json({error:"rate-limit"},429);
      if(msg.includes("active-session-exists"))return json({error:"active-session-exists"},409);
      return json({error:"session-create-failed"},503);
    }
    return json({sessionId:claim.session_id,questions,expiresAt:new Date(Date.now()+2*3600_000).toISOString(),source:picked.some(p=>String(p.id).startsWith("gen-"))?(picked.every(p=>String(p.id).startsWith("gen-"))?"generated":"mixed"):"bank"});
  }
  if(body.action==="submit"){
    if(!isUuid(body.sessionId))return json({error:"session-invalid"},400);
    if(!isRecord(body.answers))return json({error:"answers-invalid"},400);
    const answerEntries=Object.entries(body.answers);
    if(answerEntries.length>40||answerEntries.some(([k,v])=>!/^[A-Za-z0-9_-]{1,80}$/.test(k)||!Number.isInteger(v)||(v as number)<0||(v as number)>3))return json({error:"answers-invalid"},400);
    const {data:sess}=await dbJson("exam_sessions",{select:DB_TABLES.exam_sessions.columns,filters:[["id","eq",body.sessionId],["user_id","eq",uid]],limit:1});
    if(!Array.isArray(sess)||!sess.length)return json({error:"session-not-found"},404);
    if(sess[0].submitted_at)return json({error:"already-submitted"},409);
    if(Date.now()-new Date(sess[0].created_at).getTime()>2*3600_000)return json({error:"session-expired"},410);
    const answers=body.answers as Record<string,unknown>;
    const map=isRecord(sess[0].answer_map)?sess[0].answer_map:{};
    const ids=Object.keys(map);
    if(!ids.length||ids.length>40)return json({error:"session-invalid"},500);
    const correct=ids.filter(id=>answers[id]===map[id]).length;
    const pct=Math.round(correct/ids.length*100);
    let threshold=null;
    if(sess[0].claimed_years){
      const {data:t}=await dbJson("exam_thresholds",{select:DB_TABLES.exam_thresholds.columns,filters:[["claimed_years","eq",Number(sess[0].claimed_years)]],limit:1});
      threshold=Array.isArray(t)?t[0]||null:null;
    }
    const score={correct,total:ids.length,pct,meetsThreshold:threshold?pct>=threshold.overall:null,thresholdLabel:threshold?.label||null};
    // Atomic claim: only an unsubmitted session owned by this user updates.
    const patch=await db("exam_sessions",{method:"PATCH",select:["id"],filters:[["id","eq",sess[0].id],["user_id","eq",uid],["submitted_at","is",null]],body:JSON.stringify({score,submitted_at:new Date().toISOString()})});
    const patched=await patch.json().catch(()=>null);
    if(!patch.ok||!Array.isArray(patched)||patched.length!==1)return json({error:"already-submitted"},409);
    // Candidate/employee never receives the hiring score. Manager/reviewer
    // of the same company reads it via action 'result'.
    if(sess[0].company_id){
      const m=await membership(String(sess[0].company_id));
      if(m&&(m.role==="manager"||m.role==="reviewer"))return json({score});
      return json({received:true});
    }
    return json({score}); // non-company learning banks: own result only
  }
  if(body.action==="result"){
    if(!isUuid(body.sessionId))return json({error:"session-invalid"},400);
    const {data:sess}=await dbJson("exam_sessions",{select:["id","company_id","score","submitted_at","role_key","claimed_years"],filters:[["id","eq",body.sessionId]],limit:1});
    if(!Array.isArray(sess)||!sess.length||!sess[0].company_id)return json({error:"session-not-found"},404);
    const m=await membership(String(sess[0].company_id));
    if(!m||!(m.role==="manager"||m.role==="reviewer"))return json({error:"manager-reviewer-only"},403);
    return json({score:sess[0].score,submittedAt:sess[0].submitted_at,role:sess[0].role_key,claimedYears:sess[0].claimed_years});
  }
  return json({error:"bad-action"},400);
});
