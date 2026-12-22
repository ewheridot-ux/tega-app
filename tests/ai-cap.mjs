// b443: Ask Tega's daily cap, the server function run against made-up servers. node tests/ai-cap.mjs
import fs from 'node:fs'; import * as es from 'esbuild';
let fails=0; console.error=()=>{};
const env={ANTHROPIC_API_KEY:'k',SUPABASE_URL:'https://s',SUPABASE_SERVICE_ROLE_KEY:'svc',SUPABASE_ANON_KEY:'anon',AI_DAILY_CAP:'2',AI_UNCAPPED:'owner'}; let h, n={}, done=[], ai=200, rpcUp=true, calls=0;
globalThis.Deno={env:{get:k=>env[k]},serve:f=>h=f}; const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s});
globalThis.fetch=async(u,o={})=>{ if(u.includes('/auth/v1/user')){const t=o.headers.Authorization.slice(7); return t==='bad'||t==='anon'?J({},401):J({id:t});} if(u.endsWith('ai_take')){ if(!rpcUp) return J({},500); const b=JSON.parse(o.body); n[b.uid]=(n[b.uid]||0); if(n[b.uid]>=b.cap) return J(false); n[b.uid]++; return J(true);} if(u.endsWith('ai_done')){const b=JSON.parse(o.body); done.push(b); if(!b.ok) n[b.uid]--; return J(null);} calls++; return ai===200?J({content:[{type:'text',text:'hi'}],usage:{input_tokens:5,output_tokens:3},stop_reason:'end_turn'}):J({error:{message:'invalid x-api-key'}},ai); };
new Function(es.transformSync(fs.readFileSync('supabase/functions/claude/index.ts','utf8'),{loader:'ts'}).code)();
const go=async(t,b={prompt:'x'})=>{const r=await h(new Request('https://f',{method:'POST',headers:{authorization:'Bearer '+t},body:JSON.stringify(b)})); return [r.status,await r.json()];};
const T=(name,c,x)=>(c||fails++,console.log(c?'✓':'✗',name,c?'':JSON.stringify(x))); let r;
r=await go('anon'); T('public key alone refused',r[0]===401,r); r=await go('p1'); T('player allowed',r[0]===200&&r[1].text==='hi',r); await go('p1'); r=await go('p1'); T('third is refused with a friendly line',r[0]===429&&r[1].capped,r); const c=calls; await go('p1'); T('a refused call spends nothing',calls===c);
r=await go('p2'); T('other players unaffected',r[0]===200,r); for(let i=0;i<5;i++) r=await go('owner'); T('your account has no cap',r[0]===200,r); r=await go('svc'); T('server key has no cap',r[0]===200,r);
ai=401; r=await go('p3'); T('failed call gives the use back, hides the reason',r[0]===502&&n.p3===0&&!/api-key/.test(r[1].error),[r,n]); r=await go('svc'); T('daily check still sees the reason',/api-key/.test(r[1].error),r); ai=200; rpcUp=false; r=await go('p4'); T('no count, no spend',r[0]===503,r); rpcUp=true; r=await go('p5',{prompt:'x'.repeat(70000)}); T('oversized prompt refused, not counted',r[0]===413&&!n.p5,r); T('cost recorded',done.some(d=>d.ok&&d.tin===5&&d.tout===3),done);
process.exit(fails?1:0);
