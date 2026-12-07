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
 ['Miền Nam','Cà phê sữa đá · Đời sống thường ngày','Vietnam iced coffee ca phe sua da'],
 ['Phú Quốc','Biển đảo · Du lịch','Phu Quoc island Vietnam']
];
const cache=new Map();
const photoLicense=/^(cc0|public domain|cc-by(?:-sa)?(?:-\d+(?:\.\d+)?)?)$/i;
async function getPhoto(term){
 if(cache.has(term))return cache.get(term);
 const promise=(async()=>{
  const api=new URL('https://commons.wikimedia.org/w/api.php');
  api.searchParams.set('action','query');api.searchParams.set('generator','search');api.searchParams.set('gsrsearch','filetype:bitmap '+term);api.searchParams.set('gsrnamespace','6');api.searchParams.set('gsrlimit','12');api.searchParams.set('prop','imageinfo');api.searchParams.set('iiprop','url|extmetadata|mime');api.searchParams.set('iiurlwidth','800');api.searchParams.set('format','json');api.searchParams.set('origin','*');
  const response=await fetch(api.toString());if(!response.ok)throw Error('image fetch failed');
  const pages=Object.values((await response.json()).query?.pages||{});
  for(const page of pages){const info=page.imageinfo?.[0],license=info?.extmetadata?.LicenseShortName?.value||'';if(info?.mime?.startsWith('image/')&&photoLicense.test(license.replace(/\\s+/g,'-'))&&info.thumburl)return {url:info.thumburl,source:info.descriptionurl,license,title:page.title};}
  return null;
 })().catch(()=>null);cache.set(term,promise);return promise;
}
export function journey(step){const pts=Array.from({length:11},(_,i)=>({x:24+i*55,y:40+15*Math.sin(i*Math.PI/2)}));const d=pts.map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join(' ');const end=pts[Math.max(0,Math.min(10,step))];const partial=pts.slice(0,step+1).map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join(' ');return '<div class="journey" aria-label="Question '+(step+1)+' of 11"><div class="journey-meta"><span>START · HÀ NỘI</span><span>'+(step+1)+' / 11</span><span>FINISH · VIETNAM</span></div><svg viewBox="0 0 600 92" role="img" aria-label="11-stop journey progress"><path class="trail" d="'+d+'"/><path class="done" d="'+partial+'"/>'+pts.map((p,i)=>'<circle class="dot '+(i<=step?'passed':'')+'" cx="'+p.x+'" cy="'+p.y+'" r="7"/>').join('')+'<g transform="translate('+end.x+' '+(end.y-19)+')"><path class="plane" d="M-12 5 L13 -5 L2 15 L-1 5 Z"/></g></svg></div>'}
export function postcard(step){const item=postcards[step];return '<aside class="postcard" aria-label="Vietnam travel postcard"><div class="postcard-photo" id="postcard-photo"></div><div class="postcard-copy"><span class="tag">DISCOVER A PLACE</span><strong>'+item[0]+'</strong><p>'+item[1]+'</p><small>Vietnam Through Your Eyes</small><div id="photo-credit"></div></div></aside>'}
export async function hydratePostcard(step){const item=postcards[step],target=document.getElementById('postcard-photo');if(!target)return;const photo=await getPhoto(item[2]);if(!photo||!target.isConnected)return;const img=document.createElement('img');img.src=photo.url;img.alt=item[1];img.loading='lazy';target.replaceChildren(img);const credit=document.getElementById('photo-credit');if(credit){const a=document.createElement('a');a.href=photo.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Wikimedia Commons · '+photo.license;credit.replaceChildren(a)}}
export {getPhoto,postcards};
