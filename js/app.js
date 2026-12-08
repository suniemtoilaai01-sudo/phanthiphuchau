import {journey,postcard,hydratePostcard} from './journey.js?v=seven-language';
import {saveSurvey, isSubmissionConfigured} from './supabase.js?v=save-diagnostics';
// Production submissions are enabled only after an Edge Function URL is configured.
const TURNSTILE_SITE_KEY='0x4AAAAAAGlW3DinNjxHRNif'; // Public site key only, never the secret key.
const languages=["ko","en","vi","zh-CN","mn","hi","ne"];
const codes={
  "nationality": [
    "kr",
    "cn",
    "mn",
    "np",
    "in",
    "uz",
    "other",
    "prefer_not"
  ],
  "age": [
    "under20",
    "20s",
    "30s",
    "40s",
    "50plus"
  ],
  "visitPurpose": [
    "tourism",
    "business",
    "friends_family",
    "study",
    "residence",
    "other"
  ],
  "places": [
    "da_nang",
    "nha_trang",
    "phu_quoc",
    "ho_chi_minh",
    "ha_noi",
    "da_lat",
    "hoi_an",
    "ha_long",
    "other"
  ],
  "images": [
    "food",
    "coffee",
    "beach",
    "low_cost",
    "beer",
    "friendly_people",
    "football",
    "motorbikes_city",
    "other"
  ],
  "attractions": [
    "nature",
    "food",
    "prices",
    "weather",
    "resorts",
    "friendliness",
    "proximity",
    "services",
    "other"
  ],
  "sources": [
    "youtube",
    "sns",
    "friends_family",
    "tv",
    "news",
    "blogs",
    "never"
  ],
  "cities": [
    "da_nang",
    "nha_trang",
    "phu_quoc",
    "ho_chi_minh",
    "ha_noi",
    "da_lat",
    "other",
    "unsure"
  ]
};

