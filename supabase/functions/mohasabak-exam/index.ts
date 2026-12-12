// Server exam: bank + thresholds + scoring stay on Supabase.
// Client receives only the questions it needs, options shuffled, NO answer/why.
const cors={"Access-Control-Allow-Origin":"https://ahmedelshawaaf-netizen.github.io","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(b:unknown,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{...cors,"Content-Type":"application/json"}});
const shuffle=<T,>(a:T[])=>a.map(v=>[Math.random(),v] as const).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response(null,{headers:cors});
  if(req.method!=="POST")return json({error:"method"},405);
  const url=Deno.env.get("SUPABASE_URL")!, svc=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const auth=req.headers.get("Authorization")||"";
  const who=await fetch(url+"/auth/v1/user",{headers:{Authorization:auth,apikey:svc}}).catch(()=>null);
  if(!who||!who.ok)return json({error:"unauthorized"},401);
  const user=await who.json(); const uid=user.id;
  const db=(p:string,init:RequestInit={})=>fetch(url+"/rest/v1/"+p,{...init,headers:{apikey:svc,Authorization:"Bearer "+svc,"Content-Type":"application/json",Prefer:"return=representation",...(init.headers||{})}});
  const body=await req.json().catch(()=>({}));
  if(body.action==="start"){
    const bank=String(body.bank||"exp"), role=String(body.role||""), count=Math.min(40,Math.max(5,Number(body.count)||20));
    let q=`question_bank?select=id,topic,question,options,band,kind&bank=eq.${encodeURIComponent(bank)}&active=eq.true&limit=500`;
    if(role)q+=`&role_key=eq.${encodeURIComponent(role)}`;
    const rows=await (await db(q)).json();
    if(!Array.isArray(rows)||rows.length<count)return json({error:"bank-not-seeded",available:Array.isArray(rows)?rows.length:0},503);
    const picked=shuffle(rows).slice(0,count);
    // answer_map needs correct index: fetch server-side only
    const full=await (await db(`question_bank?select=id,answer&id=in.(${picked.map((r:any)=>r.id).join(",")})`)).json();
    const ans:Object=Object.fromEntries(full.map((r:any)=>[r.id,r.answer]));
    const answerMap:Record<string,number>={}; const questions=picked.map((r:any)=>{
      const order=shuffle(r.options.map((_:any,i:number)=>i));
      answerMap[r.id]=order.indexOf((ans as any)[r.id]);
      return {id:r.id,topic:r.topic,q:r.question,options:order.map((i:number)=>r.options[i]),band:r.band,kind:r.kind};
    });
    const sess=await (await db("exam_sessions",{method:"POST",body:JSON.stringify({user_id:uid,role_key:role||null,claimed_years:Number(body.claimedYears)||null,question_ids:picked.map((r:any)=>r.id),answer_map:answerMap})})).json();
    return json({sessionId:sess[0].id,questions});
  }
  if(body.action==="submit"){
    const sess=await (await db(`exam_sessions?select=*&id=eq.${encodeURIComponent(String(body.sessionId||""))}&user_id=eq.${uid}`)).json();
    if(!sess.length)return json({error:"session-not-found"},404);
    if(sess[0].submitted_at)return json({error:"already-submitted"},409);
    const answers=body.answers||{}; const map=sess[0].answer_map;
    const ids=Object.keys(map); const correct=ids.filter(id=>Number(answers[id])===map[id]).length;
    const pct=Math.round(correct/ids.length*100);
    let threshold=null;
    if(sess[0].claimed_years){const t=await (await db(`exam_thresholds?select=*&claimed_years=eq.${sess[0].claimed_years}`)).json();threshold=t[0]||null;}
    const score={correct,total:ids.length,pct,meetsThreshold:threshold?pct>=threshold.overall:null,thresholdLabel:threshold?.label||null};
    await db(`exam_sessions?id=eq.${sess[0].id}`,{method:"PATCH",body:JSON.stringify({score,submitted_at:new Date().toISOString()})});
    return json({score}); // no answer key ever returned
  }
  return json({error:"bad-action"},400);
});
