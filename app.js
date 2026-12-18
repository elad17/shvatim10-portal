/* פורטל השבטים 10 — ליבה וצד דיירים */
{
const SD=window.SEED,H=SD.H,D=SD.D,CATS=SD.CATS;
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>Date.now();
const S=Object.assign({role:'tenant',apt:84,route:'home',draft:null,f:{},book:{res:'club',month:0,date:0,slot:''},drawer:null,canAdmin:true,cloud:false,page:0},SD.make());
try{const p=JSON.parse(localStorage.getItem('sh10')||'{}');if(p.apt>=1&&p.apt<=174)S.apt=p.apt;if(p.role)S.role=p.role}catch(e){}

/* ---------- אייקונים ---------- */
const IC={home:'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',plus:'M12 5v14M5 12h14',inbox:'M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z',mega:'M3 10v4h3l6 4V6L6 10zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',box:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',users:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3',vote:'M4 4h16v16H4zM8 12l3 3 5-6',file:'M6 3h8l5 5v13H6zM14 3v5h5',help:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7M12 17h.01',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',check:'M5 12l5 5L20 7',tool:'M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.5-.5-.5-2.5z',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',building:'M5 21V3h10v18M15 9h4v12M8 7h4M8 11h4M8 15h4M3 21h18',shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',elevator:'M5 3h14v18H5zM12 3v18M7.5 10l1.5-2 1.5 2M13.5 8l1.5 2 1.5-2',drop:'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',bolt:'M13 2L4 14h7l-1 8 9-12h-7z',spark:'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',car:'M5 17h14v-5l-2-5H7l-2 5zM5 17v2M19 17v2M5 12h14M8 15h.01M16 15h.01',leaf:'M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7',speaker:'M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6',bulb:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',dots:'M5 12h.01M12 12h.01M19 12h.01',search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',x:'M6 6l12 12M18 6L6 18',send:'M21 3L3 10l7 3 3 7zM10 13l11-10',star:'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',pin:'M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',phone:'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',cam:'M3 8h4l2-3h6l2 3h4v12H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',door:'M6 21V3h12v18M3 21h18M14 12h.01',clip:'M9 4h6v3H9zM7 5H5v16h14V5h-2M9 12l2 2 4-4',alert:'M12 3l10 18H2zM12 10v5M12 18h.01',bell:'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',menu:'M4 6h16M4 12h16M4 18h16',chevL:'M15 6l-6 6 6 6',chevR:'M9 6l6 6-6 6',copy:'M8 8h12v12H8zM4 16V4h12',truck:'M2 6h12v10H2zM14 10h4l4 4v2h-8M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',heart:'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z',trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',key:'M14 10a4 4 0 1 0-3.5 4L4 20v-3h3v-3h2.5',flag:'M5 21V4h11l-2 4 2 4H5'};
const ic=(n,s=20,w=1.8)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n==='dots'?3:w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]||IC.dots}"/></svg>`;

/* ---------- עזרי זמן ---------- */
const fD=t=>new Date(t).toLocaleDateString('he-IL',{day:'numeric',month:'short'});
const fDW=t=>new Date(t).toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'long'});
const fT=t=>new Date(t).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});
const fDT=t=>fD(t)+', '+fT(t);
const sod=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const dur=ms=>{ms=Math.abs(ms);const m=Math.round(ms/6e4);if(m<60)return m+' דק׳';const h=Math.round(ms/H);if(h<48)return h+' שע׳';return Math.round(ms/D)+' ימים'};
const rel=t=>{const d=now()-t;if(Math.abs(d)<6e4)return 'עכשיו';return d>0?'לפני '+dur(d):'בעוד '+dur(d)};
const isoDate=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* ---------- עזרי נתונים ---------- */
const ST={new:['חדשה','sea'],triage:['בבדיקה','sea'],assigned:['הועברה לטיפול','warn'],progress:['בטיפול','warn'],waiting:['ממתינה','warn'],done:['טופלה','good'],closed:['נסגרה','']};
const URG={low:['נמוכה',''],normal:['רגילה',''],high:['גבוהה','warn'],urgent:['דחופה','bad']};
const TO={vaad:'ועד הבית',mgmt:'נכסי אריאל'};
const catOf=id=>CATS.find(c=>c.id===id)||CATS[CATS.length-1];
const isOpen=t=>!['done','closed'].includes(t.status);
const slaHrs=t=>catOf(t.cat).sla*(t.urg==='urgent'?.5:t.urg==='high'?.75:t.urg==='low'?1.5:1);
const due=t=>t.created+slaHrs(t)*H;
const slaInfo=t=>{const d=due(t);if(!isOpen(t)){const ok=(t.doneAt||t.updated)<=d;return{c:ok?'good':'bad',t:ok?'עמד ביעד':'חרג מהיעד',ok}}const left=d-now();if(left<0)return{c:'bad',t:'חריגה '+dur(left),over:true};if(left<slaHrs(t)*H*.3)return{c:'warn',t:'נותרו '+dur(left)};return{c:'good',t:'נותרו '+dur(left)}};
const pill=(t,c='')=>`<span class="pill ${c}">${esc(t)}</span>`;
const stPill=t=>pill(ST[t.status][0],ST[t.status][1]);
const me=()=>{const r=S.residents[S.apt-1]||S.residents[0];const p=S.profiles.find(x=>x.id==='a'+S.apt)||{};return Object.assign({},r,p)};
const resName=a=>{if(!a)return 'ועד הבית';const p=S.profiles.find(x=>x.id==='a'+a);return (p&&p.name)||(S.residents[a-1]||{}).name||'דירה '+a};
const hasProfile=(a=S.apt)=>S.profiles.some(x=>x.id==='a'+a&&x.name);
// קומות לפי ספר הדיירים (דירה שקומתה לא ידועה — ריק)
const APTFLOOR={"2":1,"3":1,"4":2,"5":2,"6":2,"7":2,"8":2,"9":2,"12":3,"13":3,"14":3,"15":3,"16":3,"19":4,"20":4,"21":4,"22":4,"23":4,"27":5,"28":5,"29":5,"30":5,"31":5,"34":6,"35":6,"36":6,"37":7,"38":7,"39":7,"40":7,"41":7,"44":8,"45":8,"46":8,"47":8,"48":8,"49":9,"50":9,"51":9,"52":9,"53":9,"54":9,"55":10,"56":10,"57":10,"58":10,"59":10,"60":10,"61":11,"62":11,"63":11,"64":11,"65":11,"66":11,"67":11,"68":11,"69":11,"71":12,"73":13,"74":13,"75":13,"76":13,"80":14,"89":15,"92":16,"93":16,"94":16,"95":16,"96":16,"97":17,"104":18,"105":18,"109":19,"110":19,"111":19,"116":20,"117":20,"118":20,"119":20,"120":20,"123":21,"124":21,"127":22,"128":22,"129":22,"130":22,"132":23,"133":23,"134":23,"137":24,"138":24,"139":25,"140":25,"141":25,"144":26,"145":26,"146":26,"148":27,"149":27,"151":28,"152":28,"153":28,"154":28,"156":29,"157":29,"158":29,"159":30,"160":30,"161":30,"164":31,"165":31,"169":32};
const NOAPT=new Set([155,162,166,170]);
const aptOk=a=>Number.isInteger(+a)&&+a>=1&&+a<=174&&!NOAPT.has(+a);
const floorOf=a=>{return APTFLOOR[a]!=null?APTFLOOR[a]:''};
const mk=(k,ref,apt=S.apt)=>S.marks.find(m=>m.kind===k&&m.ref===ref&&m.apt===apt);
const mcount=(k,ref,val)=>S.marks.filter(m=>m.kind===k&&(ref===undefined||m.ref===ref)&&(val===undefined||m.val===val)).length;
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- שמירה (ענן כשזמין) ---------- */
let DB=null,REMOTE=null;
const COLS=['tickets','ann','events','polls','bookings','visitors','packages','posts','docs','faq','vendors','pm','renov','meet','marks','rounds','profiles','settings','replies'];
function save(col,o){const a=S[col],i=a.findIndex(x=>x.id===o.id);if(i>=0)a[i]=o;else a.push(o);if(REMOTE){REMOTE.save(col,o);return}if(DB){try{DB.doc(col+'/'+o.id).set(JSON.parse(JSON.stringify(o))).catch(()=>toast('לא הצלחנו לשמור בענן — השינוי נשמר רק במכשיר הזה'))}catch(e){}}}
function del(col,id){const ex=S[col].find(x=>x.id===id);S[col]=S[col].filter(x=>x.id!==id);if(REMOTE){REMOTE.save(col,Object.assign({},ex||{},{id,deleted:true}));return}if(DB){try{DB.doc(col+'/'+id).set({id,deleted:true}).catch(()=>{})}catch(e){}}}
function setMark(k,ref,val){const ex=mk(k,ref);const id=k+'_'+ref+'_'+S.apt;if(val===null){if(ex)del('marks',ex.id)}else save('marks',{id,kind:k,ref,apt:S.apt,val,ts:now()})}
function merge(col,docs){const a=S[col];for(const d of docs){let o;try{o=d.data()}catch(e){continue}const id=d.id||o.id;const i=a.findIndex(x=>x.id===id);if(o.deleted){if(i>=0)a.splice(i,1);continue}const v=Object.assign({},o,{id});if(i>=0)a[i]=v;else a.push(v)}}

/* ---------- הודעות קופצות והעתקה ---------- */
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3200)}
function copy(txt,okMsg='הועתק'){const done=()=>toast(okMsg);try{navigator.clipboard.writeText(txt).then(done,()=>showCopy(txt))}catch(e){showCopy(txt)}}
function showCopy(txt){S.drawer={kind:'copy',txt};render()}

/* ---------- ניווט ---------- */
const NAV={
 tenant:[['home','בית','home'],['new','פנייה חדשה','plus'],['mine','הפניות שלי','inbox'],['book','חדר הדיירים','cal'],['news','הודעות הבניין','mega'],['lobby','לובי, אורחים וחבילות','box'],['community','לוח קהילה','users'],['polls','הצבעות ואירועים','vote'],['docs','מסמכים','file'],['info','מידע ואנשי קשר','building'],['faq','שאלות נפוצות','help'],['profile','הפרופיל שלי','user']],
 vaad:[['v-dash','סקירת ועד','chart'],['v-tickets','כל הפניות','inbox'],['v-approve','אישורים','clip'],['v-cal','לוח חדר הדיירים','cal'],['v-news','פרסום הודעות','mega'],['v-polls','הצבעות ואירועים','vote'],['v-res','דיירים','users'],['v-vendors','ספקים וחברת הניהול','tool'],['v-comp','בדיקות ובטיחות','shield'],['v-meet','ישיבות ומשימות','list'],['v-kb','ידע ומסמכים','help'],['v-codes','קודי כניסה','key'],['v-reports','דוחות','file']],
 mgmt:[['m-dash','לוח בקרה','chart'],['m-orders','קריאות שירות','tool'],['m-plan','יומן עבודה','cal'],['m-pm','תחזוקה מונעת','clock'],['m-round','סבב בניין יומי','clip'],['m-lobby','לובי וחבילות','box'],['m-vendors','ספקים','users'],['m-reports','דוחות','file']]
};
const ROLES={tenant:'דייר',vaad:'ועד'};
const ROLEFULL={tenant:'פורטל דיירים',vaad:'ממשק ועד הבית',mgmt:'ממשק נכסי אריאל'};
const HOME={tenant:'home',vaad:'v-dash',mgmt:'m-dash'};
function badge(r){
 if(r==='mine')return S.tickets.filter(t=>t.apt===S.apt&&isOpen(t)).length;
 if(r==='news')return S.ann.filter(a=>a.ack&&!mk('ack',a.id)).length;
 if(r==='lobby')return S.packages.filter(k=>k.apt===S.apt&&k.status==='waiting').length;
 if(r==='v-tickets')return S.tickets.filter(t=>t.status==='new').length;
 if(r==='v-approve')return pendingApprovals().length;
 if(r==='m-orders')return S.tickets.filter(t=>isOpen(t)&&t.to==='mgmt'&&!t.tech).length;
 if(r==='m-lobby')return S.packages.filter(k=>k.status==='waiting').length;
 return 0;
}
function pendingApprovals(){const out=[];S.bookings.filter(b=>b.status==='pending').forEach(b=>out.push({k:'booking',o:b}));S.renov.filter(r=>r.status==='pending').forEach(r=>out.push({k:'renov',o:r}));S.tickets.filter(t=>t.quote&&t.quote.status==='pending').forEach(t=>out.push({k:'quote',o:t}));return out}
function go(r){if(location.hash.slice(1)===r){render();scrollTo(0,0)}else location.hash=r}
function routeRole(r){for(const k in NAV)if(NAV[k].some(n=>n[0]===r))return k;return null}
const allowed=rr=>S.lockRole?rr===S.lockRole:(rr==='tenant'||S.canAdmin);
function onHash(){const r=location.hash.slice(1);const rr=routeRole(r);if(rr&&allowed(rr)){S.role=rr;S.route=r}else S.route=HOME[S.role];closeAll(true);render();scrollTo(0,0)}

