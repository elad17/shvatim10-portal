/* פורטל השבטים 10 — חיבור לשרת (Supabase) וכניסה עם מספר דירה וקוד */
{
const P=window.P;const {S,$,esc,ic,toast,A}=P;
const CFG=window.PORTAL_CONFIG||{};
const KEY='sh10-session';
let TOKEN=null,SINCE=null,lastFull=0,timer=null,busy=false;

async function rpc(fn,args){
 const r=await fetch(String(CFG.url).replace(/\/$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:Object.assign({'Content-Type':'application/json',apikey:CFG.anonKey},/^eyJ/.test(CFG.anonKey||'')?{Authorization:'Bearer '+CFG.anonKey}:{}),body:JSON.stringify(args)});
 if(!r.ok){let m='';try{m=(await r.json()).message}catch(e){}throw new Error(m||('שגיאת שרת '+r.status))}
 return r.json();
}
const getSess=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};
const setSess=v=>{try{v?localStorage.setItem(KEY,JSON.stringify(v)):localStorage.removeItem(KEY)}catch(e){}};

/* ---------- מסך כניסה ---------- */
let kind=(()=>{try{return localStorage.getItem('sh10-registered')?'tenant':'reg'}catch(e){return 'reg'}})();
function loginHtml(err){
 const tabs=[['reg','כניסה ראשונה'],['tenant','יש לי קוד'],['vaad','ועד הבית']];
 return `<div style="min-height:100dvh;display:grid;place-items:center;padding:20px;background:var(--sea)">
 <form id="lg" class="card" style="width:min(420px,100%);gap:16px;padding:26px" novalidate>
  <div style="display:grid;justify-items:center;gap:6px;text-align:center">${P.brandSvg(76,'#0b4f5c')}<h1 style="font-size:30px">השבטים 10</h1><b style="color:var(--coral)">הכל 10</b><p class="sm muted">פורטל הדיירים · השבטים 10, בת ים</p></div>
  <div class="seg" style="background:var(--panel2)">${tabs.map(([k,l])=>`<button type="button" data-k="${k}" class="${kind===k?'on':''}" style="color:var(--ink)">${l}</button>`).join('')}</div>
  ${kind==='reg'?`<p class="sm" style="margin:0">נרשמים פעם אחת ונכנסים — בלי לחכות לקוד.</p>
  <label class="f">מספר דירה *<input type="number" id="rg-apt" min="1" max="170" inputmode="numeric" required></label>
  <label class="f">שם מלא *<input type="text" id="rg-name" autocomplete="name" required></label>
  <label class="f">טלפון נייד *<input type="tel" id="rg-phone" autocomplete="tel" inputmode="tel" dir="ltr" placeholder="05X-XXXXXXX" required></label>
  <label class="f">מספר חניה *<input type="text" id="rg-park" placeholder="למשל: 112 (כמה חניות — עם פסיק)"></label>
  <label class="sw"><input type="checkbox" id="rg-nopark">אין לי חניה בבניין</label>
  ${err?`<div class="alert" style="padding:10px 12px">${ic('alert',18)}<span>${esc(err)}</span></div>`:''}
  <button class="btn pri" type="submit" style="min-height:50px;font-size:17px">הרשמה וכניסה</button>
  <p class="xs muted" style="text-align:center">מישהו מהבית כבר נרשם? הוא יקבל בקשה לאשר אתכם. הפרטים נשמרים אצל ועד הבית בלבד.</p>
 </form></div>`:''}
  ${kind==='tenant'?`<label class="f">מספר דירה<input type="number" id="lg-apt" min="1" max="170" inputmode="numeric" autocomplete="username" required></label>`:''}
  ${kind==='reg'?'':`<label class="f">${kind==='tenant'?'הקוד האישי (6 ספרות)':'קוד כניסה'}<input type="password" id="lg-code" inputmode="numeric" autocomplete="current-password" required dir="ltr" style="letter-spacing:4px;font-size:20px;text-align:center"></label>
  ${err?`<div class="alert" style="padding:10px 12px">${ic('alert',18)}<span>${esc(err)}</span></div>`:''}
  <button class="btn pri" type="submit" style="min-height:50px;font-size:17px">כניסה</button>
  <p class="xs muted" style="text-align:center">${kind==='tenant'?'אין לכם קוד? עברו ל„כניסה ראשונה” ונרשמים בדקה.':'הקוד נמסר בעת הקמת הפורטל.'}</p>
 </form></div>`}`}
