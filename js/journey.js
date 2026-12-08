// Fixed 11-step curved path: SVG is ONLY a progress illustration, never a territorial map.
const postcards=[
 ['Hà Nội','Phở Hà Nội · Ẩm thực đường phố','Vietnam Hanoi pho street food'],
 ['Hạ Long','Vịnh Hạ Long · Di sản thiên nhiên','Ha Long Bay Vietnam'],
 ['Hà Nội','Xe máy · Nhịp sống đô thị','Vietnam Hanoi motorbikes street'],
 ['Huế','Cố đô Huế · Di sản kiến trúc','Hue imperial citadel Vietnam'],
 ['Đà Nẵng','Biển và cầu · Thành phố ven biển','Da Nang beach Vietnam'],
 ['Hội An','Đèn lồng · Phố cổ','Hoi An lanterns old town Vietnam'],
 ['Miền Trung','Bánh mì · Ẩm thực Việt','Vietnam banh mi street food'],
 ['Đà Lạt','Cao nguyên · Cà phê','Da Lat Vietnam coffee'],
 ['TP. Hồ Chí Minh','Giao thông · Nhịp sống thành phố','Ho Chi Minh City motorbikes Vietnam'],
 ['Miền Tây · Cần Thơ','Chợ nổi Cái Răng · Văn hóa sông nước','Cai Rang floating market Can Tho Vietnam'],
 ['Phú Quốc','Biển đảo · Du lịch','Phu Quoc island Vietnam']
];
const cache=new Map();
const photoLicense=/^(cc0|public.domain|cc-by(?:-sa)?(?:-\d+(?:\.\d+)?)?)$/i;
// Search results are not automatically proof that the photo depicts the named place.
// Reject weak matches rather than displaying a misleading image.
const strictRules=[
 {terms:['Hanoi','Ha Noi','Hà Nội'],match:/\b(hanoi|ha.noi|hà.nội)\b/i},
 {terms:['Ha Long','Halong'],match:/\b(ha.long|halong)\b/i},
 {terms:['Hanoi','Ha Noi','Hà Nội'],match:/\b(hanoi|ha.noi|hà.nội)\b/i},
 {terms:['Hue','Huế'],match:/\b(hue|huế)\b/i},
 {terms:['Da Nang','Danang','Đà Nẵng'],match:/\b(da.nang|danang|đà.nẵng)\b/i},
 {terms:['Hoi An','Hội An'],match:/\b(hoi.an|hội.an)\b/i},
 {terms:['banh mi','bánh mì'],match:/\b(banh.mi|bánh.mì)\b/i},
 {terms:['Da Lat','Dalat','Đà Lạt'],match:/\b(da.lat|dalat|đà.lạt)\b/i},
 {terms:['Ho Chi Minh','Saigon','Sài Gòn'],match:/\b(ho.chi.minh|saigon|sài.gòn)\b/i},
 {terms:['Cai Rang','Cái Răng','Can Tho','Cần Thơ'],match:/\b(cai.rang|cái.răng|can.tho|cần.thơ)\b/i},
 {terms:['Phu Quoc','Phú Quốc'],match:/\b(phu.quoc|phú.quốc)\b/i}
];
const sceneRules={
 'Vietnam Hanoi pho street food':/\b(pho|phở)\b/i,
 'Ha Long Bay Vietnam':/\b(ha.long|halong)\b/i,
 'Hue imperial citadel Vietnam':/\b(hue|huế)\b/i,
 'Hoi An lanterns old town Vietnam':/\b(hoi.an|hội.an)\b/i,
 'Cai Rang floating market Can Tho Vietnam':/\b(cai.rang|cái.răng|can.tho|cần.thơ)\b/i
};
export async function getPhoto(term,match){
 const key=term+'|'+String(match||'');if(cache.has(key))return cache.get(key);
 const promise=(async()=>{
  const api=new URL('https://commons.wikimedia.org/w/api.php');
  api.searchParams.set('action','query');api.searchParams.set('generator','search');api.searchParams.set('gsrsearch','filetype:bitmap '+term);
  api.searchParams.set('gsrnamespace','6');api.searchParams.set('gsrlimit','30');api.searchParams.set('prop','imageinfo');
  api.searchParams.set('iiprop','url|extmetadata|mime');api.searchParams.set('iiurlwidth','800');
  api.searchParams.set('format','json');api.searchParams.set('origin','*');
  const response=await fetch(api.toString());if(!response.ok)throw Error('image fetch failed');
  const pages=Object.values((await response.json()).query?.pages||{});
  for(const page of pages){
   const info=page.imageinfo?.[0],license=info?.extmetadata?.LicenseShortName?.value||'';
   const title=String(page.title||'').replace(/^File:/,'').replace(/[_-]/g,' ');
   if(match&&!match.test(title))continue;
   if(info?.mime?.startsWith('image/')&&photoLicense.test(license.replace(/\s+/g,'-'))&&info.thumburl)
    return {url:info.thumburl,source:info.descriptionurl,license,title:page.title,author:new DOMParser().parseFromString(info.extmetadata?.Artist?.value||'', 'text/html').body.textContent.trim()};
  }
  return null;
 })().catch(()=>null);cache.set(key,promise);return promise;
}
export function postcardPhotoRule(step){return strictRules[step]?.match||null}
export function discoveryPhotoRule(term){return sceneRules[term]||null}

export function journey(step,t){
 const points=Array.from({length:11},(_,i)=>({x:30+i*54,y:48+16*Math.sin(i*Math.PI/3)}));
 const route=points.slice(1).map((p,i)=>{
  const from=points[i], middle=(from.x+p.x)/2;
  return `C ${middle} ${from.y}, ${middle} ${p.y}, ${p.x} ${p.y}`;
 });
 const start=`M ${points[0].x} ${points[0].y}`;
 const current=points[step];
 return `<div class="journey"><div class="journey-meta"><span>${t.departure}</span><strong>${step+1} / 11</strong><span>${t.arrival}</span></div>
 <svg viewBox="0 0 600 84" aria-hidden="true">
 <path class="trail" d="${start} ${route.join(' ')}"/><path class="done" d="${start} ${route.slice(0,step).join(' ')}"/>
 ${points.map((p,i)=>`<circle class="dot ${i<=step?'passed':''}" cx="${p.x}" cy="${p.y}" r="6"/>`).join('')}
 <g transform="translate(${current.x} ${current.y-17})"><path class="plane" d="M-13 -2 L13 -9 L4 11 L-1 3 Z"/><path stroke="white" stroke-width="1.1" d="M-1 3 L13 -9"/></g></svg></div>`;
}
export function postcard(step,t){
 return `<aside class="postcard"><div class="postcard-photo" id="postcard-photo"></div><div class="postcard-copy"><span class="tag">${t.explore}</span><strong>${postcards[step][0]}</strong><div id="photo-credit"></div></div></aside>`;
}
export async function hydratePostcard(step){
 const [place,,term]=postcards[step];
 const target=document.getElementById('postcard-photo');
 const credit=document.getElementById('photo-credit');
 const photo=await getPhoto(term,postcardPhotoRule(step));
 if(!target?.isConnected||!photo)return;
 const img=new Image();
 img.alt=place;
 img.onload=()=>{
  if(!target.isConnected)return;
  target.replaceChildren(img);
  const link=document.createElement('a');
  link.href=photo.source;
  link.target='_blank';
  link.rel='noopener noreferrer';
  link.textContent=(photo.author?photo.author+' · ':'')+'Wikimedia Commons · '+photo.license;
  credit.replaceChildren(link);
 };
 img.src=photo.url;
}
export {postcards};