let captchaWidget=null,captchaToken='',captchaScript=null;
let lang='ko',t={},step=-2,busy=false,finished=false;let languageRequest=0;const answers={name:'',nationality:'',q1:null,q2:null,q2Purpose:null,q2Places:[],q3:null,q4:[],q5:[],q6:[null,null,null,null,null,null],q7:[],q8:[],q9:null,q10:'',q11:''};const app=document.getElementById('app'),select=document.getElementById('lang');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opts=(key,multi=false,max=0,selected=[],group=key)=>{const arr=t.options[key];return (multi?'<p class="muted">'+esc(max?t.maxChoices.replace('{n}',max):t.multi)+'</p>':'')+'<div class="choices">'+codes[key].map((code,i)=>'<label class="choice"><input type="'+(multi?'checkbox':'radio')+'" name="'+esc(group)+'" value="'+esc(code)+'" '+(multi?selected.includes(code)?'checked':'':selected===code?'checked':'')+' data-key="'+key+'" data-max="'+max+'"><span>'+esc(arr[i])+'</span></label>').join('')+'</div>'};
const scale=(key,value,low=t.disagree,high=t.agree)=>'<p class="scale-endpoints">'+esc(low)+' (1) · '+esc(high)+' (5)</p><div class="choices scale">'+[1,2,3,4,5].map(n=>'<label class="choice"><input type="radio" name="'+key+'" value="'+n+'" '+(value===n?'checked':'')+'><span>'+n+'</span></label>').join('')+'</div>';
const textArea=(key)=>'<label>'+esc(t.optionalText)+'<textarea id="'+key+'" maxlength="1000"></textarea></label>';
function render(){
 if(captchaWidget!==null)window.turnstile.remove(captchaWidget);
 captchaWidget=null;
 captchaToken='';
 document.documentElement.lang=lang;document.getElementById('langLabel').textContent=t.language;select.value=lang;let content='';
if(step===-2){content='<section class="panel hero"><p class="tag">VIETNAM THROUGH YOUR EYES</p><h1>'+esc(t.topic)+'</h1><p class="survey-subtitle">'+esc(t.intro)+'</p><p lang="en">Discover Vietnam, One Perspective at a Time</p><p>'+esc(t.desc)+'</p><p>'+esc(t.purpose)+'</p><p>'+esc(t.privacy)+'</p><p class="muted">'+esc(t.duration)+'</p><button id="start">'+esc(t.start)+'</button></section>'}
else if(step===-1){content='<section class="panel"><p class="tag">INFO</p><h2>'+esc(t.anonymous)+'</h2><label>'+esc(t.name)+'<input id="name" type="text" maxlength="80" autocomplete="off" value="'+esc(answers.name)+'"></label><fieldset><legend>'+esc(t.nationality)+'</legend>'+opts('nationality',false,0,answers.nationality)+'</fieldset><div class="actions"><button class="secondary" id="back">'+esc(t.back)+'</button><button id="next">'+esc(t.next)+'</button></div></section>'}
else if(step>=0&&step<=10){const i=step;let body='';if(i===0)body=opts('age',false,0,answers.q1);if(i===1){body='<div class="choices">'+['yes','no'].map(v=>'<label class="choice"><input type="radio" name="visited" value="'+v+'" '+(answers.q2===v?'checked':'')+'>'+esc(t[v])+'</label>').join('')+'</div>';if(answers.q2==='yes')body+='<div class="sub"><fieldset><legend>'+esc(t.purposeVisit)+'</legend>'+opts('visitPurpose',false,0,answers.q2Purpose)+'</fieldset><fieldset><legend>'+esc(t.places)+'</legend>'+opts('places',true,0,answers.q2Places)+'</fieldset></div>'}if(i===2)body=scale('q3',answers.q3,t.low,t.high);if(i===3)body=opts('images',true,3,answers.q4);if(i===4)body=opts('attractions',true,3,answers.q5);if(i===5)body='<p class="muted">'+esc(t.allStatements)+'</p>'+t.q6.map((s,j)=>'<div class="statement"><strong>'+String.fromCharCode(97+j)+'. '+esc(s)+'</strong>'+scale('q6_'+j,answers.q6[j])+'</div>').join('');if(i===6)body=opts('sources',true,0,answers.q7);if(i===7)body=opts('cities',true,2,answers.q8);if(i===8)body=scale('q9',answers.q9,t.unlikely,t.likely);if(i===9||i===10)body=textArea('q'+(i+1));content='<section class="panel">'+journey(i,t)+'<h2>'+esc(t.q[i])+'</h2>'+postcard(i,t)+body+(i===10?'<div id="captcha-widget" style="margin:20px 0"></div>':'')+'<p class="error" id="error" role="alert"></p><div class="actions"><button class="secondary" id="back">'+esc(t.back)+'</button><button id="next">'+esc(i===10?t.submit:t.next)+'</button></div></section>'}
else{content='<section class="panel hero"><h1>'+esc(t.thanks)+'</h1><p>Discover Vietnam, One Perspective at a Time</p></section>'}
app.innerHTML=content;document.getElementById('start')?.addEventListener('click',()=>{step=-1;render()});document.getElementById('back')?.addEventListener('click',()=>{step--;render()});document.getElementById('next')?.addEventListener('click',advance);document.querySelectorAll('input[type=radio],input[type=checkbox]').forEach(el=>el.addEventListener('change',()=>update(el)));if(step===9||step===10)document.getElementById('q'+(step+1)).value=answers['q'+(step+1)];if(step>=0&&step<=10)hydratePostcard(step);if(step===10)mountCaptcha();}
function mountCaptcha(){
 if(!TURNSTILE_SITE_KEY)return;
 const node=document.getElementById('captcha-widget');
 const mount=()=>{
  if(!node?.isConnected||captchaWidget!==null)return;
  captchaWidget=window.turnstile.render(node,{
   sitekey:TURNSTILE_SITE_KEY,
   callback:token=>{if(node.isConnected)captchaToken=token},
   'expired-callback':()=>{if(node.isConnected)captchaToken=''},
   'error-callback':()=>{if(node.isConnected)captchaToken=''}
  });
 };
 if(window.turnstile){mount();return}
 if(!captchaScript){
  captchaScript=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
   script.async=true;
   script.onload=resolve;
   script.onerror=()=>{script.remove();reject()};
   document.head.append(script);
  }).catch(()=>{captchaScript=null});
 }
 captchaScript.then(()=>{
  if(window.turnstile)mount();
  else if(node?.isConnected)document.getElementById('error').textContent=t.saveError;
 });
}
function update(el){if(step===-1){answers.nationality=el.value;return}if(step===0)answers.q1=el.value;if(step===1){if(el.name==='visited'){answers.q2=el.value;if(el.value==='no'){answers.q2Purpose=null;answers.q2Places=[]}render()}else if(el.name==='visitPurpose')answers.q2Purpose=el.value;else answers.q2Places=checked('places')}if(step===2)answers.q3=Number(el.value);if(step===3||step===4||step===6||step===7){const k=({3:'q4',4:'q5',6:'q7',7:'q8'})[step],group=({3:'images',4:'attractions',6:'sources',7:'cities'})[step],max=({3:3,4:3,6:0,7:2})[step];let chosen=checked(group);if(group==='sources'&&chosen.includes('never'))chosen=el.value==='never'?['never']:chosen.filter(x=>x!=='never');if(group==='cities'&&chosen.includes('unsure'))chosen=el.value==='unsure'?['unsure']:chosen.filter(x=>x!=='unsure');if(max&&chosen.length>max){el.checked=false;document.getElementById('error').textContent=t.limit;return}answers[k]=chosen;document.querySelectorAll('input[name="'+group+'"]').forEach(x=>x.checked=chosen.includes(x.value));document.getElementById('error').textContent=''}if(step===5)answers.q6[Number(el.name.split('_')[1])]=Number(el.value);if(step===8)answers.q9=Number(el.value)}
function checked(name){return [...document.querySelectorAll('input[name="'+name+'"]:checked')].map(x=>x.value)}
function valid(){if(step===-1)return true;if(step===0)return !!answers.q1;if(step===1)return answers.q2==='no'||(answers.q2==='yes'&&!!answers.q2Purpose);if(step===2)return answers.q3!==null;if(step===3)return answers.q4.length>0&&answers.q4.length<=3;if(step===4)return answers.q5.length>0&&answers.q5.length<=3;if(step===5)return answers.q6.every(x=>Number.isInteger(x)&&x>=1&&x<=5);if(step===6)return answers.q7.length>0;if(step===7)return answers.q8.length>0&&answers.q8.length<=2;if(step===8)return answers.q9!==null;return true}
function responseBackup(payload) {
 const columns=['received_at','schema_version','language','name','nationality','q1','q2','q2Purpose','q2Places','q3','q4','q5','q6_1','q6_2','q6_3','q6_4','q6_5','q6_6','q7','q8','q9','q10','q11'];
 const a=payload.answers;
 const values=['',payload.schema_version,payload.language,a.name,a.nationality,a.q1,a.q2,a.q2Purpose,a.q2Places.join('|'),a.q3,a.q4.join('|'),a.q5.join('|'),...a.q6,a.q7.join('|'),a.q8.join('|'),a.q9,a.q10,a.q11];
 const cell=value=>{
  let text=String(value??'');
  if(/^[\s]*[=+@-]/.test(text))text="'"+text;
  return '"'+text.replace(/"/g,'""')+'"';
 };
 return '\uFEFF'+columns.join(',')+'\r\n'+values.map(cell).join(',')+'\r\n';
}
function offerResponseBackup(errorEl,payload){
 const button=document.createElement('button');
 button.type='button';
 button.className='secondary';
 button.id='response-backup';
 button.textContent=t.backup;
 button.addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob([responseBackup(payload)],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='vietnam-survey-unconfirmed-'+new Date().toISOString().replace(/[:.]/g,'-')+'.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 errorEl.after(button);
}
async function advance(){
 if(busy||finished)return;
 if(step===-1)answers.name=document.getElementById('name').value.trim();
 if(step===9||step===10)answers['q'+(step+1)]=document.getElementById('q'+(step+1)).value.trim();
 if(!valid()){document.getElementById('error').textContent=t.required;return}
 if(step!==10){step++;render();return}
 const errorEl=document.getElementById('error');
 if(!isSubmissionConfigured()||!TURNSTILE_SITE_KEY){errorEl.textContent=t.configError;return}
 if(!captchaToken){errorEl.textContent=t.security;return}
 busy=true;const button=document.getElementById('next');button.disabled=true;select.disabled=true;document.getElementById('back').disabled=true;button.textContent=t.saving;
 errorEl.textContent='';
 document.getElementById('response-backup')?.remove();
 const payload={schema_version:1,language:lang,answers:structuredClone(answers),captcha_token:captchaToken};
 try{
  await saveSurvey(payload);
  finished=true;step=11;render();
 }catch(error){errorEl.textContent=t.saveError+(error.saveCode?' ['+error.saveCode+']':'');offerResponseBackup(errorEl,payload);button.disabled=false;captchaToken='';if(window.turnstile&&captchaWidget!==null)window.turnstile.reset(captchaWidget)}
 finally{busy=false;select.disabled=false;if(button.isConnected){button.textContent=t.submit;document.getElementById('back').disabled=false}}
}
async function setLanguage(next){
 if(!languages.includes(next)||busy)return;
 const request=++languageRequest;
 const response=await fetch('./locales/'+next+'.json?v=seven-language');
 if(!response.ok)throw Error('translation missing');
 const translation=await response.json();
 if(request!==languageRequest||busy)return;
 if(step===-1&&document.getElementById('name'))answers.name=document.getElementById('name').value;
 if(step===9||step===10){const field=document.getElementById('q'+(step+1));if(field)answers['q'+(step+1)]=field.value}
 t=translation;lang=next;render();
}
select.addEventListener('change',()=>setLanguage(select.value).catch(()=>{select.value=lang}));setLanguage('ko').catch(()=>{app.textContent='Unable to load translations.'});
