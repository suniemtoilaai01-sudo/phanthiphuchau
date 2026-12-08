import {journey,postcard,hydratePostcard} from './journey.js';
import {startDiscover} from './discover.js';
import {saveSurvey, isSubmissionConfigured} from './supabase.js?v=save-diagnostics';
// Production submissions are enabled only after an Edge Function URL is configured.
const TURNSTILE_SITE_KEY='0x4AAAAAAGlW3DinNjxHRNif'; // Public site key only, never the secret key.
const languages=['ko','en','vi','zh-CN','mn','hi','ne','my','km'];
const labels={
nationality:{codes:['kr','cn','mn','np','in','uz','other','prefer_not'],ko:['한국','중국','몽골','네팔','인도','우즈베키스탄','기타','응답하지 않음'],en:['South Korea','China','Mongolia','Nepal','India','Uzbekistan','Other','Prefer not to say'],vi:['Hàn Quốc','Trung Quốc','Mông Cổ','Nepal','Ấn Độ','Uzbekistan','Khác','Không muốn trả lời'],'zh-CN':['韩国','中国','蒙古','尼泊尔','印度','乌兹别克斯坦','其他','不愿回答'],mn:['Солонгос','Хятад','Монгол','Балба','Энэтхэг','Узбекистан','Бусад','Хариулахгүй'],hi:['दक्षिण कोरिया','चीन','मंगोलिया','नेपाल','भारत','उज़्बेकिस्तान','अन्य','उत्तर नहीं देना'],ne:['दक्षिण कोरिया','चीन','मङ्गोलिया','नेपाल','भारत','उज्बेकिस्तान','अन्य','उत्तर दिन चाहन्न']},
age:{codes:['under20','20s','30s','40s','50plus'],ko:['20세 미만','20–29세','30–39세','40–49세','50세 이상'],en:['Under 20','20–29','30–39','40–49','50 or older'],vi:['Dưới 20','20–29','30–39','40–49','Từ 50 trở lên'],'zh-CN':['20岁以下','20–29岁','30–39岁','40–49岁','50岁及以上'],mn:['20-оос доош','20–29','30–39','40–49','50 ба түүнээс дээш'],hi:['20 से कम','20–29','30–39','40–49','50 या अधिक'],ne:['२० भन्दा कम','२०–२९','३०–३९','४०–४९','५० वा माथि']},
visitPurpose:{codes:['tourism','business','friends_family','study','residence','other'],ko:['관광','업무','가족·친구 방문','학업','거주','기타'],en:['Tourism','Business','Family/friends','Study','Residence','Other'],vi:['Du lịch','Công việc','Thăm gia đình/bạn bè','Học tập','Cư trú','Khác'],'zh-CN':['旅游','工作','探亲访友','学习','居住','其他'],mn:['Аялал','Ажил','Гэр бүл/найз','Суралцах','Амьдрах','Бусад'],hi:['पर्यटन','काम','परिवार/दोस्त','पढ़ाई','निवास','अन्य'],ne:['पर्यटन','काम','परिवार/साथी','अध्ययन','बसोबास','अन्य']},
places:{codes:['da_nang','nha_trang','phu_quoc','ho_chi_minh','ha_noi','da_lat','hoi_an','ha_long','other'],ko:['다낭','나트랑','푸꾸옥','호찌민','하노이','달랏','호이안','하롱','기타'],en:['Da Nang','Nha Trang','Phu Quoc','Ho Chi Minh City','Hanoi','Da Lat','Hoi An','Ha Long','Other'],vi:['Đà Nẵng','Nha Trang','Phú Quốc','TP. Hồ Chí Minh','Hà Nội','Đà Lạt','Hội An','Hạ Long','Khác'],'zh-CN':['岘港','芽庄','富国岛','胡志明市','河内','大叻','会安','下龙','其他'],mn:['Да Нанг','Ня Чанг','Фукуок','Хо Ши Мин','Ханой','Да Лат','Хой Ан','Ха Лонг','Бусад'],hi:['दा नांग','न्हा ट्रांग','फु क्वोक','हो ची मिन्ह सिटी','हनोई','दा लात','होई आन','हा लॉन्ग','अन्य'],ne:['दा नाङ','न्हा ट्राङ','फु क्वोक','हो ची मिन्ह','हानोई','दा लात','होई आन','हा लङ','अन्य']},
images:{codes:['food','coffee','beach','low_cost','beer','friendly_people','football','motorbikes_city','other'],ko:['음식','커피','해변·리조트','저렴한 비용','맥주','사람·친절함','축구','오토바이·도시 풍경','기타'],en:['Food','Coffee','Beaches & resorts','Low costs','Beer','People & friendliness','Football','Motorbikes & cityscapes','Other'],vi:['Ẩm thực','Cà phê','Biển và khu nghỉ dưỡng','Chi phí thấp','Bia','Con người và sự thân thiện','Bóng đá','Xe máy và cảnh quan đô thị','Khác'],'zh-CN':['美食','咖啡','海滩与度假村','低消费','啤酒','人们与友善','足球','摩托车与城市景观','其他'],mn:['Хоол','Кофе','Далайн эрэг, амралт','Хямд өртөг','Шар айраг','Хүмүүс, найрсаг байдал','Хөлбөмбөг','Мотоцикл, хот','Бусад'],hi:['भोजन','कॉफी','समुद्र तट और रिसॉर्ट','कम खर्च','बीयर','लोग और मित्रता','फ़ुटबॉल','मोटरसाइकिल और शहर','अन्य'],ne:['खाना','कफी','समुद्री किनार र रिसोर्ट','कम खर्च','बियर','मानिस र मित्रता','फुटबल','मोटरसाइकल र सहर','अन्य']},
attractions:{codes:['nature','food','prices','weather','resorts','friendliness','proximity','services','other'],ko:['자연·풍경','음식','물가','날씨','휴양','친절함','지리적 거리','서비스 편리성','기타'],en:['Nature & scenery','Food','Prices','Weather','Resorts','Friendliness','Geographic proximity','Convenient services','Other'],vi:['Phong cảnh và thiên nhiên','Ẩm thực','Giá cả','Thời tiết','Nghỉ dưỡng','Sự thân thiện','Khoảng cách địa lý','Sự tiện lợi của dịch vụ','Khác'],'zh-CN':['自然风景','美食','价格','天气','度假','友善','地理距离','服务便利','其他'],mn:['Байгаль','Хоол','Үнэ','Цаг агаар','Амралт','Найрсаг байдал','Ойр зай','Үйлчилгээ','Бусад'],hi:['प्रकृति और दृश्य','भोजन','कीमतें','मौसम','रिसॉर्ट','मित्रता','भौगोलिक दूरी','सुविधाजनक सेवाएं','अन्य'],ne:['प्रकृति र दृश्य','खाना','मूल्य','मौसम','रिसोर्ट','मित्रता','भौगोलिक दूरी','सुविधाजनक सेवा','अन्य']},
sources:{codes:['youtube','sns','friends_family','tv','news','blogs','never'],ko:['유튜브','SNS','가족·친구','TV','뉴스','블로그·온라인 커뮤니티','찾아본 적 없음'],en:['YouTube','Social media','Family/friends','Television','News','Blogs/online communities','Never searched'],vi:['YouTube','Mạng xã hội','Gia đình/bạn bè','Truyền hình','Tin tức','Blog/cộng đồng trực tuyến','Chưa từng tìm kiếm'],'zh-CN':['YouTube','社交媒体','家人/朋友','电视','新闻','博客/网络社区','从未搜索'],mn:['YouTube','Сошиал','Гэр бүл/найз','Телевиз','Мэдээ','Блог/цахим бүлэг','Хайж байгаагүй'],hi:['YouTube','सोशल मीडिया','परिवार/दोस्त','टीवी','समाचार','ब्लॉग/ऑनलाइन समुदाय','कभी नहीं खोजा'],ne:['YouTube','सामाजिक सञ्जाल','परिवार/साथी','टेलिभिजन','समाचार','ब्लग/अनलाइन समुदाय','कहिल्यै नखोजेको']},
cities:{codes:['da_nang','nha_trang','phu_quoc','ho_chi_minh','ha_noi','da_lat','other','unsure'],ko:['다낭','나트랑','푸꾸옥','호찌민','하노이','달랏','기타','아직 정하지 않음'],en:['Da Nang','Nha Trang','Phu Quoc','Ho Chi Minh City','Hanoi','Da Lat','Other','No specific destination'],vi:['Đà Nẵng','Nha Trang','Phú Quốc','TP. Hồ Chí Minh','Hà Nội','Đà Lạt','Khác','Chưa có địa điểm cụ thể'],'zh-CN':['岘港','芽庄','富国岛','胡志明市','河内','大叻','其他','暂无具体地点'],mn:['Да Нанг','Ня Чанг','Фукуок','Хо Ши Мин','Ханой','Да Лат','Бусад','Тодорхойгүй'],hi:['दा नांग','न्हा ट्रांग','फु क्वोक','हो ची मिन्ह','हनोई','दा लात','अन्य','कोई विशेष स्थान नहीं'],ne:['दा नाङ','न्हा ट्राङ','फु क्वोक','हो ची मिन्ह','हानोई','दा लात','अन्य','निश्चित ठाउँ छैन']}
};