/* ---------- רינדור ---------- */
const VIEWS={},A={},C={},F={};let AFTER=[];let pend=false;
const typing=()=>{const a=document.activeElement;return a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.type!=='checkbox'&&a.type!=='radio'&&a.type!=='file'};
function soft(){if(typing()){pend=true;return}render()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(pend&&!typing()){pend=false;render()}},120));

function brandSvg(s=40,bg='#ffffff'){const fg=bg==='#ffffff'?'#0b4f5c':'#ffffff',win=bg==='#ffffff'?'#ffffff':'#0b4f5c';const id='bm'+Math.random().toString(36).slice(2,7);return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" role="img" aria-label="השבטים 10 — הכל 10"><defs><clipPath id="${id}"><rect width="64" height="64" rx="16"/></clipPath></defs><g clip-path="url(#${id})"><rect width="64" height="64" fill="${bg}"/><path d="M14 19.5 25 11h6v39H20V22.5l-6 2.6z" fill="${fg}"/><g fill="${win}">${[17,22.5,28,33.5,39].map(y=>`<rect x="22.4" y="${y}" width="2.8" height="2.8"/><rect x="26.4" y="${y}" width="2.8" height="2.8" ${y===22.5?'fill="#e0532a"':''}/>`).join('')}</g><ellipse cx="44.5" cy="30.5" rx="8.2" ry="12.2" fill="none" stroke="#e0532a" stroke-width="5.6"/><path d="M0 53c5.3-3 10.7 3 16 0s10.7 3 16 0 10.7 3 16 0 10.7 3 16 0v11H0z" fill="#1aa6c2"/><path d="M0 58c5.3-2.4 10.7 2.4 16 0s10.7 2.4 16 0 10.7 2.4 16 0 10.7 2.4 16 0v6H0z" fill="#0089a8"/></g></svg>`}
function navHtml(){return NAV[S.role].map(([r,l,i])=>{const n=badge(r);return `<a href="#${r}" class="${S.route===r?'on':''}">${ic(i)}<span>${l}</span>${n?`<span class="n">${n}</span>`:''}</a>`}).join('')}
function roleSeg(){if(!S.canAdmin)return '';return `<div class="rolecard"><span class="lbl">צפייה בתור</span><div class="seg">${Object.keys(ROLES).map(k=>`<button data-a="role" data-r="${k}" class="${S.role===k?'on':''}">${ROLES[k]}</button>`).join('')}</div></div>`}
function renderSide(){$('#side').innerHTML=`<div class="brand">${brandSvg(48)}<div><b>השבטים 10</b><small style="color:#ff8a63;font-weight:600;opacity:1">הכל 10</small><small style="display:block">בת ים · 170 דירות</small></div></div>${roleSeg()}<nav class="nav" aria-label="תפריט">${navHtml()}</nav><div class="foot">${S.live?`מחובר/ת: ${S.role==='tenant'?'דירה '+S.apt:ROLEFULL[S.role]} · <a href="#" data-a="logout" style="color:#fff">יציאה</a>`:S.cloud?'מחובר — הנתונים משותפים ונשמרים':'מצב הדגמה — הנתונים נשמרים במכשיר זה בלבד'}</div>`}
function notifs(){
 const out=[];
 if(S.role==='tenant'){
  S.tickets.filter(t=>t.apt===S.apt).forEach(t=>{const m=[...t.msgs].reverse().find(m=>!m.internal&&m.by!=='tenant'&&m.by!=='system');if(m&&now()-m.ts<3*D)out.push({i:'inbox',t:`עדכון בפנייה #${t.no}: ${m.text}`,ts:m.ts,a:'openT',id:t.id});if(t.status==='done'&&!t.rating)out.push({i:'star',t:`הפנייה „${t.title}” טופלה — נשמח לדירוג`,ts:t.doneAt||t.updated,a:'openT',id:t.id})});
  S.packages.filter(k=>k.apt===S.apt&&k.status==='waiting').forEach(k=>out.push({i:'box',t:`חבילה מ${k.carrier} מחכה בלובי (${k.shelf})`,ts:k.ts,a:'nav',id:'lobby'}));
  S.ann.filter(a=>a.ack&&!mk('ack',a.id)).forEach(a=>out.push({i:'mega',t:`נדרש אישור קריאה: ${a.title}`,ts:a.ts,a:'nav',id:'news'}));
  S.bookings.filter(b=>b.apt===S.apt&&b.status!=='pending'&&b.date>=sod(now())&&now()-(b.decided||b.ts)<2*D).forEach(b=>out.push({i:'cal',t:`ההזמנה ל${resOf(b.res).n} ב-${fD(b.date)} ${b.status==='approved'?'אושרה':'נדחתה'}`,ts:b.decided||b.ts,a:'nav',id:'book'}));
 } else {
  S.tickets.filter(t=>t.status==='new').forEach(t=>out.push({i:'inbox',t:`פנייה חדשה #${t.no} מדירה ${t.apt}: ${t.title}`,ts:t.created,a:'openT',id:t.id}));
  S.tickets.filter(t=>isOpen(t)&&slaInfo(t).over&&(S.role==='vaad'||t.to==='mgmt')).forEach(t=>out.push({i:'alert',t:`חריגה מיעד הטיפול: #${t.no} ${t.title}`,ts:due(t),a:'openT',id:t.id}));
  if(S.role==='vaad')pendingApprovals().forEach(p=>out.push({i:'clip',t:p.k==='booking'?`בקשת הזמנה: ${resOf(p.o.res).n} — דירה ${p.o.apt}`:p.k==='renov'?`בקשת שיפוץ — דירה ${p.o.apt}`:`הצעת מחיר לאישור — פנייה #${p.o.no}`,ts:p.o.ts||p.o.updated,a:'nav',id:'v-approve'}));
 }
 return out.sort((a,b)=>b.ts-a.ts);
}
function renderTop(){const n=notifs().length,m=me();const lbl=(NAV[S.role].find(x=>x[0]===S.route)||['',''])[1];
 $('#top').innerHTML=`<div class="ttl">${esc(lbl)}</div>${S.canAdmin?`<button class="btn sm mrole" data-a="sheet">${ic('users',16)}${ROLES[S.role]}</button>`:''}<button class="ib" data-a="notifs" aria-label="התראות">${ic('bell')}${n?'<span class="dot"></span>':''}</button><div class="who">${S.role==='tenant'?`<span class="nm">${m.name?esc(m.name)+' · ':''}דירה ${S.apt}</span><span class="av">${m.name?esc(m.name.slice(0,1)):S.apt}</span>`:`<span class="nm">${ROLEFULL[S.role]}</span><span class="av">${S.role==='vaad'?'ו':'נ'}</span>`}</div>`}
function renderTabs(){const n=NAV[S.role].slice(0,4);$('#tabs').innerHTML=n.map(([r,l,i])=>`<a href="#${r}" class="${S.route===r?'on':''}">${ic(i,22)}<span>${l.split(' ')[0]}</span></a>`).join('')+`<a href="#" data-a="sheet">${ic('menu',22)}<span>עוד</span></a>`}
function render(){
 if(!VIEWS[S.route])S.route=HOME[S.role];
 renderSide();renderTop();renderTabs();
 AFTER=[];
 try{$('#view').innerHTML=VIEWS[S.route]()}catch(e){console.error(e);$('#view').innerHTML=`<div class="empty">משהו השתבש בתצוגה הזו. ${esc(e.message)}</div>`}
 AFTER.forEach(f=>{try{f()}catch(e){console.error(e)}});
 if(S.drawer)renderDrawer();
 try{localStorage.setItem('sh10',JSON.stringify({apt:S.apt,role:S.role}))}catch(e){}
}
function closeAll(silent){S.drawer=null;$('#drawer').classList.remove('on');$('#scrim').classList.remove('on');$('#sheet').classList.remove('on');if(!silent)render()}

/* ---------- מגירה (פרטי פנייה, התראות, העתקה) ---------- */
const DRAW={};
function renderDrawer(){const d=S.drawer;const fn=DRAW[d.kind];if(!fn)return;const h=fn(d);if(!h){closeAll(true);return}$('#drawer').innerHTML=h;$('#drawer').classList.add('on');$('#scrim').classList.add('on')}
const dhead=(title,sub='')=>`<div class="dh"><div class="sp"><h3>${title}</h3>${sub?`<div class="xs muted">${sub}</div>`:''}</div><button class="ib" data-a="closeAll" aria-label="סגירה">${ic('x')}</button></div>`;
DRAW.notifs=()=>{const n=notifs();return dhead('התראות',n.length+' עדכונים')+`<div class="db">${n.length?`<div class="list">${n.map(x=>`<button class="li" data-a="${x.a}" data-id="${esc(x.id)}"><span class="ico">${ic(x.i)}</span><span class="b"><span>${esc(x.t)}</span><span class="xs muted">${rel(x.ts)}</span></span></button>`).join('')}</div>`:'<div class="empty">אין התראות חדשות. הכול רגוע 🌊</div>'}</div>`};
const RULES=()=>{const f=fee();return [
 ['מטרה','חדר הדיירים הוא נכס משותף של כל דיירי השבטים 10. הנוהל נועד לשמור עליו נקי, תקין וזמין לכולם באופן הוגן.'],
 ['מי רשאי לשריין',['דייר/ת בבניין (בעלים או שוכרים) מגיל 18 ומעלה, שיהיה/תהיה נוכח/ת לאורך כל האירוע ואחראי/ת לו.','השריון אישי ואינו ניתן להעברה או להשכרה לאחרים.','אירועים מסחריים, הרצאות בתשלום או מכירות — אסורים.']],
 ['שריון',['השריון נעשה דרך הפורטל בלבד, עד 6 חודשים מראש ולא פחות מ-7 ימים לפני האירוע.','שריון אחד = יום אחד. כל קומה יכולה לשריין פעם אחת בכל סבב; כשכל הקומות קיבלו הזדמנות, הוועד פותח סבב חדש.','הוועד מאשר או דוחה תוך 72 שעות. אירועי בניין של הוועד קודמים לשריונים פרטיים ואינם נספרים לאף קומה.']],
 ['תשלום',[`דמי שימוש: ${f.fee} ₪ לאירוע. פיקדון: ${f.deposit} ₪.`,'התשלום מועבר ישירות לנכסי אריאל לאחר אישור הוועד ולפחות 3 ימים לפני האירוע. השריון נחשב סופי רק לאחר התשלום.','דמי השימוש משמשים לניקיון, תחזוקה וחידוש ציוד החדר. הפיקדון מוחזר תוך 7 ימים אחרי בדיקת החדר.','אירועי ועד הבית פטורים מתשלום.']],
 ['שעות ושקט',['השימוש בין 08:00 ל-23:00. יש לפנות את החדר עד 23:30.','מוזיקה בעוצמה נמוכה בלבד, ועד 22:00. יש לשמור על שעות המנוחה (14:00–16:00).','דלת החדר נשארת סגורה בזמן האירוע.']],
 ['מותר ואסור',['עד 40 משתתפים.','אסור לעשן (כולל סיגריות אלקטרוניות), להדליק אש גלויה או מנגל, ולהשתמש בקונפטי, נצנצים או זיקוקים.','אסור להדביק, לנעוץ או לתלות על הקירות — רק על מעמדים ייעודיים.','ילדים בחדר רק בהשגחת מבוגר. אלכוהול — רק לבגירים.','אין להוציא ריהוט או ציוד מהחדר.']],
 ['ניקיון והחזרה',['בסיום מחזירים את החדר למצבו: מסדרים ריהוט, מנגבים שולחנות, מטאטאים, ומפנים את כל האשפה לחדר האשפה (לא בפחי החדר).','מקרר ומטבחון — ריקים ונקיים.','מכבים אורות, מזגן ומכשירי חשמל, ונועלים.','לפני ואחרי האירוע ייערך מעבר קצר עם נציג נכסי אריאל או הוועד, כולל תיעוד בתמונות.']],
 ['נזק וביטול',['נזק, לכלוך או חוסר בציוד — עלות התיקון או הניקיון תקוזז מהפיקדון, ומעבר לכך תחויב בנפרד.','ביטול עד 72 שעות לפני האירוע — החזר מלא. ביטול מאוחר יותר — דמי השימוש לא יוחזרו.','הפרת הנוהל עלולה לגרור שלילת זכות השריון בסבב הבא, לפי החלטת הוועד.']]
]};
DRAW.rules=()=>dhead('נוהל חדר הדיירים','השבטים 10 · בתוקף מהיום')+`<div class="db">${RULES().map(([h,b])=>`<section style="display:grid;gap:8px"><h3>${h}</h3>${Array.isArray(b)?`<ul style="margin:0;padding-inline-start:20px;display:grid;gap:6px">${b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p>${esc(b)}</p>`}</section>`).join('')}<p class="xs muted">הנוהל אושר לפרסום על ידי ועד הבית. שאלות — דרך „פנייה חדשה” בקטגוריה „אחר / שאלה לוועד”.</p></div>${S.role==='tenant'?`<div class="df"><button class="btn pri" data-a="rulesOk">${ic('check',18)}הבנתי</button></div>`:''}`;
A.rules=()=>{$('#sheet').classList.remove('on');S.drawer={kind:'rules'};renderDrawer()};
A.rulesOk=()=>closeAll(true);
DRAW.copy=d=>dhead('העתקה ידנית','סמנו את הטקסט והעתיקו')+`<div class="db"><textarea style="min-height:50vh" readonly>${esc(d.txt)}</textarea></div>`;
DRAW.ticket=d=>{const t=S.tickets.find(x=>x.id===d.id);if(!t)return '';return S.role==='tenant'?tenantTicket(t):window.P.adminTicket(t)};
function steps(t){const idx={new:0,triage:1,assigned:2,progress:2,waiting:2,done:3,closed:3}[t.status];const L=['נפתחה','בבדיקה','בטיפול','טופלה'];return `<div class="steps">${L.map((l,i)=>`<div class="s ${i<idx?'d':''} ${i===idx?'d c':''}"><i></i>${l}</div>`).join('')}</div>`}
function msgHtml(m,mine){if(m.by==='system')return `<div class="msg sys">${esc(m.text)} · ${fDT(m.ts)}</div>`;const who=m.by==='tenant'?(m.apt?'דירה '+m.apt:'דייר'):TO[m.by]||m.by;return `<div class="msg ${m.internal?'int':mine?'me':'them'}"><small>${esc(who)}${m.internal?' · הערה פנימית':''}</small><span>${esc(m.text)}</span><small>${fDT(m.ts)}</small></div>`}
function tenantTicket(t){const c=catOf(t.cat),sl=slaInfo(t);
 return dhead(`פנייה #${t.no}`,esc(c.n)+' · '+rel(t.created))+`<div class="db">
 <div class="row">${stPill(t)}${pill('מטפל: '+TO[t.to],'sea')}${t.to==='mgmt'&&isOpen(t)&&t.sent?pill(t.mgmtAck?'נכסי אריאל אישרו קבלה ✓':'הועברה לנכסי אריאל '+rel(t.sent.ts),t.mgmtAck?'good':''):''}${isOpen(t)?pill('יעד מענה: '+fDT(due(t)),''):''}</div>
 <h2>${esc(t.title)}</h2>${steps(t)}
 ${t.visit&&isOpen(t)?`<div class="note">${ic('clock',16)} ביקור מתוכנן: <b>${fDW(t.visit)} בשעה ${fT(t.visit)}</b>${t.tech?' · '+esc(t.tech):''}</div>`:''}
 <p class="muted">${esc(t.desc)}</p>${t.photo?`<img class="photo" src="${esc(t.photo)}" alt="תמונה שצורפה לפנייה">`:''}
 <div class="xs muted">מיקום: ${esc(t.loc)} · דחיפות: ${URG[t.urg][0]}${t.access&&t.access.ok?' · אושרה כניסה לדירה: '+esc(t.access.times||''):''}</div>
 <h3>התכתבות</h3><div class="thread">${t.msgs.filter(m=>!m.internal).map(m=>msgHtml(m,m.by==='tenant')).join('')}</div>
 ${t.status==='done'&&!t.rating?`<div class="card"><h3>איך היה הטיפול?</h3><p class="sm muted">הדירוג עוזר לוועד לעקוב אחרי איכות השירות של חברת הניהול והספקים.</p><div class="stars">${[5,4,3,2,1].map(n=>`<button data-a="rate" data-id="${t.id}" data-n="${n}" aria-label="${n} כוכבים">${ic('star',30)}</button>`).join('')}</div><button class="btn sm" data-a="reopen" data-id="${t.id}">הבעיה לא נפתרה — לפתוח מחדש</button></div>`:''}
 ${t.rating?`<div class="note">דירגת את הטיפול: ${'★'.repeat(t.rating)}${'☆'.repeat(5-t.rating)}</div>`:''}
 </div>${t.status!=='closed'?`<div class="df"><textarea id="rep" placeholder="הוספת הודעה או פרטים לפנייה…" style="min-height:70px"></textarea><div class="row"><span class="sp xs muted">ועד הבית יקבל את ההודעה</span><button class="btn sea" data-a="reply" data-id="${t.id}">${ic('send',18)}שליחה</button></div></div>`:''}`}

/* ---------- איור המגדל ---------- */
function towerSvg(){
 const floors=32,x0=166,w=128,top=36,bot=292,fh=(bot-top)/floors;let win='';let r=7;const rnd=()=>{r=(r*16807)%2147483647;return r/2147483647};
 const myF=floorOf(S.apt),myW=(S.apt-1)%6;
 for(let f=1;f<=floors;f++){const y=bot-f*fh+1.6;for(let k=0;k<6;k++){const x=x0+7+k*19.6;const mine=f===myF&&k===myW;win+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="13" height="${(fh-3.2).toFixed(1)}" rx="1" fill="${mine?'#ec6a43':rnd()<.42?'#ffe1a6':'#2f7f8f'}" ${mine?'':`fill-opacity="${rnd()<.42?.9:.55}"`}/>`}}
 const my=bot-myF*fh+fh/2,mx=x0+7+myW*19.6+6.5;
 return `<svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMax meet" role="img" aria-label="איור של מגדל השבטים 10 מול הים, הדירה שלך מסומנת">
 <circle cx="84" cy="96" r="50" fill="#ec6a43" fill-opacity=".9"/><circle cx="84" cy="96" r="72" fill="#ec6a43" fill-opacity=".14"/>
 <g fill="#fff" fill-opacity=".07"><rect x="20" y="170" width="54" height="130"/><rect x="82" y="200" width="40" height="100"/><rect x="306" y="150" width="46" height="150"/><rect x="356" y="214" width="40" height="86"/></g>
 <rect x="${x0-6}" y="${top-6}" width="${w+12}" height="10" rx="2" fill="#e8f1f2"/><rect x="${x0+w/2-2}" y="8" width="4" height="22" fill="#e8f1f2"/><circle cx="${x0+w/2}" cy="8" r="3" fill="#ec6a43"/>
 <rect x="${x0}" y="${top}" width="${w}" height="${bot-top}" fill="#0e3f4a"/><rect x="${x0}" y="${top}" width="5" height="${bot-top}" fill="#fff" fill-opacity=".08"/>${win}
 <rect x="${x0+w/2-16}" y="${bot-12}" width="32" height="12" fill="#ffe1a6" fill-opacity=".9"/>
 <line x1="${mx}" y1="${my}" x2="${x0-22}" y2="${my}" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3"/><rect x="${x0-96}" y="${my-13}" width="74" height="26" rx="13" fill="#fff"/><text x="${x0-59}" y="${my+5}" text-anchor="middle" font-family="Heebo,sans-serif" font-size="13" font-weight="700" fill="#0b4f5c">דירה ${S.apt}</text>
 <path d="M0 296c30-9 52 9 84 0s54 9 86 0 54 9 86 0 54 9 86 0 40 7 58 3V340H0z" fill="#1aa6c2"/><path d="M0 312c30-8 52 8 84 0s54 8 86 0 54 8 86 0 54 8 86 0 40 6 58 2V340H0z" fill="#0089a8"/><path d="M20 326c18-4 30 4 48 0M150 330c18-4 30 4 48 0M280 324c18-4 30 4 48 0" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/>
 </svg>`}

/* ---------- התקנה כאפליקציה ---------- */
let instPrompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instPrompt=e;soft()});
addEventListener('appinstalled',()=>{instPrompt=null;toast('האפליקציה הותקנה 🎉');soft()});
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function installCard(){
 if(!S.live)return '';
 let standalone=false;try{standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){}
 if(standalone)return '';
 try{if(localStorage.getItem('sh10-inst-x'))return ''}catch(e){}
 const ios=isIOS();
 return `<section class="card" style="background:var(--sea);color:#fff;border-color:transparent"><div class="row" style="align-items:flex-start;flex-wrap:nowrap"><span style="flex:none">${brandSvg(52,'#ffffff')}</span><div class="sp" style="min-width:0"><h3>התקינו את האפליקציה</h3><p class="sm" style="opacity:.9;margin-top:4px">${ios?'בספארי: לחצו על כפתור השיתוף ↑ ואז „הוספה למסך הבית”. האייקון של השבטים 10 יופיע במסך הבית ויפתח את הפורטל כמו אפליקציה.':'אייקון במסך הבית שנפתח במסך מלא — בלי לחפש את הקישור.'}</p></div><button class="btn sm ghost" style="color:#fff;flex:none" data-a="instX" aria-label="לא עכשיו">${ic('x',16)}</button></div>${ios?'':`<div class="row" style="margin-top:12px"><button class="btn pri" data-a="install">${ic('plus',18)}התקנת האפליקציה</button></div>`}</section>`}
A.install=async()=>{if(instPrompt){instPrompt.prompt();try{await instPrompt.userChoice}catch(e){}instPrompt=null;render()}else toast('בתפריט הדפדפן (⋮) בחרו „התקנת אפליקציה” או „הוספה למסך הבית”')};
A.instX=()=>{try{localStorage.setItem('sh10-inst-x','1')}catch(e){}render()};

const PUSH_WHAT={tenant:'תשובות ועדכונים בפניות שלכם, אישור שריון חדר הדיירים, חבילות שהגיעו והודעות חשובות לבניין',vaad:'פניות חדשות, בקשות שריון לחדר הדיירים, הצעות מחיר לאישור והודעות מדיירים',mgmt:'פניות שהועברו אליכם, הודעות מדיירים ועדכונים בקריאות השירות'};
function notifyCard(full){
 if(!S.live||!S.push)return '';
 const st=S.push;
 if(!full){if(st!=='off'&&st!=='ios-install')return '';try{if(localStorage.getItem('sh10-push-x'))return ''}catch(e){}}
 const what=PUSH_WHAT[S.role]||PUSH_WHAT.tenant;
 const body={
  on:`<p class="sm">ההתראות פעילות במכשיר הזה ✅ תקבלו: ${what}.</p><div class="row"><button class="btn sm sea" data-a="pushTest">${ic('bell',16)}שליחת התראת ניסיון</button><button class="btn sm ghost" data-a="pushOff">כיבוי במכשיר הזה</button></div>`,
  off:`<p class="sm">קבלו התראה לטלפון על ${what}.</p><div class="row"><button class="btn pri" data-a="pushOn">${ic('bell',18)}הפעלת התראות</button>${full?'':`<button class="btn sm ghost" data-a="pushX">לא עכשיו</button>`}</div>`,
  'ios-install':`<p class="sm">באייפון מקבלים התראות רק מהאפליקציה המותקנת: בספארי לוחצים על כפתור השיתוף ↑ ← „הוספה למסך הבית”, פותחים את השבטים 10 מהאייקון החדש, ומפעילים כאן התראות.</p>${full?'':`<button class="btn sm ghost" data-a="pushX">הבנתי</button>`}`,
  denied:`<p class="sm">ההתראות חסומות במכשיר הזה. כדי לאפשר: <b>אייפון</b> — הגדרות ← התראות ← השבטים 10 ← לאפשר. <b>אנדרואיד</b> — לחיצה ארוכה על האייקון ← פרטי אפליקציה ← התראות, או בדפדפן: ⋮ ← הגדרות אתר ← התראות. אחר כך חוזרים לכאן.</p>`,
  unsupported:`<p class="sm">הדפדפן הזה לא תומך בהתראות. באנדרואיד פתחו את הפורטל ב-Chrome; באייפון התקינו אותו למסך הבית דרך ספארי.</p>`
 }[st]||'';
 return `<section class="card"><header><h3>${ic('bell')} התראות לטלפון</h3>${st==='on'?pill('פעיל','good'):st==='denied'?pill('חסום','bad'):''}</header>${body}</section>`}
A.pushOn=()=>P_.pushOn();A.pushOff=()=>P_.pushOff();A.pushTest=()=>P_.pushTest();
A.pushX=()=>{try{localStorage.setItem('sh10-push-x','1')}catch(e){}render()};
const P_={pushOn:()=>window.P.pushOn&&window.P.pushOn(),pushOff:()=>window.P.pushOff&&window.P.pushOff(),pushTest:()=>window.P.pushTest&&window.P.pushTest()};

function joinCard(){const L=(S.members||[]).filter(m=>m.status==='pending');if(!S.live||!L.length)return '';
 return `<section class="card" style="border:2px solid var(--coral)"><header><h3>${ic('users')} בקשות הצטרפות לדירה ${S.apt}</h3></header><p class="xs muted">אשרו רק אנשים שגרים איתכם. מי שתאשרו ייכנס לחשבון הדירה בפורטל.</p><div class="list">${L.map(m=>`<div class="li" style="cursor:default;flex-wrap:wrap"><span class="b"><span class="t">${esc(m.name)}</span><span class="xs muted"><span dir="ltr">${esc(m.phone)}</span> · חניה: ${esc(m.parking||'—')} · ${rel(m.created)}</span></span><button class="btn sm sea" data-a="mAcc" data-id="${m.id}">אישור</button><button class="btn sm ghost" data-a="mRej" data-id="${m.id}">לא מכיר/ה</button></div>`).join('')}</div></section>`}
function membersCard(){if(!S.live||!S.members)return '';const L=S.members.filter(m=>m.status==='active');
 return `<section class="card"><header><h3>${ic('users')} רשומים בדירה ${S.apt}</h3></header>${L.length?`<div class="list">${L.map(m=>`<div class="li" style="cursor:default"><span class="b"><span class="t">${esc(m.name)}</span><span class="xs muted"><span dir="ltr">${esc(m.phone)}</span> · חניה: ${esc(m.parking||'—')}</span></span>${L.length>1?`<button class="btn sm ghost" data-a="mDel" data-id="${m.id}">הסרה</button>`:''}</div>`).join('')}</div>`:'<div class="empty">עוד אף אחד לא נרשם</div>'}<p class="xs muted">בני בית נוספים נרשמים ב„כניסה ראשונה” עם מספר הדירה, ואתם מאשרים אותם כאן.</p></section>`}
A.mAcc=d=>P.memberDecide(d.id,true);A.mRej=d=>{if(confirm('לדחות את הבקשה? ועד הבית יקבל על כך הודעה.'))P.memberDecide(d.id,false)};A.mDel=d=>{if(confirm('להסיר את האדם מרשימת הדירה?'))P.memberRemove(d.id)};

/* ---------- צד דייר: בית ---------- */
const knownIssues=()=>S.tickets.filter(t=>t.public&&isOpen(t));
function plusCount(t){return (t.plusBase||0)+mcount('plus',t.id)}
function issueCard(t,compact){const mine=mk('plus',t.id);return `<div class="li" style="cursor:default"><span class="ico" style="background:var(--warnbg);color:var(--warn)">${ic(catOf(t.cat).ic)}</span><span class="b"><span class="t">${esc(t.title)}</span><span class="sm muted">${esc(t.publicNote||'בטיפול')} · עודכן ${rel(t.updated)}</span><span class="xs muted">${plusCount(t)} דיירים דיווחו שזה משפיע עליהם</span></span><button class="btn sm ${mine?'sea':''}" data-a="plus" data-id="${t.id}">${mine?ic('check',16)+'עדכנו אותי':'גם אצלי'}</button></div>`}
function greet(){const h=new Date().getHours();return h<5?'לילה טוב':h<12?'בוקר טוב':h<17?'צהריים טובים':h<21?'ערב טוב':'לילה טוב'}
VIEWS.home=()=>{
 const m=me(),ki=knownIssues();
 const byCat=c=>ki.some(t=>t.cat===c);
 const st=[['elev','מעליות'],['park','חניון ושערים'],['sec','לובי ואבטחה'],['elec','חשמל ותאורה']].map(([c,n])=>`<span class="st ${byCat(c)?'w':''}"><i></i>${n}: ${byCat(c)?'תקלה בטיפול':'תקין'}</span>`).join('');
 const water=S.ann.find(a=>a.tag==='water');
 const mine=S.tickets.filter(t=>t.apt===S.apt&&isOpen(t));
 const toRate=S.tickets.filter(t=>t.apt===S.apt&&t.status==='done'&&!t.rating);
 const pk=S.packages.filter(k=>k.apt===S.apt&&k.status==='waiting');
 const acks=S.ann.filter(a=>a.ack&&!mk('ack',a.id));
 const polls=S.polls.filter(p=>!p.closed&&!mk('vote',p.id));
 const ev=S.events.filter(e=>e.date>now()).sort((a,b)=>a.date-b.date).slice(0,3);
 const todo=[...acks.map(a=>`<div class="li" style="cursor:default"><span class="ico">${ic('mega')}</span><span class="b"><span class="t">${esc(a.title)}</span><span class="xs muted">${esc(a.cat)} · ${rel(a.ts)}</span></span><button class="btn sm" data-a="ack" data-id="${a.id}">קראתי</button></div>`),
  ...toRate.map(t=>`<button class="li" data-a="openT" data-id="${t.id}"><span class="ico">${ic('star')}</span><span class="b"><span class="t">דרגו את הטיפול: ${esc(t.title)}</span><span class="xs muted">טופלה ${rel(t.doneAt||t.updated)}</span></span>${ic('chevL')}</button>`),
  ...pk.map(k=>`<a class="li" href="#lobby"><span class="ico">${ic('box')}</span><span class="b"><span class="t">חבילה מחכה לך בלובי</span><span class="xs muted">${esc(k.carrier)} · ${esc(k.shelf)} · ${rel(k.ts)}</span></span>${ic('chevL')}</a>`),
  ...polls.map(p=>`<a class="li" href="#polls"><span class="ico">${ic('vote')}</span><span class="b"><span class="t">הצבעה פתוחה: ${esc(p.q)}</span><span class="xs muted">נסגרת ${fD(p.ends)}</span></span>${ic('chevL')}</a>`)];
 return `<section class="hero"><div class="ht"><p class="hi">${greet()}${m.name?', '+esc(m.name.split(' ')[0]):''} 👋</p><h1>מגדל השבטים 10</h1><p class="addr">השבטים 10, בת ים · דירה ${S.apt}${floorOf(S.apt)!==''?' · קומה '+floorOf(S.apt):''}</p>
 <div class="status">${st}</div>${water?`<p class="sm" style="opacity:.9">${ic('drop',16)} ${esc(water.title)}</p>`:''}
 <div class="qa"><a class="btn pri" href="#new">${ic('plus',18)}פנייה חדשה</a><a class="btn" href="#book">${ic('cal',18)}שריון חדר הדיירים</a><a class="btn" href="#lobby">${ic('door',18)}רישום אורח</a></div></div>
 <div class="art">${towerSvg()}</div></section>
${joinCard()}${installCard()}${notifyCard(false)}${hasProfile()?'':`<section class="card" style="background:var(--foam);border-color:transparent"><div class="row"><span class="ico" style="background:#fff">${ic('user')}</span><div class="sp"><h3>ברוכים הבאים לפורטל! נשלים פרטים?</h3><p class="sm muted">שם וטלפון לעדכונים. כך נוכל לחזור אליכם בפניות, והפרטים ימולאו אוטומטית בשריון חדר הדיירים. לוקח פחות מדקה.</p></div><a class="btn pri" href="#profile">השלמת פרטים</a></div></section>`}
 <div class="g2">
 <section class="card"><header><h3>מחכה לתשומת לבך</h3>${pill(todo.length+' פריטים',todo.length?'warn':'good')}</header>${todo.length?`<div class="list">${todo.join('')}</div>`:'<div class="empty">הכול מעודכן. אין משימות פתוחות 🎉</div>'}</section>
 <section class="card"><header><h3>תקלות ידועות בבניין</h3><span class="xs muted">כבר בטיפול — אין צורך לדווח שוב</span></header>${ki.length?`<div class="list">${ki.map(t=>issueCard(t)).join('')}</div>`:'<div class="empty">אין תקלות פתוחות בבניין כרגע</div>'}</section>
 <section class="card"><header><h3>הפניות שלי</h3><a class="btn ghost sm" href="#mine">לכל הפניות</a></header>${mine.length?`<div class="list">${mine.map(tRow).join('')}</div>`:'<div class="empty">אין פניות פתוחות</div>'}</section>
 <section class="card"><header><h3>בקרוב בבניין</h3><a class="btn ghost sm" href="#polls">לכל האירועים</a></header><div class="list">${ev.map(e=>`<a class="li" href="#polls"><span class="ico" style="display:grid;place-items:center;line-height:1"><b style="font-size:17px">${new Date(e.date).getDate()}</b></span><span class="b"><span class="t">${esc(e.title)}</span><span class="xs muted">${fDW(e.date)} · ${fT(e.date)} · ${esc(e.place)}</span></span></a>`).join('')}</div></section>
 </div>
 <section class="card"><header><h3>הודעות אחרונות</h3><a class="btn ghost sm" href="#news">לכל ההודעות</a></header><div class="grid">${S.ann.slice().sort((a,b)=>(b.pin-a.pin)||(b.ts-a.ts)).slice(0,3).map(annCard).join('')}</div></section>`;
};
function tRow(t){const sl=slaInfo(t);return `<button class="li" data-a="openT" data-id="${t.id}"><span class="ico">${ic(catOf(t.cat).ic)}</span><span class="b"><span class="t">${esc(t.title)}</span><span class="xs muted">#${t.no} · ${catOf(t.cat).n} · ${rel(t.created)}</span></span>${stPill(t)}</button>`}
function annCard(a){const acked=mk('ack',a.id);const n=(a.ackBase||0)+mcount('ack',a.id);return `<article class="ann ${a.pin?'pin':''}"><div class="row">${pill(a.cat,a.cat==='בטיחות'?'bad':a.cat==='תחזוקה'?'warn':a.cat==='קהילה'?'good':'sea')}${a.pin?pill('נעוץ','bad'):''}<span class="sp"></span><span class="xs muted">${rel(a.ts)}</span></div><h3>${esc(a.title)}</h3><p class="sm muted">${esc(a.body)}</p><div class="row xs muted"><span>${a.by==='mgmt'?'נכסי אריאל':'ועד הבית'} · ${esc(a.target||'כל הבניין')}</span><span class="sp"></span>${a.ack?(acked?pill('אישרת קריאה','good'):`<button class="btn sm sea" data-a="ack" data-id="${a.id}">${ic('check',16)}קראתי</button>`):''}</div>${a.ack&&S.role!=='tenant'?`<div class="prog"><i style="width:${Math.min(100,n/170*100)}%"></i></div><span class="xs muted">${n} מתוך 170 דירות אישרו קריאה</span>`:''}</article>`}

/* ---------- פנייה חדשה ---------- */
function draft(){if(!S.draft)S.draft={step:0,cat:'',loc:'בדירה',urg:'normal',title:'',desc:'',photo:'',access:false,times:'',contact:'פורטל'};return S.draft}
const LOCS=['בדירה','המסדרון בקומה','לובי','מעליות','חניון','חדר אשפה','גג','חדר הדיירים','גינה וחזית','אחר'];
VIEWS.new=()=>{const d=draft();
 const head=`<div class="pagehead"><div><h1>פנייה חדשה</h1><p>שלושה צעדים קצרים. הפנייה מגיעה לוועד הבית, שמטפל בה או מעביר אותה לנכסי אריאל — ותוכלו לעקוב אחריה כאן.</p></div></div>`;
 const em=`<div class="alert">${ic('alert',22)}<div><b>חירום? אל תפתחו פנייה.</b> שריפה, הצפה או אדם לכוד במעלית — התקשרו מיד: כבאות 102 · מד״א 101 · משטרה 100 · חברת הניהול נכסי אריאל: <span dir="ltr">052-360-4250</span> / <span dir="ltr">052-378-1985</span></div></div>`;
 if(d.step===0)return head+em+`<section class="card"><h3>במה מדובר?</h3><div class="catgrid">${CATS.map(c=>`<button class="cat" data-a="pickCat" data-id="${c.id}"><span class="ico">${ic(c.ic,26)}</span>${c.n}</button>`).join('')}</div></section>`;
 const c=catOf(d.cat);
 if(d.step===1){const ki=knownIssues().filter(t=>t.cat===d.cat);const fq=S.faq.filter(f=>f.cat===d.cat).slice(0,3);
  return head+`<section class="card"><header><h3>${ic(c.ic)} ${c.n}: אולי כבר יש תשובה</h3><button class="btn ghost sm" data-a="wStep" data-n="0">שינוי קטגוריה</button></header>
  ${ki.length?`<p class="sm muted">התקלות האלה כבר בטיפול. אם זו אותה בעיה, לחצו „גם אצלי” ותקבלו עדכון כשהיא תיפתר — בלי לפתוח פנייה נוספת.</p><div class="list">${ki.map(t=>issueCard(t)).join('')}</div>`:''}
  ${fq.length?`<h3>תשובות מהירות</h3>${fq.map(f=>`<details class="q"><summary>${esc(f.q)}${ic('chevL',18)}</summary><p>${esc(f.a)}</p><div class="row" style="padding-bottom:14px"><button class="btn sm sea" data-a="deflect" data-id="${f.id}">${ic('check',16)}זה פתר לי</button></div></details>`).join('')}`:''}
  <div class="row"><span class="sp"></span><button class="btn pri" data-a="wStep" data-n="2">עדיין צריך לפתוח פנייה ${ic('chevL',18)}</button></div></section>`}
 if(d.step===2)return head+`<section class="card"><header><h3>${ic(c.ic)} ${c.n} — פרטי הפנייה</h3><button class="btn ghost sm" data-a="wStep" data-n="0">שינוי קטגוריה</button></header>
 <div class="fgrid"><label class="f">איפה?<select id="w-loc" data-k="loc">${LOCS.map(l=>`<option ${l===d.loc?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="f">כותרת קצרה<input type="text" id="w-title" data-k="title" value="${esc(d.title)}" placeholder="למשל: נורה שרופה ליד המעלית" maxlength="80"></label></div>
 <label class="f">תיאור<textarea id="w-desc" data-k="desc" placeholder="מה קרה, ממתי, ואיפה בדיוק?">${esc(d.desc)}</textarea></label>
 <div class="f" style="display:grid;gap:8px;font-weight:600;font-size:14px">דחיפות<div class="chips">${Object.entries(URG).map(([k,v])=>`<button class="chip ${d.urg===k?'on':''}" data-a="wUrg" data-id="${k}">${v[0]}</button>`).join('')}</div></div>
 <div class="fgrid"><label class="f">תמונה (לא חובה)<input type="file" id="w-photo" accept="image/*" data-c="photo"></label>${d.photo?`<img class="photo" src="${esc(d.photo)}" alt="התמונה שצורפה">`:''}</div>
 ${d.loc==='בדירה'?`<label class="sw"><input type="checkbox" id="w-acc" data-k="access" ${d.access?'checked':''}>מאשר/ת כניסה לדירה לצורך הטיפול</label>${d.access?`<label class="f">זמנים נוחים לכניסה<input type="text" id="w-times" data-k="times" value="${esc(d.times)}" placeholder="למשל: א׳–ה׳ אחרי 16:00"></label>`:''}`:''}
 <label class="f">איך לעדכן אותך?<select id="w-contact" data-k="contact">${['פורטל','פורטל + SMS','פורטל + וואטסאפ','פורטל + אימייל'].map(o=>`<option ${o===d.contact?'selected':''}>${o}</option>`).join('')}</select></label>
 <div class="note">הפנייה תגיע ל<b>ועד הבית</b>${c.to==='mgmt'?', שיעביר אותה לטיפול נכסי אריאל':''}. יעד מענה ל${c.n}: עד ${dur(c.sla*H*(d.urg==='urgent'?.5:d.urg==='high'?.75:d.urg==='low'?1.5:1))}.</div>
 <div class="row"><button class="btn" data-a="wStep" data-n="1">חזרה</button><span class="sp"></span><button class="btn pri" data-a="submitT">${ic('send',18)}שליחת הפנייה</button></div></section>`;
 const t=S.tickets.find(x=>x.id===d.done);
 return `<section class="card" style="text-align:center;justify-items:center;padding:36px 18px"><span class="ico" style="width:72px;height:72px;background:var(--goodbg);color:var(--good)">${ic('check',36,2.4)}</span><h2>הפנייה נשלחה</h2><p class="muted">מספר פנייה <b>#${t?t.no:''}</b> הועבר אל ${t?TO[t.to]:''}. נעדכן אותך כאן בכל שינוי.</p><div class="row" style="justify-content:center"><button class="btn sea" data-a="openT" data-id="${t?t.id:''}">מעקב אחרי הפנייה</button><button class="btn" data-a="newAgain">פנייה נוספת</button><a class="btn ghost" href="#home">לדף הבית</a></div></section>`;
};

/* ---------- הפניות שלי ---------- */
VIEWS.mine=()=>{const f=S.f.mine||'open';const all=S.tickets.filter(t=>t.apt===S.apt).sort((a,b)=>b.created-a.created);const L=all.filter(t=>f==='open'?isOpen(t):!isOpen(t));
 return `<div class="pagehead"><div><h1>הפניות שלי</h1><p>כל הפניות של דירה ${S.apt}, עם סטטוס, התכתבות ודירוג.</p></div><a class="btn pri" href="#new">${ic('plus',18)}פנייה חדשה</a></div>
 <div class="chips"><button class="chip ${f==='open'?'on':''}" data-a="filt" data-k="mine" data-v="open">פתוחות (${all.filter(isOpen).length})</button><button class="chip ${f==='closed'?'on':''}" data-a="filt" data-k="mine" data-v="closed">סגורות (${all.filter(t=>!isOpen(t)).length})</button></div>
 <section class="card">${L.length?`<div class="list">${L.map(tRow).join('')}</div>`:'<div class="empty">אין פניות להצגה</div>'}</section>`};

/* ---------- הודעות ---------- */
VIEWS.news=()=>{const f=S.f.news||'הכול';const cats=['הכול','תחזוקה','בטיחות','קהילה','כללי'];const L=S.ann.filter(a=>f==='הכול'||a.cat===f).sort((a,b)=>(b.pin-a.pin)||(b.ts-a.ts));
 return `<div class="pagehead"><div><h1>הודעות הבניין</h1><p>עדכונים מהוועד ומנכסי אריאל. הודעות חשובות מבקשות אישור קריאה.</p></div></div><div class="chips">${cats.map(c=>`<button class="chip ${f===c?'on':''}" data-a="filt" data-k="news" data-v="${c}">${c}</button>`).join('')}</div><div class="grid">${L.map(annCard).join('')||'<div class="empty">אין הודעות</div>'}</div>`};

/* ---------- הזמנות ולוח שנה ---------- */
const resOf=id=>S.resources.find(r=>r.id===id)||S.resources[0];
const HEB_M=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
function dayBookings(res,day){return S.bookings.filter(b=>b.res===res&&sod(b.date)===day&&b.status!=='rejected'&&b.status!=='cancelled')}
function slotState(res,day,slot){const r=resOf(res);const bs=dayBookings(res,day).filter(b=>b.slot===slot);return{n:bs.length,full:bs.length>=r.cap,pend:bs.some(b=>b.status==='pending'),bs}}
const clubSet=()=>S.settings.find(x=>x.id==='club')||{id:'club',floorRule:true,round:1,fee:150,deposit:500};
const fee=()=>{const c=clubSet();return{fee:c.fee??150,deposit:c.deposit??500}};
function floorsUsed(){const set=clubSet(),m={};S.bookings.filter(b=>b.res==='club'&&!b.committee&&b.floor&&['approved','pending'].includes(b.status)&&(b.round||1)===set.round).forEach(b=>{if(!m[b.floor]||b.date<m[b.floor].date)m[b.floor]=b});return m}
function calendar(res,admin){
 const b=S.book;if(!b.month){const d=new Date();b.month=new Date(d.getFullYear(),d.getMonth(),1).getTime()}
 const m=new Date(b.month),y=m.getFullYear(),mo=m.getMonth(),first=new Date(y,mo,1),days=new Date(y,mo+1,0).getDate(),today=sod(now());
 const r=resOf(res);let cells='';
 for(let i=0;i<first.getDay();i++)cells+='<div></div>';
 for(let d=1;d<=days;d++){const t=new Date(y,mo,d).getTime();const past=t<today;let cls='',lb='',bar='';
  if(r.mode==='day'){const bk=dayBookings(res,t)[0];if(bk){cls=bk.status==='pending'?'':'full';lb=bk.status==='pending'?'ממתין לאישור':(admin?(bk.name||'תפוס'):(bk.type||'תפוס'))}else lb=past?'':'פנוי';bar=`<span class="slots"><i class="${bk?(bk.status==='pending'?'p':'x'):''}"></i></span>`}
  else{const ss=r.slots.map(s=>slotState(res,t,s));const taken=ss.filter(s=>s.full).length;if(taken===r.slots.length)cls='full';lb=past?'':taken===r.slots.length?'תפוס':taken?`${r.slots.length-taken} פנויים`:'פנוי';
   bar=r.cap>1?`<span class="lb">${r.slots.length*r.cap-ss.reduce((a,s)=>a+s.n,0)} מקומות</span>`:`<span class="slots">${ss.map(s=>`<i class="${s.full?(s.pend?'p':'x'):''}"></i>`).join('')}</span>`}
  cells+=`<button class="d ${past?'past':''} ${cls} ${t===today?'today':''} ${t===b.date?'sel':''}" ${past&&!admin?'disabled':''} data-a="calDay" data-t="${t}" aria-label="${d} ב${HEB_M[mo]}: ${esc(lb||'עבר')}"><b>${d}</b>${r.cap===1?`<span class="lb">${esc(lb)}</span>`:''}${bar}</button>`}
 const canPrev=admin||new Date(y,mo,1).getTime()>new Date(new Date().getFullYear(),new Date().getMonth(),1).getTime();
 return `<div class="row"><button class="ib" data-a="calM" data-n="-1" ${canPrev?'':'disabled'} aria-label="החודש הקודם">${ic('chevR')}</button><h3 class="sp" style="text-align:center">${HEB_M[mo]} ${y}</h3><button class="ib" data-a="calM" data-n="1" aria-label="החודש הבא">${ic('chevL')}</button></div>
 <div class="cal">${['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'].map(x=>`<div class="dh">${x}</div>`).join('')}${cells}</div>
 <div class="legend"><span><i style="background:var(--goodbg);border:1px solid var(--good)"></i>פנוי</span><span><i style="background:var(--coral)"></i>תפוס</span><span><i style="background:var(--warn)"></i>ממתין לאישור</span><span><i style="outline:2px solid var(--sea2)"></i>היום</span></div>`}
const EVT=['יום הולדת','יום הולדת לילד/ה','אירוע משפחתי','ברית / בריתה','מפגש חברים','חוג / סדנה','אחר'];
function floorWarn(fl,admin){const u=floorsUsed()[fl];if(!fl||!u||!clubSet().floorRule)return '';return `<div class="alert" style="background:${admin?'var(--warnbg)':'var(--badbg)'};color:${admin?'var(--warn)':'var(--bad)'}">${ic('alert',20)}<div>קומה ${esc(fl)} כבר שריינה את חדר הדיירים בסבב הנוכחי (${fD(u.date)}${u.date<now()?'':' — שריון עתידי'}). ${admin?'כוועד אפשר לאשר חריגה.':'לפי הנוהל, כל קומה משריינת פעם אחת בכל סבב. לשאלות פנו לוועד דרך „פנייה חדשה”.'}</div></div>`}
function clubForm(admin){const m=me();const fl=admin?'':floorOf(S.apt);
 return `<form data-f="club" class="card" style="box-shadow:none;background:var(--panel2)" novalidate><h3>שריון ${fDW(S.book.date)}</h3><p class="xs muted">כל השדות המסומנים ב-* חובה. השריון יישלח לאישור הוועד.</p>
 <div class="fgrid"><label class="f">שם מלא *<input type="text" id="cl-name" name="name" required value="${admin?'':esc(m.name)}"></label>
 <label class="f">קומה *<input type="number" id="cl-floor" name="floor" min="0" max="40" required value="${fl}" inputmode="numeric"></label>
 <label class="f">דירה *<input type="number" id="cl-apt" name="apt" min="1" max="174" required value="${admin?'':S.apt}" inputmode="numeric"></label>
 <label class="f">נייד *<input type="tel" id="cl-phone" name="phone" required dir="ltr" value="${admin?'':esc(m.phone||'')}" placeholder="050-000-0000"></label>
 <label class="f">סוג האירוע *<select id="cl-type" name="type" required><option value="">בחירה…</option>${EVT.map(e=>`<option>${e}</option>`).join('')}</select></label>
 <label class="f">מספר משתתפים משוער<input type="number" id="cl-guests" name="guests" min="1" max="60" inputmode="numeric"></label>
 <label class="f">משעה *<input type="time" id="cl-from" name="from" required value="16:00"></label>
 <label class="f">עד שעה *<input type="time" id="cl-to" name="to" required value="20:00"></label></div>
 <label class="f">הערות לוועד<input type="text" id="cl-note" name="note" placeholder="למשל: צריך מקרן, נגיע לסידור ב-15:00"></label>
 ${admin?`<label class="sw"><input type="checkbox" id="cl-com" name="committee">אירוע ועד (לא נספר לאף קומה)</label>`:''}
 ${admin?'':`<div class="note"><b>תשלום:</b> דמי שימוש ${fee().fee} ₪ + פיקדון ${fee().deposit} ₪, משולמים ישירות לנכסי אריאל לאחר אישור הוועד ולפחות 3 ימים לפני האירוע. הפיקדון מוחזר אחרי בדיקת החדר. השריון סופי רק לאחר התשלום.</div>`}
 <label class="sw"><input type="checkbox" id="cl-ok" name="agree" required>קראתי את <a href="#" data-a="rules">נוהל חדר הדיירים</a> ואני מתחייב/ת לפעול לפיו, כולל תשלום דמי השימוש והפיקדון</label>
 <div id="cl-warn">${floorWarn(fl,admin)}</div>
 <div class="row"><span class="sp"></span><button class="btn pri" type="submit">${ic('check',18)}${admin?'שריון ע״י הוועד':'שליחת בקשת שריון'}</button></div></form>`}
function dayPanel(res,admin){const b=S.book,r=resOf(res);if(!b.date)return `<div class="empty">${ic('cal',28)}<br>בחרו יום בלוח כדי לראות אם הוא פנוי ולשריין</div>`;
 const past=b.date<sod(now());
 if(r.mode==='day'){const bk=dayBookings(res,b.date)[0];
  if(bk){const mine=bk.apt===S.apt&&!admin;return `<h3>${fDW(b.date)}</h3><div class="card" style="box-shadow:none;background:var(--panel2)"><div class="row">${pill(bk.status==='pending'?'ממתין לאישור':'תפוס',bk.status==='pending'?'warn':'bad')}${mine?pill('השריון שלך','sea'):''}</div><h3>${esc(bk.type||'אירוע פרטי')}</h3>${bk.hours?`<span class="sm muted">${ic('clock',14)} ${esc(bk.hours)}</span>`:''}${admin?`<div class="sm">${esc(bk.name||'—')} · קומה ${esc(bk.floor??'—')} · דירה ${esc(bk.apt||'—')} · <span dir="ltr">${esc(bk.phone||'—')}</span></div><div class="row">${bk.status==='pending'?`<button class="btn sm sea" data-a="bkDecide" data-id="${bk.id}" data-v="approved">אישור</button><button class="btn sm" data-a="bkDecide" data-id="${bk.id}" data-v="rejected">דחייה</button>`:''}<button class="btn sm" data-a="bkEdit" data-id="${bk.id}">עריכה</button><button class="btn sm ghost" data-a="cancelBk" data-id="${bk.id}">ביטול השריון</button></div>`:'<p class="xs muted">התאריך כבר שוריין. בחרו תאריך פנוי (מסומן בירוק).</p>'}</div>`}
  if(past)return `<h3>${fDW(b.date)}</h3><div class="empty">התאריך כבר עבר</div>`;
  if(!admin&&b.date<sod(now())+7*D)return `<h3>${fDW(b.date)}</h3><div class="empty">לפי הנוהל משריינים לפחות 7 ימים מראש. לאירוע דחוף — פנו לוועד דרך „פנייה חדשה”.</div>`;
  if(!admin&&b.date>sod(now())+183*D)return `<h3>${fDW(b.date)}</h3><div class="empty">אפשר לשריין עד 6 חודשים מראש. התאריך הזה ייפתח לשריון בהמשך.</div>`;
  return clubForm(admin)}
 const slots=r.slots.map(s=>{const st=slotState(res,b.date,s);const mineB=st.bs.find(x=>x.apt===S.apt);const free=!st.full&&!past;
  const who=admin?st.bs.map(x=>(x.apt?'דירה '+x.apt:'ועד')+(x.note?' — '+x.note:'')).join(' · '):'';
  return `<button class="slot ${st.full?'taken':''} ${b.slot===s?'on':''}" ${free&&!admin?'':'disabled'} data-a="pickSlot" data-s="${esc(s)}"><b>${esc(s)}</b><span class="xs ${st.full?'':'muted'}">${mineB?'ההזמנה שלך':st.full?(st.pend?'ממתין לאישור':'תפוס'):r.cap>1?`${r.cap-st.n} מקומות פנויים`:'פנוי לשריון'}</span>${who?`<span class="xs muted">${esc(who)}</span>`:''}</button>`}).join('');
 return `<h3>${fDW(b.date)}</h3><div class="slotgrid">${slots}</div>${!admin&&b.slot?`<div class="card" style="box-shadow:none;background:var(--panel2)"><b>שריון ${esc(r.n)} · ${fD(b.date)} · ${esc(b.slot)}</b><label class="f">מטרה / הערה לוועד<input type="text" id="bk-note" placeholder="${res==='guest'?'מספר רכב האורח':'פרטים לוועד'}"></label>${r.approve?'<p class="xs muted">הבקשה תישלח לאישור הוועד.</p>':''}<div class="row"><span class="sp"></span><button class="btn pri" data-a="doBook">${ic('check',18)}${r.approve?'שליחת בקשת שריון':'שריון'}</button></div></div>`:''}`}
VIEWS.book=()=>{const b=S.book;const r=resOf(b.res);const mine=S.bookings.filter(x=>x.apt===S.apt&&x.date>=sod(now())&&x.status!=='cancelled').sort((a,c)=>a.date-c.date);
 const upcomingClub=S.bookings.filter(x=>x.res===b.res&&x.date>=sod(now())&&!['rejected','cancelled'].includes(x.status)).sort((a,c)=>a.date-c.date);
 return `<div class="pagehead"><div><h1>חדר הדיירים</h1><p>רואים בלוח מתי תפוס ומתי פנוי, ומשריינים תאריך פנוי בלחיצה.</p></div><button class="btn" data-a="rules">${ic('file',18)}נוהל חדר הדיירים</button></div>
 ${S.resources.length>1?`<div class="chips">${S.resources.map(x=>`<button class="chip ${b.res===x.id?'on':''}" data-a="pickRes" data-id="${x.id}">${ic(x.ic,16)}${x.n}</button>`).join('')}</div>`:''}
 ${b.res==='club'?clubRule():''}<div class="g2"><section class="card"><header><h3>${esc(r.n)}</h3>${r.approve?pill('דורש אישור ועד','warn'):pill('אישור מיידי','good')}</header><p class="sm muted">${esc(r.desc)}</p>${calendar(b.res,false)}</section>
 <section class="card">${dayPanel(b.res,false)}</section></div>
 <div class="g2"><section class="card"><header><h3>ההזמנות שלי</h3></header>${mine.length?`<div class="list">${mine.map(x=>`<div class="li" style="cursor:default"><span class="ico">${ic(resOf(x.res).ic)}</span><span class="b"><span class="t">${esc(resOf(x.res).n)}</span><span class="xs muted">${fDW(x.date)} · ${esc(x.res==='club'?(x.hours||'כל היום'):x.slot)}</span></span>${pill(x.status==='approved'?'מאושר':x.status==='pending'?'ממתין לאישור':'נדחה',x.status==='approved'?'good':x.status==='pending'?'warn':'bad')}<button class="btn sm ghost" data-a="cancelBk" data-id="${x.id}">ביטול</button></div>`).join('')}</div>`:'<div class="empty">אין הזמנות קרובות</div>'}</section>
 <section class="card"><header><h3>תאריכים תפוסים — ${esc(r.n)}</h3></header>${upcomingClub.length?`<div class="list">${upcomingClub.slice(0,8).map(x=>`<div class="li" style="cursor:default"><span class="ico" style="display:grid;place-items:center"><b>${new Date(x.date).getDate()}</b></span><span class="b"><span class="t">${fDW(x.date)}</span><span class="xs muted">${x.res==='club'?esc([x.type,x.hours].filter(Boolean).join(' · ')||'אירוע פרטי'):esc(x.slot)}${x.committee?' · אירוע ועד':''}</span></span>${pill(x.status==='pending'?'ממתין':'תפוס',x.status==='pending'?'warn':'bad')}</div>`).join('')}</div>`:'<div class="empty">אין הזמנות קרובות — הכול פנוי</div>'}</section></div>`};

function clubRule(){const set=clubSet(),u=floorsUsed(),my=floorOf(S.apt),mine=u[my];
 return `<section class="card" style="background:var(--foam);border-color:transparent"><header><h3>${ic('users')} איך משריינים את חדר הדיירים</h3>${set.floorRule?pill('סבב '+set.round,'sea'):''}</header>
 <div class="steps" style="margin:6px 0">${['בוחרים תאריך פנוי','ממלאים פרטים','הוועד מאשר','משלמים לנכסי אריאל','החדר שלכם!'].map((x,i)=>`<div class="s d"><i></i>${x}</div>`).join('')}</div>
 <div class="row sm"><span class="pill">דמי שימוש: ${fee().fee} ₪</span><span class="pill">פיקדון: ${fee().deposit} ₪ (מוחזר)</span>${set.floorRule?'<span class="pill sea">קומה אחת = שריון אחד בכל סבב</span>':''}<button class="btn ghost sm" data-a="rules">לנוהל המלא</button></div>
 ${set.floorRule?(mine?`<div class="note">${ic('alert',16)} הקומה שלך (${my}) כבר שריינה בסבב הזה — ב-${fD(mine.date)}.</div>`:`<div class="note">${ic('check',16)} הקומה שלך (${my}) עוד לא שריינה בסבב הזה — אפשר לשריין.</div>`):''}</section>`}
/* ---------- לובי ---------- */
VIEWS.lobby=()=>{const pk=S.packages.filter(k=>k.apt===S.apt).sort((a,b)=>b.ts-a.ts);const vs=S.visitors.filter(v=>v.apt===S.apt&&v.date>=sod(now())).sort((a,b)=>a.date-b.date);const m=me();
 return `<div class="pagehead"><div><h1>לובי, אורחים וחבילות</h1><p>רישום מראש של אורחים ובעלי מקצוע, מעקב חבילות והוראות קבועות לצוות הלובי.</p></div></div>
 <div class="g2"><section class="card"><header><h3>החבילות שלי</h3></header>${pk.length?`<div class="list">${pk.map(k=>`<div class="li" style="cursor:default"><span class="ico">${ic('box')}</span><span class="b"><span class="t">${esc(k.carrier)} — ${esc(k.desc)}</span><span class="xs muted">${esc(k.shelf)} · התקבלה ${rel(k.ts)}</span></span>${k.status==='waiting'?pill('מחכה באיסוף','warn'):pill('נאספה','good')}</div>`).join('')}</div>`:'<div class="empty">אין חבילות</div>'}</section>
 <section class="card"><header><h3>רישום אורח או בעל מקצוע</h3></header><form data-f="visitor" class="fgrid" style="align-items:end">
 <label class="f">שם<input type="text" id="vi-name" name="name" required placeholder="שם האורח / החברה"></label>
 <label class="f">סוג<select id="vi-type" name="type"><option>אורחים</option><option>טכנאי</option><option>הובלה</option><option>שליח</option><option>מטפל/ת</option></select></label>
 <label class="f">תאריך<input type="date" id="vi-date" name="date" required value="${isoDate(now())}"></label>
 <label class="f">שעות<input type="text" id="vi-time" name="time" placeholder="למשל 10:00–12:00"></label>
 <label class="f" style="grid-column:1/-1">הערה לצוות הלובי<input type="text" id="vi-note" name="note" placeholder="למשל: להכניס לדירה, המפתח אצל השכן"></label>
 <button class="btn pri" type="submit">${ic('door',18)}רישום</button></form></section></div>
 <div class="g2"><section class="card"><header><h3>אורחים צפויים</h3></header>${vs.length?`<div class="list">${vs.map(v=>`<div class="li" style="cursor:default"><span class="ico">${ic('door')}</span><span class="b"><span class="t">${esc(v.name)} · ${esc(v.type)}</span><span class="xs muted">${fDW(v.date)} ${esc(v.time||'')}${v.note?' · '+esc(v.note):''}</span></span>${v.status==='arrived'?pill('הגיע','good'):`<button class="btn sm ghost" data-a="delVis" data-id="${v.id}">ביטול</button>`}</div>`).join('')}</div>`:'<div class="empty">לא נרשמו אורחים</div>'}</section>
 <section class="card"><header><h3>הוראות קבועות ללובי</h3></header><p class="sm muted">לדוגמה: „מותר להשאיר חבילות ליד הדלת”, „הבייביסיטר מגיעה בימי שלישי”.</p><textarea id="lobby-ins" data-c="lobbyIns" placeholder="כתבו הוראה קבועה…">${esc(m.lobby||'')}</textarea><span class="xs muted">נשמר אוטומטית ביציאה מהשדה</span></section></div>`};

/* ---------- קהילה ---------- */
const PT=['מסירה','מכירה','המלצה','שאלה','קבוצה','אבדה ומציאה'];
VIEWS.community=()=>{const f=S.f.comm||'הכול';const L=S.posts.filter(p=>f==='הכול'||p.type===f).sort((a,b)=>b.ts-a.ts);
 return `<div class="pagehead"><div><h1>לוח קהילה</h1><p>מסירות, המלצות, שאלות לשכנים וקבוצות פעילות — בלי להעמיס על הוועד.</p></div></div>
 <section class="card"><h3>פרסום חדש</h3><form data-f="post" class="fgrid" style="align-items:end"><label class="f">סוג<select id="po-type" name="type">${PT.map(t=>`<option>${t}</option>`).join('')}</select></label><label class="f">כותרת<input type="text" id="po-title" name="title" required maxlength="80"></label><label class="f" style="grid-column:1/-1">פרטים<textarea id="po-body" name="body" style="min-height:70px"></textarea></label><button class="btn pri" type="submit">פרסום</button></form></section>
 <div class="chips">${['הכול',...PT].map(c=>`<button class="chip ${f===c?'on':''}" data-a="filt" data-k="comm" data-v="${c}">${c}</button>`).join('')}</div>
 <div class="grid">${L.map(p=>`<article class="card"><div class="row">${pill(p.type,'sea')}<span class="sp"></span><span class="xs muted">${rel(p.ts)}</span></div><h3>${esc(p.title)}</h3><p class="sm">${esc(p.body)}</p><span class="xs muted">${esc(resName(p.apt))} · דירה ${p.apt}</span>
 ${(()=>{const R=[...(p.replies||[]),...S.replies.filter(r=>r.post===p.id)].sort((a,b)=>a.ts-b.ts);return R.length?`<div class="thread">${R.map(r=>`<div class="msg ${r.apt===S.apt?'me':'them'}"><small>דירה ${r.apt}</small><span>${esc(r.text)}</span></div>`).join('')}</div>`:''})()}
 <form data-f="reply" data-id="${p.id}" class="row"><input type="text" id="rp-${p.id}" name="text" placeholder="תגובה…" style="flex:1" required><button class="btn sm" type="submit">${ic('send',16)}</button></form>${p.apt===S.apt||S.role!=='tenant'?`<button class="btn sm ghost" data-a="delPost" data-id="${p.id}">${ic('trash',16)}מחיקה</button>`:''}</article>`).join('')||'<div class="empty">אין פרסומים</div>'}</div>`};

/* ---------- הצבעות ואירועים ---------- */
function pollCard(p){const my=mk('vote',p.id);const counts=p.opts.map((o,i)=>(o.base||0)+mcount('vote',p.id,i));const tot=counts.reduce((a,b)=>a+b,0)||1;const show=p.closed||my||S.role!=='tenant';
 return `<article class="card"><div class="row">${p.closed?pill('הסתיימה',''):pill('פתוחה עד '+fD(p.ends),'good')}<span class="sp"></span><span class="xs muted">${tot} הצביעו</span></div><h3>${esc(p.q)}</h3><p class="sm muted">${esc(p.desc||'')}</p>
 ${show?`<div class="bars">${p.opts.map((o,i)=>`<div class="bar" style="grid-template-columns:minmax(80px,140px) 1fr 44px"><span>${esc(o.t)}${my&&my.val===i?' ✓':''}</span><span class="tr"><span class="fl" style="display:block;width:${counts[i]/tot*100}%"></span></span><b>${Math.round(counts[i]/tot*100)}%</b></div>`).join('')}</div>`:''}
 ${!p.closed&&S.role==='tenant'?`<div class="chips">${p.opts.map((o,i)=>`<button class="chip ${my&&my.val===i?'on':''}" data-a="vote" data-id="${p.id}" data-i="${i}">${esc(o.t)}</button>`).join('')}</div><span class="xs muted">${my?'אפשר לשנות את הבחירה עד סגירת ההצבעה':'קול אחד לכל דירה'}</span>`:''}</article>`}
VIEWS.polls=()=>{const ev=S.events.filter(e=>e.date>now()-D).sort((a,b)=>a.date-b.date);
 return `<div class="pagehead"><div><h1>הצבעות ואירועים</h1><p>משפיעים על החלטות הבניין ונרשמים לאירועים.</p></div></div><div class="grid">${S.polls.slice().sort((a,b)=>a.closed-b.closed).map(pollCard).join('')}</div>
 <h2>אירועים קרובים</h2><div class="grid">${ev.map(e=>{const g=mk('rsvp',e.id);const n=(e.rsvpBase||0)+mcount('rsvp',e.id);return `<article class="card"><div class="row"><span class="ico" style="display:grid;place-items:center"><b>${new Date(e.date).getDate()}</b></span><div class="sp"><h3>${esc(e.title)}</h3><span class="xs muted">${fDW(e.date)} · ${fT(e.date)}</span></div></div><p class="sm">${esc(e.desc)}</p><span class="xs muted">${ic('pin',14)} ${esc(e.place)} · ${n} נרשמו</span>${S.role==='tenant'?`<button class="btn ${g?'sea':''}" data-a="rsvp" data-id="${e.id}">${g?ic('check',18)+'נרשמת — לחצו לביטול':'אני מגיע/ה'}</button>`:''}</article>`}).join('')||'<div class="empty">אין אירועים קרובים</div>'}</div>`};

/* ---------- מסמכים, מידע, שאלות ---------- */
VIEWS.docs=()=>{const q=(S.f.docq||'').trim();const L=S.docs.filter(d=>!q||d.name.includes(q));const cats=[...new Set(L.map(d=>d.cat))];
 return `<div class="pagehead"><div><h1>מסמכים</h1><p>תקנון, נהלים, פרוטוקולים, אישורי בטיחות וביטוח — במקום אחד.</p></div></div><input type="search" id="doc-q" data-c="docq" value="${esc(q)}" placeholder="חיפוש מסמך…">
 <div class="grid">${cats.map(c=>`<section class="card"><h3>${esc(c)}</h3><div class="list">${L.filter(d=>d.cat===c).map(d=>`${d.url&&/^https:\/\//.test(d.url)?`<a class="li" href="${esc(d.url)}" target="_blank" rel="noopener">`:`<button class="li" data-a="${d.rules?'rules':'sampleDoc'}">`}<span class="ico">${ic('file')}</span><span class="b"><span class="t">${esc(d.name)}</span><span class="xs muted">עודכן ${fD(d.date)}</span></span>${d.url?'</a>':'</button>'}`).join('')}</div></section>`).join('')||'<div class="empty">לא נמצאו מסמכים</div>'}</div><p class="sample">רשימת המסמכים היא לדוגמה — הוועד מוסיף קישורים לקבצים האמיתיים בממשק „ידע ומסמכים”.</p>`};
VIEWS.info=()=>`<div class="pagehead"><div><h1>מידע ואנשי קשר</h1><p>כל מה שצריך לדעת על הבניין, בלי לשאול בקבוצה.</p></div></div>
 <div class="alert">${ic('phone',22)}<div><b>חירום:</b> משטרה 100 · מד״א 101 · כבאות 102 · מוקד עירוני בת ים 106 · נכסי אריאל (חברת הניהול): <span dir="ltr">052-360-4250</span> / <span dir="ltr">052-378-1985</span></div></div>
 <div class="grid"><section class="card"><h3>הבניין</h3><div class="list">${[['pin','כתובת','השבטים 10, בת ים'],['building','דירות','170 דירות'],['tool','חברת ניהול','נכסי אריאל'],['users','מתקן משותף','חדר הדיירים — שריון דרך הפורטל']].map(([i,a,b])=>`<div class="li" style="cursor:default"><span class="ico">${ic(i)}</span><span class="b"><span class="xs muted">${a}</span><span class="t">${b}</span></span></div>`).join('')}</div></section>
 <section class="card"><h3>אנשי קשר</h3><div class="list"><div class="li" style="cursor:default"><span class="ico">${ic('users')}</span><span class="b"><span class="t">ועד הבית</span><span class="xs muted">שלמה רג׳יאנו · איתן · אלידור · רפאל אסרף · סיגלית יד מרדכי</span></span><a class="btn sm" href="#new">פנייה לוועד</a></div>
 <div class="li" style="cursor:default"><span class="ico">${ic('tool')}</span><span class="b"><span class="t">נכסי אריאל — חברת הניהול</span><span class="xs muted">תקלות, אחזקה ותשלומים</span></span><span class="sm" style="display:grid;text-align:end"><a href="tel:+972523604250" dir="ltr">052-360-4250</a><a href="tel:+972523781985" dir="ltr">052-378-1985</a></span></div></div></section>
 <section class="card"><h3>לוח שירותים קבוע</h3><div class="list">${[['ניקיון לובי ומעליות','כל בוקר'],['ניקיון קומות','א׳ ו-ד׳'],['שטיפת חניון','פעם בחודש'],['גינון','ב׳ ו-ה׳'],['פינוי גזם','ג׳'],['הדברה','פעם ברבעון']].map(([a,b])=>`<div class="li" style="cursor:default"><span class="b"><span class="t">${a}</span></span><span class="pill sea">${b}</span></div>`).join('')}</div></section>
 <section class="card"><h3>כללי הבית בקצרה</h3><div class="list">${['שעות מנוחה: 14:00–16:00 ו-23:00–07:00','עבודות רועשות: א׳–ה׳ 08:00–14:00, 16:00–19:00','הובלות רק עם הזמנת מעלית שירות','אין להשאיר חפצים במסדרונות ובחדרי המדרגות','כלבים ברצועה בשטחים המשותפים','פסולת גושית רק בתיאום מול המוקד העירוני'].map(x=>`<div class="li" style="cursor:default"><span class="ico">${ic('check')}</span><span class="b">${x}</span></div>`).join('')}</div></section></div>
 <p class="sample">לוח השירותים הקבוע וכללי הבית הם הצעה ראשונית — נכסי אריאל והוועד יעדכנו לפי המצב בפועל.</p>`;
VIEWS.faq=()=>{const q=(S.f.faqq||'').trim();const L=S.faq.filter(f=>!q||f.q.includes(q)||f.a.includes(q));
 return `<div class="pagehead"><div><h1>שאלות נפוצות</h1><p>רוב התשובות כבר כאן. לא מצאתם? פתחו פנייה.</p></div><a class="btn pri" href="#new">${ic('plus',18)}פנייה חדשה</a></div><input type="search" id="faq-q" data-c="faqq" value="${esc(q)}" placeholder="חיפוש: מעלית, חניון, שיפוץ…"><div class="grid" style="grid-template-columns:1fr">${L.map(f=>`<details class="q"><summary>${esc(f.q)}${ic('chevL',18)}</summary><p>${esc(f.a)}</p>${S.role==='tenant'?`<div class="row" style="padding-bottom:14px"><button class="btn sm" data-a="deflect" data-id="${f.id}">${ic('heart',16)}זה עזר לי</button></div>`:''}</details>`).join('')||'<div class="empty">לא נמצאה תשובה</div>'}</div>`};

/* ---------- פרופיל ---------- */
VIEWS.profile=()=>{const m=me();const n=m.notif||{portal:true,sms:false,wa:true,mail:false};
 return `<div class="pagehead"><div><h1>הפרופיל שלי</h1><p>הפרטים משמשים את ועד הבית ואת נכסי אריאל בלבד, לצורך טיפול בפניות ועדכונים.</p></div></div>
 ${S.canAdmin?`<section class="card" style="background:var(--foam)"><h3>מצב הדגמה</h3><p class="sm">החליפו דירה כדי לראות את הפורטל כפי שדייר אחר רואה אותו.</p><label class="f">צפייה כדירה<select id="demo-apt" data-c="apt">${S.residents.map(r=>`<option value="${r.apt}" ${r.apt===S.apt?'selected':''}>דירה ${r.apt} · קומה ${r.floor}${hasProfile(r.apt)?' · '+esc(resName(r.apt)):''}</option>`).join('')}</select></label></section>`:''}
 ${notifyCard(true)}${membersCard()}
 <section class="card"><form data-f="profile" class="fgrid" style="align-items:end">
 <label class="f">שם מלא *<input type="text" id="pf-name" name="name" value="${esc(m.name)}" required></label>
 <label class="f">נייד *<input type="tel" id="pf-phone" name="phone" value="${esc(m.phone)}" dir="ltr" required placeholder="050-000-0000"></label>
 <label class="f">אימייל<input type="email" id="pf-mail" name="email" value="${esc(m.email||'')}" dir="ltr"></label>
 <label class="f">סטטוס בדירה<select id="pf-type" name="type">${['בעלים','שוכרים','בני משפחה של הבעלים'].map(o=>`<option ${m.type===o?'selected':''}>${o}</option>`).join('')}</select></label>
 <label class="f">נפשות בדירה<input type="number" id="pf-size" name="size" min="1" max="15" value="${esc(m.size)}"></label>
 <label class="f">מספר חניה<input type="text" id="pf-park" name="parking" value="${esc(m.parking||'')}" placeholder="למשל: 112, או „אין חניה”"></label>
 <label class="f">מספרי רכב (לחניון)<input type="text" id="pf-cars" name="plates" value="${esc(m.plates||'')}" placeholder="12-345-67, 89-012-34" dir="ltr"></label>
 <fieldset style="grid-column:1/-1;border:0;padding:0;display:grid;gap:10px"><legend style="font-weight:600;font-size:14px;margin-bottom:8px">איך לקבל עדכונים</legend><div class="row">${[['portal','בפורטל'],['wa','וואטסאפ'],['sms','SMS'],['mail','אימייל']].map(([k,l])=>`<label class="sw"><input type="checkbox" id="pf-n-${k}" name="n_${k}" ${n[k]?'checked':''}>${l}</label>`).join('')}</div></fieldset>
 <button class="btn pri" type="submit">שמירה</button></form></section>`};

/* ---------- פעולות ---------- */
A.role=d=>{if(!S.canAdmin)return;S.role=d.r;closeAll(true);go(HOME[d.r])};
A.closeAll=()=>closeAll(true);
const P_close=()=>closeAll();
A.sheet=()=>{const sh=$('#sheet');sh.innerHTML=`<div class="row"><h3 class="sp">${ROLEFULL[S.role]}</h3><button class="ib" data-a="closeAll" aria-label="סגירה">${ic('x')}</button></div>${S.canAdmin?`<div class="seg" style="background:var(--sea)">${Object.keys(ROLES).map(k=>`<button data-a="role" data-r="${k}" class="${S.role===k?'on':''}">${ROLES[k]}</button>`).join('')}</div>`:''}<nav class="nav">${navHtml()}</nav>${S.live?'<button class="btn" data-a="logout">יציאה מהפורטל</button>':''}`;sh.classList.add('on');$('#scrim').classList.add('on')};
A.nav=d=>{closeAll(true);go(d.id)};
A.notifs=()=>{S.drawer={kind:'notifs'};render()};
A.openT=d=>{if(!d.id)return;$('#sheet').classList.remove('on');S.drawer={kind:'ticket',id:d.id};render()};
A.filt=d=>{S.f[d.k]=d.v;S.page=0;render()};
A.plus=d=>{const on=!mk('plus',d.id);setMark('plus',d.id,on?1:null);if(on){save('marks',{id:uid('df'),kind:'deflect',ref:d.id,apt:S.apt,ts:now()});toast('נרשם. נעדכן אותך כשהתקלה תיפתר — אין צורך בפנייה נוספת')}render()};
A.deflect=d=>{save('marks',{id:uid('df'),kind:'deflect',ref:d.id,apt:S.apt,ts:now()});toast('מעולה! שמחים שעזרנו 🙌');if(S.route==='new'){S.draft=null;go('home')}else render()};
A.ack=d=>{setMark('ack',d.id,1);toast('תודה, אישור הקריאה נרשם');render()};
A.pickCat=d=>{const x=draft();x.cat=d.id;const has=knownIssues().some(t=>t.cat===d.id)||S.faq.some(f=>f.cat===d.id);x.step=has?1:2;render();scrollTo(0,0)};
A.wStep=d=>{draft().step=+d.n;render();scrollTo(0,0)};
A.wUrg=d=>{draft().urg=d.id;render()};
A.newAgain=()=>{S.draft=null;render()};
A.submitT=()=>{const d=draft();if(!d.title.trim()||!d.desc.trim()){toast('נא למלא כותרת ותיאור');return}const c=catOf(d.cat);const no=Math.max(1000,...S.tickets.map(t=>t.no||0))+1;const ts=now();
 const t={id:uid('t'),no,apt:S.apt,name:me().name,cat:c.id,loc:d.loc,urg:d.urg,title:d.title.trim(),desc:d.desc.trim(),status:'new',to:'vaad',tech:'',created:ts,updated:ts,public:false,plusBase:0,photo:d.photo||'',access:{ok:!!d.access,times:d.times},contact:d.contact,msgs:[{by:'system',text:'הפנייה נפתחה',ts}]};
 save('tickets',t);d.step=3;d.done=t.id;render();scrollTo(0,0)};
A.reply=d=>{const v=($('#rep')||{}).value||'';if(!v.trim())return;const t=S.tickets.find(x=>x.id===d.id);t.msgs=[...t.msgs,{by:'tenant',apt:S.apt,text:v.trim(),ts:now()}];t.updated=now();save('tickets',t);render()};
A.rate=d=>{const t=S.tickets.find(x=>x.id===d.id);t.rating=+d.n;t.status='closed';t.msgs=[...t.msgs,{by:'system',text:`הדייר דירג ${d.n}/5 והפנייה נסגרה`,ts:now()}];save('tickets',t);toast('תודה על הדירוג!');render()};
A.reopen=d=>{const t=S.tickets.find(x=>x.id===d.id);t.status='triage';t.doneAt=null;t.reopened=(t.reopened||0)+1;t.msgs=[...t.msgs,{by:'system',text:'הדייר דיווח שהבעיה לא נפתרה — הפנייה נפתחה מחדש',ts:now()}];t.updated=now();save('tickets',t);toast('הפנייה נפתחה מחדש');render()};
A.pickRes=d=>{S.book.res=d.id;S.book.date=0;S.book.slot='';render()};
A.calM=d=>{const m=new Date(S.book.month);S.book.month=new Date(m.getFullYear(),m.getMonth()+(+d.n),1).getTime();render()};
A.calDay=d=>{S.book.date=+d.t;S.book.slot='';render();const p=document.querySelector('.slotgrid');if(p&&innerWidth<900)p.scrollIntoView({behavior:'smooth',block:'center'})};
A.pickSlot=d=>{S.book.slot=d.s;render()};
A.doBook=()=>{const b=S.book,r=resOf(b.res);const st=slotState(b.res,b.date,b.slot);if(st.full){toast('החלון כבר נתפס, בחרו חלון אחר');return}const note=($('#bk-note')||{}).value||'';
 save('bookings',{id:uid('b'),res:b.res,date:b.date,slot:b.slot,apt:S.apt,status:r.approve?'pending':'approved',note,ts:now()});b.slot='';toast(r.approve?'הבקשה נשלחה לאישור הוועד':'השריון אושר!');render()};
A.cancelBk=d=>{const b=S.bookings.find(x=>x.id===d.id);if(!b)return;b.status='cancelled';save('bookings',b);toast('ההזמנה בוטלה');render()};
A.delVis=d=>{del('visitors',d.id);render()};
A.delPost=d=>{del('posts',d.id);render()};
A.vote=d=>{setMark('vote',d.id,+d.i);toast('הקול נרשם');render()};
A.rsvp=d=>{setMark('rsvp',d.id,mk('rsvp',d.id)?null:1);render()};
A.sampleDoc=()=>toast('זה מסמך לדוגמה. הוועד יוסיף קישור לקובץ האמיתי');

/* ---------- שינויים (change) ---------- */
C.photo=el=>{const f=el.files&&el.files[0];if(!f)return;const img=new Image();const u=URL.createObjectURL(f);img.onload=()=>{const s=Math.min(1,720/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);draft().photo=c.toDataURL('image/jpeg',.6);URL.revokeObjectURL(u);render()};img.onerror=()=>toast('לא הצלחנו לקרוא את התמונה');img.src=u};
C.lobbyIns=el=>{const m=me();const p=Object.assign({},S.profiles.find(x=>x.id==='a'+S.apt)||{},{id:'a'+S.apt,lobby:el.value});save('profiles',p);toast('ההוראה נשמרה ונמסרה ללובי')};
C.docq=el=>{S.f.docq=el.value;render();const e=$('#doc-q');e.focus();e.setSelectionRange(e.value.length,e.value.length)};
C.faqq=el=>{S.f.faqq=el.value;render();const e=$('#faq-q');e.focus();e.setSelectionRange(e.value.length,e.value.length)};
C.apt=el=>{S.apt=+el.value;S.draft=null;S.book.slot='';toast('צופים עכשיו כדירה '+S.apt);render()};

/* ---------- טפסים ---------- */
F.visitor=(fd,form)=>{const [y,m,d]=String(fd.get('date')).split('-').map(Number);save('visitors',{id:uid('v'),apt:S.apt,name:fd.get('name'),type:fd.get('type'),date:new Date(y,m-1,d).getTime(),time:fd.get('time'),note:fd.get('note'),status:'expected',ts:now()});form.reset();toast('האורח נרשם וצוות הלובי עודכן');render()};
F.post=(fd,form)=>{save('posts',{id:uid('c'),apt:S.apt,type:fd.get('type'),title:fd.get('title'),body:fd.get('body'),ts:now()});form.reset();toast('פורסם בלוח הקהילה');render()};
F.reply=(fd,form)=>{const p=S.posts.find(x=>x.id===form.dataset.id);if(!p)return;save('replies',{id:uid('rp'),post:p.id,apt:S.apt,text:fd.get('text'),ts:now()});render()};
F.club=(fd,form)=>{const admin=S.role!=='tenant';const g=k=>String(fd.get(k)||'').trim();const miss=[];
 if(!g('name'))miss.push('שם מלא');if(!g('floor'))miss.push('קומה');if(!g('apt'))miss.push('דירה');if(g('phone').replace(/\D/g,'').length<9)miss.push('נייד תקין');if(!g('type'))miss.push('סוג האירוע');if(!g('from')||!g('to'))miss.push('שעות');if(!fd.get('agree'))miss.push('אישור הנוהל');
 if(miss.length){toast('חסר: '+miss.join(', '));const first=form.querySelector(':invalid')||form.querySelector('#cl-ok');first&&first.focus();return}
 const fl=+g('floor'),com=admin&&!!fd.get('committee');
 if(!admin&&clubSet().floorRule&&floorsUsed()[fl]){toast('קומה '+fl+' כבר שריינה בסבב הזה');return}
 if(dayBookings('club',S.book.date).length){toast('התאריך נתפס הרגע, בחרו תאריך אחר');render();return}
 save('bookings',{id:uid('b'),res:'club',date:S.book.date,slot:'כל היום',hours:g('from')+'–'+g('to'),type:g('type'),name:g('name'),floor:fl,apt:+g('apt'),phone:g('phone'),guests:+g('guests')||null,note:g('note'),committee:com,status:admin?'approved':'pending',round:clubSet().round,ts:now()});
 toast(admin?'השריון נרשם':'הבקשה נשלחה לוועד — נעדכן אותך כאן');render()};
F.profile=fd=>{if(String(fd.get('phone')||'').replace(/\D/g,'').length<9){toast('נא להזין מספר נייד תקין');return}const p=Object.assign({},S.profiles.find(x=>x.id==='a'+S.apt)||{},{id:'a'+S.apt,name:fd.get('name'),phone:fd.get('phone'),email:fd.get('email'),type:fd.get('type'),size:+fd.get('size')||1,plates:fd.get('plates'),parking:fd.get('parking'),notif:{portal:!!fd.get('n_portal'),wa:!!fd.get('n_wa'),sms:!!fd.get('n_sms'),mail:!!fd.get('n_mail')}});save('profiles',p);toast('הפרופיל נשמר');render()};

/* ---------- מאזינים ---------- */
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t||t.disabled)return;const fn=A[t.dataset.a];if(fn){e.preventDefault();fn(t.dataset,t,e)}});
document.addEventListener('input',e=>{const k=e.target.dataset.k;if(k&&S.draft&&S.route==='new'){S.draft[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;if(e.target.type==='checkbox')render()}const s=e.target.dataset.s;if(s){const[o,f]=s.split('.');S[o]=S[o]||{};S[o][f]=e.target.type==='checkbox'?e.target.checked:e.target.value}});
document.addEventListener('input',e=>{if(e.target.id==='cl-floor'){const w=$('#cl-warn');if(w)w.innerHTML=floorWarn(+e.target.value||'',S.role!=='tenant')}});
document.addEventListener('change',e=>{const c=e.target.dataset.c;if(c&&C[c])C[c](e.target);const k=e.target.dataset.k;if(k&&e.target.tagName==='SELECT'&&S.draft){S.draft[k]=e.target.value;render()}});
document.addEventListener('submit',e=>{const f=e.target.dataset.f;if(!f)return;e.preventDefault();if(F[f])F[f](new FormData(e.target),e.target)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(S.drawer||$('#sheet').classList.contains('on')))closeAll()});
addEventListener('hashchange',onHash);

/* ---------- אתחול ---------- */
function boot(){
 if(window.PORTAL_CONFIG&&window.PORTAL_CONFIG.url&&window.P.liveBoot)return window.P.liveBoot();
 const r=location.hash.slice(1),rr=routeRole(r);if(rr&&allowed(rr)){S.role=rr;S.route=r}else S.route=HOME[S.role];
 render();
 window.claude?.hot?.snapshot?.(()=>({role:S.role,route:S.route,apt:S.apt,draft:S.draft,book:S.book}));
 (async()=>{
  try{const u=await window.claude?.use?.('user');if(u){const ce=await u.canEdit();if(ce===false){S.canAdmin=false;if(S.role!=='tenant'){S.role='tenant';S.route='home'}soft()}}}catch(e){}
  try{const db=await window.claude?.use?.('db');if(!db)return;DB=db;S.cloud=true;soft();
   for(const col of COLS){try{db.collection(col).onSnapshot(snap=>{merge(col,snap.docs||[]);soft()},()=>{})}catch(e){}}
  }catch(e){}
 })();
}
window.P={aptOk,setRemote:r=>{REMOTE=r},merge,soft,COLS,HOME,ROLEFULL,routeRole,allowed,renderDrawer,S,$,esc,ic,IC,H,D,CATS,now,fD,fDW,fT,fDT,sod,dkey,dur,rel,isoDate,ST,URG,TO,catOf,isOpen,slaHrs,due,slaInfo,pill,stPill,me,resName,floorOf,mk,mcount,uid,save,del,setMark,toast,copy,VIEWS,A,C,F,DRAW,AFTER:f=>AFTER.push(f),render,go,msgHtml,dhead,pendingApprovals,resOf,calendar,dayPanel,installCard,notifyCard,pollCard,annCard,steps,fee,RULES,hasProfile,brandSvg,clubSet,floorsUsed,dayBookings,clubForm,EVT,knownIssues,plusCount,HEB_M,boot,closeAll,isoDate};
}