function showLogin(err){
 let el=$('#login');if(!el){el=document.createElement('div');el.id='login';el.style.cssText='position:fixed;inset:0;z-index:100;overflow:auto';document.body.appendChild(el)}
 el.innerHTML=loginHtml(err);
 el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{kind=b.dataset.k;showLogin()});
 el.querySelector('#lg').onsubmit=async e=>{e.preventDefault();if(kind==='reg')return doReg(el);const apt=kind==='tenant'?+($('#lg-apt').value):null;const code=$('#lg-code').value.trim();
  if(kind==='tenant'&&!(apt>=1&&apt<=170))return showLogin('נא להזין מספר דירה בין 1 ל-170');if(!code)return showLogin('נא להזין קוד');
  const btn=el.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='נכנסים…';
  try{const r=await rpc('portal_login',{p_role:kind,p_apt:apt,p_code:code});if(!r.ok)return showLogin(r.error);setSess({token:r.token,role:r.role,apt:r.apt});start()}
  catch(err){showLogin('אין חיבור לשרת: '+err.message)}};
 const np=$('#rg-nopark');if(np)np.onchange=()=>{const p=$('#rg-park');p.disabled=np.checked;if(np.checked)p.value=''};
 setTimeout(()=>{const f=$('#rg-apt')||$('#lg-apt')||$('#lg-code');f&&f.focus()},50);
}
/* ---------- הרשמה עצמית ---------- */
const REQ='sh10-req';
const regVals=()=>({apt:+($('#rg-apt').value||0),name:$('#rg-name').value.trim(),phone:$('#rg-phone').value.trim(),park:$('#rg-nopark').checked?'אין חניה':$('#rg-park').value.trim()});
async function doReg(el){const v=regVals();
 if(!(v.apt>=1&&v.apt<=170))return regErr(v,'נא להזין מספר דירה בין 1 ל-170');
 if(v.name.length<2)return regErr(v,'נא לכתוב שם מלא');
 if(v.phone.replace(/\D/g,'').length<9)return regErr(v,'נא להזין מספר נייד תקין');
 if(!v.park)return regErr(v,'נא לכתוב מספר חניה, או לסמן „אין לי חניה”');
 const btn=el.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='נרשמים…';
 try{const r=await rpc('portal_register',{p_apt:v.apt,p_name:v.name,p_phone:v.phone,p_parking:v.park});
  if(!r.ok)return regErr(v,r.error);
  if(r.token)return regDone(r);
  try{localStorage.setItem(REQ,JSON.stringify({req:r.req,apt:v.apt,house:r.byHouse}))}catch(e){}
  regWait();
 }catch(err){regErr(v,'אין חיבור לשרת: '+err.message)}}
function regErr(v,msg){showLogin(msg);$('#rg-apt').value=v.apt||'';$('#rg-name').value=v.name;$('#rg-phone').value=v.phone;if(v.park==='אין חניה'){$('#rg-nopark').checked=true;$('#rg-park').disabled=true}else $('#rg-park').value=v.park}
function loginShell(inner){let el=$('#login');if(!el){el=document.createElement('div');el.id='login';el.style.cssText='position:fixed;inset:0;z-index:100;overflow:auto';document.body.appendChild(el)}
 el.innerHTML=`<div style="min-height:100dvh;display:grid;place-items:center;padding:20px;background:var(--sea)"><div class="card" style="width:min(420px,100%);gap:14px;padding:26px;text-align:center;justify-items:center">${P.brandSvg(64,'#0b4f5c')}${inner}</div></div>`;return el}
function regDone(r){try{localStorage.setItem('sh10-registered','1');localStorage.removeItem(REQ)}catch(e){}
 setSess({token:r.token,role:r.role,apt:r.apt});
 const el=loginShell(`<h2>ברוכים הבאים! 🎉</h2><p class="sm">נרשמתם לדירה ${r.apt}. אתם כבר מחוברים, ובמכשיר הזה לא צריך קוד.</p>
 <div class="note" style="width:100%">הקוד של הדירה לכניסה ממכשיר אחר:<br><b dir="ltr" style="font:700 28px Rubik,monospace;letter-spacing:6px;color:var(--coral)">${esc(r.code)}</b><br><span class="xs">שמרו אותו (למשל צילום מסך). הקוד אישי לדירה — לא להעביר.</span></div>
 <button class="btn pri" id="rg-go" style="min-height:50px;font-size:17px;width:100%">כניסה לפורטל</button>`);
 el.querySelector('#rg-go').onclick=()=>start()}