// Localized option labels for Myanmar and Khmer; stable codes are unchanged.
Object.assign(labels.nationality,{my:['တောင်ကိုရီးယား','တရုတ်','မွန်ဂိုလီးယား','နီပေါ','အိန္ဒိယ','ဥဇဘက်ကစ္စတန်','အခြား','မဖြေလိုပါ'],km:['កូរ៉េខាងត្បូង','ចិន','ម៉ុងហ្គោលី','នេប៉ាល់','ឥណ្ឌា','អ៊ូសបេគីស្ថាន','ផ្សេងទៀត','មិនចង់ឆ្លើយ']});
Object.assign(labels.age,{my:['၂၀ နှစ်အောက်','၂၀–၂၉','၃၀–၃၉','၄၀–၄၉','၅၀ နှစ်နှင့်အထက်'],km:['ក្រោម ២០ ឆ្នាំ','២០–២៩','៣០–៣៩','៤០–៤៩','៥០ ឆ្នាំឡើង']});
Object.assign(labels.visitPurpose,{my:['အပန်းဖြေ','အလုပ်','မိသားစု/မိတ်ဆွေ','ပညာသင်','နေထိုင်','အခြား'],km:['ទេសចរណ៍','ការងារ','គ្រួសារ/មិត្តភក្តិ','សិក្សា','ស្នាក់នៅ','ផ្សេងទៀត']});
Object.assign(labels.places,{my:['ဒါနန်း','ညာချန်း','ဖူကွတ်','ဟိုချီမင်း','ဟနွိုင်း','ဒါလတ်','ဟွိုင်အန်း','ဟာလောင်း','အခြား'],km:['ដាណាង','ញ៉ាត្រាង','ភូកុក','ហូជីមិញ','ហាណូយ','ដាឡាត់','ហូយអាន','ហាឡុង','ផ្សេងទៀត']});
Object.assign(labels.images,{my:['အစားအစာ','ကော်ဖီ','ကမ်းခြေ/အပန်းဖြေစခန်း','ကုန်ကျစရိတ်နည်း','ဘီယာ','လူများ/ဖော်ရွေမှု','ဘောလုံး','မော်တော်ဆိုင်ကယ်/မြို့','အခြား'],km:['ម្ហូបអាហារ','កាហ្វេ','ឆ្នេរ/រមណីយដ្ឋាន','ចំណាយទាប','ស្រាបៀរ','មនុស្ស/ភាពរួសរាយ','បាល់ទាត់','ម៉ូតូ/ទេសភាពទីក្រុង','ផ្សេងទៀត']});
Object.assign(labels.attractions,{my:['သဘာဝရှုခင်း','အစားအစာ','ဈေးနှုန်း','ရာသီဥတု','အပန်းဖြေစခန်း','ဖော်ရွေမှု','နီးကပ်မှု','ဝန်ဆောင်မှုအဆင်ပြေမှု','အခြား'],km:['ធម្មជាតិ/ទេសភាព','ម្ហូបអាហារ','តម្លៃ','អាកាសធាតុ','រមណីយដ្ឋាន','ភាពរួសរាយ','ចម្ងាយជិត','សេវាកម្មងាយស្រួល','ផ្សេងទៀត']});
Object.assign(labels.sources,{my:['YouTube','လူမှုကွန်ရက်','မိသားစု/မိတ်ဆွေ','ရုပ်မြင်သံကြား','သတင်း','ဘလော့ဂ်/အွန်လိုင်းအသိုင်းအဝိုင်း','မရှာဖူးပါ'],km:['YouTube','បណ្តាញសង្គម','គ្រួសារ/មិត្តភក្តិ','ទូរទស្សន៍','ព័ត៌មាន','ប្លុក/សហគមន៍អនឡាញ','មិនដែលស្វែងរក']});
Object.assign(labels.cities,{my:['ဒါနန်း','ညာချန်း','ဖူကွတ်','ဟိုချီမင်း','ဟနွိုင်း','ဒါလတ်','အခြား','မသတ်မှတ်ရသေး'],km:['ដាណាង','ញ៉ាត្រាង','ភូកុក','ហូជីមិញ','ហាណូយ','ដាឡាត់','ផ្សេងទៀត','មិនទាន់កំណត់']});

