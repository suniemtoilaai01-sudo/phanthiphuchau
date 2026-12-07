import {getPhoto,discoveryPhotoRule} from './journey.js';
// Natural Earth 10m country boundaries, served as GeoJSON (WGS84 lon/lat).
// The map is NEVER drawn as a hand-crafted S curve.
const GEOJSON_URL='https://cdn.jsdelivr.net/gh/datasets/geo-countries@master/data/countries.geojson';
const cities=[
 {name:'Hà Nội',lon:105.8342,lat:21.0278,term:'Vietnam Hanoi pho street food',caption:'Phở & Hanoi street food'},
 {name:'Hạ Long',lon:107.0448,lat:20.9517,term:'Ha Long Bay Vietnam',caption:'Ha Long Bay'},
 {name:'Huế',lon:107.5909,lat:16.4637,term:'Hue imperial citadel Vietnam',caption:'Hue heritage'},
 {name:'Đà Nẵng',lon:108.2022,lat:16.0544,term:'Da Nang Vietnam motorbikes street',caption:'Motorbikes & coastal life'},
 {name:'Hội An',lon:108.3268,lat:15.8801,term:'Hoi An lanterns old town Vietnam',caption:'Hoi An lanterns'},
 {name:'TP. Hồ Chí Minh',lon:106.7009,lat:10.8231,term:'Saigon Ho Chi Minh City Vietnam street life',caption:'Đời sống đô thị Sài Gòn'},
 {name:'Cần Thơ · Miền Tây',lon:105.7469,lat:10.0452,term:'Cai Rang floating market Can Tho Vietnam',caption:'Chợ nổi Cái Răng · Văn hóa sông nước miền Tây'}
];
const svgNS='http://www.w3.org/2000/svg';
// Equirectangular projection centred on 16°N; identical scale in both axes in projected units.
const scale=34,rad=Math.PI/180;
const project=([lon,lat])=>[30+(lon-100)*Math.cos(16*rad)*scale,25+(24.5-lat)*scale];
function element(tag,attrs={}){const el=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el}
function ringPath(ring){return ring.map((p,i)=>(i?'L':'M')+project(p).map(x=>x.toFixed(2)).join(',')).join(' ')+'Z'}
function geoPath(geometry){const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.type==='MultiPolygon'?geometry.coordinates:[];return polygons.map(p=>p.map(ringPath).join(' ')).join(' ')}
let cachedMap;
async function loadMap(){if(!cachedMap)cachedMap=fetch(GEOJSON_URL).then(r=>{if(!r.ok)throw Error('Map data unavailable');return r.json()}).then(data=>{const feature=data.features.find(f=>f.properties?.['ISO3166-1-Alpha-3']==='VNM'||f.properties?.name==='Vietnam');if(!feature?.geometry)throw Error('Vietnam geometry missing');return feature.geometry});return cachedMap}
export function startDiscover(host,{skipLabel='Skip',replayLabel='Replay',thanks='Thank you'}={}){
 let timer=null,stopped=false,index=0;const totalScenes=cities.length;const sceneMs=10000/totalScenes;
 host.innerHTML='<div class="discovery"><div class="map-wrap"><svg id="vietnam-map" viewBox="0 0 420 650" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Natural Earth geographic outline of Vietnam"></svg><p class="map-note">Natural Earth 10m · EPSG:4326 → equirectangular projection. Small islands/disputed areas require separate verification.</p></div><div class="scene-info" id="scene-info"><h2>Discover Vietnam</h2><p>Loading geographic data…</p></div></div><p class="scene-status" id="scene-status" role="status"></p><div class="actions"><button type="button" class="secondary" id="skip">'+skipLabel+'</button><button type="button" id="replay">'+replayLabel+'</button></div>';
 const map=host.querySelector('#vietnam-map'),info=host.querySelector('#scene-info'),status=host.querySelector('#scene-status');
 const clear=()=>{stopped=true;if(timer)clearTimeout(timer)};
 const finish=()=>{clear();info.innerHTML='<div class="final-message"><p>VIETNAM THROUGH YOUR EYES</p><h2>Discover Vietnam, One Perspective at a Time.</h2><p>'+thanks+'</p></div>';status.textContent='';};
 const points=cities.map(c=>project([c.lon,c.lat]));
 function renderMap(geometry){map.replaceChildren();map.append(element('path',{d:geoPath(geometry),class:'land','fill-rule':'evenodd'}));map.append(element('polyline',{points:points.map(p=>p.join(',')).join(' '),class:'route'}));for(let i=0;i<cities.length;i++){const p=points[i];map.append(element('circle',{cx:p[0],cy:p[1],r:i===index?7:4,class:'pin'}));if(i===index){const label=element('text',{x:p[0]+10,y:p[1]-9});label.textContent=cities[i].name;map.append(label)}}const p=points[index];const plane=element('g',{transform:'translate('+p.join(' ')+') rotate(-20)','aria-label':'Airplane at '+cities[index].name});plane.append(element('path',{d:'M0 -17 L5 -4 L17 0 L17 5 L5 4 L4 15 L9 19 L9 22 L0 19 L-9 22 L-9 19 L-4 15 L-5 4 L-17 5 L-17 0 L-5 -4 Z',fill:'#d94b4b',stroke:'#ffffff','stroke-width':1.5}));map.append(plane)}
 async function renderScene(){const at=index,c=cities[at];info.innerHTML='<p class="tag">DISCOVER VIETNAM · '+(at+1)+'/'+totalScenes+'</p><h2>'+c.name+'</h2><p>'+c.caption+'</p>';const photo=await getPhoto(c.term,discoveryPhotoRule(c.term));if(stopped||index!==at)return;if(!photo){const note=document.createElement('p');note.textContent='No verified image available for this scene.';info.append(note);return;}const img=document.createElement('img');img.src=photo.url;img.alt=c.caption;info.append(img);const a=document.createElement('a');a.href=photo.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Photo: Wikimedia Commons · '+photo.license;info.append(a)}
 function schedule(){timer=setTimeout(()=>{if(stopped)return;index++;if(index>=totalScenes){finish();return}renderMap(geometry);renderScene();schedule()},sceneMs)}
 let geometry;
 host.querySelector('#skip').onclick=finish;
 host.querySelector('#replay').onclick=()=>{clear();startDiscover(host,{skipLabel,replayLabel,thanks})};
 loadMap().then(g=>{if(stopped)return;geometry=g;index=0;renderMap(geometry);renderScene();schedule()}).catch(()=>{if(stopped)return;info.innerHTML='<h2>Map unavailable</h2><p>Geographic source could not be loaded. No substitute boundary has been drawn.</p>';status.textContent='Please check the Natural Earth data connection.';});
 return clear;
}
