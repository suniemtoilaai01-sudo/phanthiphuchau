// Deploy as a public Edge Function (verify_jwt=false); keep service-role key in server secrets.
// Add CAPTCHA and persistent rate limiting before public launch.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const allowedOrigin = Deno.env.get('SURVEY_ALLOWED_ORIGIN') || '';
const cors = (origin:string) => ({
  'Access-Control-Allow-Origin': origin === allowedOrigin ? origin : 'null',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Vary': 'Origin'
});
const validCodes = {
  nationality:['kr','cn','mn','np','in','uz','other','prefer_not'],
  q1:['under20','20s','30s','40s','50plus'],
  purpose:['tourism','business','friends_family','study','residence','other'],
  places:['da_nang','nha_trang','phu_quoc','ho_chi_minh','ha_noi','da_lat','hoi_an','ha_long','other'],
  q4:['food','coffee','beach','low_cost','beer','friendly_people','football','motorbikes_city','other'],
  q5:['nature','food','prices','weather','resorts','friendliness','proximity','services','other'],
  q7:['youtube','sns','friends_family','tv','news','blogs','never'],
  q8:['da_nang','nha_trang','phu_quoc','ho_chi_minh','ha_noi','da_lat','other','unsure']
};
const one=(x:unknown,allowed:string[])=>typeof x==='string'&&allowed.includes(x);
const many=(x:unknown,allowed:string[],max=allowed.length)=>Array.isArray(x)&&x.length>0&&x.length<=max&&new Set(x).size===x.length&&x.every(v=>one(v,allowed));
const scale=(x:unknown)=>Number.isInteger(x)&&Number(x)>=1&&Number(x)<=5;
const valid=(a:any)=>a&&typeof a==='object'&&
 (a.name===undefined||(typeof a.name==='string'&&a.name.length<=80))&&
 (a.nationality===''||one(a.nationality,validCodes.nationality))&&
 one(a.q1,validCodes.q1)&&
 (a.q2==='no'||(a.q2==='yes'&&one(a.q2Purpose,validCodes.purpose)&&Array.isArray(a.q2Places)&&a.q2Places.every((v:unknown)=>one(v,validCodes.places))))&&
 scale(a.q3)&&many(a.q4,validCodes.q4,3)&&many(a.q5,validCodes.q5,3)&&
 Array.isArray(a.q6)&&a.q6.length===6&&a.q6.every((v:unknown)=>scale(v))&&
 many(a.q7,validCodes.q7)&&(!a.q7.includes('never')||a.q7.length===1)&&
 many(a.q8,validCodes.q8,2)&&(!a.q8.includes('unsure')||a.q8.length===1)&&
 scale(a.q9)&&typeof a.q10==='string'&&a.q10.length<=1000&&
 typeof a.q11==='string'&&a.q11.length<=1000;
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'';
 const headers={...cors(origin),'Content-Type':'application/json'};
 if(req.method==='OPTIONS')return new Response(null,{status:allowedOrigin&&origin===allowedOrigin?204:403,headers});
 if(req.method!=='POST'||!allowedOrigin||origin!==allowedOrigin)return new Response(JSON.stringify({saved:false}),{status:403,headers});
 const length=Number(req.headers.get('content-length')||0);
 if(length>16000)return new Response(JSON.stringify({saved:false}),{status:413,headers});
 try{
  const raw=await req.text();if(new TextEncoder().encode(raw).byteLength>16000)throw Error('too large');
  if(!(req.headers.get('content-type')||'').toLowerCase().startsWith('application/json')) return new Response(JSON.stringify({saved:false}),{status:415,headers});
  const body=JSON.parse(raw);
  if(body.schema_version!==1||!['ko','en','vi','zh-CN','mn','hi','ne','my','km'].includes(body.language)||!valid(body.answers))
    return new Response(JSON.stringify({saved:false}),{status:400,headers});
  const captchaSecret=Deno.env.get('TURNSTILE_SECRET_KEY');
  if(!captchaSecret || typeof body.captcha_token!=='string' || body.captcha_token.length>2048)
    return new Response(JSON.stringify({saved:false,reason:'CAPTCHA_REQUIRED'}),{status:403,headers});
  const verifyBody=new FormData();verifyBody.append('secret',captchaSecret);verifyBody.append('response',body.captcha_token);
  const captcha=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:verifyBody,signal:AbortSignal.timeout(8000)});
  const verification=await captcha.json();
  if(!verification.success || verification.hostname!==new URL(allowedOrigin).hostname)
    return new Response(JSON.stringify({saved:false,reason:'CAPTCHA_FAILED'}),{status:403,headers});
  const supabaseUrl=Deno.env.get('SUPABASE_URL');
  const serviceKey=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if(!supabaseUrl||!serviceKey)return new Response(JSON.stringify({saved:false,reason:'STORAGE_NOT_CONFIGURED'}),{status:503,headers});
  const db=createClient(supabaseUrl,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const {error}=await db.from('survey_responses').insert({schema_version:1,language:body.language,answers:body.answers});
  if(error)throw error;
  return new Response(JSON.stringify({saved:true}),{status:201,headers});
 }catch(_){return new Response(JSON.stringify({saved:false}),{status:500,headers})}
});