let captchaWidget=null,captchaToken='',captchaScript=null;
let lang='ko',t={},step=-2,busy=false,finished=false;let stopDiscover=null;const answers={name:'',nationality:'',q1:null,q2:null,q2Purpose:null,q2Places:[],q3:null,q4:[],q5:[],q6:[null,null,null,null,null,null],q7:[],q8:[],q9:null,q10:'',q11:''};const app=document.getElementById('app'),select=document.getElementById('lang');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opts=(key,multi=false,max=0,selected=[],group=key)=>{let d=labels[key],arr=d[lang]||d.en;return '<div class="choices">'+d.codes.map((code,i)=>'<label class="choice"><input type="'+(multi?'checkbox':'radio')+'" name="'+esc(group)+'" value="'+esc(code)+'" '+(multi?selected.includes(code)?'checked':'':selected===code?'checked':'')+' data-key="'+key+'" data-max="'+max+'"><span>'+esc(arr[i])+'</span></label>').join('')+'</div>'};
const scale=(key,value)=>'<div class="choices">'+[1,2,3,4,5].map(n=>'<label class="choice"><input type="radio" name="'+key+'" value="'+n+'" '+(value===n?'checked':'')+'><span>'+n+'</span></label>').join('')+'</div>';
const textArea=(key)=>'<textarea id="'+key+'" maxlength="1000" placeholder="1–2"></textarea>';
const submitText=()=>({ko:'응답 제출',en:'Submit responses',vi:'Gửi câu trả lời','zh-CN':'提交问卷',mn:'Хариулт илгээх',hi:'उत्तर भेजें',ne:'उत्तर पठाउनुहोस्',my:'အဖြေများ ပို့ရန်',km:'ផ្ញើចម្លើយ'})[lang]||'Submit responses';
const saveFailure=()=>({ko:'저장에 실패했습니다. 답변은 유지됩니다. 다시 시도해 주세요.',en:'Could not save. Your answers are retained; please try again.',vi:'Chưa lưu được câu trả lời. Nội dung vẫn được giữ, vui lòng thử lại.','zh-CN':'保存失败，答案已保留，请重试。',mn:'Хадгалж чадсангүй. Хариултууд хэвээр байна. Дахин оролдоно уу.',hi:'सहेजा नहीं जा सका। आपके उत्तर सुरक्षित हैं, फिर प्रयास करें।',ne:'सुरक्षित गर्न सकिएन। उत्तर यथावत् छन्, फेरि प्रयास गर्नुहोस्।',my:'သိမ်းဆည်း၍ မရပါ။ အဖြေများကို ထိန်းထားပါသည်။ ထပ်ကြိုးစားပါ။',km:'មិនអាចរក្សាទុកបានទេ។ ចម្លើយនៅតែមាន សូមព្យាយាមម្ដងទៀត។'})[lang]||'Save failed';
const notConfigured=()=>({ko:'설문 제출 서버가 아직 설정되지 않았습니다.',en:'Survey submission is not configured yet.',vi:'Chưa cấu hình máy chủ lưu câu trả lời.','zh-CN':'尚未配置问卷提交服务器。',mn:'Судалгааны серверийг тохируулаагүй байна.',hi:'सर्वेक्षण सबमिशन सर्वर अभी कॉन्फ़िगर नहीं है।',ne:'सर्वेक्षण सर्भर अझै सेट गरिएको छैन।',my:'စစ်တမ်းတင်သွင်းမှု ဆာဗာကို မသတ်မှတ်ရသေးပါ။',km:'ម៉ាស៊ីនមេបញ្ជូនចម្លើយមិនទាន់បានកំណត់ទេ។'})[lang]||'Not configured';
function render(){
 if(captchaWidget!==null)window.turnstile.remove(captchaWidget);
 captchaWidget=null;
 captchaToken='';
 document.documentElement.lang=lang;document.getElementById('langLabel').textContent='Language';select.value=lang;let content='';
if(step===-2){content='<section class="panel hero"><p class="tag">VIETNAM THROUGH YOUR EYES</p><h1>'+esc(t.intro)+'</h1><p>'+esc(t.desc)+'</p><p>'+esc(t.purpose)+'</p><p>'+esc(t.privacy)+'</p><p class="muted">'+esc(t.duration)+'</p><button id="start">'+esc(t.start)+'</button></section>'}
else if(step===-1){content='<section class="panel"><p class="tag">INFO</p><h2>'+esc(t.anonymous)+'</h2><label>'+esc(t.name)+'<input id="name" type="text" maxlength="80" autocomplete="off" value="'+esc(answers.name)+'"></label><fieldset><legend>'+esc(t.nationality)+'</legend>'+opts('nationality',false,0,answers.nationality)+'</fieldset><div class="actions"><button class="secondary" id="back">'+esc(t.back)+'</button><button id="next">'+esc(t.next)+'</button></div></section>'}
else if(step>=0&&step<=10){const i=step;let body='';if(i===0)body=opts('age',false,0,answers.q1);if(i===1){body='<div class="choices">'+['yes','no'].map(v=>'<label class="choice"><input type="radio" name="visited" value="'+v+'" '+(answers.q2===v?'checked':'')+'>'+esc(t[v])+'</label>').join('')+'</div>';if(answers.q2==='yes')body+='<div class="sub"><fieldset><legend>'+esc(t.purposeVisit)+'</legend>'+opts('visitPurpose',false,0,answers.q2Purpose)+'</fieldset><fieldset><legend>'+esc(t.places)+'</legend>'+opts('places',true,0,answers.q2Places)+'</fieldset></div>'}if(i===2)body=scale('q3',answers.q3);if(i===3)body=opts('images',true,3,answers.q4);if(i===4)body=opts('attractions',true,3,answers.q5);if(i===5)body='<p class="muted">'+esc(t.q6Instruction||'모든 항목의 막대를 움직여 주세요.')+'</p>'+t.q6.map((s,j)=>'<div class="statement"><strong>'+String.fromCharCode(97+j)+'. '+esc(s)+'</strong>'+scale('q6_'+j,answers.q6[j])+'</div>').join('');if(i===6)body=opts('sources',true,0,answers.q7);if(i===7)body=opts('cities',true,2,answers.q8);if(i===8)body=scale('q9',answers.q9);if(i===9||i===10)body=textArea('q'+(i+1));content='<section class="panel">'+journey(i)+'<h2>'+esc(t.q[i])+'</h2>'+postcard(i)+body+(i===10?'<div id="captcha-widget" style="margin:20px 0"></div>':'')+'<p class="error" id="error" role="alert"></p><div class="actions"><button class="secondary" id="back">'+esc(t.back)+'</button><button id="next">'+esc(i===10?submitText():t.next)+'</button></div></section>'}
else{content='<section class="panel"><h1>'+esc(t.discover)+'</h1><div id="discover-host"></div></section>'}
app.innerHTML=content;document.getElementById('start')?.addEventListener('click',()=>{step=-1;render()});document.getElementById('back')?.addEventListener('click',()=>{step--;render()});document.getElementById('next')?.addEventListener('click',advance);document.querySelectorAll('input[type=radio],input[type=checkbox]').forEach(el=>el.addEventListener('change',()=>update(el)));if(step===9||step===10)document.getElementById('q'+(step+1)).value=answers['q'+(step+1)];if(step>=0&&step<=10)hydratePostcard(step);if(step===10)mountCaptcha();if(step===11){stopDiscover=startDiscover(document.getElementById('discover-host'),{skipLabel:t.skip,replayLabel:t.replay,thanks:t.thanks})}}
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
  else if(node?.isConnected)document.getElementById('error').textContent=saveFailure();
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
 button.textContent=({vi:'Tải bản sao câu trả lời (CSV)',ko:'응답 사본 다운로드 (CSV)'})[payload.language]||'Download response copy (CSV)';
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
 if(busy)return;
 if(step===-1)answers.name=document.getElementById('name').value.trim();
 if(step===9||step===10)answers['q'+(step+1)]=document.getElementById('q'+(step+1)).value.trim();
 if(!valid()){document.getElementById('error').textContent=t.required;return}
 if(step!==10){step++;render();return}
 const errorEl=document.getElementById('error');
 if(!isSubmissionConfigured()||!TURNSTILE_SITE_KEY){errorEl.textContent=notConfigured();return}
 if(!captchaToken){errorEl.textContent=({ko:'보안 확인을 완료해 주세요.',en:'Complete the security check.',vi:'Vui lòng hoàn thành xác minh bảo mật.'})[lang]||'Complete the security check.';return}
 busy=true;const button=document.getElementById('next');button.disabled=true;
 errorEl.textContent='';
 document.getElementById('response-backup')?.remove();
 const payload={schema_version:1,language:lang,answers:structuredClone(answers),captcha_token:captchaToken};
 try{
  await saveSurvey(payload);
  finished=true;step=11;render();
 }catch(error){errorEl.textContent=saveFailure()+(error.saveCode?' ['+error.saveCode+']':'');offerResponseBackup(errorEl,payload);button.disabled=false;captchaToken='';if(window.turnstile&&captchaWidget!==null)window.turnstile.reset(captchaWidget)}
 finally{busy=false}
}
async function setLanguage(next){if(!languages.includes(next))return;if(step===-1&&document.getElementById('name'))answers.name=document.getElementById('name').value;if(step===9||step===10){const field=document.getElementById('q'+(step+1));if(field)answers['q'+(step+1)]=field.value}if(stopDiscover){stopDiscover();stopDiscover=null}const r=await fetch('./locales/'+next+'.json');if(!r.ok)throw Error('translation missing');t=await r.json();lang=next;render()}
select.addEventListener('change',()=>setLanguage(select.value).catch(()=>{select.value=lang}));setLanguage('ko').catch(()=>{app.textContent='Unable to load translations.'});