let regTimer=null;
function regWait(){let q;try{q=JSON.parse(localStorage.getItem(REQ)||'null')}catch(e){}if(!q)return showLogin();
 const el=loginShell(`<h2>הבקשה נשלחה ⏳</h2><p class="sm">${q.house?`מישהו מדירה ${q.apt} כבר רשום בפורטל. שלחנו לו בקשה לאשר אתכם — ברגע שיאשר, תיכנסו כאן אוטומטית.`:`ההרשמה לדירה ${q.apt} עוברת אישור של ועד הבית. ברגע שיאשרו, תיכנסו כאן אוטומטית.`}</p>
 <p class="xs muted">אפשר לסגור את המסך ולחזור אחר כך — הבקשה שמורה.</p><button class="btn sm ghost" id="rg-cancel">ביטול הבקשה</button>`);
 el.querySelector('#rg-cancel').onclick=()=>{try{localStorage.removeItem(REQ)}catch(e){}clearInterval(regTimer);kind='reg';showLogin()};
 clearInterval(regTimer);const poll=async()=>{try{const r=await rpc('portal_reg_status',{p_req:q.req});
  if(r.token){clearInterval(regTimer);regDone(r)}
  else if(r.rejected||(!r.ok&&r.error)){clearInterval(regTimer);try{localStorage.removeItem(REQ)}catch(e){}kind='reg';showLogin(r.rejected?'הבקשה לא אושרה. אם זו טעות — פנו לוועד הבית.':r.error)}}catch(e){}};
 regTimer=setInterval(poll,8000);poll()}
/* ---------- מי רשום בדירה ---------- */
P.liveMembers=()=>rpc('members_list',{p_token:TOKEN}).then(r=>{if(r.ok){S.members=r.list;P.soft()}}).catch(()=>{});
P.memberDecide=(id,ok)=>rpc('member_decide',{p_token:TOKEN,p_id:id,p_ok:ok}).then(r=>{if(!r.ok)throw new Error(r.error);toast(ok?'אושר — הם נכנסים עכשיו':'הבקשה נדחתה');return P.liveMembers()}).catch(e=>toast(e.message));
P.memberRemove=id=>rpc('member_remove',{p_token:TOKEN,p_id:id}).then(r=>{if(!r.ok)throw new Error(r.error);toast('הוסר');return P.liveMembers()}).catch(e=>toast(e.message));

/* ---------- טעינה וסנכרון ---------- */
async function load(full){
 if(busy||!TOKEN)return;busy=true;
 try{
  full=full||!SINCE||Date.now()-lastFull>10*60e3;
  const r=await rpc('portal_load',{p_token:TOKEN,p_since:full?null:SINCE});
  if(!r.ok){if(r.error==='auth'){setSess(null);location.reload()}return}
  const by={};for(const d of r.docs||[]){(by[d.col]=by[d.col]||[]).push(d)}
  if(full){for(const c of P.COLS)S[c]=[];lastFull=Date.now()}
  for(const c in by){if(!S[c])S[c]=[];P.merge(c,by[c].map(d=>({id:d.id,data:()=>Object.assign({},d.data,d.deleted?{deleted:true}:{})})))}
  SINCE=new Date(new Date(r.now).getTime()-60e3).toISOString();
  S.loaded=true;P.soft();if(S.role==='tenant'&&!full)P.liveMembers();
 }catch(e){if(!S.loaded)toast('אין חיבור לשרת — מנסים שוב…')}
 finally{busy=false}
}
const remote={save(col,o){
 rpc('portal_save',{p_token:TOKEN,p_col:col,p_id:o.id,p_data:o}).then(r=>{
  if(!r.ok){if(r.error==='auth'){toast('פג תוקף הכניסה — נא להיכנס שוב');setSess(null);setTimeout(()=>location.reload(),1500);return}toast(r.error);load(true);return}
  P.merge(col,[{id:o.id,data:()=>r.data}]);P.soft();
 }).catch(e=>{toast('לא נשמר: '+e.message);load(true)});
}};

function start(){
 const s=getSess();if(!s)return showLogin();
 TOKEN=s.token;const l=$('#login');if(l)l.remove();
 S.live=true;S.canAdmin=false;S.lockRole=s.role;S.role=s.role;S.apt=s.role==='tenant'?s.apt:0;
 const r=location.hash.slice(1);S.route=P.routeRole(r)===s.role?r:P.HOME[s.role];
 P.setRemote(remote);P.render();
 load(true);P.refreshPush();if(s.role==='tenant')P.liveMembers();
 clearInterval(timer);timer=setInterval(()=>{if(!document.hidden)load(false)},30e3);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load(false)});
}


