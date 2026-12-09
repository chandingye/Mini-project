require('dotenv').config();
const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');
const crypto = require('crypto');
const fs = require('fs');
const nodemailer = require('nodemailer');
const { cleanPlacePhrase, parseDirectionEntities, isDirectionsRequest, campusAddress, googleDirectionsBetween } = require('./lib/directions');
const { normalizeRasaPrediction } = require('./lib/rasa');
const { createNameIndex, normName } = require('./lib/name-match');
const { tourSpotUrl } = require('./lib/tour-spots');

const app = express();
app.use(express.json({limit:'32kb'}));
// Module 4's student page is the Student Life page (accounts and announcements are on it; questions go to MP Chatbot)
app.get(['/','/index.html'],(req,res)=>res.redirect('/student-life.html'));
app.use(express.static(path.join(__dirname,'public')));
const PORT = Number(process.env.PORT || 3000);
// Link to Module 3 (Tuition Fees & Scholarship Information). MODULE4_URL is still read so older .env files keep working.
const MODULE3_URL = process.env.MODULE3_URL || process.env.MODULE4_URL || '';
const STALE_MINUTES = Number(process.env.STATUS_STALE_MINUTES || 30);
const AUTO_IMAGE_SEARCH = String(process.env.AUTO_IMAGE_SEARCH || 'true').toLowerCase() !== 'false';
const MAX_AUTO_IMAGES = Math.max(1, Math.min(10, Number(process.env.MAX_AUTO_IMAGES || 10)));
const IMAGE_CACHE = new Map();
const IMAGE_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const pool = mysql.createPool({
  host:process.env.DB_HOST || '127.0.0.1', port:Number(process.env.DB_PORT || 3306),
  user:process.env.DB_USER || 'root', password:process.env.DB_PASSWORD || '',
  database:process.env.DB_NAME || 'campus_life_module', waitForConnections:true,
  connectionLimit:10, charset:'utf8mb4'
});
// Index of every facility and accommodation name, so questions that name a place get that place's record.
const nameIndex = createNameIndex(pool);
const sessions = new Map();
const activeSessions = new Map();
const DATA_FILE = path.join(__dirname,'campus_auth_data.json');
const SHARED_FILE = path.join(__dirname,'shared_module_exchange.json');
const STATUS_CACHE = new Map();
const CACHE_MS = 60000;
const ADMIN_API_KEY = process.env.ADMIN_API_KEY || '';
const mailer = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS ? nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:String(process.env.SMTP_SECURE||'false')==='true',auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}}) : null;
function readStore(){try{return require('fs').existsSync(DATA_FILE)?JSON.parse(require('fs').readFileSync(DATA_FILE,'utf8')):{users:[],announcements:[]};}catch{return {users:[],announcements:[]};}}
function writeStore(data){require('fs').writeFileSync(DATA_FILE,JSON.stringify(data,null,2));}
function hashPassword(password,salt=crypto.randomBytes(16).toString('hex')){return `${salt}:${crypto.scryptSync(password,salt,64).toString('hex')}`;}
function verifyPassword(password,stored){try{const [salt,key]=stored.split(':');const derived=crypto.scryptSync(password,salt,64);return crypto.timingSafeEqual(Buffer.from(key,'hex'),derived);}catch{return false;}}
// Positions chosen once, when the account is created (they cannot be changed afterwards)
const POSITIONS=['Student','Club Committee','Lecturer','Staff','Campus Admin'];
const STAFF_POSITIONS=['Lecturer','Staff','Campus Admin'];
const PUBLISHERS=['Club Committee','Lecturer','Staff','Campus Admin','Administrator','Admin'];
function publicUser(u){return {name:u.name,email:u.email,position:u.position,emailNotify:!!u.emailNotify};}
function authUser(req){const h=req.headers.authorization||'';const token=h.startsWith('Bearer ')?h.slice(7):null;if(!token||!activeSessions.has(token))return null;const email=activeSessions.get(token);return readStore().users.find(u=>u.email===email)||null;}

const intents = ['smalltalk','faculty_directory','facility_search','facility_status','directions','club_search','event_info','accommodation_info','faq','security_info','emergency','contact_staff','price_redirect','goodbye','thanks','bot_identity','nlu_fallback'];

class MinHeap {
  constructor(){this.items=[];}
  push(node,priority){const a=this.items;a.push({node,priority});let i=a.length-1;while(i>0){const p=Math.floor((i-1)/2);if(a[p].priority<=a[i].priority)break;[a[p],a[i]]=[a[i],a[p]];i=p;}}
  pop(){const a=this.items;if(!a.length)return null;const top=a[0],last=a.pop();if(a.length){a[0]=last;let i=0;while(true){let l=i*2+1,r=l+1,m=i;if(l<a.length&&a[l].priority<a[m].priority)m=l;if(r<a.length&&a[r].priority<a[m].priority)m=r;if(m===i)break;[a[m],a[i]]=[a[i],a[m]];i=m;}}return top;}
  get size(){return this.items.length;}
}

function exportSharedFile(intent,data){
  const record={version:'1.0',module:'Campus Facilities & Student Life',timestamp:new Date().toISOString(),intent,data};
  const tmp=`${SHARED_FILE}.${process.pid}.tmp`;
  try{fs.writeFileSync(tmp,JSON.stringify(record,null,2),'utf8');fs.renameSync(tmp,SHARED_FILE);}catch(e){console.warn('[shared export]',e.message);try{fs.unlinkSync(tmp);}catch{}}
}

