/**
 * Vietnam Through Your Eyes — Google Apps Script receiver.
 * Deploy as Web App: execute as Me; access Anyone.
 * Set Script Properties: SHEET_ID, INBOUND_SECRET.
 * INBOUND_SECRET must match the Cloudflare Worker secret GAS_SHARED_SECRET.
 * Never publish the secret in GitHub or frontend JavaScript.
 */
const HEADERS = ['received_at','schema_version','language','name','nationality','q1','q2','q2Purpose','q2Places','q3','q4','q5','q6_1','q6_2','q6_3','q6_4','q6_5','q6_6','q7','q8','q9','q10','q11'];
const CODES = {
 nationality:['kr','cn','mn','np','in','uz','other','prefer_not'],
 q1:['under20','20s','30s','40s','50plus'],
 purpose:['tourism','business','friends_family','study','residence','other'],
 places:['da_nang','nha_trang','phu_quoc','ho_chi_minh','ha_noi','da_lat','hoi_an','ha_long','other'],
 q4:['food','coffee','beach','low_cost','beer','friendly_people','football','motorbikes_city','other'],
 q5:['nature','food','prices','weather','resorts','friendliness','proximity','services','other'],
 q7:['youtube','sns','friends_family','tv','news','blogs','never'],
 q8:['da_nang','nha_trang','phu_quoc','ho_chi_minh','ha_noi','da_lat','other','unsure']
};
const isOne=(v,arr)=>typeof v==='string'&&arr.includes(v);
const isMany=(v,arr,max)=>Array.isArray(v)&&v.length>0&&v.length<=max&&new Set(v).size===v.length&&v.every(x=>isOne(x,arr));
const isScale=v=>Number.isInteger(v)&&v>=1&&v<=5;
const isText=(v,max)=>typeof v==='string'&&v.length<=max;
function valid(a){
 if(!a||typeof a!=='object'||Array.isArray(a))return false;
 return isText(a.name,80)&&(a.nationality===''||isOne(a.nationality,CODES.nationality))&&
 isOne(a.q1,CODES.q1)&&
 (a.q2==='no'||(a.q2==='yes'&&isOne(a.q2Purpose,CODES.purpose)&&Array.isArray(a.q2Places)&&a.q2Places.every(x=>isOne(x,CODES.places))))&&
 isScale(a.q3)&&isMany(a.q4,CODES.q4,3)&&isMany(a.q5,CODES.q5,3)&&
 Array.isArray(a.q6)&&a.q6.length===6&&a.q6.every(isScale)&&
 isMany(a.q7,CODES.q7,7)&&(!a.q7.includes('never')||a.q7.length===1)&&
 isMany(a.q8,CODES.q8,2)&&(!a.q8.includes('unsure')||a.q8.length===1)&&
 isScale(a.q9)&&isText(a.q10,1000)&&isText(a.q11,1000);
}
function output(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function safeCell(v){
 const s=String(v??'');
 // Prevent spreadsheet formula injection.
 return /^[\s]*[=+\-@]/.test(s)?"'"+s:s;
}
function doPost(e){
 try{
  const props=PropertiesService.getScriptProperties();
  const secret=props.getProperty('INBOUND_SECRET');
  const sheetId=props.getProperty('SHEET_ID');
  if(!secret||!sheetId)return output({saved:false,error:'NOT_CONFIGURED'});
  const raw=e?.postData?.contents||'';
  if(Utilities.newBlob(raw).getBytes().length>16000)return output({saved:false,error:'TOO_LARGE'});
  const data=JSON.parse(raw);
  if(data.secret!==secret)return output({saved:false,error:'FORBIDDEN'});
  if(data.schema_version!==1||!['ko','en','vi','zh-CN','mn','hi','ne','my','km'].includes(data.language)||!valid(data.answers))return output({saved:false,error:'INVALID'});
  const a=data.answers;
  const row=[new Date(),1,data.language,a.name,a.nationality,a.q1,a.q2,a.q2Purpose||'',(a.q2Places||[]).join('|'),a.q3,a.q4.join('|'),a.q5.join('|'),...a.q6,a.q7.join('|'),a.q8.join('|'),a.q9,a.q10,a.q11];
  const lock=LockService.getScriptLock();lock.waitLock(20000);
  try{
   const book=SpreadsheetApp.openById(sheetId);
   let sheet=book.getSheetByName('Responses');
   if(!sheet)sheet=book.insertSheet('Responses');
   if(sheet.getLastRow()===0)sheet.appendRow(HEADERS);
   sheet.appendRow(row.map(safeCell));
   SpreadsheetApp.flush();
  }finally{lock.releaseLock()}
  return output({saved:true});
 }catch(err){console.error(String(err));return output({saved:false,error:'SERVER_ERROR'})}
}
function doGet(){return output({status:'ok',service:'vietnam-survey-apps-script'})}
