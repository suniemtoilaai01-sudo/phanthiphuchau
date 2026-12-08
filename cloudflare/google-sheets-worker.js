/**
 * Replace the existing Cloudflare Worker code with this after configuring secrets:
 * GAS_WEB_APP_URL, GAS_SHARED_SECRET, TURNSTILE_SECRET_KEY.
 * GAS_WEB_APP_URL: https://script.google.com/macros/s/.../exec
 * GAS_SHARED_SECRET: same as Apps Script INBOUND_SECRET.
 * ALLOWED_ORIGIN: exact GitHub Pages origin (https://suniemtoilaai01-sudo.github.io).
 * Never commit actual secrets.
 */
const respond=(body,status=200,origin='')=>new Response(JSON.stringify(body),{status,headers:{
 'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
 ...(origin?{'Access-Control-Allow-Origin':origin,'Vary':'Origin'}:{})
}});
export default {
 async fetch(request,env){
  const origin=request.headers.get('Origin')||'';
  const allowed=env.ALLOWED_ORIGIN||'';
  const cors=origin===allowed&&allowed?origin:'';
  const url=new URL(request.url);
  if(url.pathname==='/health'&&request.method==='GET')return respond({status:'ok',storage:env.GAS_WEB_APP_URL&&env.GAS_SHARED_SECRET?'configured':'not_configured',accepting_responses:Boolean(env.GAS_WEB_APP_URL&&env.GAS_SHARED_SECRET&&env.TURNSTILE_SECRET_KEY)});
  if(url.pathname!=='/submit')return respond({error:'Not found'},404,cors);
  if(!cors)return respond({saved:false,error:'FORBIDDEN'},403);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':cors,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'}});
  if(request.method!=='POST')return respond({saved:false,error:'METHOD'},405,cors);
  if(!env.GAS_WEB_APP_URL||!env.GAS_SHARED_SECRET||!env.TURNSTILE_SECRET_KEY)return respond({saved:false,error:'NOT_CONFIGURED'},503,cors);
  if(!(request.headers.get('content-type')||'').toLowerCase().startsWith('application/json'))return respond({saved:false,error:'CONTENT_TYPE'},415,cors);
  let data;
  try{
   const raw=await request.text();
   if(new TextEncoder().encode(raw).byteLength>16000)return respond({saved:false,error:'TOO_LARGE'},413,cors);
   data=JSON.parse(raw);
  }catch{return respond({saved:false,error:'INVALID_JSON'},400,cors)}
  if(data.schema_version!==1||typeof data.captcha_token!=='string'||!data.answers)return respond({saved:false,error:'INVALID'},400,cors);
  try{
   const form=new FormData();
   form.set('secret',env.TURNSTILE_SECRET_KEY);form.set('response',data.captcha_token);
   const verify=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:form,signal:AbortSignal.timeout(8000)});
   if(!verify.ok)return respond({saved:false,error:'CAPTCHA_UNAVAILABLE'},503,cors);
   const result=await verify.json();
   if(!result.success||result.hostname!==new URL(allowed).hostname)return respond({saved:false,error:'CAPTCHA_FAILED'},403,cors);
   const gas=await fetch(env.GAS_WEB_APP_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({secret:env.GAS_SHARED_SECRET,schema_version:1,language:data.language,answers:data.answers}),redirect:'follow',signal:AbortSignal.timeout(20000)});
   if(!gas.ok)return respond({saved:false,error:'STORAGE_FAILED'},502,cors);
   const reply=await gas.json();
   if(reply.saved!==true)return respond({saved:false,error:'STORAGE_REJECTED'},502,cors);
   return respond({saved:true},201,cors);
  }catch(e){console.error('Submission failed',String(e));return respond({saved:false,error:'SUBMISSION_FAILED'},502,cors)}
 }
};