P.liveBoot=()=>{
 // באתר החי מתחילים בלי נתוני הדגמה — הכול מגיע מהשרת
 for(const c of P.COLS)S[c]=[];
 S.deflectBase=0;S.live=true;S.canAdmin=false;
 const m=/^#k=(\d{1,3})-(\d{6})$/.exec(location.hash||'');
 if(m){history.replaceState(null,'',location.pathname);const apt=+m[1],code=m[2];
  rpc('portal_login',{p_role:'tenant',p_apt:apt,p_code:code}).then(r=>{if(r.ok){setSess({token:r.token,role:r.role,apt:r.apt});start()}else{showLogin('הקוד שבפתק כבר לא בתוקף — בקשו קוד חדש מוועד הבית');const f=$('#lg-apt');if(f)f.value=apt}}).catch(e=>showLogin('אין חיבור לשרת: '+e.message));return}
 const s=getSess();if(s)start();else{let q=null;try{q=localStorage.getItem(REQ)}catch(e){}if(q)regWait();else showLogin()}
};
A.logout=()=>{const t=TOKEN;setSess(null);(t?rpc('portal_logout',{p_token:t}).catch(()=>{}):Promise.resolve()).finally(()=>location.replace(location.pathname))};

/* ---------- התראות לטלפון ---------- */
const FN=String(CFG.url).replace(/\/$/,'')+'/functions/v1/push';
const ub64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');s+='='.repeat((4-s.length%4)%4);return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
const standalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
const iOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
P.refreshPush=async()=>{
 let st='unsupported';
 try{
  if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))st=iOS()&&!standalone()?'ios-install':'unsupported';
  else if(Notification.permission==='denied')st='denied';
  else{const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();st=sub?'on':'off'}
 }catch(e){}
 if(S.push!==st){S.push=st;P.soft()}
};
P.pushOn=async()=>{
 let perm;
 try{perm=await Notification.requestPermission()}catch(e){perm='default'}
 if(perm!=='granted'){S.push=perm==='denied'?'denied':'off';P.render();toast(perm==='denied'?'ההתראות נחסמו — אפשר לאשר אותן בהגדרות הטלפון':'לא אושרו התראות');return}
 toast('מפעילים התראות…');
 try{
  const reg=await navigator.serviceWorker.ready;
  const key=(await (await fetch(FN+'?key=1')).json()).key;
  let sub=await reg.pushManager.getSubscription();
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ub64(key)});
  const r=await rpc('push_subscribe',{p_token:TOKEN,p_sub:sub.toJSON()});
  if(!r.ok){toast(r.error);return}
  S.push='on';P.render();
  await rpc('push_test',{p_token:TOKEN});
  toast('ההתראות פעילות ✅ שלחנו לכם התראת ניסיון');
 }catch(e){toast('לא הצלחנו להפעיל התראות: '+e.message)}
};
P.pushOff=async()=>{
 try{const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();if(sub){await rpc('push_unsubscribe',{p_token:TOKEN,p_endpoint:sub.endpoint});await sub.unsubscribe()}}catch(e){}
 S.push='off';P.render();toast('ההתראות כובו במכשיר הזה');
};
P.pushTest=async()=>{try{const r=await rpc('push_test',{p_token:TOKEN});toast(r.ok?'נשלחה התראת ניסיון — היא אמורה להופיע בעוד כמה שניות':r.error)}catch(e){toast(e.message)}};

/* ---------- קודי כניסה (ועד) ---------- */
P.adminRpc=(fn,args)=>rpc(fn,Object.assign({p_token:TOKEN},args||{})).then(r=>{if(!r.ok)throw new Error(r.error);return r});
P.liveWa=()=>{if(S._waLoading)return;S._waLoading=true;P.adminRpc('admin_wa').then(r=>{S._waLoading=false;S.wa=r;P.render()}).catch(e=>{S._waLoading=false;S.wa={phones:[],log:[],locks:[],err:e.message};P.render()})};
P.siteUrl=()=>location.origin+location.pathname.replace(/index\.html$/,'');
P.liveCodes=()=>{if(S._codesLoading)return;S._codesLoading=true;rpc('admin_codes',{p_token:TOKEN}).then(r=>{S._codesLoading=false;if(!r.ok){toast(r.error);return}S.codes=r.codes||[];P.render()}).catch(e=>{S._codesLoading=false;toast(e.message)})};
P.liveReset=target=>rpc('admin_reset_code',{p_token:TOKEN,p_target:target}).then(r=>{if(!r.ok){toast(r.error);return}
 if(target.startsWith('a')){const c=S.codes.find(x=>'a'+x.apt===target);if(c){c.code=r.code;c.locked=false}toast('קוד חדש לדירה '+target.slice(1)+': '+r.code);P.render()}
 else P.copy(`הקוד החדש של נכסי אריאל לפורטל השבטים 10: ${r.code}\n${P.siteUrl()}`,'הקוד החדש: '+r.code+' (הועתק)')}).catch(e=>toast(e.message));
}