function clean(s=''){ return String(s).replace(/[<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,1000); }

function stripHtmlText(value=''){
  return String(value).replace(/<[^>]*>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&#39;|&apos;/gi,"'").replace(/&quot;/gi,'"').replace(/\s+/g,' ').trim().slice(0,180);
}
function imageSearchTerm(value=''){
  return clean(String(value).replace(/[\[\]{}]/g,' ').replace(/\b(what|where|when|how|tell me|about|available|information|details|the|and|for|from|near|campus)\b/gi,' ')).slice(0,110);
}
async function searchCommonsImage(searchTerm){
  if(!AUTO_IMAGE_SEARCH || !searchTerm) return null;
  const primary=clean(searchTerm).slice(0,140);
  const simplified=clean(primary
    .replace(/\b(Universiti Tunku Abdul Rahman|UTAR|campus|Malaysia|building)\b/gi,' ')
    .replace(/\s+/g,' ')).trim();
  const queries=[...new Set([primary,simplified,clean(simplified.replace(/\b(Kampar|Sungai Long)\b/gi,' ')).trim()].filter(Boolean))];
  for(const query of queries){
    const key=query.toLowerCase();
    const cached=IMAGE_CACHE.get(key);
    if(cached && cached.expiresAt>Date.now()){
      if(cached.value) return cached.value;
      continue;
    }
    try{
      const params=new URLSearchParams({
        action:'query',generator:'search',gsrsearch:query,gsrnamespace:'6',gsrlimit:'5',
        prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'850',
        iiextmetadatafilter:'LicenseShortName|Artist|Credit|Attribution',format:'json',origin:'*'
      });
      const endpoint=`https://commons.wikimedia.org/w/api.php?${params.toString()}`;
      const response=await fetch(endpoint,{headers:{'User-Agent':process.env.WIKIMEDIA_USER_AGENT||'UTARCampusChatbot/2.3 (student project)'},signal:AbortSignal.timeout(3500)});
      if(!response.ok) throw new Error(`Wikimedia Commons HTTP ${response.status}`);
      const data=await response.json();
      const pages=Object.values(data.query?.pages||{});
      const page=pages.find(p=>p.imageinfo?.[0]?.thumburl||p.imageinfo?.[0]?.url);
      if(!page){IMAGE_CACHE.set(key,{value:null,expiresAt:Date.now()+10*60*1000});continue;}
      const info=page.imageinfo[0], meta=info.extmetadata||{};
      const image={
        image_url:info.thumburl||info.url,
        image_source_url:info.descriptionurl||`https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g,'_'))}`,
        image_credit:stripHtmlText(meta.Credit?.value||meta.Artist?.value||meta.Attribution?.value||'Wikimedia Commons contributor')||'Wikimedia Commons contributor',
        image_license:stripHtmlText(meta.LicenseShortName?.value||'See source page for license'),
        image_title:page.title,
        image_provider:'Wikimedia Commons'
      };
      IMAGE_CACHE.set(key,{value:image,expiresAt:IMAGE_CACHE_TTL_MS+Date.now()});
      return image;
    }catch(err){
      console.warn('[automatic image search]',err.message);
      IMAGE_CACHE.set(key,{value:null,expiresAt:Date.now()+5*60*1000});
    }
  }
  return null;
}
function hasUsableImage(item){
  if(item?.image_url) return true;
  const photo=String(item?.photo_url||'');
  if(!photo) return false;
  if(/^https?:\/\//i.test(photo)) return true;
  const publicRoot=path.resolve(__dirname,'public');
  const localPath=path.resolve(publicRoot,photo.replace(/^[/\\]+/,''));
  return localPath.startsWith(publicRoot+path.sep) && fs.existsSync(localPath);
}
function imageTargetsFor(custom){
  const targets=[];
  const add=(item,label,query)=>{
    if(!item) return;
    if(item.photo_url && !hasUsableImage(item)) delete item.photo_url;
    if(!hasUsableImage(item)) targets.push({item,label,query:imageSearchTerm(query||label)});
  };
  // Only places get an automatic photo. Clubs, events, hostels, FAQ answers and contacts keep the photo stored in
  // the database (if any): a web search for their names finds unrelated pictures.
  switch(custom?.type){
    case 'facility_cards': (custom.cards||[]).forEach(c=>add(c,c.name,`${c.name} ${c.building||''} UTAR ${c.campus||'Kampar'} Malaysia`)); break;
    case 'directions_card':
      if(custom.origin_image && custom.from && custom.from!=='Your current location') add(custom.origin_image,custom.from,`${custom.from} UTAR ${custom.from_campus||'Kampar'} campus Malaysia building`);
      if(custom.destination_image && custom.to) add(custom.destination_image,custom.to,`${custom.to} UTAR ${custom.to_campus||'Kampar'} campus Malaysia building`);
      if(!custom.destination_image) add(custom,custom.to,`${custom.to} UTAR ${custom.to_campus||'Kampar'} campus Malaysia`);
      break;
    case 'faculty_cards': (custom.items||[]).forEach(f=>add(f,f.name,`${f.name} UTAR ${f.campus||'Kampar'} Malaysia`)); break;
  }
  // a stored photo that no longer exists is dropped, so the card shows no broken picture
  const drop=x=>{if(x&&x.photo_url&&!hasUsableImage(x))delete x.photo_url;};
  [custom?.clubs,custom?.events,custom?.type==='accommodation_cards'?custom.items:null,custom?.type==='faq_cards'?custom.cards:null].forEach(list=>(list||[]).forEach(drop));
  return targets;
}
async function attachAutomaticImages(replies){
  if(!AUTO_IMAGE_SEARCH || !Array.isArray(replies)) return replies;
  const targets=[];
  for(const item of replies){if(item.custom) targets.push(...imageTargetsFor(item.custom));}
  const selected=targets.slice(0,MAX_AUTO_IMAGES);
  // Two requests at a time keeps the public Commons API load modest.
  let cursor=0;
  const worker=async()=>{while(cursor<selected.length){const target=selected[cursor++];const found=await searchCommonsImage(target.query);if(found)Object.assign(target.item,found);}};
  await Promise.all(Array.from({length:Math.min(2,selected.length)},()=>worker()));
  return replies;
}

function norm(s=''){ return clean(s).toLowerCase().replace(/[’']/g,"'"); }
function redactForEscalation(s=''){return clean(s).replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,'[email redacted]').replace(/\b(?:\+?60|0)1\d[ -]?\d{3,4}[ -]?\d{3,4}\b/g,'[phone redacted]').replace(/\b\d{8,12}\b/g,'[number redacted]');}
function has(s, words){ return words.some(w=>s.includes(w)); }
function ruleIntent(message){
  const s=norm(message);
  if(!s) return {intent:'nlu_fallback',entities:{}};
  if(/\b(emergency|urgent|need help now|call security|fire|medical emergency)\b/.test(s)) return {intent:'emergency',entities:{}};
  if(has(s,['how are you','how r u','are you okay','how do you feel','what are you doing','how is your day'])) return {intent:'smalltalk',entities:{topic:'how_are_you'}};
  if(/\b(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(s)) return {intent:'smalltalk',entities:{topic:'greeting'}};
  if(has(s,['thank you','thanks','thx','appreciate it'])) return {intent:'thanks',entities:{}};
  if(has(s,['bye','goodbye','see you','talk later'])) return {intent:'goodbye',entities:{}};
  if(has(s,['who are you','what are you','your name','what can you do'])) return {intent:'bot_identity',entities:{}};
  if(has(s,['price','prices','fee','fees','cost','rental','rent','monthly rate','how much','tuition'])) return {intent:'price_redirect',entities:{}};
  if(has(s,['what faculties','which faculties','list faculties','faculty list','faculties available','all faculties'])) return {intent:'faculty_directory',entities:{}};
  const route=parseDirectionEntities(message);
  if(isDirectionsRequest(message) || (route.from && route.to)) return {intent:'directions',entities:route};
  if(has(s,['crowded','crowding','occupancy','how busy'])) return {intent:'nlu_fallback',entities:{topic:'crowding_unavailable'}};
  if(has(s,['open now','closed now','current status','status of','is it open','available now','open today','closed today']) || /\b(?:is|are)\b.*\b(?:open|closed)\b/.test(s)) return {intent:'facility_status',entities:{}};
  if(has(s,['club','society','societies','interest','hobby'])) return {intent:'club_search',entities:{}};
  if(has(s,['event','events','workshop','activity','activities','upcoming'])) return {intent:'event_info',entities:{}};
  if(has(s,['faq','frequently asked','hostel rule','visitor rule','campus rules'])) return {intent:'faq',entities:{}};
  if(has(s,['security','safe','safety','guard','emergency contact'])) return {intent:'security_info',entities:{}};
  if(has(s,['contact','email','phone','who should i ask','report','complaint','maintenance','broken'])) return {intent:'contact_staff',entities:{}};
  if(has(s,['hostel','accommodation','room type','single room','twin sharing','triple sharing','near campus'])) return {intent:'accommodation_info',entities:{}};
  if(has(s,['faculty','faculty of','block','room','laboratory','lab','library','gym','sports complex','cafeteria','pavilion','building','facility','facilities','where can i','find a'])) return {intent:'facility_search',entities:{}};
  return {intent:'nlu_fallback',entities:{}};
}

async function callRasaForNlu(message){
  const endpoint=String(process.env.RASA_NLU_URL||'http://127.0.0.1:5005/model/parse').trim();
  const response=await fetch(endpoint,{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({text:message}),signal:AbortSignal.timeout(Number(process.env.RASA_TIMEOUT_MS||4500))
  });
  if(!response.ok) throw new Error(`Rasa NLU HTTP ${response.status}`);
  return response.json();
}

async function aiUnderstand(message, history){
  // Rasa Open Source is the only machine-learning NLU provider in this version.
  // Node.js remains the trusted execution layer for SQL, directions and images.
  try{
    const parsed=normalizeRasaPrediction(await callRasaForNlu(message),message);
    if(parsed.intent==='nlu_fallback'){const rule=ruleIntent(message);if(rule.intent!=='nlu_fallback')return {...rule,confidence:0.5};}
    return intents.includes(parsed.intent) ? parsed : {...ruleIntent(message),confidence:Math.min(parsed.confidence||0.35,0.49)};
  }
  catch(e){
    console.warn('[Rasa NLU fallback]',e.message);
    return {...ruleIntent(message),confidence:0.4};
  }
}
function reply(text, custom){ return custom ? [{text},{custom}] : [{text}]; }
function googleWalkUrl(destination, origin, campus='Kampar', location=''){
  // Use the most specific verified building/room description available.
  // When no building is mapped, send the faculty name to Google Maps as a search destination
  // and let the student confirm the correct campus result before starting navigation.
  const campusName = campus === 'Sungai Long' ? 'Sungai Long Campus' : 'Kampar Campus';
  const stateName = campus === 'Sungai Long' ? 'Selangor' : 'Perak';
  const destinationText = [destination, location, 'Universiti Tunku Abdul Rahman', campusName, stateName, 'Malaysia']
    .filter(Boolean).join(', ');
  const q=new URLSearchParams({api:'1',destination:destinationText,travelmode:'walking'});
  if(origin) q.set('origin',[origin, 'Universiti Tunku Abdul Rahman', campusName, stateName, 'Malaysia'].filter(Boolean).join(', '));
  return `https://www.google.com/maps/dir/?${q.toString()}`;
}
function safeNoPrice(text=''){
  return String(text).replace(/\b(RM|MYR)\s?\d[\d,.]*(?:\s?[–-]\s?(?:RM|MYR)?\s?\d[\d,.]*)?(?:\s*(?:per month|\/month|per session|per year))?/gi,'price details available through Module 3');
}
async function getStatus(facilityID){
  const now=Date.now(), cached=STATUS_CACHE.get(facilityID);
  if(cached && now-cached.at<CACHE_MS) return cached.value;
  try{
    const [rows]=await pool.execute(`SELECT status, remarks, sourceRef, verifiedAt, updated_at, updated_by, TIMESTAMPDIFF(MINUTE,updated_at,NOW()) age_min FROM facility_status WHERE facilityID=? ORDER BY updated_at DESC LIMIT 1`,[facilityID]);
    const r=rows[0];
    const value=!r?{state:'UNKNOWN',note:'No verified status record is available.',updated_at:null,source_url:null,verified_at:null,is_stale:true}:{state:r.status,note:r.remarks||'',updated_at:r.updated_at,source_url:r.sourceRef||null,verified_at:r.verifiedAt||null,is_stale:Number(r.age_min)>STALE_MINUTES};
    STATUS_CACHE.set(facilityID,{at:now,value}); return value;
  }catch(e){ return {state:'UNKNOWN',note:'Status service is not configured.',updated_at:null,source_url:null,verified_at:null,is_stale:true}; }
}
function facilityCard(r,status){
  return {facility_id:r.facilityID,name:r.facilityName,category:r.category,building:r.location||r.facilityName,
    location:r.location||'',description:safeNoPrice(r.description||''),hours:r.openingHours||'Not published',
    photo_url:r.photoURL||'',map_url:r.mapURL||'',virtual_tour_url:tourSpotUrl(r.facilityID,r.campus)||'',source_url:r.sourceURL||'',
    state:status.state,note:status.note,updated_at:status.updated_at,status_source_url:status.source_url,status_verified_at:status.verified_at,is_stale:status.is_stale,verified_at:r.verifiedAt||null,
    directions_url:googleWalkUrl(r.facilityName,null,r.campus||'Kampar',r.location||'')};
}
function inferEntities(message, supplied={}){
  const s=norm(message), e={...supplied};
  if(!e.campus) e.campus=s.includes('sungai long')?'Sungai Long':'Kampar';
  const aliases=[['faculty of ict','Faculty of Information & Communication Technology and IPSR Labs'],['fict','Faculty of Information & Communication Technology and IPSR Labs'],['faculty of science','Faculty of Science'],['faculty of engineering','Faculty of Engineering and Green Technology'],
    ['faculty of business and finance','Teh Hong Piow Faculty of Business and Finance'],['fbf','Teh Hong Piow Faculty of Business and Finance'],['faculty of business','Faculty of Business and Finance'],['faculty of arts','Faculty of Arts and Social Science'],['library','Library'],['sports complex','Sports Complex & Running Routes'],['gym','Gymnasium'],['student pavilion','Student Pavilion I'],['faculty of accountancy and management','KA Block'],['fam','KA Block'],['faculty of medicine and health sciences','KA Block'],['mk fmhs','KA Block'],['teh hong piow faculty of business and finance','Faculty of Business and Finance'],['thp fbf','Faculty of Business and Finance']];
  if(e.facility){const alias=aliases.find(([a])=>norm(e.facility)===a);if(alias)e.facility=alias[1];}
  else {const hit=aliases.find(([a])=>s.includes(a));if(hit)e.facility=hit[1];}
  if(e.category){const c=norm(e.category);if(['study','library','laboratory','academic','learning'].some(x=>c.includes(x)))e.category='Academic & Learning';else if(['sport','gym','recreation'].some(x=>c.includes(x)))e.category='Sports & Recreation';else if(['food','dining','cafeteria'].some(x=>c.includes(x)))e.category='Food & Dining';}
  if(!e.category){
    if(has(s,['library','study','reading corner'])) e.category='Academic & Learning';
    else if(has(s,['gym','badminton','sports complex','basketball','volleyball'])) e.category='Sports & Recreation';
    else if(has(s,['cafeteria','canteen','food outlet','food','eat','dining','lunch','dinner','breakfast','makan'])) e.category='Food & Dining';
    else if(has(s,['student affairs','counselling','student service'])) e.category='Student Services';
    else if(has(s,['laboratory','laboratories','lab','lecture room','classroom'])) e.category='Academic & Learning';
  }
  if(!e.room){const m=s.match(/\b[a-z]{1,3}\s?\d{2,4}\b/i);if(m)e.room=m[0].replace(/\s/g,'').toUpperCase();}
  if(!e.building){const m=s.match(/\bblock\s+[a-z0-9]+\b/i);if(m)e.building=m[0];}
  if(!Array.isArray(e.attributes)) e.attributes=[];
  const attributeAliases={'air-conditioned':'air_conditioned','air conditioned':'air_conditioned','aircond':'air_conditioned','wi-fi':'wifi','computers':'student_computers','computer':'student_computers','labs':'laboratories','lab':'laboratories','discussion room':'discussion_rooms','reading corner':'reading_corner','table tennis':'table_tennis','track and field':'track_field'};
  e.attributes=e.attributes.map(a=>attributeAliases[norm(a)]||norm(a).replace(/\s+/g,'_'));
  const map=[['wifi',['wifi','wi-fi']],['air_conditioned',['air-conditioned','air conditioned','aircond','air-con','ac']],['quiet',['quiet']],['student_computers',['computer','computers']],['badminton',['badminton']],['basketball',['basketball']],['volleyball',['volleyball']],['table_tennis',['table tennis']],['laboratories',['laboratory','laboratories','lab']],['discussion_rooms',['discussion room','discussion rooms']],['reading_corner',['reading corner']]];
  for(const [tag,phrases] of map) if(phrases.some(x=>s.includes(x))&&!e.attributes.includes(tag)) e.attributes.push(tag);
  if(e.open_now===undefined)e.open_now=has(s,['open now','available now','currently open','right now']);
  if(!e.time_period){if(has(s,['evening','at night','night time']))e.time_period='evening';else if(has(s,['morning']))e.time_period='morning';else if(has(s,['afternoon']))e.time_period='afternoon';else if(has(s,['weekend','saturday','sunday']))e.time_period='weekend';}
  return e;
}

function publishedScheduleMatch(hours,period){
  if(!hours||!period)return null;
  let t=String(hours);
  if(period==='weekend'){if(/weekends?\s*(closed|not open)/i.test(t))return 0;const i=t.search(/sat(?:urday)?|sun(?:day)?|weekend/i);if(i<0)return null;t=t.slice(i);}
  const m=t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)\s*[–-]\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
  if(!m)return null;
  const toMin=(h,mm,ap)=>{let n=Number(h)%12;if(ap.toLowerCase()==='pm')n+=12;return n*60+Number(mm||0);};
  let open=toMin(m[1],m[2],m[3]),close=toMin(m[4],m[5],m[6]);if(close<=open)close+=1440;
  const ranges={morning:[360,720],afternoon:[720,1080],evening:[1080,1440],weekend:[0,1440]};
  const [a,b]=ranges[period]||[];if(a===undefined)return null;
  return close>a&&open<b?1:0;
}

async function findFacilities(message, entities={}){
  const e=inferEntities(message,entities); const s=norm(message);
  // Resolve room codes through the normalized room-to-building relationship.
  if(e.room){
    try{
      const [roomRows]=await pool.execute(`SELECT f.* FROM campus_room cr JOIN campus_facility f ON f.facilityID=cr.facilityID WHERE REPLACE(UPPER(cr.room_label),' ','')=? OR (cr.is_range=1 AND ? BETWEEN SUBSTRING_INDEX(REPLACE(UPPER(cr.room_label),' ',''),'-',1) AND SUBSTRING_INDEX(REPLACE(UPPER(cr.room_label),' ',''),'-',-1))`,[e.room,e.room]);
      if(roomRows.length){const cards=[];for(const r of roomRows.slice(0,3))cards.push(facilityCard(r,await getStatus(r.facilityID)));return {rows:cards,message:`Room ${e.room} is listed under this campus building:`};}
      return {rows:[],message:`I cannot verify room ${e.room} in the supplied room directory. Please check the room number or provide its faculty/building.`};
    }catch(err){console.warn('[room lookup]',err.message);}
  }
  let sql='SELECT * FROM campus_facility WHERE LOWER(campus)=LOWER(?)'; const params=[e.campus||'Kampar'];
  if(e.category){sql+=" AND LOWER(REPLACE(category,'& ','')) LIKE ?";params.push(`%${norm(e.category).replace('& ','')}%`);}
  if(e.facility){sql+=' AND (LOWER(facilityName) LIKE ? OR LOWER(location) LIKE ?)';params.push(`%${norm(e.facility)}%`,`%${norm(e.facility)}%`);}
  const [candidates]=await pool.execute(sql,params);
  if(!candidates.length) return {rows:[],message:'I could not find a campus record matching that faculty, building or category. Please check the faculty or block name.'};
  const ids=candidates.map(x=>x.facilityID); const placeholders=ids.map(()=>'?').join(',');
  const [attrRows]=await pool.execute(`SELECT facilityID,attribute_name FROM facility_attribute WHERE facilityID IN (${placeholders})`,ids);
  const attrMap=new Map();for(const a of attrRows){if(!attrMap.has(a.facilityID))attrMap.set(a.facilityID,new Set());attrMap.get(a.facilityID).add(a.attribute_name);}
  const ranked=[];
  for(const f of candidates){
    const status=await getStatus(f.facilityID); const known=attrMap.get(f.facilityID)||new Set();
    const amenityScore=e.attributes.length?e.attributes.filter(a=>known.has(a)).length/e.attributes.length:1;
    const categoryScore=e.category?(norm(f.category).includes(norm(e.category))?1:0):1;
    const locationScore=e.building?(norm(f.location||'').includes(norm(e.building))?1:0):1;
    const statusPart=e.open_now?(status.state==='OPEN'&&!status.is_stale?1:status.state==='UNKNOWN'||status.is_stale?null:0):null;
    const schedulePart=e.time_period?publishedScheduleMatch(f.openingHours,e.time_period):null;
    const statusValues=[statusPart,schedulePart].filter(v=>v!==null);
    const statusScore=statusValues.length?statusValues.reduce((a,b)=>a+b,0)/statusValues.length:null;
    let weighted=.40*categoryScore+.25*locationScore+.20*amenityScore, totalWeight=.85;
    if(statusScore!==null){weighted+=.15*statusScore;totalWeight=1;}
    const score=weighted/totalWeight;
    ranked.push({f,status,score,amenityScore,statusScore,locationScore});
  }
  ranked.sort((a,b)=>(b.score-a.score)||String(a.f.facilityID).localeCompare(String(b.f.facilityID)));
  let note='';
  if(e.building && ranked.every(x=>x.locationScore===0)) note='No facility matched the requested building exactly. Showing the closest matches in the selected campus/category.';
  if(e.attributes.length && ranked.some(x=>x.amenityScore<1)) note+=' No result matches every requested amenity; closest matches are ranked by amenity match.';
  if(e.open_now && ranked.every(x=>x.statusScore===null||x.statusScore===0)) note='No recently verified OPEN status was found. Unknown or stale status was excluded from the score and is not treated as open.';
  if(e.open_now && ranked.every(x=>x.status.state==='UNKNOWN'||x.status.is_stale)) note+=' Current operational status is unknown or stale.';
  if(e.time_period && ranked.every(x=>x.statusScore===null)) note='No published opening schedule was available for the requested time period, so the status/time factor was excluded from the score.';
  const top=ranked.slice(0,3).map(x=>{const c=facilityCard(x.f,x.status);c.match_score=Number((x.score*100).toFixed(1));return c;});
  return {rows:top,message:`${note?note+' ':''}I found ${top.length} matching campus location${top.length===1?'':'s'}, ranked by your requested criteria:`};
}
async function facilityStatus(message,entities={}){
  const f=await findFacilities(message,entities);
  if(!f.rows.length) return reply(f.message);
  exportSharedFile('facility_status',f.rows);
  return reply('Here is the latest recorded facility status. UNKNOWN or outdated means it has not been recently verified.',{type:'facility_cards',cards:f.rows});
}
function facultyUnitSearchTerm(message){
  const s=norm(message);
  const aliases=[
    ['faculty of ict','Faculty of Information and Communication Technology'],['ict faculty','Faculty of Information and Communication Technology'],['fict','Faculty of Information and Communication Technology'],
    ['faculty of science','Faculty of Science'],['fsc','Faculty of Science'],
    ['faculty of engineering and green technology','Faculty of Engineering and Green Technology'],['fegt','Faculty of Engineering and Green Technology'],
    ['faculty of engineering','Faculty of Engineering and Green Technology'],
    ['faculty of business and finance','Teh Hong Piow Faculty of Business and Finance'],['fbf','Teh Hong Piow Faculty of Business and Finance'],
    ['faculty of accountancy and management','Faculty of Accountancy and Management'],['fam','Faculty of Accountancy and Management'],
    ['faculty of arts','Faculty of Arts and Social Science'],['fas','Faculty of Arts and Social Science'],
    ['faculty of chinese studies','Faculty of Chinese Studies'],['fcs','Faculty of Chinese Studies'],
    ['faculty of creative industries','Faculty of Creative Industries'],['fci','Faculty of Creative Industries'],
    ['faculty of education','Faculty of Education'],['fed','Faculty of Education'],
    ['lee kong chian','Lee Kong Chian Faculty of Engineering and Science'],['lkcfes','Lee Kong Chian Faculty of Engineering and Science'],
    ['faculty of medicine','M. Kandiah Faculty of Medicine and Health Science'],['mk fmhs','M. Kandiah Faculty of Medicine and Health Science'],
    ['teh hong piow','Teh Hong Piow Faculty of Business and Finance'],['thp fbf','Teh Hong Piow Faculty of Business and Finance'],
    ['centre for foundation studies','Centre for Foundation Studies']
  ];
  return aliases.find(([a])=>s.includes(a))?.[1] || s.replace(/^.*?(faculty|centre for foundation studies)/,'$1').replace(/[?.,]/g,'').trim();
}

async function facultyLookup(message){
  const s=norm(message); let sql=`SELECT d.unit_name,d.campus,d.unit_type,d.location_status,d.source_note,f.* FROM module3_faculty_directory d LEFT JOIN campus_facility f ON f.facilityID=d.facilityID WHERE LOWER(d.unit_name) LIKE ?`;const params=[`%${norm(facultyUnitSearchTerm(message))}%`];if(s.includes('sungai long')){sql+=' AND LOWER(d.campus)=LOWER(?)';params.push('Sungai Long');}else if(s.includes('kampar')){sql+=' AND LOWER(d.campus)=LOWER(?)';params.push('Kampar');}sql+=" ORDER BY CASE WHEN d.location_status='MAPPED' THEN 0 ELSE 1 END LIMIT 3";const [rows]=await pool.execute(sql,params);
  if(!rows.length)return null;
  const r=rows[0];
  if(!r.facilityID){
    const item={name:r.unit_name,campus:r.campus,unit_type:r.unit_type,building:null,location:null,room_labels:null,mapped:false,directions_url:googleWalkUrl(r.unit_name,null,r.campus||'Kampar'),source_url:null,verified_at:null};
    return reply(`${r.unit_name} is listed for ${r.campus}. Its exact building is not confirmed in the campus database, so Google Maps will search by the faculty name.`,{type:'faculty_cards',items:[item]});
  }
  const card=facilityCard(r,await getStatus(r.facilityID));
  return reply(`${r.unit_name} is associated with ${r.facilityName} at ${r.location||r.campus}.`,{type:'facility_cards',cards:[card]});
}
async function facultyDirectory(message){
  const s=norm(message); let sql=`SELECT d.unit_name,d.campus,d.unit_type,d.location_status,d.source_note,f.facilityName,f.location,f.facilityID,f.mapURL,f.sourceURL,f.verifiedAt,GROUP_CONCAT(cr.room_label ORDER BY cr.room_label SEPARATOR ', ') room_labels FROM module3_faculty_directory d LEFT JOIN campus_facility f ON f.facilityID=d.facilityID LEFT JOIN campus_room cr ON cr.facilityID=f.facilityID`;
  const params=[]; if(s.includes('sungai long')){sql+=' WHERE d.campus=?';params.push('Sungai Long');}else if(s.includes('kampar')){sql+=' WHERE d.campus=?';params.push('Kampar');}else if(!has(s,['both campuses','all campuses'])){sql+=' WHERE d.campus=?';params.push('Kampar');}
  sql+=' GROUP BY d.unit_id ORDER BY d.campus,d.unit_type,d.unit_name';
  const [rows]=await pool.execute(sql,params); if(!rows.length)return reply('I could not find faculty records for that campus in the Module 3 extract.');
  return reply(`Here are the faculties and academic centres recorded for ${s.includes('sungai long')?'Sungai Long':s.includes('both campuses')||s.includes('all campuses')?'both campuses':'Kampar'}. Units without a mapped building can still be searched in Google Maps by faculty name; please confirm the correct campus result before navigating.`,{type:'faculty_cards',items:rows.map(r=>{const mapped=r.location_status==='MAPPED'&&Boolean(r.facilityID);const destination=mapped?(r.facilityName||r.unit_name):r.unit_name;return {name:r.unit_name,campus:r.campus,unit_type:r.unit_type,building:r.facilityName||null,location:r.location||null,room_labels:r.room_labels||null,mapped,map_url:r.mapURL||null,directions_url:googleWalkUrl(destination,null,r.campus||'Kampar',mapped?(r.location||''):''),source_url:r.sourceURL||null,verified_at:r.verifiedAt||null,facility_id:r.facilityID||null};})});
}
async function facilitySearch(message,entities={}){
  if(/\b(faculty|fict|fsc|fegt|fam|fcs|fci|fed|fmhs|lkcfes)\b/i.test(message)){const found=await facultyLookup(message);if(found)return found;}
  // "show me all facilities in Sungai Long", "what facilities are there", "list the facilities": every facility of that campus
  const sAll=norm(message);
  const leftover=sAll.replace(/\b(can|could|you|please|show|me|list|all|every|the|a|of|what|which|are|is|there|any|available|do|does|have|has|in|at|on|for|utar|campus|campuses|kampar|sungai|long|sg|facility|facilities|give|tell|see|view|browse|i|want|to|know|about|its|their)\b/g,' ').trim();
  if(/\bfacilit(y|ies)\b/.test(sAll)&&!leftover){
    const campus=/sungai long|sg\.? ?long/.test(sAll)?'Sungai Long':'Kampar';
    const [all]=await pool.execute('SELECT * FROM campus_facility WHERE LOWER(campus)=LOWER(?) ORDER BY category,facilityName',[campus]);
    if(all.length){const cards=[];for(const r of all)cards.push(facilityCard(r,await getStatus(r.facilityID)));
      return reply(`Here are all ${cards.length} facilities recorded for the ${campus} campus, sorted by category. Ask about any of them for opening hours, status or directions.`,{type:'facility_cards',cards});}
  }
  const f=await findFacilities(message,entities);
  if(!f.rows.length) return reply(f.message);
  exportSharedFile('facility_search',f.rows);
  return reply(f.message,{type:'facility_cards',cards:f.rows});
}
function campusContext(placeName, defaultCampus='Kampar'){
  const value=norm(placeName);
  if(value.includes('sungai long')) return 'Sungai Long';
  if(value.includes('kampar')) return 'Kampar';
  return defaultCampus==='Sungai Long'?'Sungai Long':'Kampar';
}
function normalisePlaceAlias(value=''){
  const k=norm(value).replace(/\s+/g,' ').replace(/\s*\([^)]*\)\s*$/,'').trim();
  const aliases={
    'fict':'Faculty of Information and Communication Technology','faculty of ict':'Faculty of Information and Communication Technology','ict faculty':'Faculty of Information and Communication Technology','faculty of information and communication technology':'Faculty of Information and Communication Technology',
    'fsc':'Faculty of Science','faculty of science':'Faculty of Science',
    'fegt':'Faculty of Engineering and Green Technology','faculty of engineering':'Faculty of Engineering and Green Technology',
    'fam':'Faculty of Accountancy and Management','faculty of accountancy and management':'Faculty of Accountancy and Management',
    'fas':'Faculty of Arts and Social Science','faculty of arts':'Faculty of Arts and Social Science',
    'fcs':'Faculty of Chinese Studies','faculty of chinese studies':'Faculty of Chinese Studies',
    'fci':'Faculty of Creative Industries','faculty of creative industries':'Faculty of Creative Industries',
    'fed':'Faculty of Education','faculty of education':'Faculty of Education',
    'lkcfes':'Lee Kong Chian Faculty of Engineering and Science',
    'fmhs':'M. Kandiah Faculty of Medicine and Health Science','mk fmhs':'M. Kandiah Faculty of Medicine and Health Science','faculty of medicine and health sciences':'M. Kandiah Faculty of Medicine and Health Science',
    'fbf':'Teh Hong Piow Faculty of Business and Finance','thp fbf':'Teh Hong Piow Faculty of Business and Finance','faculty of business and finance':'Teh Hong Piow Faculty of Business and Finance',
    'library block':'Library','main library':'Library','sports complex':'Sports Complex & Running Routes','sports centre':'Sports Complex & Running Routes',
    'gym':'Gymnasium','gym room':'Gymnasium','gymnasium':'Gymnasium','student pavilion':'Student Pavilion I','pavilion':'Student Pavilion I',
    'heritage hall':'Heritage Hall','engineering workshop':'Engineering Workshop','main gate':'Main Gate'
  };
  return aliases[k]||value;
}
async function resolveCampusPlace(input,defaultCampus='Kampar'){
  const inputText=clean(input||'');
  const explicitCampus=/sungai\s+long/i.test(inputText)?'Sungai Long':/kampar/i.test(inputText)?'Kampar':null;
  const original=cleanPlacePhrase(inputText.replace(/\s+(?:at\s+)?(?:kampar|sungai long)\s+campus$/i,''));
  const canonical=normalisePlaceAlias(original);
  const campus=campusContext(inputText,defaultCampus);
  if(!original) return null;
  // 0. A known facility name or short name (e.g. "Mawang Cafe", "KA Block", "FBF") resolves directly,
  //    at whichever campus the facility is on.
  try{
    const named=await nameIndex.find(inputText,{kinds:['facility']});
    const originalNorm=normName(original);
    if(named&&named.items.length&&originalNorm&&named.phrase.length/originalNorm.length>=0.6){
      const pick=named.items.find(i=>i.campus===(explicitCampus||defaultCampus))||named.items[0];
      const f=pick.record;
      return {displayName:f.facilityName,mapName:f.facilityName,location:f.location||'',campus:f.campus,facilityID:f.facilityID,mapped:true,source:'campus_facility',photoURL:f.photoURL||null,sourceURL:f.sourceURL||null,nameCampuses:[...new Set(named.items.map(i=>i.campus))]};
    }
  }catch(err){console.warn('[place name match]',err.message);}
  // 1. Resolve explicit room codes to their parent facility/building.
  const roomCode=(original.match(/\b[A-Z]{1,3}\s?\d{2,4}\b/i)||[])[0]?.replace(/\s/g,'').toUpperCase();
  if(roomCode){
    const [roomRows]=await pool.execute(`SELECT f.* FROM campus_room cr JOIN campus_facility f ON f.facilityID=cr.facilityID WHERE (REPLACE(UPPER(cr.room_label),' ','')=? OR (cr.is_range=1 AND ? BETWEEN SUBSTRING_INDEX(REPLACE(UPPER(cr.room_label),' ',''),'-',1) AND SUBSTRING_INDEX(REPLACE(UPPER(cr.room_label),' ',''),'-',-1))) AND LOWER(f.campus)=LOWER(?) ORDER BY cr.is_range ASC LIMIT 1`,[roomCode,roomCode,campus]);
    if(roomRows.length){const f=roomRows[0];return {displayName:`Room ${roomCode} (${f.facilityName})`,mapName:f.facilityName,location:f.location||'',campus:f.campus,facilityID:f.facilityID,mapped:true,source:'room_directory',photoURL:f.photoURL||null,sourceURL:f.sourceURL||null};}
  }
  // 2. Resolve faculty names from the Module 3 directory and use its matched building when available.
  const facultyLike=/faculty|fict|fsc|fegt|fam|fas|fcs|fci|\bfed\b|lkcfes|fmhs|fbf|thp fbf|centre for foundation studies|foundation studies/i.test(original);
  if(facultyLike){
    const facultyTerm=facultyUnitSearchTerm(canonical);
    let sql=`SELECT d.unit_name,d.campus,d.location_status,d.facilityID,f.facilityName,f.location,f.photoURL,f.mapURL,f.sourceURL FROM module3_faculty_directory d LEFT JOIN campus_facility f ON f.facilityID=d.facilityID WHERE LOWER(d.unit_name) LIKE ? AND LOWER(d.campus)=LOWER(?) ORDER BY CASE WHEN d.location_status='MAPPED' AND d.facilityID IS NOT NULL THEN 0 ELSE 1 END LIMIT 1`;
    let [units]=await pool.execute(sql,[`%${norm(facultyTerm)}%`,campus]);
    let ambiguousCampuses=[];
    if(!explicitCampus){
      const [campusRows]=await pool.execute('SELECT DISTINCT campus FROM module3_faculty_directory WHERE LOWER(unit_name) LIKE ? ORDER BY campus',[`%${norm(facultyTerm)}%`]);
      ambiguousCampuses=campusRows.map(x=>x.campus).filter(x=>x!==campus);
    }
    // If the faculty is not in the default campus, retry across campuses. This lets a route
    // such as FICT (Kampar) to FAM (Sungai Long) resolve the correct campus automatically.
    if(!units.length){
      const [otherUnits]=await pool.execute(`SELECT d.unit_name,d.campus,d.location_status,d.facilityID,f.facilityName,f.location,f.photoURL,f.mapURL,f.sourceURL FROM module3_faculty_directory d LEFT JOIN campus_facility f ON f.facilityID=d.facilityID WHERE LOWER(d.unit_name) LIKE ? ORDER BY CASE WHEN d.location_status='MAPPED' AND d.facilityID IS NOT NULL THEN 0 ELSE 1 END,d.campus LIMIT 3`,[`%${norm(facultyTerm)}%`]);
      const mappedUnits=otherUnits.filter(x=>x.location_status==='MAPPED'&&x.facilityID);
      const distinctCampuses=[...new Set(otherUnits.map(x=>x.campus))];
      if(otherUnits.length===1 || (mappedUnits.length===1 && distinctCampuses.length===1)) units=otherUnits;
    }
    if(units.length){const u=units[0];return {displayName:u.unit_name,mapName:u.facilityName||u.unit_name,location:u.location||'',campus:u.campus,facilityID:u.facilityID||null,mapped:u.location_status==='MAPPED'&&!!u.facilityID,source:'module3_faculty_directory',photoURL:u.photoURL||null,sourceURL:u.sourceURL||null,ambiguousCampuses};}
  }
  // 3. Resolve a facility/building/known campus place using the campus database.
  const term=norm(canonical);
  const [facilityRows]=await pool.execute(`SELECT * FROM campus_facility WHERE LOWER(campus)=LOWER(?) AND (LOWER(facilityName)=? OR LOWER(facilityName) LIKE ? OR LOWER(location) LIKE ?) ORDER BY CASE WHEN LOWER(facilityName)=? THEN 0 WHEN LOWER(facilityName) LIKE ? THEN 1 ELSE 2 END LIMIT 1`,[campus,term,`%${term}%`,`%${term}%`,term,`%${term}%`]);
  if(facilityRows.length){const f=facilityRows[0];return {displayName:f.facilityName,mapName:f.facilityName,location:f.location||'',campus:f.campus,facilityID:f.facilityID,mapped:true,source:'campus_facility',photoURL:f.photoURL||null,sourceURL:f.sourceURL||null};}
  // 4. Unknown or unmapped names remain searchable in Google Maps, but are clearly labelled unverified.
  return {displayName:original,mapName:original,location:'',campus,mapped:false,facilityID:null,source:'unverified_search',sourceURL:null};
}
async function verifiedInternalRoute(origin,destination){
  if(!origin?.facilityID||!destination?.facilityID||origin.campus!==destination.campus) return null;
  try{
    const [nodes]=await pool.execute('SELECT waypoint_id,facilityID,waypoint_name,campus FROM campus_waypoint WHERE verified=1 AND facilityID IN (?,?)',[origin.facilityID,destination.facilityID]);
    const start=nodes.find(n=>n.facilityID===origin.facilityID),end=nodes.find(n=>n.facilityID===destination.facilityID);
    if(!start||!end) return null;
    const [edges]=await pool.execute('SELECT from_waypoint,to_waypoint,distance_m,instruction FROM campus_path WHERE verified=1 AND is_accessible=1');
    const graph=new Map();for(const e of edges){if(!graph.has(e.from_waypoint))graph.set(e.from_waypoint,[]);graph.get(e.from_waypoint).push(e);}
    const dist=new Map([[start.waypoint_id,0]]),prev=new Map(),queue=new MinHeap();queue.push(start.waypoint_id,0);
    while(queue.size){const item=queue.pop(),u=item.node;if(item.priority>(dist.get(u)??Infinity))continue;if(u===end.waypoint_id)break;for(const e of graph.get(u)||[]){const alt=item.priority+Number(e.distance_m);if(alt<(dist.get(e.to_waypoint)??Infinity)){dist.set(e.to_waypoint,alt);prev.set(e.to_waypoint,{node:u,instruction:e.instruction});queue.push(e.to_waypoint,alt);}}}
    if(!dist.has(end.waypoint_id)) return null;
    let cur=end.waypoint_id,steps=[];while(cur!==start.waypoint_id){const p=prev.get(cur);if(!p)return null;steps.unshift(p.instruction);cur=p.node;}
    return {from:start.waypoint_name,to:end.waypoint_name,total_distance_m:Number(dist.get(end.waypoint_id).toFixed(1)),steps};
  }catch(err){console.warn('[verified route lookup]',err.message);return null;}
}
// A place named in a sentence, found through the name index (facility names and short names such as "Block C").
async function placeNamedIn(text){
  try{const found=await nameIndex.find(text,{kinds:['facility']});return found&&found.items.length?found.phrase:null;}catch{return null;}
}
async function directions(message,entities={},history=[]){
  // entities.from/to were already reconciled with the typed sentence in lib/rasa.js.
  const parsedSlots=parseDirectionEntities(message,entities);
  const pronoun=v=>!v||/^(?:there|here|it|that|this|that place|this place|the place)$/i.test(String(v).trim());
  let toRaw=[parsedSlots.to,entities.to,entities.facility].find(v=>!pronoun(v))||null;
  const fromRaw=parsedSlots.from||entities.from||null;
  // No destination in the wording ("give me directions, Block C please"): use a place the sentence names,
  // then the last place the student asked about in this chat ("where is Block C?" ... "how do I get there?").
  if(!toRaw){const named=await placeNamedIn(message);if(named&&(!fromRaw||norm(named)!==norm(fromRaw)))toRaw=named;}
  if(!toRaw){for(const h of [...history].reverse()){if(h.role!=='user')continue;const named=await placeNamedIn(h.text);if(named&&(!fromRaw||norm(named)!==norm(fromRaw))){toRaw=named;break;}}}
  if(!toRaw) return reply('Where would you like to go? Please name a destination. You can also name both places, for example: “How do I get from the Library to the Faculty of Science?”');
  const explicitCampus=/sungai\s+long|sg\.?\s*long|kampar/i.test(message);
  const defaultCampus=campusContext(message,entities.campus||'Kampar');
  let origin=fromRaw?await resolveCampusPlace(fromRaw,defaultCampus):null;
  let destination=await resolveCampusPlace(toRaw,defaultCampus);
  if(!destination) return reply('Where would you like to go? Please name a destination. You can also name both places, for example: “How do I get from the Library to the Faculty of Science?”');
  // A name used at both campuses (e.g. "library", "gym") follows the campus of the other place.
  if(origin&&origin.campus!==destination.campus&&!explicitCampus){
    if(destination.nameCampuses?.includes(origin.campus)) destination=await resolveCampusPlace(toRaw,origin.campus);
    else if(origin.nameCampuses?.includes(destination.campus)) origin=await resolveCampusPlace(fromRaw,destination.campus);
  }
  const originAddress=origin?campusAddress(origin.mapName,origin.campus,origin.location):null;
  const destinationAddress=campusAddress(destination.mapName,destination.campus,destination.location);
  const differentCampus=!!origin&&origin.campus!==destination.campus;
  const travelMode=differentCampus?'driving':'walking';
  const mapUrl=googleDirectionsBetween(originAddress,destinationAddress,travelMode);
  const internal=origin&&destination?await verifiedInternalRoute(origin,destination):null;
  const originLabel=origin?.displayName||'Your current location';
  const destLabel=destination.displayName;
  const notes=[];
  if(origin&&!origin.mapped) notes.push(`The starting place “${origin.displayName}” is not mapped in the supplied campus database. Google Maps will search using its name; confirm the correct result.`);
  if(!destination.mapped) notes.push(`The destination “${destination.displayName}” is not mapped in the supplied campus database. Google Maps will search using its name; confirm the correct result.`);
  if(origin?.ambiguousCampuses?.length) notes.push(`The starting faculty is listed at more than one campus (${[origin.campus,...origin.ambiguousCampuses].join(', ')}). I assumed ${origin.campus}; confirm the starting campus before navigating.`);
  if(destination.ambiguousCampuses?.length) notes.push(`The destination faculty is listed at more than one campus (${[destination.campus,...destination.ambiguousCampuses].join(', ')}). I assumed ${destination.campus}; confirm the destination campus before navigating.`);
  if(differentCampus) notes.push('The two places are recorded at different UTAR campuses. Google Maps may show a longer inter-campus journey; check the travel mode and destination carefully.');
  if(!internal) notes.push('No verified internal campus path is available for this pair. Google Maps will provide an external route preview; exact indoor or room-level walking steps are not guaranteed.');
  const routeLabel=travelMode==='driving'?'driving':'walking';
  const steps=internal?internal.steps:[`Start: ${originLabel}`,`Destination: ${destLabel}`,`Open Google Maps to view the ${routeLabel} route and choose the route that matches your campus entrance.`];
  const custom={
    type:'directions_card',from:originLabel,to:destLabel,travel_mode:travelMode,
    from_campus:origin?.campus||destination.campus,to_campus:destination.campus,
    from_mapped:origin?origin.mapped:null,to_mapped:destination.mapped,
    total_distance_m:internal?.total_distance_m??null,est_minutes:null,steps,
    external_url:mapUrl,map_url:mapUrl,note:notes.join(' '),
    origin_image:origin?{photo_url:origin.photoURL||null}:null,destination_image:{photo_url:destination.photoURL||null},
    origin_source:origin?.source||'device_location',destination_source:destination.source
  };
  exportSharedFile('directions',{from:origin?.displayName||'Device location',to:destination.displayName,from_campus:origin?.campus||null,to_campus:destination.campus,google_maps_url:mapUrl,internal_path_verified:!!internal,total_distance_m:internal?.total_distance_m??null});
  const summary=internal
    ? `I found a verified campus route from ${originLabel} to ${destLabel}. You can also open the same journey in Google Maps.`
    : `I matched your ${routeLabel} journey from ${originLabel} to ${destLabel}. Open Google Maps below to see the route.`;
  return reply(summary,custom);
}

async function clubSearch(message){
  const s=norm(message); const stop=new Set(['what','which','club','clubs','society','societies','utar','kampar','there','like','interested','recommend','find','show','any','about','join','please','all','every','list','the','are','can','you','have','has','available','give','tell','see','view','browse','want','know','for','some','sungai','long','campus']);
  const rawInterests=s.split(/[^a-z0-9]+/).filter(w=>w.length>2&&!stop.has(w));
  const interestWords=[...new Set(rawInterests.flatMap(w=>({coding:['computer'],programming:['computer'],technology:['computer'],ai:['computer'],hiking:['outdoor'],trekking:['outdoor'],fitness:['sports'],photography:['art'],design:['art'],painting:['art'],culture:['cultural'],
    volunteering:['voluntary','community','service'],volunteer:['voluntary','community','service'],volunteers:['voluntary','community','service'],charity:['voluntary','community','service'],community:['community','voluntary'],
    sport:['sports'],badminton:['sports','badminton'],football:['sports','football'],futsal:['sports','futsal'],basketball:['sports','basketball'],volleyball:['sports','volleyball'],tennis:['sports','tennis'],swimming:['sports','swimming'],
    singing:['music'],choir:['music'],band:['music'],gaming:['games','sports'],games:['games']}[w]||[w])))];
  const askedCampus=/sungai long|sg\.? ?long/.test(s)?'Sungai Long':/kampar/.test(s)?'Kampar':null;
  const [rows]=askedCampus?await pool.execute('SELECT * FROM student_club WHERE campus=? ORDER BY clubName',[askedCampus]):await pool.query('SELECT * FROM student_club ORDER BY clubName');
  if(!interestWords.filter(w=>!['sungai','long','campu','campus','student','students','join','want'].includes(w)).length){
    // "what clubs are there": one club from each category, so the student sees the range
    const byCat=new Map(); for(const r of rows){if(!byCat.has(r.category))byCat.set(r.category,r);}
    const picks=[...byCat.values()].slice(0,6);
    return reply(`There are ${rows.length} clubs and societies${askedCampus?' at '+askedCampus:''}. Here is one from each category; tell me an interest (for example computer science, dance or volunteering) to narrow it down:`,{type:'club_cards',clubs:picks.map(r=>clubCard(r))});
  }
  const ranked=[];
  for(const r of rows){
    const [tagRows]=await pool.execute('SELECT tag FROM club_interest_tag WHERE clubID=? AND verified=1',[r.clubID]);
    const tags=new Set(norm(`${r.clubName} ${r.category} ${r.description||''} ${tagRows.map(t=>t.tag).join(' ')}`).split(/[^a-z0-9]+/).filter(w=>w.length>2));
    const user=new Set(interestWords);const inter=[...user].filter(w=>tags.has(w)).length;const union=new Set([...user,...tags]).size;const score=union?inter/union:0;
    if(score>0){
      const [evts]=await pool.execute(`SELECT e.eventName title,e.organiser,e.eventDate start_time,e.location venue,e.registrationURL reg_link,e.sourceURL source_url,e.verifiedAt verified_at,e.photoURL photo_url FROM campus_event e WHERE e.clubID=? AND ((e.endDate IS NULL AND e.eventDate>=CURDATE()) OR e.endDate>=CURDATE()) ORDER BY e.eventDate LIMIT 2`,[r.clubID]);
      ranked.push({r,score,events:evts});
    }
  }
  ranked.sort((a,b)=>(b.score-a.score)||String(a.r.clubName).localeCompare(String(b.r.clubName)));
  if(!ranked.length)return reply('I could not find a club matching those interests in the current directory. You can try a course area or interest such as computer science, engineering, culture or sports.');
  exportSharedFile('club_search',ranked.slice(0,3).map(({r,score})=>({clubID:r.clubID,clubName:r.clubName,similarity:score})));
  return reply('Based on your interests, these are the closest matching clubs in the directory:',{type:'club_cards',clubs:ranked.slice(0,3).map(({r,score,events})=>({club_id:r.clubID,name:r.clubName,category:r.category,tags:r.category,description:r.description||'',contact_email:r.contactInfo||'',source_url:r.sourceURL||'',verified_at:r.verifiedAt||null,similarity:Number((score*100).toFixed(1)),events:events.map(e=>({...e,start_time:new Date(e.start_time).toLocaleString()}))}))});
}
async function eventInfo(){
  const [rows]=await pool.execute(`SELECT e.*,c.clubName club_name FROM campus_event e LEFT JOIN student_club c ON c.clubID=e.clubID WHERE (e.endDate IS NULL AND e.eventDate>=CURDATE()) OR e.endDate>=CURDATE() ORDER BY e.eventDate LIMIT 5`);
  if(!rows.length) return reply('There are no upcoming events in the current database. Please check the official Student Affairs or club announcements.');
  exportSharedFile('event_info',rows);
  return reply('Here are the upcoming events recorded in the campus directory:',{type:'event_cards',events:rows.map(e=>({title:e.eventName,organiser:e.organiser||e.club_name||'Not listed',club_name:e.club_name||e.organiser||'Campus event',start_time:e.eventDate,venue:e.location,description:e.description,reg_link:e.registrationURL||null,source_url:e.sourceURL,verified_at:e.verifiedAt,photo_url:e.photoURL}))});
}
const ACCOMMODATION_SELECT=`SELECT a.accommodationID,a.accommodationName,a.propertyName,a.propertyType,a.campus,a.area,a.roomType,a.distanceFromCampus,a.travelInfo,a.description,a.contactInfo,a.website,a.sourceURL,a.verifiedAt,GROUP_CONCAT(am.amenityName ORDER BY am.amenityName SEPARATOR ', ') amenities FROM accommodation a LEFT JOIN accommodation_amenity aa ON aa.accommodationID=a.accommodationID LEFT JOIN amenity am ON am.amenityID=aa.amenityID`;
function accommodationItem(r){return {id:r.accommodationID,name:r.accommodationName,property:r.propertyName,room_type:r.roomType,area:r.area,campus:r.campus,distance_km:r.distanceFromCampus,amenities:r.amenities,description:safeNoPrice(r.description||''),contact:r.contactInfo,website:r.website,source_url:r.sourceURL,verified_at:r.verifiedAt};}
const ACCOMMODATION_NOTE='Please confirm current vacancy and rent with the provider; this module does not return prices';
// Words in a question that name the place being asked about are removed before these checks,
// so a name such as "Locker Rental" is not read as a question about rent.
const NAME_PROTECTED_INTENTS=new Set(['directions','price_redirect','emergency','club_search','event_info','faculty_directory','contact_staff','security_info','thanks','goodbye','bot_identity']);
const STATUS_WORDS=/\b(open|opens|opened|opening|closed|close|closes|closing|status|operating|operate|hours?)\b/;
async function namedFacilityReply(found){
  const ids=found.items.map(i=>String(i.id));
  if(!ids.length) return null;
  const [rows]=await pool.execute(`SELECT * FROM campus_facility WHERE facilityID IN (${ids.map(()=>'?').join(',')})`,ids);
  if(!rows.length) return null;
  rows.sort((a,b)=>ids.indexOf(String(a.facilityID))-ids.indexOf(String(b.facilityID)));
  const cards=[];
  for(const r of rows) cards.push(facilityCard(r,await getStatus(r.facilityID)));
  const isStatus=STATUS_WORDS.test(found.maskedMessage||'');
  let text=isStatus
    ? 'Here is the latest recorded facility status. UNKNOWN or outdated means it has not been recently verified.'
    : cards.length===1 ? `Here is the campus record for ${cards[0].name} (${rows[0].campus} campus):` : `I found ${cards.length} campus locations with that name:`;
  if(found.ambiguousCampus) text+=' This name is used at both the Kampar and Sungai Long campuses; mention the campus to see only one.';
  const intent=isStatus?'facility_status':'facility_search';
  exportSharedFile(intent,cards);
  return {intent,out:reply(text,{type:'facility_cards',cards})};
}
async function namedAccommodationReply(found){
  const items=[];
  const perProperty=Math.max(1,Math.floor(6/found.items.length));
  for(const p of found.items){
    const [rows]=await pool.execute(`${ACCOMMODATION_SELECT} WHERE a.propertyName=? AND a.campus=? GROUP BY a.accommodationID ORDER BY a.accommodationID`,[p.record.propertyName,p.record.campus]);
    for(const r of rows.slice(0,perProperty)) items.push(accommodationItem(r));
  }
  if(!items.length) return null;
  const names=[...new Set(items.map(i=>i.property))];
  const list=names.length>1?`${names.slice(0,-1).join(', ')} and ${names[names.length-1]}`:names[0];
  const text=names.length>1
    ? `I found ${names.length} places matching that name: ${list}. ${ACCOMMODATION_NOTE}:`
    : `Here are the room types listed for ${list}. ${ACCOMMODATION_NOTE}:`;
  exportSharedFile('accommodation_info',items.slice(0,6));
  return {intent:'accommodation_info',out:reply(text,{type:'accommodation_cards',items:items.slice(0,6)})};
}
function clubCard(r,events=[]){return {club_id:r.clubID,name:r.clubName,category:r.category,tags:r.category,description:r.description||'',contact_email:r.contactInfo||'',source_url:r.sourceURL||'',verified_at:r.verifiedAt||null,campus:r.campus,events:events.map(e=>({...e,start_time:new Date(e.start_time).toLocaleString()}))};}
async function clubEvents(clubID){
  const [evts]=await pool.execute(`SELECT e.eventName title,e.organiser,e.eventDate start_time,e.location venue,e.registrationURL reg_link,e.sourceURL source_url,e.verifiedAt verified_at,e.photoURL photo_url FROM campus_event e WHERE e.clubID=? AND ((e.endDate IS NULL AND e.eventDate>=CURDATE()) OR e.endDate>=CURDATE()) ORDER BY e.eventDate LIMIT 2`,[clubID]);
  return evts;
}
function eventCard(e){return {title:e.eventName,organiser:e.organiser||e.club_name||'Not listed',club_name:e.club_name||e.organiser||'Campus event',start_time:e.eventDate,end_time:e.endDate||null,venue:e.location,description:e.description,reg_link:e.registrationURL||null,source_url:e.sourceURL,verified_at:e.verifiedAt,photo_url:e.photoURL};}
function contactCard(c,emergency=false){return {type:'contact_card',is_emergency:emergency,department:c.departmentName,email:c.email,phone:c.phoneNo,location:c.location,office_hours:c.officeHours||null,website:c.website,source_url:c.sourceURL||c.website,verified_at:c.verifiedAt,email_sent:false};}
async function namedClubReply(found){
  const clubs=[];
  for(const i of found.items){clubs.push(clubCard(i.record,await clubEvents(i.record.clubID)));}
  if(!clubs.length) return null;
  exportSharedFile('club_search',clubs.map(c=>({clubID:c.club_id,clubName:c.name,similarity:1})));
  return {intent:'club_search',out:reply(clubs.length===1?`Here is ${clubs[0].name} (${clubs[0].campus} campus). To join, contact the club or look out for the Clubs & Societies recruitment drive:`:`I found ${clubs.length} clubs with that name:`,{type:'club_cards',clubs})};
}
async function namedEventReply(found){
  const ids=found.items.map(i=>String(i.id));
  const [rows]=await pool.execute(`SELECT e.*,c.clubName club_name FROM campus_event e LEFT JOIN student_club c ON c.clubID=e.clubID WHERE e.eventID IN (${ids.map(()=>'?').join(',')})`,ids);
  if(!rows.length) return null;
  return {intent:'event_info',out:reply(rows.length===1?`Here are the details of ${rows[0].eventName}:`:'Here are the matching events:',{type:'event_cards',events:rows.map(eventCard)})};
}
function namedContactReply(found){
  const c=found.items[0].record;
  const more=found.items.length>1?` It is also listed for the other campus: ${found.items.slice(1).map(i=>i.record.departmentName).join('; ')}.`:'';
  return {intent:'contact_staff',out:reply(`Here is the contact for ${c.departmentName}.${more}`,contactCard(c,/emergency|security|police|hospital|999/i.test(c.departmentName)))};
}
async function namedPlaceReply(message){
  let found=null;
  try{found=await nameIndex.find(message);}catch(err){console.warn('[name match]',err.message);return null;}
  if(!found) return null;
  const guard=ruleIntent(found.maskedMessage||'').intent;
  // Clubs, events and contacts are themselves club/event/contact questions, so only routes, prices and emergencies stay protected.
  const protectedHere=['club','event','contact'].includes(found.kind)?new Set(['directions','price_redirect','emergency']):NAME_PROTECTED_INTENTS;
  if(protectedHere.has(guard)) return null;
  if(found.kind==='facility') return namedFacilityReply(found);
  if(found.kind==='accommodation') return namedAccommodationReply(found);
  if(found.kind==='club') return namedClubReply(found);
  if(found.kind==='event') return namedEventReply(found);
  if(found.kind==='contact') return namedContactReply(found);
  return null;
}
// ---------- FAQ: a question that is (almost) one of the approved FAQ questions gets that answer ----------
const SEARCH_STOP=new Set(['the','and','for','are','is','was','what','which','where','when','who','how','can','could','would','should','does','did','do','you','your','there','any','about','tell','show','give','list','please','with','have','has','this','that','from','into','its','our','they','them','their','not','but','get','got','want','need','know','find','utar','campus','i','me','my','a','an','of','to','in','on','at','or','be','it','we','us','will','if','so','as','by','am','im','like','some','all','also','more']);
function contentWords(text){return [...new Set(norm(text).split(/[^a-z0-9]+/).map(w=>w.length>4&&w.endsWith('s')&&!w.endsWith('ss')?w.slice(0,-1):w).filter(w=>w.length>2&&!SEARCH_STOP.has(w)))];}
async function faqMatch(message){
  const q=contentWords(message); if(q.length<2) return null;
  const [rows]=await pool.query('SELECT * FROM faq');
  let best=null;
  for(const r of rows){
    const f=contentWords(String(r.question).replace(/^\[[^\]]*\]\s*/,''));
    if(!f.length) continue;
    const inter=q.filter(w=>f.includes(w)).length;
    const score=Math.min(inter/f.length, inter/q.length);
    if(inter>=2&&(inter/f.length>=0.6||inter/q.length>=0.8)&&(!best||score>best.score)) best={r,score};
  }
  if(!best) return null;
  const r=best.r;
  return {score:best.score,intent:'faq',out:reply('Here is the approved FAQ answer:',{type:'faq_cards',cards:[{question:r.question,answer:safeNoPrice(r.answer),source_url:r.sourceURL||'',verified_at:r.verifiedAt||null,approved_by:r.approvedBy||null}]})};
}
// ---------- last resort: search everything Module 4 knows for the words in the question ----------
// Everyday words mapped to the words the records use
const SEARCH_SYNONYMS={volunteering:['voluntary','volunteer','community'],volunteer:['voluntary','community'],visa:['international','immigration','diss'],
  wifi:['wifi','wi','internet'],parking:['parking','vehicle','car','sticker'],park:['parking','vehicle'],eat:['food','cafeteria','canteen','dining'],food:['food','cafeteria','canteen'],
  print:['printing','photocopying'],printing:['printing','photocopying'],study:['study','discussion','reading'],sport:['sports','sport'],doctor:['clinic','hospital','medical'],
  sick:['clinic','hospital','medical'],counselling:['counselling','healthy','minds','wellbeing'],counseling:['counselling','healthy','minds','wellbeing'],stress:['healthy','minds','wellbeing','counselling'],
  bus:['bus','shuttle'],transport:['bus','shuttle','buggy','transport'],room:['room','accommodation'],rent:['accommodation','room'],stay:['accommodation','room']};
async function searchEverything(message){
  const own=contentWords(String(message).replace(/student\s+pass(es)?/ig,'visa')); if(!own.length) return null;
  const wt=new Map(); for(const w of own){wt.set(w,1); for(const x of SEARCH_SYNONYMS[w]||[]) if(!wt.has(x)) wt.set(x,0.6);}   // a synonym counts a little less
  const score=(text,weight=1)=>{const t=' '+contentWords(text).join(' ')+' ';let n=0;for(const [w,v] of wt) if(t.includes(' '+w+' ')) n+=v;return n*weight;};
  const [fac]=await pool.query('SELECT f.*,(SELECT GROUP_CONCAT(attribute_name SEPARATOR " ") FROM facility_attribute a WHERE a.facilityID=f.facilityID) attrs FROM campus_facility f').catch(()=>pool.query('SELECT * FROM campus_facility'));
  const [faq]=await pool.query('SELECT * FROM faq');
  const [con]=await pool.query('SELECT * FROM support_contact');
  const [clubs]=await pool.query('SELECT * FROM student_club');
  const [evts]=await pool.query('SELECT * FROM campus_event');
  const [acc]=await pool.query(`${ACCOMMODATION_SELECT} GROUP BY a.accommodationID`);
  const groups=[
    ['facility',fac.map(r=>({r,s:score(r.facilityName,3)+score(`${r.category} ${r.location||''} ${r.attrs||''}`)+score(r.description||'',0.5)}))],
    ['faq',faq.map(r=>({r,s:score(r.question,2)+score(r.answer||'',0.5)}))],
    ['contact',con.map(r=>({r,s:score(`${r.departmentName} ${r.supportType}`,2)+score(r.location||'',0.5)}))],
    ['club',clubs.map(r=>({r,s:score(r.clubName,3)+score(r.category)+score(r.description||'',0.5)}))],
    ['event',evts.map(r=>({r,s:score(r.eventName,3)+score(r.description||'',0.5)}))],
    ['accommodation',acc.map(r=>({r,s:score(r.propertyName,3)+score(`${r.area||''} ${r.roomType||''} ${r.amenities||''}`)+score(r.description||'',0.5)}))]
  ].map(([k,list])=>[k,list.filter(x=>x.s>0).sort((a,b)=>b.s-a.s)]);
  groups.sort((a,b)=>((b[1][0]||{}).s||0)-((a[1][0]||{}).s||0));
  const [kind,list]=groups[0];
  if(!list.length||list[0].s<0.5) return null;
  const top=list.slice(0,3).map(x=>x.r);
  const lead='I could not match that exactly, so here is what I found in the campus directory for those words:';
  if(kind==='facility'){const cards=[];for(const r of top)cards.push(facilityCard(r,await getStatus(r.facilityID)));return {intent:'facility_search',out:reply(lead,{type:'facility_cards',cards})};}
  if(kind==='faq') return {intent:'faq',out:reply(lead,{type:'faq_cards',cards:top.slice(0,2).map(r=>({question:r.question,answer:safeNoPrice(r.answer),source_url:r.sourceURL||'',verified_at:r.verifiedAt||null,approved_by:r.approvedBy||null}))})};
  if(kind==='contact') return {intent:'contact_staff',out:reply(lead,contactCard(top[0]))};
  if(kind==='club'){const clubs=[];for(const r of top)clubs.push(clubCard(r,await clubEvents(r.clubID)));return {intent:'club_search',out:reply(lead,{type:'club_cards',clubs})};}
  if(kind==='event') return {intent:'event_info',out:reply(lead,{type:'event_cards',events:top.map(eventCard)})};
  return {intent:'accommodation_info',out:reply(lead+' '+ACCOMMODATION_NOTE+'.',{type:'accommodation_cards',items:top.map(accommodationItem)})};
}
async function accommodationInfo(message){
  const s=norm(message); const [rows]=await pool.execute(`${ACCOMMODATION_SELECT} WHERE LOWER(a.campus)=LOWER(?) GROUP BY a.accommodationID ORDER BY a.accommodationName`,[/sungai long|sg\.? ?long/.test(s)?'Sungai Long':'Kampar']);
  const stop=new Set(['tell','about','what','which','where','there','show','list','know','want','need','looking','options','accommodation','accommodations','hostel','hostels','near','campus','kampar','sungai','long','please','some','with','have','room','rooms']);
  const words=s.split(/[^a-z0-9]+/).filter(x=>x.length>3&&!stop.has(x));
  const filtered=rows.map(r=>({r,score:words.filter(w=>norm(`${r.propertyName} ${r.accommodationName} ${r.roomType} ${r.amenities} ${r.area}`).includes(w)).length})).sort((a,b)=>b.score-a.score).slice(0,3).map(x=>x.r);
  if(!filtered.length) return reply('I could not find a matching accommodation record. You can ask about single rooms, twin sharing, studio rooms or available amenities.');
  return reply('Here are accommodation options and room details. Please confirm current vacancy and rent with the provider; this module does not return prices:',{type:'accommodation_cards',items:filtered.map(accommodationItem)});
}
async function faqSearch(message,category){
  const s=norm(message); const [rows]=await pool.execute('SELECT * FROM faq WHERE LOWER(category) LIKE ? LIMIT 50',[`%${norm(category)}%`]);
  const words=s.split(/[^a-z0-9]+/).filter(w=>w.length>3);
  const ranked=rows.map(r=>({r,score:words.filter(w=>norm(r.question+' '+r.answer).includes(w)).length})).sort((a,b)=>b.score-a.score).slice(0,2);
  if(!ranked.length)return reply('I could not find an approved FAQ answer for that question. I can help you contact the responsible department.');
  return reply('Here are the closest approved FAQ answers:',{type:'faq_cards',cards:ranked.map(({r})=>({question:r.question,answer:safeNoPrice(r.answer),source_url:r.sourceURL||'',verified_at:r.verifiedAt||null,approved_by:r.approvedBy||null}))});
}
async function contacts(message, emergency=false){
  const s=norm(message); let pattern='General Student Support';
  if(emergency||has(s,['security','safety','urgent','emergency'])) pattern='Safety & Emergency';
  else if(has(s,['hostel','room','accommodation'])) pattern='Accommodation';
  else if(has(s,['club','event','society'])) pattern='Student Activities';
  else if(has(s,['maintenance','repair','broken','aircond'])) pattern='Maintenance';
  let [rows]=await pool.execute('SELECT * FROM support_contact WHERE LOWER(COALESCE(escalationCategory,supportType)) LIKE ? OR LOWER(supportType) LIKE ? ORDER BY CASE WHEN LOWER(departmentName) LIKE ? THEN 0 ELSE 1 END LIMIT 5',[`%${norm(pattern)}%`,`%${norm(pattern)}%`,emergency?'%department of safety%':'%department of student affairs%']);
  const maintenanceFallback=!emergency&&pattern==='Maintenance'&&!rows.length;
  if(maintenanceFallback){[rows]=await pool.execute('SELECT * FROM support_contact WHERE LOWER(supportType) LIKE ? LIMIT 1',['%general student support%']);}
  if(!rows.length)return reply(emergency?'The project database has no verified emergency contact. Please call Malaysia emergency services at 999 or contact campus security through the official UTAR directory.':'I could not find a verified department contact for this topic. Please use the official UTAR contact directory.');
  const c=rows[0]; let emailSent=false;
  if(!emergency && !maintenanceFallback && mailer && c.email){
    try{await mailer.sendMail({from:process.env.SMTP_FROM||process.env.SMTP_USER,to:c.email,subject:'[UTAR Campus Chatbot] Student enquiry',text:`A student submitted this enquiry through the Campus Facilities & Student Life chatbot:\n\n${redactForEscalation(message)}\n\nPlease follow up through the usual department process.`});emailSent=true;}catch(err){console.error('[email escalation]',err.message);}
  }
  if(!emergency){try{await pool.execute('INSERT INTO escalation_request(contactID,category,querySummary,status) VALUES(?,?,?,?)',[maintenanceFallback?null:c.contactID,pattern,redactForEscalation(message).slice(0,500),emailSent?'SENT':maintenanceFallback?'UNMAPPED':'CONTACT_ONLY']);}catch(err){console.warn('[escalation log]',err.message);}}
  return reply(emergency?'For immediate assistance, contact the verified campus safety contact below.':maintenanceFallback?`The database does not list a verified maintenance department contact. As a general alternative, you can contact ${c.departmentName}; this is not confirmed as the maintenance owner.`:`The relevant contact listed in the campus directory is ${c.departmentName}. ${emailSent?'The enquiry email was sent.':'Email forwarding is not enabled or this contact has no published email; please contact the department directly.'}`,{type:'contact_card',is_emergency:emergency,department:c.departmentName,email:c.email,phone:c.phoneNo,location:c.location,website:c.website,source_url:c.sourceURL||c.website,verified_at:c.verifiedAt,email_sent:emailSent});
}
function conversational(intent,message){
  const s=norm(message);
  if(intent==='thanks') return reply('You’re welcome! I’m happy to help. Is there anything about UTAR Kampar facilities or student life you would like to find?');
  if(intent==='goodbye') return reply('Goodbye! Have a great day, and feel free to come back whenever you need campus information.');
  if(intent==='bot_identity') return reply('I’m the UTAR Campus Facilities & Student Life Assistant. I can help you find faculties, buildings, rooms, facilities, walking directions, accommodation details, clubs, events, FAQs and campus contacts.');
  if(s.includes('how are you')||s.includes('how r u')||s.includes('are you okay')) return reply('I’m doing well, thank you for asking! I’m ready to help you explore UTAR Kampar. How are you today?');
  return reply('Hello! I’m here and ready to help. You can ask me where a faculty or room is, how to walk to a destination, or about campus facilities, clubs and events.');
}
function priceRedirect(){
  if(MODULE3_URL) return reply('Price and fee information belongs to Module 3 (Tuition Fees & Scholarship Information). Please use the link below to view the official price information: '+MODULE3_URL,{type:'module_link',label:'Open Module 3 for price information',url:MODULE3_URL});
  return reply('Price and fee information is handled by Module 3 (Tuition Fees & Scholarship Information), not this campus-information chatbot. The Module 3 link has not been configured yet. Set MODULE3_URL in your .env file to enable the direct link.');
}

// What Module 4 recognises in a question, without answering it (used by MP Chatbot to route questions):
// {kind: facility|accommodation|club|event|contact|faq|null, names:[...], faqScore}
app.get('/api/match',async(req,res)=>{
  const q=String(req.query.q||'').slice(0,500);
  let found=null,faq=null;
  try{found=await nameIndex.find(q);}catch{}
  if(!found){try{faq=await faqMatch(q);}catch{}}
  const nameOf=r=>r.facilityName||r.propertyName||r.clubName||r.eventName||r.departmentName||'';
  res.json({kind:found?found.kind:(faq?'faq':null),names:found?found.items.map(i=>nameOf(i.record)):[],phrase:found?found.phrase:null,faqScore:faq?faq.score:0});
});
app.post('/api/chat',async(req,res)=>{
  const message=clean(req.body.message||''); if(!message) return res.json(reply('Please type a question first.'));
  const sid=String(req.body.sessionId||'anonymous').slice(0,100); const history=sessions.get(sid)||[];
  try{
    const parsed=await aiUnderstand(message,history); let intent=parsed.intent; const ent=parsed.entities||{}; let confidence=Number.isFinite(Number(parsed.confidence))?Number(parsed.confidence):(intent==='nlu_fallback'?0.35:0.8);
    let out;
    // Rasa reads many "... in Sungai Long" questions (hostels, facilities) as faculty_directory: trust clear keywords instead
    if(intent==='faculty_directory'&&!/\b(facult|fict|fsc|fegt|fam|fcs|fci|fed|fmhs|lkcfes|centre for foundation)/i.test(message)){const r=ruleIntent(message).intent;if(r!=='nlu_fallback'&&r!=='faculty_directory')intent=r;}
    // A question that names a specific facility or accommodation is answered with that record,
    // whatever intent was predicted, unless it is really a route, price, emergency, club/event or contact question.
    const named=await namedPlaceReply(message);
    const ruleNow=ruleIntent(message).intent;
    // A clear route question ("how do I get there?", "show me the way to Block C") is a route, whatever Rasa guessed.
    if(ruleNow==='directions'&&intent!=='directions'&&!['emergency','price_redirect'].includes(intent)){intent='directions';confidence=Math.max(confidence,0.7);}
    let faqHit=named||['directions','emergency'].includes(ruleNow)?null:await faqMatch(message);
    if(faqHit&&ruleNow==='price_redirect'&&faqHit.score<0.8) faqHit=null;   // a fee question stays with Module 3 unless it is clearly the FAQ
    if(named){intent=named.intent;confidence=Math.max(confidence,0.9);out=named.out;}
    else if(faqHit){intent=faqHit.intent;confidence=Math.max(confidence,0.85);out=faqHit.out;}
    else if(['smalltalk','thanks','goodbye','bot_identity'].includes(intent)) out=conversational(intent,message);
    else if(intent==='faculty_directory') out=await facultyDirectory(message);
    else if(intent==='price_redirect') out=priceRedirect();
    else if(intent==='facility_search') out=await facilitySearch(message,ent);
    else if(intent==='facility_status') out=await facilityStatus(message,ent);
    else if(intent==='directions') out=await directions(message,ent,history);
    else if(intent==='club_search') out=await clubSearch(message);
    else if(intent==='event_info') out=await eventInfo();
    else if(intent==='accommodation_info') out=await accommodationInfo(message);
    else if(intent==='faq') out=await faqSearch(message,has(norm(message),['hostel','accommodation','room'])?'accommodation':'general');
    else if(intent==='security_info') out=has(norm(message),['contact','phone','number','call','hotline'])?await contacts(message,false):await faqSearch(message,'security');
    else if(intent==='emergency') out=await contacts(message,true);
    else if(intent==='contact_staff') out=await contacts(message,false);
    else out=parsed.entities?.topic==='crowding_unavailable'?reply('This chatbot does not measure occupancy or crowding. It can show the latest staff-updated operational status when a verified status record is available.') : reply('I’m not completely sure what you mean. I can help with campus locations, faculties, rooms, walking directions, facilities, accommodation, clubs, events and contacts. Could you rephrase your question?');
    // Nothing found by the normal route: search every record Module 4 has for the words in the question.
    if(/^(I’m not completely sure|I could not find|I cannot verify)/.test((out[0]&&out[0].text)||'')){
      try{const found=await searchEverything(message); if(found){intent=found.intent;out=found.out;}}catch(err){console.warn('[search everything]',err.message);}
    }
    const plain=out.map(x=>x.text||'').join(' '); history.push({role:'user',text:message},{role:'assistant',text:plain}); sessions.set(sid,history.slice(-12));
    try{await pool.execute('INSERT INTO chatbot_interaction_log(session_id,predicted_intent,confidence,created_at) VALUES(?,?,?,NOW())',[sid,intent,confidence]);}catch{}
    try { await attachAutomaticImages(out); } catch (imageError) { console.warn('[image enrichment skipped]', imageError.message); }
    res.json(out);
  }catch(e){console.error('[chat]',e);res.status(500).json(reply('Sorry, I could not process that request right now. Please try again or contact the relevant UTAR department.'));}
});

// Account and announcement endpoints retained for the supplied frontend.
app.post('/api/auth/register',(req,res)=>{try{const {name,email,position,password,emailNotify}=req.body||{};const e=String(email||'').trim().toLowerCase();if(!name||!e||!String(password||'').trim())return res.status(400).json({error:'Name, email and password are required.'});if(String(password).length<8)return res.status(400).json({error:'Password must contain at least 8 characters.'});const store=readStore();if(store.users.some(u=>u.email===e))return res.status(409).json({error:'This email is already registered.'});const pos=POSITIONS.includes(String(position||''))?String(position):'Student';if(STAFF_POSITIONS.includes(pos)&&!/@utar\.edu\.my$/.test(e))return res.status(400).json({error:`A ${pos} account needs a UTAR staff email (@utar.edu.my). Students and club committee members can use their @1utar.my email.`});const user={name:clean(name),email:e,position:pos,passwordHash:hashPassword(password),emailNotify:!!emailNotify,createdAt:new Date().toISOString()};store.users.push(user);writeStore(store);const token=crypto.randomBytes(32).toString('hex');activeSessions.set(token,e);res.json({token,user:publicUser(user)});}catch(e){res.status(500).json({error:e.message});}});
app.post('/api/auth/login',(req,res)=>{const e=String(req.body.email||'').trim().toLowerCase();const user=readStore().users.find(u=>u.email===e);if(!user||!verifyPassword(String(req.body.password||''),user.passwordHash))return res.status(401).json({error:'Invalid email or password.'});const token=crypto.randomBytes(32).toString('hex');activeSessions.set(token,e);res.json({token,user:publicUser(user)});});
app.get('/api/auth/me',(req,res)=>{const user=authUser(req);if(!user)return res.status(401).json({error:'Not signed in'});res.json({user:publicUser(user)});});
app.post('/api/auth/logout',(req,res)=>{const h=req.headers.authorization||'';const token=h.startsWith('Bearer ')?h.slice(7):null;if(token)activeSessions.delete(token);res.json({success:true});});
app.put('/api/auth/profile',(req,res)=>{
  const user=authUser(req);
  if(!user)return res.status(401).json({error:'Not signed in'});
  const store=readStore();
  const target=store.users.find(u=>u.email===user.email);
  // The position is fixed when the account is created; a position sent here is ignored.
  if(req.body.position!==undefined&&req.body.position!==target.position)return res.status(400).json({error:'Your position was set when the account was created and cannot be changed.'});
  if(req.body.emailNotify!==undefined)target.emailNotify=!!req.body.emailNotify;
  if(req.body.newPassword){
    if(String(req.body.newPassword).length<8)return res.status(400).json({error:'New password must contain at least 8 characters.'});
    target.passwordHash=hashPassword(req.body.newPassword);
  }
  writeStore(store);
  res.json({user:publicUser(target)});
});
app.get('/api/announcements',(req,res)=>{const user=authUser(req);const store=readStore();res.json(store.announcements.filter(a=>a.targetPosition==='ALL'||(user&&a.targetPosition===user.position)).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)));});
app.post('/api/announcements',async(req,res)=>{
  const user=authUser(req);if(!user)return res.status(401).json({error:'Please sign in first.'});
  if(!PUBLISHERS.includes(user.position))return res.status(403).json({error:'Only authorised staff can publish announcements.'});
  const {title,targetPosition,body,sendEmail}=req.body||{};if(!title||!body)return res.status(400).json({error:'Title and announcement content are required.'});
  const store=readStore();
  const a={id:crypto.randomUUID(),title:clean(title),targetPosition:clean(targetPosition||'ALL'),body:clean(body),authorName:user.name,authorPosition:user.position,createdAt:new Date().toISOString(),emailedCount:0};
  store.announcements.push(a);writeStore(store);
  if(sendEmail===false)return res.json({success:true,message:'Announcement published (no email sent).'});
  // Email every account that asked for announcements and is in the target group (SMTP_* in .env)
  const to=store.users.filter(u=>u.emailNotify&&(a.targetPosition==='ALL'||u.position===a.targetPosition)).map(u=>u.email);
  if(!mailer)return res.json({success:true,message:`Announcement published. Email is not set up on this server (fill in SMTP_HOST, SMTP_USER and SMTP_PASS in .env), so the ${to.length} subscribed user(s) were not emailed.`});
  let sent=0;
  for(const addr of to){try{await mailer.sendMail({from:process.env.SMTP_FROM||process.env.SMTP_USER,to:addr,subject:`[UTAR Campus] ${a.title}`,text:`${a.body}\n\nPosted by ${a.authorName} (${a.authorPosition}).\nYou receive this because email alerts are on in your UTAR campus chatbot account.`});sent++;}catch(e){console.warn('[announcement email]',addr,e.message);}}
  const s2=readStore();const saved=s2.announcements.find(x=>x.id===a.id);if(saved){saved.emailedCount=sent;writeStore(s2);}
  res.json({success:true,message:`Announcement published and emailed to ${sent} of ${to.length} subscribed user(s).`});
});

app.get('/api/ai/status',async(req,res)=>{try{const endpoint=String(process.env.RASA_STATUS_URL||'http://127.0.0.1:5005/status').trim();const r=await fetch(endpoint,{signal:AbortSignal.timeout(2000)});if(!r.ok)throw new Error(`Rasa HTTP ${r.status}`);const data=await r.json();res.json({provider:'Rasa Open Source',status:'connected',model:data.model_file||data.model||'loaded'});}catch(e){res.status(503).json({provider:'Rasa Open Source',status:'offline',message:'Start the Rasa server and load a trained model.',detail:e.message});}});
app.get('/api/health',async(req,res)=>{try{const [r]=await pool.query('SELECT DATABASE() db, COUNT(*) facility_count FROM campus_facility');res.json({status:'ok',database:r[0].db,facility_count:r[0].facility_count});}catch(e){res.status(503).json({status:'database_error',error:e.message});}});
// Read-only facility status; the MP Chatbot page (another port) refreshes the status chips of its cards from here
app.get('/api/status',async(req,res)=>{res.set('Access-Control-Allow-Origin','*');try{const [rows]=await pool.query(`SELECT f.facilityID facility_id,f.facilityName name,s.status state,s.remarks note,s.sourceRef source_url,s.verifiedAt verified_at,s.updated_at FROM campus_facility f LEFT JOIN (SELECT x.* FROM facility_status x JOIN (SELECT facilityID,MAX(updated_at) mx FROM facility_status GROUP BY facilityID) m ON m.facilityID=x.facilityID AND m.mx=x.updated_at) s ON s.facilityID=f.facilityID`);const o={};for(const r of rows)o[r.facility_id]={...r,state:r.state||'UNKNOWN',is_stale:!r.updated_at||((Date.now()-new Date(r.updated_at).getTime())>STALE_MINUTES*60000)};res.json(o);}catch(e){res.status(500).json({error:e.message});}});
// Status updates: a signed-in Lecturer, Staff or Campus Admin account is authorised by itself (staff positions need an
// @utar.edu.my email and cannot be changed after sign-up); without such an account the authorised staff key is needed.
app.post('/api/admin/status',async(req,res)=>{try{const staff=authUser(req);const staffOk=!!(staff&&STAFF_POSITIONS.includes(staff.position));const keyOk=!!(ADMIN_API_KEY&&req.headers['x-admin-key']===ADMIN_API_KEY);if(!staffOk&&!keyOk)return res.status(401).json({error:staff?`A ${staff.position} account cannot update facility status. Sign in as a Lecturer, Staff or Campus Admin, or enter the authorised staff key.`:'Sign in as a Lecturer, Staff or Campus Admin, or enter the authorised staff key.'});const {facility_id,state,note,sourceRef}=req.body;const updated_by=staffOk?`${staff.name} (${staff.position})`:req.body.updated_by;if(!['OPEN','CLOSED','MAINTENANCE','UNKNOWN'].includes(state))return res.status(400).json({error:'Invalid status'});await pool.execute('INSERT INTO facility_status(facilityID,status,remarks,sourceRef,verifiedAt,updated_by,updated_at) VALUES(?,?,?,?,NOW(),?,NOW())',[facility_id,state,clean(note||''),clean(sourceRef||''),clean(updated_by||'Staff')]);STATUS_CACHE.delete(facility_id);res.json({success:true,message:`Status for ${facility_id} updated to ${state}.`});}catch(e){res.status(500).json({error:e.message});}});
app.get('/module3',(req,res)=>{if(!MODULE3_URL)return res.status(503).send('Module 3 URL is not configured. Ask the administrator to set MODULE3_URL.');res.redirect(MODULE3_URL);});
app.get('/api/shared-module-data',(req,res)=>{try{if(!fs.existsSync(SHARED_FILE))return res.json({version:'1.0',module:'Campus Facilities & Student Life',data:[]});res.json(JSON.parse(fs.readFileSync(SHARED_FILE,'utf8')));}catch(e){res.status(500).json({error:e.message});}});
app.get('/api/wayfinding/locations',async(req,res)=>{try{const [r]=await pool.query('SELECT facilityID,facilityName,location,campus,mapURL FROM campus_facility ORDER BY campus,facilityName');res.json(r);}catch(e){res.status(500).json({error:e.message});}});
require('./lib/student-life')(app, pool);
if(require.main===module) app.listen(PORT,()=>console.log(`UTAR Campus Facilities chatbot running at http://localhost:${PORT}`));
module.exports={app,parseDirectionEntities,ruleIntent,googleDirectionsBetween,campusAddress,cleanPlacePhrase,isDirectionsRequest};
