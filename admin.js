/* פורטל השבטים 10 — ממשקי ועד וחברת ניהול */
{
const P=window.P;const {S,$,esc,ic,H,D,CATS,now,fD,fDW,fT,fDT,sod,dur,rel,isoDate,ST,URG,TO,catOf,isOpen,due,slaInfo,pill,stPill,resName,floorOf,mk,mcount,uid,save,del,toast,copy,VIEWS,A,C,F,DRAW,render,go,msgHtml,dhead,pendingApprovals,resOf,calendar,dayPanel,pollCard,annCard,clubSet,floorsUsed,dayBookings,EVT}=P;
const AFTER=P.AFTER;
const FLOORS=32;

/* ---------- מדדים ---------- */
function stats(scope){
 const T=S.tickets.filter(t=>scope!=='mgmt'||t.to==='mgmt');
 const open=T.filter(isOpen),over=open.filter(t=>slaInfo(t).over);
 const c30=T.filter(t=>!isOpen(t)&&t.doneAt&&now()-t.doneAt<30*D);
 const avg=c30.length?c30.reduce((a,t)=>a+(t.doneAt-t.created),0)/c30.length:0;
 const met=c30.filter(t=>t.doneAt<=due(t)).length;
 const rated=T.filter(t=>t.rating);
 return{T,open,over,c30,avg,sla:c30.length?Math.round(met/c30.length*100):100,csat:rated.length?(rated.reduce((a,t)=>a+t.rating,0)/rated.length):0,rated:rated.length,deflect:(S.deflectBase||0)+mcount('deflect'),new24:T.filter(t=>now()-t.created<D).length};
}
const kpi=(v,l,cls='')=>`<div class="kpi ${cls}"><span class="v">${v}</span><span class="l">${l}</span></div>`;
function trendData(){const days=30,o=new Array(days).fill(0),c=new Array(days).fill(0),lab=[];const t0=sod(now())-(days-1)*D;
 for(let i=0;i<days;i++)lab.push(t0+i*D);
 S.tickets.forEach(t=>{const i=Math.floor((sod(t.created)-t0)/D);if(i>=0&&i<days)o[i]++;if(t.doneAt){const j=Math.floor((sod(t.doneAt)-t0)/D);if(j>=0&&j<days)c[j]++}});return{o,c,lab}}
function trendCard(){AFTER(()=>{const svg=$('#trend');if(!svg)return;const ro=new ResizeObserver(()=>drawTrend(svg));ro.observe(svg)});
 return `<section class="card"><header><h3>פניות שנפתחו מול פניות שטופלו — 30 יום</h3><div class="legend"><span><i style="background:var(--c1)"></i>נפתחו</span><span><i style="background:var(--c2)"></i>טופלו</span></div></header><svg id="trend" class="trend" role="img" aria-label="גרף פניות שנפתחו וטופלו ב-30 הימים האחרונים"></svg></section>`}
function drawTrend(svg){const {o,c,lab}=trendData();const W=svg.clientWidth||600,Hh=220,pl=26,pr=12,pt=12,pb=26;const max=Math.max(4,...o,...c);const n=o.length;
 const x=i=>pl+(W-pl-pr)*i/(n-1),y=v=>pt+(Hh-pt-pb)*(1-v/max);
 const line=(a,col)=>`<path d="${a.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join('')}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
 let g='';for(let k=0;k<=2;k++){const v=Math.round(max*k/2);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${pl-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="var(--mute)">${v}</text>`}
 let xl='';[0,7,14,21,29].forEach(i=>{xl+=`<text x="${x(i)}" y="${Hh-6}" text-anchor="middle" font-size="11" fill="var(--mute)">${fD(lab[i])}</text>`});
 svg.setAttribute('viewBox',`0 0 ${W} ${Hh}`);svg.style.direction='ltr';
 svg.innerHTML=g+xl+line(o,'var(--c1)')+line(c,'var(--c2)')+`<line id="tx" y1="${pt}" y2="${Hh-pb}" stroke="var(--mute)" stroke-dasharray="3 3" style="display:none"/><rect x="${pl}" y="0" width="${W-pl-pr}" height="${Hh}" fill="transparent" id="thit"/>`;
 const tip=$('#tip'),hit=svg.querySelector('#thit'),tx=svg.querySelector('#tx');
 hit.onpointermove=e=>{const r=svg.getBoundingClientRect();const i=Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left-pl)/(W-pl-pr)*(n-1))));tx.setAttribute('x1',x(i));tx.setAttribute('x2',x(i));tx.style.display='';tip.textContent=`${fD(lab[i])} · נפתחו ${o[i]} · טופלו ${c[i]}`;tip.style.display='block';tip.style.left=Math.min(innerWidth-180,e.clientX+12)+'px';tip.style.top=(e.clientY-40)+'px'};
 hit.onpointerleave=()=>{tip.style.display='none';tx.style.display='none'}}
function catBars(T){const m=CATS.map(c=>[c,T.filter(t=>t.cat===c.id).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);const max=Math.max(1,...m.map(x=>x[1]));
 return `<div class="bars">${m.map(([c,n])=>`<div class="bar" title="${esc(c.n)}: ${n}"><span>${esc(c.n)}</span><span class="tr"><span class="fl" style="display:block;width:${n/max*100}%"></span></span><b>${n}</b></div>`).join('')||'<div class="empty">אין נתונים</div>'}</div>`}
function heat(){const cnt=new Array(FLOORS+1).fill(0);S.tickets.filter(t=>now()-t.created<30*D&&t.apt).forEach(t=>{const f=floorOf(t.apt);if(f!=='')cnt[f]++});const max=Math.max(1,...cnt);
 return `<div class="heat">${cnt.slice(1).map((n,i)=>{const p=Math.round(n/max*85);return `<div title="קומה ${i+1}: ${n} פניות" style="background:color-mix(in srgb,var(--sea2) ${p}%,var(--panel2));color:${p>45?'#fff':'var(--ink)'}">${i+1}</div>`}).join('')}</div><div class="legend"><span>כהה יותר = יותר פניות. מעבר עם העכבר מציג את המספר.</span></div>`}

/* ---------- לוח פניות ---------- */
function tkCard(t){const sl=slaInfo(t);return `<button class="tk" data-a="openT" data-id="${t.id}"><div class="row">${pill(URG[t.urg][0],URG[t.urg][1])}${isOpen(t)?pill(sl.t,sl.c):''}${t.public?pill('תקלה ידועה · '+P.plusCount(t),'sea'):''}${S.role==='vaad'&&isOpen(t)?(!t.sent&&!t.selfHandle&&(t.to==='mgmt'||catOf(t.cat).to==='mgmt')?pill('להעברה לנכסי אריאל','bad'):t.sent&&!t.mgmtAck?pill('טרם אישרו קבלה','warn'):''):''}</div><b>${esc(t.title)}</b><span class="xs muted">#${t.no} · דירה ${t.apt} · ${esc(catOf(t.cat).n)} · ${rel(t.created)}</span>${t.tech?`<span class="xs">${ic('tool',13)} ${esc(t.tech)}</span>`:t.to==='mgmt'&&isOpen(t)?'<span class="xs" style="color:var(--warn)">לא שובץ טכנאי</span>':''}</button>`}
function board(scope){const f=S.f;const view=f.bview||'kan',st=f.bst||'open',cat=f.bcat||'',to=f.bto||(scope==='mgmt'?'mgmt':''),q=(f.bq||'').trim();
 let L=S.tickets.filter(t=>(!to||t.to===to)&&(!cat||t.cat===cat)&&(!q||t.title.includes(q)||String(t.apt)===q||String(t.no)===q||(t.name||'').includes(q)));
 if(st==='open')L=L.filter(isOpen);if(st==='over')L=L.filter(t=>isOpen(t)&&slaInfo(t).over);if(st==='closed')L=L.filter(t=>!isOpen(t));
 L.sort((a,b)=>b.created-a.created);
 const chip=(k,v,l)=>`<button class="chip ${(f[k]||(k==='bst'?'open':k==='bto'&&scope==='mgmt'?'mgmt':k==='bview'?'kan':''))===v?'on':''}" data-a="filt" data-k="${k}" data-v="${v}">${l}</button>`;
 const head=`<div class="row"><input type="search" id="bq" data-c="bq" value="${esc(q)}" placeholder="חיפוש לפי נושא, דירה, מספר פנייה…" style="flex:1;min-width:200px"><div class="chips">${chip('bview','kan','לוח')}${chip('bview','tbl','טבלה')}</div></div>
 <div class="chips">${chip('bst','open','פתוחות')}${chip('bst','over','חורגות מהיעד')}${chip('bst','closed','סגורות')}${chip('bst','all','הכול')}<span style="width:12px"></span>${chip('bto','','כל המטפלים')}${chip('bto','vaad','ועד')}${chip('bto','mgmt','נכסי אריאל')}</div>
 <div class="chips">${chip('bcat','','כל הקטגוריות')}${CATS.map(c=>chip('bcat',c.id,c.n)).join('')}</div>`;
 if(view==='tbl')return head+`<section class="card"><div class="scroll"><table class="stack"><thead><tr><th>#</th><th>נושא</th><th>דירה</th><th>קטגוריה</th><th>מטפל</th><th>סטטוס</th><th>יעד</th></tr></thead><tbody>${L.map(t=>{const sl=slaInfo(t);return `<tr class="click" data-a="openT" data-id="${t.id}"><td>${t.no}</td><td><b>${esc(t.title)}</b></td><td>${t.apt}</td><td>${esc(catOf(t.cat).n)}</td><td>${esc(t.tech||TO[t.to])}</td><td>${stPill(t)}</td><td>${pill(sl.t,sl.c)}</td></tr>`}).join('')}</tbody></table></div>${L.length?'':'<div class="empty">אין פניות שתואמות את הסינון</div>'}</section>`;
 const cols=[['חדשות',['new','triage']],['בטיפול',['assigned','progress']],['ממתינות',['waiting']],['טופלו',['done','closed']]];
 return head+`<div class="kan">${cols.map(([n,sts])=>{const items=L.filter(t=>sts.includes(t.status)).slice(0,sts[0]==='done'?12:99);return `<div class="col"><h3>${n}<span class="pill">${items.length}</span></h3>${items.map(tkCard).join('')||'<div class="xs muted" style="text-align:center;padding:10px">ריק</div>'}</div>`}).join('')}</div>`}
VIEWS['v-tickets']=()=>`<div class="pagehead"><div><h1>כל הפניות</h1><p>ניהול, שיבוץ ומעקב אחרי כל פניות הדיירים. לחיצה על פנייה פותחת את כל הפרטים.</p></div></div>`+board('all');
VIEWS['m-orders']=()=>`<div class="pagehead"><div><h1>קריאות שירות</h1><p>הפניות שהועברו לנכסי אריאל: שיבוץ טכנאי, תיאום ביקור ועדכון הדייר.</p></div></div>`+board('mgmt');

/* ---------- מגירת פנייה (צוות) ---------- */
const CANNED=['קיבלנו, אנחנו בודקים ונחזור אליך בהקדם.','טכנאי יגיע לבדיקה — נעדכן במועד מדויק.','הטיפול הסתיים. נשמח לדעת שהכול תקין.','זו תקלה ידועה שכבר בטיפול. צירפנו את הפנייה ונעדכן את כל הדיירים.','נשמח לתמונה או לפרטים נוספים כדי להתקדם.'];
const dtl=t=>{const d=new Date(t);return isoDate(t)+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
P.adminTicket=t=>{const sl=slaInfo(t);const sel=(field,opts,val)=>`<select id="tf-${field}" data-c="tf" data-id="${t.id}" data-field="${field}">${opts.map(([v,l])=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
 const pub=S.tickets.filter(x=>x.public&&isOpen(x)&&x.id!==t.id);
 const q=t.quote;
 return dhead(`פנייה #${t.no} · ${esc(catOf(t.cat).n)}`,`דירה ${t.apt}${floorOf(t.apt)!==''?' · קומה '+floorOf(t.apt):''} · ${esc(resName(t.apt))} · נפתחה ${rel(t.created)}`)+`<div class="db">
 <div class="row">${stPill(t)}${pill(URG[t.urg][0],URG[t.urg][1])}${pill(sl.t,sl.c)}${t.reopened?pill('נפתחה מחדש','bad'):''}${t.rating?pill('דירוג '+t.rating+'/5','good'):''}</div>
 <h2>${esc(t.title)}</h2><p>${esc(t.desc)}</p>${t.photo?`<img class="photo" src="${esc(t.photo)}" alt="תמונה מהדייר">`:''}
 <div class="xs muted">מיקום: ${esc(t.loc)} · עדכונים: ${esc(t.contact||'פורטל')}${t.access&&t.access.ok?' · אישר כניסה לדירה: '+esc(t.access.times||'בתיאום'):''} · טלפון: <span dir="ltr">${esc(((S.profiles.find(x=>x.id==='a'+t.apt)||{}).phone)||'טרם עודכן')}</span></div>
 <div class="fgrid"><label class="f">סטטוס${sel('status',Object.entries(ST).map(([k,v])=>[k,v[0]]),t.status)}</label><label class="f">דחיפות${sel('urg',Object.entries(URG).map(([k,v])=>[k,v[0]]),t.urg)}</label><label class="f">גורם מטפל${sel('to',[['vaad','ועד הבית'],['mgmt','נכסי אריאל']],t.to)}</label><label class="f">טכנאי / ספק${sel('tech',[['','— לא שובץ —'],...S.techs.map(x=>[x,x])],t.tech||'')}</label>
 <label class="f">מועד ביקור<input type="datetime-local" id="tf-visit" data-c="tf" data-id="${t.id}" data-field="visit" value="${t.visit?dtl(t.visit):''}"></label></div>
 <div class="card" style="box-shadow:none"><label class="sw"><input type="checkbox" id="tf-pub" data-c="tpub" data-id="${t.id}" ${t.public?'checked':''}>פרסום כתקלה ידועה לכל הבניין</label><p class="xs muted">דיירים יראו אותה בדף הבית ובפתיחת פנייה, ויוכלו ללחוץ „גם אצלי” במקום לפתוח פנייה כפולה.</p>${t.public?`<label class="f">עדכון לדיירים<input type="text" id="tf-pn" data-c="tf" data-id="${t.id}" data-field="publicNote" value="${esc(t.publicNote||'')}" placeholder="למשל: הטכנאי יגיע עד 14:00"></label>`:''}
 ${!t.public&&isOpen(t)&&pub.length?`<label class="f">כפילות? צירוף לתקלה ידועה<select id="tf-merge" data-c="tmerge" data-id="${t.id}"><option value="">— בחירה —</option>${pub.map(x=>`<option value="${x.id}">#${x.no} ${esc(x.title)}</option>`).join('')}</select></label>`:''}</div>
 <div class="card" style="box-shadow:none"><h3>הצעת מחיר לאישור ועד</h3>${q?`<div class="row">${pill(q.status==='pending'?'ממתינה לאישור':q.status==='approved'?'אושרה':'נדחתה',q.status==='pending'?'warn':q.status==='approved'?'good':'bad')}<b>${esc(q.amount)} ₪</b><span class="sm muted">${esc(q.vendor)}${q.desc?' · '+esc(q.desc):''}</span></div>${q.status==='pending'&&S.role==='vaad'?`<div class="row"><button class="btn sm sea" data-a="qDecide" data-id="${t.id}" data-v="approved">אישור</button><button class="btn sm" data-a="qDecide" data-id="${t.id}" data-v="rejected">דחייה</button></div>`:''}`:''}
 ${S.role!=='tenant'&&(!q||q.status!=='pending')?`<div class="fgrid"><label class="f">סכום (₪)<input type="number" id="q-amt" min="0"></label><label class="f">ספק<input type="text" id="q-ven" value="${esc(t.tech||'')}"></label><label class="f">פירוט<input type="text" id="q-desc"></label></div><button class="btn sm" data-a="reqQuote" data-id="${t.id}">רישום הצעת המחיר</button>`:''}${!q&&S.role==='vaad'?'<p class="xs muted">קיבלתם מנכסי אריאל הצעת מחיר לעבודה בתשלום? רשמו אותה כאן, כדי שתהיה מתועדת ומאושרת בפנייה.</p>':''}</div>
 <h3>התכתבות ויומן</h3><div class="thread">${t.msgs.map(m=>msgHtml(m,m.by===S.role)).join('')}</div></div>
 <div class="df"><div class="chips">${CANNED.map((c,i)=>`<button class="chip" data-a="canned" data-i="${i}" style="font-size:13px;min-height:32px">${esc(c.slice(0,26))}…</button>`).join('')}</div><textarea id="rep2" placeholder="תשובה לדייר…" style="min-height:70px"></textarea><div class="row"><label class="sw xs"><input type="checkbox" id="int">הערה פנימית (הדייר לא רואה)</label><span class="sp"></span><button class="btn sea" data-a="staffReply" data-id="${t.id}">${ic('send',18)}שליחה</button></div></div>`};
function sysMsg(t,text){t.msgs=[...t.msgs,{by:'system',text,ts:now()}];t.updated=now()}
C.tf=el=>{const t=S.tickets.find(x=>x.id===el.dataset.id);if(!t)return;const f=el.dataset.field;let v=el.value;
 if(f==='visit'){v=v?new Date(v).getTime():null;if(v)sysMsg(t,`נקבע ביקור ל-${fDW(v)} בשעה ${fT(v)}`)}
 if(f==='status'){if(['done','closed'].includes(v)&&!t.doneAt)t.doneAt=now();if(!['done','closed'].includes(v))t.doneAt=null;sysMsg(t,'הסטטוס עודכן ל„'+ST[v][0]+'”')}
 if(f==='to')sysMsg(t,'הפנייה הועברה אל '+TO[v]);
 if(f==='tech'&&v){sysMsg(t,'שובץ: '+v);if(['new','triage'].includes(t.status))t.status='assigned'}
 if(f==='urg')sysMsg(t,'הדחיפות עודכנה ל„'+URG[v][0]+'”');
 t[f]=v;t.updated=now();save('tickets',t);render()};
C.tpub=el=>{const t=S.tickets.find(x=>x.id===el.dataset.id);t.public=el.checked;if(el.checked&&!t.publicNote)t.publicNote='בטיפול';sysMsg(t,el.checked?'פורסמה כתקלה ידועה לכל הבניין':'הוסרה מרשימת התקלות הידועות');save('tickets',t);render()};
C.tmerge=el=>{if(!el.value)return;const t=S.tickets.find(x=>x.id===el.dataset.id),k=S.tickets.find(x=>x.id===el.value);t.status='closed';t.doneAt=now();t.mergedTo=k.id;t.msgs=[...t.msgs,{by:S.role,text:`זו תקלה ידועה שכבר בטיפול (פנייה #${k.no}). נעדכן אותך כשתיפתר.`,ts:now()}];save('tickets',t);k.plusBase=(k.plusBase||0)+1;save('tickets',k);toast('הפנייה צורפה לתקלה הידועה');render()};
C.bq=el=>{S.f.bq=el.value;render();const e=$('#bq');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}};
A.canned=d=>{const e=$('#rep2');if(e){e.value=CANNED[+d.i];e.focus()}};
A.staffReply=d=>{const e=$('#rep2');const v=e?e.value.trim():'';if(!v)return;const t=S.tickets.find(x=>x.id===d.id);t.msgs=[...t.msgs,{by:S.role,text:v,ts:now(),internal:$('#int').checked}];if(t.status==='new')t.status='triage';t.updated=now();save('tickets',t);toast($('#int').checked?'ההערה הפנימית נשמרה':'התשובה נשלחה לדייר');render()};
A.reqQuote=d=>{const t=S.tickets.find(x=>x.id===d.id);const amt=+($('#q-amt')||{}).value;if(!amt){toast('נא להזין סכום');return}t.quote={amount:amt,vendor:$('#q-ven').value,desc:$('#q-desc').value,status:'pending',ts:now()};t.status='waiting';sysMsg(t,'התקבלה הצעת מחיר — ממתינה לאישור הוועד');save('tickets',t);toast('הצעת המחיר נרשמה');render()};
A.qDecide=d=>{const t=S.tickets.find(x=>x.id===d.id);t.quote={...t.quote,status:d.v,decided:now()};if(d.v==='approved')t.status='progress';sysMsg(t,'הוועד '+(d.v==='approved'?'אישר':'דחה')+' את הצעת המחיר');save('tickets',t);toast(d.v==='approved'?'ההצעה אושרה':'ההצעה נדחתה');render()};

/* ---------- סקירת ועד ---------- */
VIEWS['v-dash']=()=>{const s=stats();const ap=pendingApprovals();const oldest=s.open.slice().sort((a,b)=>a.created-b.created).slice(0,5);
 const m=S.tickets.filter(t=>t.to==='mgmt'&&!isOpen(t)&&t.doneAt&&now()-t.doneAt<30*D);const mSla=m.length?Math.round(m.filter(t=>t.doneAt<=due(t)).length/m.length*100):100;const mR=S.tickets.filter(t=>t.to==='mgmt'&&t.rating);const mCs=mR.length?(mR.reduce((a,t)=>a+t.rating,0)/mR.length).toFixed(1):'—';
 const clubNext=S.bookings.filter(b=>b.res==='club'&&b.date>=sod(now())&&['approved','pending'].includes(b.status)).sort((a,b)=>a.date-b.date).slice(0,4);
 return `<div class="pagehead"><div><h1>${s.open.length} פניות פתוחות, ${s.over.length} חורגות מהיעד</h1><p>${s.new24} פניות חדשות ב-24 השעות האחרונות · ${ap.length} בקשות ממתינות להחלטת הוועד</p></div><a class="btn sea" href="#v-tickets">${ic('inbox',18)}לכל הפניות</a></div>
 ${P.installCard()}${P.notifyCard(false)}${P.mgmtCard()}<div class="kpis">${kpi(s.deflect,'פניות שנחסכו מהוועד (תשובות מהירות + „גם אצלי”)','hl')}${kpi(s.open.length,'פניות פתוחות')}${kpi(s.avg?dur(s.avg):'—','זמן טיפול ממוצע (30 יום)')}${kpi(s.sla+'%','עמידה ביעדי מענה')}${kpi(s.csat?s.csat.toFixed(1)+'/5':'—','שביעות רצון ('+s.rated+' דירוגים)')}</div>
 <div class="g2">${trendCard()}<section class="card"><header><h3>פניות לפי קטגוריה — פתוחות</h3></header>${catBars(s.open)}</section></div>
 <div class="g2"><section class="card"><header><h3>מחכה להחלטת הוועד</h3><a class="btn ghost sm" href="#v-approve">לכל האישורים</a></header>${ap.length?`<div class="list">${ap.slice(0,5).map(p=>`<a class="li" href="#v-approve"><span class="ico">${ic(p.k==='booking'?'cal':p.k==='renov'?'tool':'file')}</span><span class="b"><span class="t">${p.k==='booking'?esc(resOf(p.o.res).n)+' — '+fD(p.o.date):p.k==='renov'?'שיפוץ: '+esc(p.o.desc):'הצעת מחיר: '+esc(p.o.quote.amount)+' ₪'}</span><span class="xs muted">דירה ${esc(p.o.apt)}</span></span>${ic('chevL')}</a>`).join('')}</div>`:'<div class="empty">אין בקשות ממתינות</div>'}</section>
 <section class="card"><header><h3>הפניות הוותיקות ביותר</h3></header><div class="list">${oldest.map(t=>`<button class="li" data-a="openT" data-id="${t.id}"><span class="ico">${ic(catOf(t.cat).ic)}</span><span class="b"><span class="t">${esc(t.title)}</span><span class="xs muted">דירה ${t.apt} · ${TO[t.to]} · פתוחה ${dur(now()-t.created)}</span></span>${pill(slaInfo(t).t,slaInfo(t).c)}</button>`).join('')||'<div class="empty">אין פניות פתוחות</div>'}</div></section></div>
 <div class="g2"><section class="card"><header><h3>ביצועי נכסי אריאל — 30 יום</h3></header><div class="kpis">${kpi(mSla+'%','עמידה ביעדי מענה')}${kpi(mCs,'דירוג ממוצע')}${kpi(S.tickets.filter(t=>t.to==='mgmt'&&isOpen(t)).length,'פתוחות אצלם')}</div><div class="bars">${S.techs.map(x=>{const n=S.tickets.filter(t=>isOpen(t)&&t.tech===x).length;return `<div class="bar"><span>${esc(x)}</span><span class="tr"><span class="fl" style="display:block;width:${Math.min(100,n*20)}%"></span></span><b>${n}</b></div>`}).join('')}</div><span class="xs muted">עומס פתוח לפי טכנאי/ספק</span></section>
 <section class="card"><header><h3>מוקדי תקלות לפי קומה — 30 יום</h3></header>${heat()}</section></div>
 <section class="card"><header><h3>חדר הדיירים — השריונים הקרובים</h3><a class="btn ghost sm" href="#v-cal">ללוח המלא</a></header><div class="list">${clubNext.map(b=>`<div class="li" style="cursor:default"><span class="ico" style="display:grid;place-items:center"><b>${new Date(b.date).getDate()}</b></span><span class="b"><span class="t">${fDW(b.date)} · ${esc(b.type||'אירוע')}</span><span class="xs muted">${esc(b.name||'')}${b.floor?' · קומה '+b.floor:''}${b.apt?' · דירה '+b.apt:''}</span></span>${pill(b.status==='pending'?'ממתין':'מאושר',b.status==='pending'?'warn':'good')}</div>`).join('')||'<div class="empty">אין שריונים קרובים</div>'}</div></section>`};

/* ---------- אישורים ---------- */
VIEWS['v-approve']=()=>{const bk=S.bookings.filter(b=>b.status==='pending').sort((a,b)=>a.date-b.date),rn=S.renov.filter(r=>r.status==='pending'),qs=S.tickets.filter(t=>t.quote&&t.quote.status==='pending');
 const hist=[...S.bookings.filter(b=>['approved','rejected'].includes(b.status)&&b.decided),...S.renov.filter(r=>r.status!=='pending')].sort((a,b)=>(b.decided||b.ts)-(a.decided||a.ts)).slice(0,6);
 return `<div class="pagehead"><div><h1>אישורים</h1><p>כל מה שמחכה להחלטת הוועד, במקום אחד.</p></div></div>
 <section class="card"><header><h3>בקשות שריון (${bk.length})</h3></header>${bk.length?`<div class="list">${bk.map(b=>{const fu=b.res==='club'&&b.floor&&clubSet().floorRule&&Object.values(floorsUsed()).some(x=>x.floor===b.floor&&x.id!==b.id);return `<div class="li" style="cursor:default;flex-wrap:wrap"><span class="ico">${ic(resOf(b.res).ic)}</span><span class="b"><span class="t">${esc(resOf(b.res).n)} · ${fDW(b.date)} · ${esc(b.hours||b.slot)}</span><span class="xs muted">${b.res==='club'?`${esc(b.type)} · ${esc(b.name)} · קומה ${esc(b.floor)} · דירה ${esc(b.apt)} · <span dir="ltr">${esc(b.phone)}</span>${b.guests?' · '+b.guests+' משתתפים':''}`:'דירה '+esc(b.apt)}${b.note?' · '+esc(b.note):''}</span>${fu?'<span class="xs" style="color:var(--bad)">שים לב: לקומה הזו כבר יש שריון בסבב הנוכחי</span>':''}</span><button class="btn sm sea" data-a="bkDecide" data-id="${b.id}" data-v="approved">אישור</button><button class="btn sm" data-a="bkDecide" data-id="${b.id}" data-v="rejected">דחייה</button></div>`}).join('')}</div>`:'<div class="empty">אין בקשות שריון ממתינות</div>'}</section>
 <div class="g2"><section class="card"><header><h3>בקשות שיפוץ (${rn.length})</h3></header>${rn.length?`<div class="list">${rn.map(r=>`<div class="li" style="cursor:default;flex-wrap:wrap"><span class="ico">${ic('tool')}</span><span class="b"><span class="t">דירה ${r.apt}: ${esc(r.desc)}</span><span class="xs muted">${fD(r.from)}–${fD(r.to)} · קבלן: ${esc(r.contractor)}</span></span><button class="btn sm sea" data-a="rnDecide" data-id="${r.id}" data-v="approved">אישור</button><button class="btn sm" data-a="rnDecide" data-id="${r.id}" data-v="rejected">דחייה</button></div>`).join('')}</div>`:'<div class="empty">אין בקשות שיפוץ</div>'}</section>
 <section class="card"><header><h3>הצעות מחיר מנכסי אריאל (${qs.length})</h3></header>${qs.length?`<div class="list">${qs.map(t=>`<div class="li" style="cursor:default;flex-wrap:wrap"><span class="ico">${ic('file')}</span><span class="b"><span class="t">${esc(t.quote.amount)} ₪ · ${esc(t.quote.vendor)}</span><span class="xs muted">פנייה #${t.no}: ${esc(t.title)}${t.quote.desc?' · '+esc(t.quote.desc):''}</span></span><button class="btn sm sea" data-a="qDecide" data-id="${t.id}" data-v="approved">אישור</button><button class="btn sm" data-a="qDecide" data-id="${t.id}" data-v="rejected">דחייה</button></div>`).join('')}</div>`:'<div class="empty">אין הצעות ממתינות</div>'}</section></div>
 <section class="card"><header><h3>החלטות אחרונות</h3></header>${hist.length?`<div class="list">${hist.map(x=>`<div class="li" style="cursor:default"><span class="b"><span>${x.res?esc(resOf(x.res).n)+' · '+fD(x.date):'שיפוץ: '+esc(x.desc)} · דירה ${esc(x.apt)}</span></span>${pill(x.status==='approved'?'אושר':'נדחה',x.status==='approved'?'good':'bad')}</div>`).join('')}</div>`:'<div class="empty">עוד אין החלטות</div>'}</section>`};
A.bkDecide=d=>{const b=S.bookings.find(x=>x.id===d.id);if(!b)return;b.status=d.v;b.decided=now();save('bookings',b);toast(d.v==='approved'?'השריון אושר והדייר עודכן':'השריון נדחה והדייר עודכן');render()};
A.rnDecide=d=>{const r=S.renov.find(x=>x.id===d.id);r.status=d.v;r.decided=now();save('renov',r);toast('ההחלטה נשמרה');render()};
P.A.cancelBk=d=>{const b=S.bookings.find(x=>x.id===d.id);if(!b)return;b.status='cancelled';b.decided=now();save('bookings',b);toast('השריון בוטל');render()};

/* ---------- לוח חדר הדיירים (ועד) ---------- */
function bookRows(){const f=S.f.clf||'up';let L=S.bookings.filter(b=>b.res==='club'&&b.status!=='cancelled');if(f==='up')L=L.filter(b=>b.date>=sod(now()));if(f==='miss')L=L.filter(missing);return L.sort((a,b)=>a.date-b.date)}
const missing=b=>!b.committee&&(!b.floor||!b.apt||!b.phone||!b.type||!b.hours);
const cell=v=>v===null||v===undefined||v===''?'<span class="pill warn">חסר</span>':esc(v);
VIEWS['v-cal']=()=>{const set=clubSet(),u=floorsUsed();const L=bookRows();const miss=S.bookings.filter(b=>b.res==='club'&&b.status!=='cancelled'&&missing(b)).length;S.book.res='club';
 return `<div class="pagehead"><div><h1>לוח חדר הדיירים</h1><p>כל השריונים (כולל הנתונים שהועברו מהגיליון), אישור בקשות ושליטה בנוהל „קומה אחת בכל סבב”.</p></div><button class="btn" data-a="clubCsv">${ic('copy',18)}העתקה כטבלה</button></div>
 ${miss?`<div class="note" style="background:var(--warnbg)">${ic('alert',16)} ב-${miss} שריונים חסרים פרטים (קומה, דירה, נייד, סוג אירוע או שעות). הם מסומנים בטבלה — לחצו „עריכה” כדי להשלים.</div>`:''}
 <div class="g2"><section class="card"><header><h3>נוהל השריון</h3>${pill('סבב '+set.round,'sea')}</header><label class="sw"><input type="checkbox" id="fr" data-c="floorRule" ${set.floorRule?'checked':''}>כל קומה יכולה לשריין פעם אחת בכל סבב</label>
 <div class="fgrid"><label class="f">דמי שימוש (₪)<input type="number" id="cf-fee" data-c="clubFee" data-f="fee" min="0" value="${esc(P.fee().fee)}"></label><label class="f">פיקדון (₪)<input type="number" id="cf-dep" data-c="clubFee" data-f="deposit" min="0" value="${esc(P.fee().deposit)}"></label></div>
 <button class="btn sm" data-a="rules">${ic('file',16)}צפייה בנוהל כפי שהדיירים רואים</button>
 <p class="xs muted">קומות שכבר שריינו בסבב הנוכחי מסומנות בכתום. דייר מקומה כזו יקבל הודעה שאינו יכול לשריין. כשכל הקומות קיבלו תור — פותחים סבב חדש.</p>
 <div class="heat">${Array.from({length:FLOORS},(_,i)=>i+1).map(f=>`<div title="${u[f]?'קומה '+f+' שריינה ב-'+fD(u[f].date):'קומה '+f+' עוד לא שריינה'}" style="background:${u[f]?'var(--coral)':'var(--goodbg)'};color:${u[f]?'#fff':'var(--good)'}">${f}</div>`).join('')}</div>
 <div class="legend"><span><i style="background:var(--coral)"></i>שריינה (${Object.keys(u).length})</span><span><i style="background:var(--goodbg);border:1px solid var(--good)"></i>טרם שריינה (${FLOORS-Object.keys(u).length})</span></div>
 ${S.f.cr?`<div class="row"><span class="sm">לפתוח סבב ${set.round+1}? כל הקומות יוכלו לשריין שוב.</span><button class="btn sm pri" data-a="newRound">כן, פתיחת סבב</button><button class="btn sm" data-a="filt" data-k="cr" data-v="">ביטול</button></div>`:`<button class="btn" data-a="filt" data-k="cr" data-v="1">${ic('flag',18)}פתיחת סבב חדש</button>`}</section>
 <section class="card">${calendar('club',true)}</section></div>
 <section class="card">${dayPanel('club',true)}</section>
 <section class="card"><header><h3>כל השריונים</h3><div class="chips"><button class="chip ${(S.f.clf||'up')==='up'?'on':''}" data-a="filt" data-k="clf" data-v="up">קרובים</button><button class="chip ${S.f.clf==='all'?'on':''}" data-a="filt" data-k="clf" data-v="all">הכול</button><button class="chip ${S.f.clf==='miss'?'on':''}" data-a="filt" data-k="clf" data-v="miss">חסרים פרטים</button></div></header>
 <div class="scroll"><table class="stack"><thead><tr><th>תאריך</th><th>שעות פעילות</th><th>סוג האירוע</th><th>שם מלא</th><th>קומה</th><th>דירה</th><th>נייד</th><th>סטטוס</th><th>תשלום</th><th></th></tr></thead><tbody>${L.map(b=>`<tr><td class="nw"><b>${new Date(b.date).toLocaleDateString('he-IL')}</b></td><td class="nw">${cell(b.hours)}</td><td>${cell(b.type)}</td><td>${esc(b.name||'')}</td><td>${b.committee?'—':cell(b.floor)}</td><td>${b.committee?'—':cell(b.apt)}</td><td dir="ltr" class="nw" style="text-align:end">${b.committee?'—':cell(b.phone)}</td><td>${pill(b.status==='pending'?'ממתין':b.status==='rejected'?'נדחה':'מאושר',b.status==='pending'?'warn':b.status==='rejected'?'bad':'good')}${b.src?' '+pill('מהגיליון',''):''}</td><td class="nw">${b.committee?'—':b.paid==='paid'?pill('שולם','good'):b.paid==='refunded'?pill('פיקדון הוחזר','good'):b.paid==='deducted'?pill('קוזז מפיקדון','bad'):b.src?'—':pill('ממתין לתשלום','warn')}</td><td><button class="btn sm" data-a="bkEdit" data-id="${b.id}">עריכה</button></td></tr>`).join('')}</tbody></table></div>${L.length?'':'<div class="empty">אין שריונים להצגה</div>'}</section>`};
C.clubFee=el=>{const s=Object.assign({},clubSet(),{[el.dataset.f]:Math.max(0,+el.value||0)});save('settings',s);toast('עודכן. הנוהל והטופס מציגים את הסכום החדש');render()};
C.floorRule=el=>{const s=Object.assign({},clubSet(),{floorRule:el.checked});save('settings',s);toast(el.checked?'מגבלת הקומות הופעלה':'מגבלת הקומות כובתה');render()};
A.newRound=()=>{const s=Object.assign({},clubSet());s.round=(s.round||1)+1;s.roundFrom=now();save('settings',s);S.f.cr='';toast('נפתח סבב '+s.round+' — כל הקומות יכולות לשריין');render()};
A.bkEdit=d=>{S.drawer={kind:'booking',id:d.id};render()};
A.clubCsv=()=>{const rows=[['תאריך','שעות פעילות','סוג האירוע','שם מלא','קומה','דירה','נייד','סטטוס'],...S.bookings.filter(b=>b.res==='club'&&b.status!=='cancelled').sort((a,b)=>a.date-b.date).map(b=>[new Date(b.date).toLocaleDateString('he-IL'),b.hours||'',b.type||'',b.name||'',b.floor??'',b.apt||'',b.phone||'',b.status==='pending'?'ממתין':b.status==='rejected'?'נדחה':'מאושר'])];copy(rows.map(r=>r.map(c=>String(c).includes(',')?'"'+c+'"':c).join('\t')).join('\n'),'הטבלה הועתקה — אפשר להדביק בגוגל שיטס או באקסל')};
DRAW.booking=d=>{const b=S.bookings.find(x=>x.id===d.id);if(!b)return '';const [f,t]=(b.hours||'').split(/[–-]/);
 return dhead('עריכת שריון',fDW(b.date))+`<form class="db" data-f="bkEdit" data-id="${b.id}"><div class="fgrid">
 <label class="f">תאריך<input type="date" id="be-date" name="date" value="${isoDate(b.date)}"></label>
 <label class="f">שעות פעילות<input type="text" id="be-hours" name="hours" value="${esc(b.hours||'')}" placeholder="19:00–22:00"></label>
 <label class="f">סוג האירוע<input type="text" id="be-type" name="type" value="${esc(b.type||'')}" list="evts"></label><datalist id="evts">${EVT.map(e=>`<option value="${e}">`).join('')}</datalist>
 <label class="f">שם מלא<input type="text" id="be-name" name="name" value="${esc(b.name||'')}"></label>
 <label class="f">קומה<input type="number" id="be-floor" name="floor" value="${esc(b.floor??'')}"></label>
 <label class="f">דירה<input type="number" id="be-apt" name="apt" value="${esc(b.apt||'')}"></label>
 <label class="f">נייד<input type="tel" id="be-phone" name="phone" dir="ltr" value="${esc(b.phone||'')}"></label>
 <label class="f">סטטוס<select id="be-st" name="status">${[['approved','מאושר'],['pending','ממתין'],['rejected','נדחה']].map(([v,l])=>`<option value="${v}" ${b.status===v?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <div class="fgrid"><label class="f">תשלום לנכסי אריאל<select id="be-pay" name="paid">${[['','טרם שולם'],['paid','דמי שימוש ופיקדון שולמו'],['refunded','הפיקדון הוחזר'],['deducted','קוזז מהפיקדון']].map(([v,l])=>`<option value="${v}" ${(b.paid||'')===v?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="f">מצב החדר בהחזרה<select id="be-room" name="room">${[['','טרם נבדק'],['ok','תקין ונקי'],['clean','נדרש ניקיון'],['damage','נמצא נזק']].map(([v,l])=>`<option value="${v}" ${(b.room||'')===v?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <label class="sw"><input type="checkbox" id="be-com" name="committee" ${b.committee?'checked':''}>אירוע ועד (לא נספר לאף קומה, פטור מתשלום)</label>
 <label class="f">הערות<input type="text" id="be-note" name="note" value="${esc(b.note||'')}"></label>
 <div class="row"><button class="btn ghost" type="button" data-a="cancelBk" data-id="${b.id}">${ic('trash',16)}ביטול השריון</button><span class="sp"></span><button class="btn pri" type="submit">שמירה</button></div></form>`};
F.bkEdit=(fd,form)=>{const b=S.bookings.find(x=>x.id===form.dataset.id);if(!b)return;const g=k=>String(fd.get(k)||'').trim();const [y,m,d]=g('date').split('-').map(Number);
 Object.assign(b,{date:y?new Date(y,m-1,d).getTime():b.date,hours:g('hours'),type:g('type'),name:g('name'),floor:g('floor')?+g('floor'):null,apt:g('apt')?+g('apt'):null,phone:g('phone'),status:g('status'),committee:!!fd.get('committee'),note:g('note'),paid:g('paid'),room:g('room')});save('bookings',b);S.drawer=null;P.closeAll(true);toast('השריון עודכן');render()};

/* ---------- פרסום הודעות ---------- */
function waText(a){return `*${a.title}*\n${a.body}\n\n— ${a.by==='mgmt'?'נכסי אריאל':'ועד הבית'}, השבטים 10${a.ack?'\nנא לאשר קריאה בפורטל הדיירים 🙏':''}`}
VIEWS['v-news']=()=>`<div class="pagehead"><div><h1>פרסום הודעות</h1><p>הודעה אחת מגיעה לפורטל ונוסח מוכן לוואטסאפ, עם מעקב אחרי מי אישר קריאה.</p></div></div>
 <section class="card"><h3>הודעה חדשה</h3><form data-f="ann" class="fgrid" style="align-items:end"><label class="f">כותרת<input type="text" id="an-t" name="title" required maxlength="90"></label><label class="f">קטגוריה<select id="an-c" name="cat"><option>תחזוקה</option><option>בטיחות</option><option>קהילה</option><option>כללי</option></select></label><label class="f">קהל יעד<select id="an-g" name="target"><option>כל הבניין</option><option>קומות 1–10</option><option>קומות 11–20</option><option>קומות 21–29</option><option>בעלי רכב</option><option>בעלי דירות בלבד</option></select></label>
 <label class="f" style="grid-column:1/-1">תוכן<textarea id="an-b" name="body" required></textarea></label><div class="row" style="grid-column:1/-1"><label class="sw"><input type="checkbox" id="an-p" name="pin">נעיצה בראש</label><label class="sw"><input type="checkbox" id="an-a" name="ack">דרוש אישור קריאה</label><span class="sp"></span><button class="btn pri" type="submit">${ic('mega',18)}פרסום</button></div></form></section>
 <div class="grid">${S.ann.slice().sort((a,b)=>b.ts-a.ts).map(a=>`<div style="display:grid;gap:8px">${annCard(a)}<div class="row"><button class="btn sm" data-a="waCopy" data-id="${a.id}">${ic('copy',16)}נוסח לוואטסאפ</button>${a.ack?`<button class="btn sm" data-a="unacked" data-id="${a.id}">דירות שלא אישרו</button>`:''}<button class="btn sm ghost" data-a="pinAnn" data-id="${a.id}">${a.pin?'ביטול נעיצה':'נעיצה'}</button><button class="btn sm ghost" data-a="delAnn" data-id="${a.id}">${ic('trash',16)}</button></div></div>`).join('')}</div>`;
F.ann=(fd,form)=>{save('ann',{id:uid('a'),title:fd.get('title'),body:fd.get('body'),cat:fd.get('cat'),target:fd.get('target'),pin:!!fd.get('pin'),ack:!!fd.get('ack'),ackBase:0,ts:now(),by:S.role});form.reset();toast('ההודעה פורסמה בפורטל');render()};
A.waCopy=d=>copy(waText(S.ann.find(a=>a.id===d.id)),'הנוסח הועתק — הדביקו בקבוצת הוואטסאפ');
A.unacked=d=>{const set=new Set(S.marks.filter(m=>m.kind==='ack'&&m.ref===d.id).map(m=>m.apt));const a=S.ann.find(x=>x.id===d.id);const n=170-(a.ackBase||0)-set.size;copy(`דירות שטרם אישרו קריאה (${Math.max(0,n)}):\n`+'הרשימה המלאה זמינה כשכל הדיירים מחוברים לפורטל. אישורים שהתקבלו בפורטל: '+[...set].join(', '),'הועתק')};
A.pinAnn=d=>{const a=S.ann.find(x=>x.id===d.id);a.pin=!a.pin;save('ann',a);render()};
A.delAnn=d=>{del('ann',d.id);toast('ההודעה נמחקה');render()};

/* ---------- הצבעות ואירועים (ועד) ---------- */
VIEWS['v-polls']=()=>`<div class="pagehead"><div><h1>הצבעות ואירועים</h1><p>שאלה לכל הבניין בדקה, תוצאות בזמן אמת, ואירועים עם הרשמה.</p></div></div>
 <div class="g2"><section class="card"><h3>הצבעה חדשה</h3><form data-f="poll" style="display:grid;gap:12px"><label class="f">שאלה<input type="text" id="pl-q" name="q" required></label><label class="f">הסבר<input type="text" id="pl-d" name="desc"></label><label class="f">אפשרויות (שורה לכל אפשרות)<textarea id="pl-o" name="opts" required>בעד
נגד
נמנע/ת</textarea></label><label class="f">נסגרת בתאריך<input type="date" id="pl-e" name="ends" required value="${isoDate(now()+7*D)}"></label><button class="btn pri" type="submit">פרסום הצבעה</button></form></section>
 <section class="card"><h3>אירוע חדש</h3><form data-f="event" style="display:grid;gap:12px"><label class="f">שם האירוע<input type="text" id="ev-t" name="title" required></label><label class="f">מועד<input type="datetime-local" id="ev-d" name="date" required></label><label class="f">מקום<input type="text" id="ev-p" name="place" value="חדר הדיירים"></label><label class="f">תיאור<textarea id="ev-x" name="desc" style="min-height:70px"></textarea></label><button class="btn pri" type="submit">פרסום אירוע</button></form></section></div>
 <div class="grid">${S.polls.slice().sort((a,b)=>a.closed-b.closed).map(p=>`<div style="display:grid;gap:8px">${pollCard(p)}${p.closed?'':`<button class="btn sm" data-a="closePoll" data-id="${p.id}">סגירת ההצבעה</button>`}</div>`).join('')}</div>
 <h2>אירועים</h2><div class="list card">${S.events.slice().sort((a,b)=>a.date-b.date).map(e=>`<div class="li" style="cursor:default"><span class="ico" style="display:grid;place-items:center"><b>${new Date(e.date).getDate()}</b></span><span class="b"><span class="t">${esc(e.title)}</span><span class="xs muted">${fDW(e.date)} · ${fT(e.date)} · ${esc(e.place)} · ${(e.rsvpBase||0)+mcount('rsvp',e.id)} נרשמו</span></span><button class="btn sm ghost" data-a="delEv" data-id="${e.id}">${ic('trash',16)}</button></div>`).join('')}</div>`;
F.poll=(fd,form)=>{const opts=String(fd.get('opts')).split('\n').map(x=>x.trim()).filter(Boolean).map(t=>({t,base:0}));if(opts.length<2){toast('נדרשות לפחות 2 אפשרויות');return}const [y,m,d]=String(fd.get('ends')).split('-').map(Number);save('polls',{id:uid('p'),q:fd.get('q'),desc:fd.get('desc'),opts,ends:new Date(y,m-1,d,23,59).getTime(),closed:false});form.reset();toast('ההצבעה פורסמה');render()};
F.event=(fd,form)=>{const t=new Date(fd.get('date')).getTime();const place=String(fd.get('place')||'');save('events',{id:uid('e'),title:fd.get('title'),date:t,place,desc:fd.get('desc'),rsvpBase:0});let msg='האירוע פורסם';if(place.includes('חדר הדיירים')){if(dayBookings('club',sod(t)).length)msg+=' — שימו לב: חדר הדיירים כבר תפוס בתאריך הזה';else{save('bookings',{id:uid('b'),res:'club',date:sod(t),slot:'כל היום',hours:fT(t),type:fd.get('title'),name:'ועד הבית',floor:null,apt:0,phone:'',committee:true,status:'approved',round:clubSet().round,ts:now()});msg+=' והתאריך שוריין בלוח חדר הדיירים'}}form.reset();toast(msg);render()};
A.closePoll=d=>{const p=S.polls.find(x=>x.id===d.id);p.closed=true;save('polls',p);render()};
A.delEv=d=>{del('events',d.id);render()};

/* ---------- דיירים ---------- */
VIEWS['v-res']=()=>{const q=(S.f.rq||'').trim(),fl=S.f.rfl||'';const L=S.residents.filter(r=>(!fl||r.floor===+fl)&&(!q||String(r.apt)===q||resName(r.apt).includes(q)));const per=30,pg=Math.min(S.page,Math.max(0,Math.ceil(L.length/per)-1));
 return `<div class="pagehead"><div><h1>דיירים</h1><p>הרשימה נבנית מעצמה: כל דייר שנכנס לפורטל משלים פרופיל קצר. ${S.profiles.filter(p=>p.name).length} מתוך 170 דירות עדכנו פרטים.</p></div></div>
 <div class="row"><input type="search" id="rq" data-c="rq" value="${esc(q)}" placeholder="חיפוש לפי שם או מספר דירה" style="flex:1;min-width:200px"><select id="rfl" data-c="rfl" style="width:auto"><option value="">כל הקומות</option>${Array.from({length:FLOORS},(_,i)=>`<option value="${i+1}" ${+fl===i+1?'selected':''}>קומה ${i+1}</option>`).join('')}</select></div>
 <section class="card"><div class="scroll"><table class="stack"><thead><tr><th>דירה</th><th>קומה</th><th>שם</th><th>טלפון</th><th>סטטוס</th><th>פניות פתוחות</th></tr></thead><tbody>${L.slice(pg*per,pg*per+per).map(r=>{const p=S.profiles.find(x=>x.id==='a'+r.apt)||{};const o=S.tickets.filter(t=>t.apt===r.apt&&isOpen(t)).length;return `<tr class="click" data-a="resOpen" data-id="${r.apt}"><td><b>${r.apt}</b></td><td>${r.floor}</td><td>${p.name?esc(p.name):pill('טרם עודכן','')}</td><td dir="ltr" class="nw" style="text-align:end">${esc(p.phone||'—')}</td><td>${esc(p.type||'—')}</td><td>${o?pill(o,'warn'):'—'}</td></tr>`}).join('')}</tbody></table></div>
 <div class="row"><button class="btn sm" data-a="pg" data-n="-1" ${pg?'':'disabled'}>הקודם</button><span class="sp xs muted" style="text-align:center">עמוד ${pg+1} מתוך ${Math.max(1,Math.ceil(L.length/per))} · ${L.length} דירות</span><button class="btn sm" data-a="pg" data-n="1" ${(pg+1)*per<L.length?'':'disabled'}>הבא</button></div></section><p class="sample">רוצים לזרז? שלחו בקבוצת הבניין את הקישור לפורטל עם בקשה להשלים פרופיל.</p>`};
C.rq=el=>{S.f.rq=el.value;S.page=0;render();const e=$('#rq');e.focus();e.setSelectionRange(e.value.length,e.value.length)};
C.rfl=el=>{S.f.rfl=el.value;S.page=0;render()};
A.pg=d=>{S.page=Math.max(0,S.page+(+d.n));render()};
A.resOpen=d=>{S.drawer={kind:'res',apt:+d.id};render()};
DRAW.res=d=>{const r=S.residents[d.apt-1];const p=S.profiles.find(x=>x.id==='a'+d.apt)||{};const T=S.tickets.filter(t=>t.apt===d.apt).sort((a,b)=>b.created-a.created);const bk=S.bookings.filter(b=>b.apt===d.apt);
 return dhead(`דירה ${d.apt}`,`קומה ${r.floor}`)+`<div class="db"><div class="card"><h3>${p.name?esc(p.name):'הדייר טרם השלים פרופיל'}</h3><div class="sm">${p.name?`${esc(p.type||'')} · ${esc(p.size||'')} נפשות · <span dir="ltr">${esc(p.phone||'')}</span>${p.email?' · '+esc(p.email):''}`:'הפרטים יופיעו כאן אחרי שהדייר יעדכן אותם בפורטל.'}</div>${p.plates?`<div class="sm">רכבים: ${esc(p.plates)}</div>`:''}${p.lobby?`<div class="note">הוראה ללובי: ${esc(p.lobby)}</div>`:''}</div>
 <h3>פניות (${T.length})</h3><div class="list">${T.map(t=>`<button class="li" data-a="openT" data-id="${t.id}"><span class="b"><span class="t">${esc(t.title)}</span><span class="xs muted">#${t.no} · ${fD(t.created)}</span></span>${stPill(t)}</button>`).join('')||'<div class="empty">אין פניות</div>'}</div>
 <h3>הזמנות</h3><div class="list">${bk.map(b=>`<div class="li" style="cursor:default"><span class="b">${esc(resOf(b.res).n)} · ${fD(b.date)}</span>${pill({approved:'מאושר',pending:'ממתין',rejected:'נדחה',cancelled:'בוטל'}[b.status]||b.status)}</div>`).join('')||'<div class="empty">אין הזמנות</div>'}</div></div>`};

/* ---------- ספקים ---------- */
VIEWS['v-vendors']=()=>vendorsView(true);VIEWS['m-vendors']=()=>vendorsView(false);
function vendorsView(vaad){return `<div class="pagehead"><div><h1>${vaad?'ספקים ונכסי אריאל':'ספקים'}</h1><p>חוזים, דירוג ועומס עבודה. חוזים שמסתיימים בקרוב מסומנים.</p></div></div>
 <section class="card"><div class="scroll"><table class="stack"><thead><tr><th>ספק</th><th>תחום</th><th>טלפון</th><th>סיום חוזה</th><th>דירוג</th><th>קריאות פתוחות</th></tr></thead><tbody>${S.vendors.slice().sort((a,b)=>a.end-b.end).map(v=>{const left=v.end-now();const o=S.tickets.filter(t=>isOpen(t)&&(t.tech||'').includes(v.name.split(' ')[0])).length;return `<tr><td><b>${esc(v.name)}</b></td><td>${esc(v.field)}</td><td dir="ltr" style="text-align:end">${esc(v.phone)}</td><td>${fD(v.end)} ${left<0?pill('פג תוקף','bad'):left<45*D?pill('בעוד '+dur(left),'warn'):''}</td><td>${'★'.repeat(Math.round(v.rating))}<span class="xs muted"> ${v.rating}</span></td><td>${o||'—'}</td></tr>`}).join('')}</tbody></table></div></section>
 <section class="card"><h3>הוספת ספק</h3><form data-f="vendor" class="fgrid" style="align-items:end"><label class="f">שם<input type="text" id="vn-n" name="name" required></label><label class="f">תחום<input type="text" id="vn-f" name="field" required></label><label class="f">טלפון<input type="tel" id="vn-p" name="phone" dir="ltr"></label><label class="f">סיום חוזה<input type="date" id="vn-e" name="end" required></label><button class="btn pri" type="submit">הוספה</button></form></section><p class="sample">שמות הספקים ופרטיהם הם לדוגמה.</p>`}
F.vendor=(fd,form)=>{const [y,m,d]=String(fd.get('end')).split('-').map(Number);save('vendors',{id:uid('s'),name:fd.get('name'),field:fd.get('field'),phone:fd.get('phone'),end:new Date(y,m-1,d).getTime(),rating:4});form.reset();toast('הספק נוסף');render()};

/* ---------- בדיקות ותחזוקה מונעת ---------- */
const pmNext=p=>p.last?p.last+p.freq*D:null;
const pmPill=p=>{if(!p.last)return pill('לעדכן מועד אחרון','warn');const l=pmNext(p)-now();return l<0?pill('באיחור של '+dur(l),'bad'):l<14*D?pill('בעוד '+dur(l),'warn'):pill('בעוד '+dur(l),'good')};
const freqTxt=f=>f<=31?'חודשי':f<=92?'רבעוני':f<=183?'חצי שנתי':'שנתי';
function pmTable(legalOnly,canDo){const L=S.pm.filter(p=>!legalOnly||p.legal).sort((a,b)=>(pmNext(a)??0)-(pmNext(b)??0));return `<section class="card"><div class="scroll"><table class="stack"><thead><tr><th>משימה</th><th>תדירות</th><th>בוצע לאחרונה</th><th>מועד הבא</th><th>אחראי</th><th></th></tr></thead><tbody>${L.map(p=>`<tr><td><b>${esc(p.task)}</b>${p.legal?' '+pill('חובה','sea'):''}</td><td>${freqTxt(p.freq)}</td><td>${p.last?fD(p.last):'—'}</td><td>${p.last?fD(pmNext(p)):''} ${pmPill(p)}</td><td>${esc(p.vendor)}</td><td>${canDo?`<button class="btn sm sea" data-a="pmDone" data-id="${p.id}">${ic('check',16)}בוצע</button>`:`<button class="btn sm" data-a="pmNudge" data-id="${p.id}">תזכורת</button>`}</td></tr>`).join('')}</tbody></table></div></section>`}
VIEWS['v-comp']=()=>{const over=S.pm.filter(p=>p.last&&pmNext(p)<now()).length;return `<div class="pagehead"><div><h1>${over?over+' בדיקות באיחור':'כל הבדיקות בזמן'}</h1><p>בדיקות תקופתיות ומשימות בטיחות שהוועד אחראי לוודא שמתבצעות — מעליות, כיבוי אש, מים, חשמל וביטוח.</p></div></div>${pmTable(false,false)}<p class="sample">רשימת הבדיקות והתדירויות היא לדוגמה. כדאי לאמת מול הספקים ומול דרישות הרגולציה.</p>`};
VIEWS['m-pm']=()=>`<div class="pagehead"><div><h1>תחזוקה מונעת</h1><p>משימות חוזרות. לחיצה על „בוצע” מעדכנת את המועד הבא, והוועד רואה את זה בזמן אמת. משימה שמסומנת „לעדכן מועד אחרון” — לחצו „בוצע” ביום הביצוע הבא, או הזינו תאריך בטופס.</p></div></div>${pmTable(false,true)}<section class="card"><h3>משימה חוזרת חדשה / עדכון תאריך</h3><form data-f="pm" class="fgrid" style="align-items:end"><label class="f">משימה<input type="text" id="pm-t" name="task" required list="pmlist"></label><datalist id="pmlist">${S.pm.map(p=>`<option value="${esc(p.task)}">`).join('')}</datalist><label class="f">תדירות<select id="pm-f" name="freq"><option value="30">חודשי</option><option value="91">רבעוני</option><option value="182">חצי שנתי</option><option value="365">שנתי</option></select></label><label class="f">בוצע לאחרונה<input type="date" id="pm-l" name="last"></label><label class="f">אחראי<input type="text" id="pm-v" name="vendor"></label><button class="btn pri" type="submit">שמירה</button></form></section>`;
F.pm=(fd,form)=>{const task=String(fd.get('task')).trim();const ex=S.pm.find(p=>p.task===task);const ls=String(fd.get('last')||'');const [y,m,d]=ls.split('-').map(Number);const o=Object.assign({},ex||{id:uid('m'),legal:false},{task,freq:+fd.get('freq'),vendor:fd.get('vendor')||(ex&&ex.vendor)||'',last:ls?new Date(y,m-1,d).getTime():(ex?ex.last:null)});save('pm',o);form.reset();toast(ex?'המשימה עודכנה':'המשימה נוספה');render()};
A.pmDone=d=>{const p=S.pm.find(x=>x.id===d.id);p.last=now();save('pm',p);toast('עודכן. המועד הבא: '+fD(pmNext(p)));render()};
A.pmNudge=d=>{const p=S.pm.find(x=>x.id===d.id);copy(`תזכורת מהוועד: „${p.task}” — מועד ${fD(pmNext(p))}. נא לעדכן כשבוצע בפורטל.`,'נוסח התזכורת הועתק')};

/* ---------- ישיבות ---------- */
VIEWS['v-meet']=()=>`<div class="pagehead"><div><h1>ישיבות ומשימות</h1><p>סיכומי ישיבות ומשימות עם אחראי — כדי שדברים לא ייפלו בין הכיסאות.</p></div></div>
 <section class="card"><h3>ישיבה חדשה</h3><form data-f="meet" class="fgrid" style="align-items:end"><label class="f">נושא<input type="text" id="mt-t" name="title" required></label><label class="f">תאריך<input type="date" id="mt-d" name="date" required value="${isoDate(now())}"></label><label class="f" style="grid-column:1/-1">סיכום<textarea id="mt-n" name="notes" style="min-height:70px"></textarea></label><button class="btn pri" type="submit">שמירה</button></form></section>
 <div class="grid">${S.meet.slice().sort((a,b)=>b.date-a.date).map(m=>`<section class="card"><div class="row">${pill(m.date>now()?'מתוכננת':'התקיימה',m.date>now()?'sea':'')}<span class="sp"></span><span class="xs muted">${fDW(m.date)}</span></div><h3>${esc(m.title)}</h3>${m.notes?`<p class="sm muted">${esc(m.notes)}</p>`:''}<div class="list">${m.actions.map((a,i)=>`<label class="li" style="cursor:pointer"><input type="checkbox" data-c="act" data-id="${m.id}" data-i="${i}" ${a.done?'checked':''} style="width:22px;height:22px"><span class="b"><span style="${a.done?'text-decoration:line-through;color:var(--mute)':''}">${esc(a.t)}</span><span class="xs muted">${esc(a.owner)}</span></span></label>`).join('')}</div><form data-f="action" data-id="${m.id}" class="row"><input type="text" id="ac-${m.id}" name="t" placeholder="משימה חדשה" required style="flex:2"><input type="text" id="ao-${m.id}" name="owner" placeholder="אחראי" style="flex:1"><button class="btn sm" type="submit">${ic('plus',16)}</button></form></section>`).join('')}</div>`;
F.meet=(fd,form)=>{const [y,m,d]=String(fd.get('date')).split('-').map(Number);save('meet',{id:uid('g'),title:fd.get('title'),date:new Date(y,m-1,d).getTime(),notes:fd.get('notes'),actions:[]});form.reset();render()};
F.action=(fd,form)=>{const m=S.meet.find(x=>x.id===form.dataset.id);m.actions=[...m.actions,{t:fd.get('t'),owner:fd.get('owner')||'ועד',done:false}];save('meet',m);render()};
C.act=el=>{const m=S.meet.find(x=>x.id===el.dataset.id);m.actions=m.actions.map((a,i)=>i===+el.dataset.i?{...a,done:el.checked}:a);save('meet',m);render()};

/* ---------- ידע ומסמכים ---------- */
VIEWS['v-kb']=()=>{const df=S.marks.filter(m=>m.kind==='deflect');const top=S.faq.map(f=>[f,df.filter(m=>m.ref===f.id).length]).sort((a,b)=>b[1]-a[1]).slice(0,5);
 return `<div class="pagehead"><div><h1>ידע ומסמכים</h1><p>כל תשובה טובה כאן היא פנייה אחת פחות לוועד. הדיירים רואים את התשובות לפני שהם פותחים פנייה.</p></div></div>
 <div class="kpis">${kpi((S.deflectBase||0)+df.length,'פניות שנחסכו בסך הכול','hl')}${kpi(S.faq.length,'תשובות במאגר')}${kpi(S.tickets.filter(t=>t.public&&isOpen(t)).reduce((a,t)=>a+P.plusCount(t),0),'„גם אצלי” על תקלות ידועות')}${kpi(S.docs.length,'מסמכים')}</div>
 <div class="g2"><section class="card"><h3>שאלה ותשובה חדשה</h3><form data-f="faq" style="display:grid;gap:12px"><label class="f">שאלה<input type="text" id="fq-q" name="q" required></label><label class="f">תשובה<textarea id="fq-a" name="a" required></textarea></label><label class="f">מוצגת בפתיחת פנייה בקטגוריה<select id="fq-c" name="cat">${CATS.map(c=>`<option value="${c.id}">${c.n}</option>`).join('')}</select></label><button class="btn pri" type="submit">הוספה</button></form></section>
 <section class="card"><h3>מסמך חדש</h3><form data-f="doc" style="display:grid;gap:12px"><label class="f">שם המסמך<input type="text" id="dc-n" name="name" required></label><label class="f">קטגוריה<select id="dc-c" name="cat"><option>תקנון ונהלים</option><option>פרוטוקולים</option><option>ביטוח ובטיחות</option><option>חוזים</option><option>מדריכים</option></select></label><label class="f">קישור לקובץ (Google Drive וכו׳)<input type="url" id="dc-u" name="url" dir="ltr" placeholder="https://"></label><button class="btn pri" type="submit">הוספה</button></form></section></div>
 ${top.some(x=>x[1])?`<section class="card"><h3>התשובות שחסכו הכי הרבה פניות</h3><div class="bars">${top.map(([f,n])=>`<div class="bar"><span>${esc(f.q)}</span><span class="tr"><span class="fl" style="display:block;width:${n/Math.max(1,top[0][1])*100}%"></span></span><b>${n}</b></div>`).join('')}</div></section>`:''}
 <section class="card"><h3>מאגר התשובות</h3><div class="list">${S.faq.map(f=>`<div class="li" style="cursor:default"><span class="b"><span class="t">${esc(f.q)}</span><span class="xs muted">${esc(catOf(f.cat).n)} · ${esc(f.a.slice(0,90))}…</span></span><button class="btn sm ghost" data-a="delFaq" data-id="${f.id}">${ic('trash',16)}</button></div>`).join('')}</div></section>
 <section class="card"><h3>מסמכים</h3><div class="list">${S.docs.map(d=>`<div class="li" style="cursor:default"><span class="ico">${ic('file')}</span><span class="b"><span class="t">${esc(d.name)}</span><span class="xs muted">${esc(d.cat)}${d.url?'':' · טרם צורף קישור'}</span></span><button class="btn sm ghost" data-a="delDoc" data-id="${d.id}">${ic('trash',16)}</button></div>`).join('')}</div></section>`};
F.faq=(fd,form)=>{save('faq',{id:uid('f'),q:fd.get('q'),a:fd.get('a'),cat:fd.get('cat')});form.reset();toast('התשובה נוספה ותוצג לדיירים');render()};
F.doc=(fd,form)=>{const u=String(fd.get('url')||'');if(u&&!/^https:\/\//.test(u)){toast('הקישור חייב להתחיל ב-https://');return}save('docs',{id:uid('d'),name:fd.get('name'),cat:fd.get('cat'),url:u,date:now()});form.reset();toast('המסמך נוסף');render()};
A.delFaq=d=>{del('faq',d.id);render()};A.delDoc=d=>{del('docs',d.id);render()};

/* ---------- קודי כניסה ---------- */
VIEWS['v-codes']=()=>{if(!S.live)return `<div class="pagehead"><div><h1>קודי כניסה לדיירים</h1><p>באתר החי לכל דירה יש קוד אישי בן 6 ספרות. כאן הוועד רואה את כל הקודים, שולח אותם לדיירים בוואטסאפ ומחליף קוד שדלף או נשכח.</p></div></div><div class="empty">המסך הזה פעיל באתר החי בלבד (לא במצב ההדגמה).</div>`;
 if(!S.codes){P.liveCodes();return `<div class="empty">טוען קודים…</div>`}
 const q=(S.f.cq||'').trim();const L=S.codes.filter(c=>!q||String(c.apt)===q||String(floorOf(c.apt))===q);
 return `<div class="pagehead"><div><h1>קודי כניסה לדיירים</h1><p>שלחו לכל דירה את הקוד שלה בהודעה פרטית. מי ששכח — שולחים שוב. קוד שדלף — מחליפים, והכניסה הישנה מתנתקת.</p></div><div class="row"><button class="btn pri" data-a="slips">${ic('file',18)}הדפסת פתקים לתיבות הדואר</button><button class="btn" data-a="codesXls">${ic('file',18)}הורדה לאקסל</button><button class="btn" data-a="codesAll">${ic('copy',18)}העתקת כל הקודים</button></div></div>
 ${waPanel()}
 <input type="search" id="cq" data-c="cq" value="${esc(q)}" placeholder="חיפוש לפי מספר דירה">
 <section class="card"><div class="scroll"><table class="stack"><thead><tr><th>דירה</th><th>קומה</th><th>דייר/ת</th><th>וואטסאפ</th><th>קוד</th><th></th></tr></thead><tbody>${L.map(c=>`<tr><td><b>${c.apt}</b></td><td>${floorOf(c.apt)}</td><td>${P.hasProfile(c.apt)?esc(resName(c.apt)):'<span class="xs muted">טרם נכנס/ה</span>'}</td><td>${waCell(c.apt)}</td><td dir="ltr" class="nw" style="text-align:end;font:600 17px Rubik,monospace;letter-spacing:2px">${esc(c.code)}${c.locked?' '+pill('נעול','bad'):''}</td><td class="nw"><button class="btn sm sea" data-a="codeMsg" data-id="${c.apt}">${ic('copy',16)}הודעה לדייר</button> <button class="btn sm ghost" data-a="aptAdmin" data-id="${c.apt}">ניהול ואיפוס</button></td></tr>`).join('')}</tbody></table></div></section>
`};
C.cq=el=>{S.f.cq=el.value;render();const e=$('#cq');e.focus();e.setSelectionRange(e.value.length,e.value.length)};
/* ---------- בוט וואטסאפ: טלפונים מקושרים, אישורים, איפוס מלא ---------- */
const lph=p=>String(p||'').startsWith('972')?'0'+String(p).slice(3):String(p||'');
const WK={claim_ok:['קיבל/ה קוד (קישור ראשון)','good'],claim_again:['ביקש/ה קוד שוב',''],resend:['ביקש/ה קוד שוב',''],claim_conflict:['ביקש/ה קוד לדירה שכבר מקושרת','bad'],claim_review:['ביקש/ה קוד לדירה נעולה','warn'],claim_other:['ניסה/תה לבקש קוד לדירה אחרת','bad'],rate:['נחסם/ה: יותר מדי ניסיונות','bad'],approved:['אושר/ה ע״י הוועד','good'],unlinked:['נותק/ה ע״י הוועד',''],bound:['קושר/ה ידנית ע״י הוועד','good'],reset:['איפוס מלא לדירה','warn'],unlock:['שחרור נעילה',''],ticket:['פתח/ה פנייה בבוט',''],send_fail:['שליחה נכשלה','bad']};
const waOf=apt=>((S.wa&&S.wa.phones)||[]).filter(x=>x.apt===apt);
const LST={resident:['✓ ברשימת הדיירים','good'],owner:['טלפון של בעל הדירה','warn'],other:['⚠ לא ברשימת הדיירים','bad'],unknown:['הדירה לא ברשימה','']};
const lstPill=x=>x&&x.listed&&LST[x.listed]?pill(LST[x.listed][0],LST[x.listed][1]):'';
const rosterOf=apt=>(S.wa&&S.wa.roster&&S.wa.roster[apt])||null;
const memOf=apt=>((S.wa&&S.wa.members)||[]).filter(x=>x.apt===apt);
const waLocked=apt=>((S.wa&&S.wa.locks)||[]).includes(apt);
function waCell(apt){if(!S.wa)return '';const L=waOf(apt);const M=memOf(apt);return M.map(x=>`<div class="xs nw">${x.status==='pending'?'⏳ ':'👤 '}${esc(x.name)} <span dir="ltr">${esc(x.phone)}</span>${x.parking?' · 🅿️ '+esc(x.parking):''}</div>`).join('')+(L.map(x=>`<div class="xs nw">${x.status==='pending'?'⏳ ':'📱 '}${esc(x.name||'')} <span dir="ltr">${esc(lph(x.phone))}</span></div>`).join('')||'<span class="xs muted">—</span>')+(waLocked(apt)?pill('באישור ועד','warn'):'')}
function waPanel(){if(!S.wa){P.liveWa();return '<div class="empty">טוען נתוני בוט…</div>'}const W=S.wa;const pend=W.phones.filter(x=>x.status==='pending');const bot=W.bot;const mp=(W.members||[]).filter(x=>x.status==='pending');const nreg=new Set((W.members||[]).filter(x=>x.status==='active').map(x=>x.apt)).size;
 const link=bot?`https://wa.me/${bot}?text=${encodeURIComponent('קוד')}`:'';
 const sus=W.log.filter(l=>['claim_conflict','claim_other','rate','claim_review'].includes(l.kind)).slice(0,8);
 return `<section class="card"><header><h3>${ic('users')} הרשמה עצמית</h3>${pill(nreg+' / 170 דירות נרשמו',nreg>=170?'good':'sea')}</header><p class="sm">דיירים נרשמים לבד ב„כניסה ראשונה”: מספר דירה, שם, טלפון וחניה. מי שהטלפון שלו מופיע בספר הדיירים של הוועד נכנס מיד. טלפון שלא ברשימה מחכה לאישור (שלכם, או של מי שכבר רשום בדירה). בדירות שאינן ברשימה — הראשון נכנס מיד. כאן מופיעות רק בקשות שדורשות אתכם.</p><div class="row"><button class="btn sea" data-a="regShare">${ic('copy',18)}העתקת הודעה לקבוצת הבניין</button><button class="btn sm ghost" data-a="regXls">${ic('file',16)}ספר הדיירים המעודכן (אקסל)</button></div></section>
 ${mp.length?`<section class="card" style="border:2px solid var(--coral)"><header><h3>בקשות הרשמה (${mp.length})</h3></header><p class="xs muted">בדרך כלל בני הבית מאשרים בעצמם. כאן אפשר לאשר במקומם, או לטפל בדירות שנעלתם אחרי איפוס.</p><div class="list">${mp.map(x=>{const ex=memOf(x.apt).filter(y=>y.status==='active');return `<div class="li" style="cursor:default;flex-wrap:wrap"><span class="b"><span class="t">דירה ${x.apt} · ${esc(x.name)} · <span dir="ltr">${esc(x.phone)}</span></span>${x.listed?`<span style="margin:4px 0">${lstPill(x)}</span>`:''}<span class="xs muted">חניה: ${esc(x.parking||'—')} · ${rel(x.created)}${ex.length?' · רשומים: '+ex.map(y=>esc(y.name)).join(', '):''}${waLocked(x.apt)?' · הדירה נעולה לאישור ועד':''}${rosterOf(x.apt)?' · בספר הדיירים: '+esc(rosterOf(x.apt).names||'')+' <span dir="ltr">'+esc((rosterOf(x.apt).phones||[]).join(', '))+'</span>':''}</span></span><button class="btn sm sea" data-a="regAcc" data-id="${x.id}">אישור</button><button class="btn sm ghost" data-a="regRej" data-id="${x.id}">דחייה</button></div>`}).join('')}</div></section>`:''}
 <section class="card"><header><h3>${ic('send')} בוט הוואטסאפ</h3><span>${pill(bot?'מחובר':'טרם הוגדר מספר',bot?'good':'warn')}</span></header>
 ${bot?`<p class="sm">דיירים שולחים לבוט את שמם, הקומה והדירה, ומקבלים את הקוד של הדירה. הטלפון הראשון של כל דירה מקבל קוד מיד; מספר נוסף — רק באישור שלכם כאן.</p>
 <div class="row"><button class="btn sea" data-a="waShare">${ic('copy',18)}העתקת הודעה לדיירים עם קישור לבוט</button><a class="btn sm ghost" href="${link}" target="_blank" rel="noopener">בדיקת הבוט</a><span class="xs muted" dir="ltr">${esc(lph(bot))}</span></div>`:'<p class="sm muted">אחרי חיבור המספר במטא, מזינים כאן את מספר הבוט.</p>'}
 <div class="row" style="margin-top:8px;align-items:end"><label class="f sp">מספר הבוט<input id="wa-num" dir="ltr" inputmode="tel" value="${esc(lph(bot||''))}" placeholder="05X-XXXXXXX"></label><button class="btn sm" data-a="waNum">שמירה</button></div></section>
 ${pend.length?`<section class="card" style="border:2px solid var(--coral)"><header><h3>ממתינים לאישור (${pend.length})</h3></header><p class="xs muted">מספרים שביקשו קוד לדירה שכבר מקושרת למספר אחר, או לדירה שנעלתם. אשרו רק אם אתם בטוחים שהמספר שייך לדירה.</p><div class="list">${pend.map(x=>{const ex=waOf(x.apt).filter(y=>y.status==='active');return `<div class="li" style="cursor:default;flex-wrap:wrap"><span class="b"><span class="t">דירה ${x.apt} · ${esc(x.name||'')} · <span dir="ltr">${esc(lph(x.phone))}</span></span><span class="xs muted">קומה ${x.floor??'?'} · ${rel(x.created)}${ex.length?' · כבר מקושר: '+ex.map(y=>esc(y.name||'')+' '+lph(y.phone)).join(', '):''}</span></span><button class="btn sm sea" data-a="waApprove" data-id="${x.phone}">אישור ושליחת קוד</button><button class="btn sm ghost" data-a="waUnlink" data-id="${x.phone}">דחייה</button></div>`}).join('')}</div></section>`:''}
 ${sus.length?`<section class="card"><header><h3>פעילות חריגה אחרונה</h3></header><div class="list">${sus.map(l=>`<div class="li" style="cursor:default"><span class="b"><span class="t">${esc(WK[l.kind]?WK[l.kind][0]:l.kind)} · דירה ${l.apt??'—'}</span><span class="xs muted">${esc(l.name||'')} <span dir="ltr">${esc(lph(l.phone))}</span> · ${rel(l.ts)}${l.detail?' · '+esc(l.detail):''}</span></span>${l.apt?`<button class="btn sm ghost" data-a="aptAdmin" data-id="${l.apt}">ניהול</button>`:''}</div>`).join('')}</div></section>`:''}`}
A.regAcc=d=>waDo('member_decide',{p_id:d.id,p_ok:true},'אושר — הדייר נכנס');
A.regRej=d=>waDo('member_decide',{p_id:d.id,p_ok:false},'הבקשה נדחתה');
A.regDel=d=>{if(confirm('להסיר את האדם מהדירה? (כדי לנתק אותו לגמרי — איפוס מלא לדירה)'))waDo('member_remove',{p_id:d.id},'הוסר')};
A.regShare=()=>copy(`שלום לדיירי השבטים 10 👋\nפורטל הדיירים של הבניין עלה לאוויר! פותחים בו פניות לוועד, משריינים את חדר הדיירים ומקבלים עדכונים.\n\nנרשמים פעם אחת (דקה):\n${P.siteUrl?P.siteUrl():location.href}\nלוחצים „כניסה ראשונה” וממלאים מספר דירה, שם, טלפון ומספר חניה.\n\nכבר נרשם מישהו מהבית? הוא יקבל בקשה לאשר אתכם.\n\nועד הבית`,'ההודעה הועתקה — הדביקו בקבוצת הבניין');
A.regXls=()=>{const W=S.wa||{};const R=W.roster||{};const M=(W.members||[]);const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 const LV={resident:'אומת מול הספר',owner:'טלפון של בעל הדירה',other:'לא ברשימה',unknown:'דירה חדשה ברשימה'};
 const rows=[['דירה','קומה','סטטוס בספר','שמות בספר','טלפונים בספר','חניה בספר','נרשמו בפורטל','טלפונים בפורטל','חניה שנמסרה','נרשם/ה לאחרונה','אימות','ממתינים לאישור']];
 for(let a=1;a<=174;a++){if(!P.aptOk(a))continue;const r=R[a]||{};const act=M.filter(m=>m.apt===a&&m.status==='active');const pen=M.filter(m=>m.apt===a&&m.status==='pending');
  const last=act.reduce((x,m)=>Math.max(x,m.created||0),0);
  rows.push([a,floorOf(a),r.status||'',r.names||'',(r.phones||[]).join(' / '),r.parking||'',act.map(m=>m.name).join(' / '),act.map(m=>m.phone).join(' / '),[...new Set(act.map(m=>m.parking).filter(Boolean))].join(' / '),last?fDT(last):'',[...new Set(act.map(m=>LV[m.listed]||(m.by==='auto'?'נרשם ראשון':'אושר ידנית')))].join(' / '),pen.map(m=>m.name+' '+m.phone).join(' / ')])}
 const csv='\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n');const d=new Date();
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=`ספר דיירים מעודכן - השבטים 10 - ${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};
const waDo=(fn,args,msg)=>P.adminRpc(fn,args).then(r=>{if(msg)toast(msg);S.wa=null;P.liveWa();return r}).catch(e=>toast(e.message));
A.waNum=()=>waDo('admin_wa_setnum',{p_num:($('#wa-num')||{}).value||''},'מספר הבוט נשמר');
A.waApprove=d=>waDo('admin_wa_approve',{p_phone:d.id},'אושר — הקוד נשלח לדייר בוואטסאפ');
A.waUnlink=d=>{if(!confirm('לנתק את המספר מהדירה? הוא לא יקבל יותר את הקוד דרך הבוט.'))return;waDo('admin_wa_unlink',{p_phone:d.id},'המספר נותק')};
A.waShare=()=>{const bot=S.wa&&S.wa.bot;if(!bot)return;copy(`שלום לדיירי השבטים 10 👋\nלפורטל הדיירים החדש נכנסים עם מספר הדירה וקוד אישי.\nלקבלת הקוד של הדירה שלכם — שלחו הודעה לבוט של ועד הבית:\nhttps://wa.me/${bot}?text=${encodeURIComponent('קוד')}\n\nהבוט ישאל שם, קומה ודירה וישלח את הקוד. הקוד נשלח לטלפון הראשון שמבקש לכל דירה — מספר נוסף לאותה דירה מאושר ע״י הוועד.\n\nועד הבית`,'ההודעה הועתקה — הדביקו בקבוצת הבניין')};
A.aptAdmin=d=>{S.drawer={kind:'aptAdmin',apt:+d.id};S.aptRes=null;if(!S.wa)P.liveWa();render()};
DRAW.aptAdmin=()=>{const apt=S.drawer.apt;const c=(S.codes||[]).find(x=>x.apt===apt)||{};const L=waOf(apt);const log=((S.wa&&S.wa.log)||[]).filter(l=>l.apt===apt).slice(0,10);const lk=waLocked(apt);
 return dhead(`דירה ${apt} · קומה ${floorOf(apt)}`,'קוד, טלפונים מקושרים ואיפוס')+`<div class="db">
 <div class="row"><span class="sp">קוד נוכחי: <b dir="ltr" style="font:600 18px Rubik,monospace;letter-spacing:2px">${esc(c.code||'')}</b></span>${lk?pill('מספר חדש רק באישור ועד','warn'):''}</div>
 ${S.aptRes?`<div class="note">✓ בוצע איפוס. הקוד החדש: <b dir="ltr">${esc(S.aptRes.code)}</b>${S.aptRes.unlinked?` · נותקו ${S.aptRes.unlinked} מספרים`:''}</div>`:''}
 ${(()=>{const r=rosterOf(apt);return r?`<div class="card" style="box-shadow:none;background:var(--panel2)"><h3>בספר הדיירים של הוועד</h3><p class="sm">${esc(r.names||'—')}${r.status?' · '+esc(r.status):''}</p><p class="sm" dir="ltr" style="text-align:right">${esc((r.phones||[]).join(' · ')||'—')}</p>${(r.owner||[]).length?`<p class="xs muted">בעל הדירה: <span dir="ltr">${esc(r.owner.join(' · '))}</span></p>`:''}<p class="xs muted">חניה: ${esc(r.parking||'—')}</p></div>`:'<p class="xs muted">הדירה לא מופיעה בספר הדיירים — הרשמה ראשונה נכנסת מיד.</p>'})()}
 <h3>נרשמו בפורטל</h3><div class="list">${memOf(apt).map(x=>`<div class="li" style="cursor:default"><span class="b"><span class="t">${x.status==='pending'?'⏳ ':'👤 '}${esc(x.name)} · <span dir="ltr">${esc(x.phone)}</span></span><span class="xs muted">חניה: ${esc(x.parking||'—')} · ${x.status==='pending'?'ממתין לאישור':x.by==='list'?'אומת מול ספר הדיירים':x.by==='auto'?'נרשם/ה ראשון/ה':'אושר/ה'} · ${rel(x.created)}</span>${x.listed?`<span style="margin-top:4px">${lstPill(x)}</span>`:''}</span>${x.status==='pending'?`<button class="btn sm sea" data-a="regAcc" data-id="${x.id}">אישור</button>`:''}<button class="btn sm ghost" data-a="regDel" data-id="${x.id}">הסרה</button></div>`).join('')||'<div class="empty">אף אחד עוד לא נרשם</div>'}</div>
 <h3>טלפונים בבוט הוואטסאפ</h3><div class="list">${L.map(x=>`<div class="li" style="cursor:default"><span class="b"><span class="t">${x.status==='pending'?'⏳ ':'📱 '}${esc(x.name||'ללא שם')} · <span dir="ltr">${esc(lph(x.phone))}</span></span><span class="xs muted">${x.status==='pending'?'ממתין לאישור':'מקושר'} · ${rel(x.created)}</span></span>${x.status==='pending'?`<button class="btn sm sea" data-a="waApprove" data-id="${x.phone}">אישור</button>`:''}<button class="btn sm ghost" data-a="waUnlink" data-id="${x.phone}">ניתוק</button></div>`).join('')||'<div class="empty">אין טלפון מקושר</div>'}</div>
 <h3>קישור מספר ידני</h3><p class="xs muted">מכירים את בעלי הדירה? מקשרים את הטלפון שלהם כאן, והם מקבלים את הקוד כשהם כותבים לבוט „קוד”.</p>
 <div class="fgrid"><label class="f">טלפון<input id="ab-ph" dir="ltr" inputmode="tel" placeholder="05X-XXXXXXX"></label><label class="f">שם<input id="ab-nm"></label></div><button class="btn sm" data-a="waBind">קישור לדירה ${apt}</button>
 <div class="card" style="box-shadow:none;border:2px solid var(--coral);margin-top:12px"><h3>איפוס מלא לדירה</h3><p class="sm">לשימוש כשלא ברור מי קיבל את הקוד. נוצר קוד חדש, הקוד הישן מפסיק לעבוד וכל מי שמחובר עם הקוד הישן מתנתק.</p>
 <label class="sw"><input type="checkbox" id="ar-un" checked>למחוק את כל הנרשמים והטלפונים של הדירה</label>
 <label class="sw"><input type="checkbox" id="ar-lk" checked>מעכשיו הרשמה לדירה רק באישור ועד</label>
 <button class="btn" style="background:var(--coral);color:#fff" data-a="aptReset">איפוס מלא</button></div>
 ${lk?`<button class="btn sm ghost" data-a="waUnlock">שחרור: מספר ראשון יקבל קוד אוטומטית</button>`:''}
 ${log.length?`<h3>היסטוריה</h3><div class="list">${log.map(l=>`<div class="li" style="cursor:default"><span class="b"><span class="t">${esc(WK[l.kind]?WK[l.kind][0]:l.kind)}</span><span class="xs muted">${esc(l.name||'')} <span dir="ltr">${esc(lph(l.phone||''))}</span> · ${fDT(l.ts)}${l.detail?' · '+esc(l.detail):''}</span></span></div>`).join('')}</div>`:''}</div>`};
A.waBind=()=>{const apt=S.drawer.apt;const ph=($('#ab-ph')||{}).value||'';waDo('admin_wa_bind',{p_apt:apt,p_phone:ph,p_name:($('#ab-nm')||{}).value||''},'המספר קושר לדירה '+apt)};
A.waUnlock=()=>waDo('admin_wa_unlock',{p_apt:S.drawer.apt},'הנעילה שוחררה');
A.aptReset=()=>{const apt=S.drawer.apt;if(!confirm(`איפוס מלא לדירה ${apt}? הקוד הנוכחי יפסיק לעבוד מיד.`))return;
 P.adminRpc('admin_apt_reset',{p_apt:apt,p_unlink:!!($('#ar-un')||{}).checked,p_lock:!!($('#ar-lk')||{}).checked}).then(r=>{const c=(S.codes||[]).find(x=>x.apt===apt);if(c){c.code=r.code;c.locked=false}S.aptRes=r;toast('הדירה אופסה — קוד חדש: '+r.code);S.wa=null;P.liveWa()}).catch(e=>toast(e.message))};
const codeText=c=>`שלום לדיירי דירה ${c.apt} 👋\nמעכשיו פותחים פניות לוועד הבית, משריינים את חדר הדיירים ומקבלים עדכוני בניין — בפורטל הדיירים של השבטים 10:\n${P.siteUrl()}\n\nכניסה: מספר דירה ${c.apt}\nהקוד האישי שלכם: ${c.code}\n(נא לא להעביר את הקוד לאחרים)\n\nועד הבית`;
A.codeMsg=d=>{const c=S.codes.find(x=>x.apt===+d.id);copy(codeText(c),'ההודעה הועתקה — הדביקו בצ׳אט הפרטי עם הדייר')};
A.codesXls=()=>{if(!confirm('בקובץ יש את הקודים של כל 170 הדירות. מי שמחזיק בו יכול להיכנס בשם כל דירה — שמרו אותו אצל הוועד בלבד ואל תשלחו אותו לקבוצה. להוריד?'))return;
 const base=P.siteUrl?P.siteUrl():location.origin+location.pathname;const q=v=>'"'+String(v).replace(/"/g,'""')+'"';
 const rows=[['דירה','קוד אישי','קישור לכניסה ישירה (אישי!)','הודעה מוכנה לדייר']].concat(S.codes.slice().sort((a,b)=>a.apt-b.apt).map(c=>[c.apt,c.code,base+'#k='+c.apt+'-'+c.code,codeText(c)]));
 const csv='\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='קודי כניסה - השבטים 10.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);toast('הקובץ ירד — נפתח באקסל')};
A.codesAll=()=>copy('דירה\tקומה\tקוד\n'+S.codes.map(c=>c.apt+'\t'+floorOf(c.apt)+'\t'+c.code).join('\n'),'הרשימה הועתקה');
A.codeReset=d=>{if(S.f.cr2!==d.id){S.f.cr2=d.id;toast('לחצו שוב כדי לאשר החלפת קוד');return}S.f.cr2='';P.liveReset(d.id)};

/* ---------- דוחות ---------- */
function report(){const s=stats();const m=new Date().toLocaleDateString('he-IL',{month:'long',year:'numeric'});const c=CATS.map(x=>[x.n,s.c30.filter(t=>t.cat===x.id).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 return `דוח פעילות — השבטים 10, בת ים — ${m}\n\nפניות פתוחות: ${s.open.length} (חורגות מהיעד: ${s.over.length})\nפניות שטופלו ב-30 יום: ${s.c30.length}\nזמן טיפול ממוצע: ${s.avg?dur(s.avg):'—'}\nעמידה ביעדי מענה: ${s.sla}%\nשביעות רצון: ${s.csat?s.csat.toFixed(1):'—'}/5\nפניות שנחסכו מהוועד: ${s.deflect}\n\nנושאים מובילים:\n${c.map(x=>'• '+x[0]+': '+x[1]).join('\n')}`}
const reportsView=()=>{const s=stats();const c=CATS.map(x=>[x,s.T.filter(t=>t.cat===x.id)]);
 return `<div class="pagehead"><div><h1>דוחות</h1><p>סיכום חודשי מוכן לשליחה לדיירים או לאסיפה, וייצוא נתונים.</p></div><div class="row"><button class="btn" data-a="repCopy">${ic('copy',18)}העתקת הדוח</button><button class="btn" data-a="csv">${ic('copy',18)}העתקת כל הפניות</button>${S.live&&S.role==='vaad'?`<button class="btn" data-a="backup">${ic('file',18)}הורדת גיבוי מלא</button>`:''}</div></div>
 <div class="kpis">${kpi(s.c30.length,'טופלו ב-30 יום')}${kpi(s.avg?dur(s.avg):'—','זמן טיפול ממוצע')}${kpi(s.sla+'%','עמידה ביעדים')}${kpi(s.csat?s.csat.toFixed(1):'—','שביעות רצון')}</div>
 <section class="card"><h3>לפי קטגוריה</h3><div class="scroll"><table class="stack"><thead><tr><th>קטגוריה</th><th>סה״כ</th><th>פתוחות</th><th>זמן טיפול ממוצע</th><th>עמידה ביעד</th><th>דירוג</th></tr></thead><tbody>${c.filter(x=>x[1].length).map(([k,L])=>{const cl=L.filter(t=>t.doneAt);const av=cl.length?cl.reduce((a,t)=>a+(t.doneAt-t.created),0)/cl.length:0;const met=cl.length?Math.round(cl.filter(t=>t.doneAt<=due(t)).length/cl.length*100):null;const r=L.filter(t=>t.rating);return `<tr><td><b>${esc(k.n)}</b></td><td>${L.length}</td><td>${L.filter(isOpen).length}</td><td>${av?dur(av):'—'}</td><td>${met===null?'—':pill(met+'%',met>=85?'good':met>=65?'warn':'bad')}</td><td>${r.length?(r.reduce((a,t)=>a+t.rating,0)/r.length).toFixed(1):'—'}</td></tr>`}).join('')}</tbody></table></div></section>
 <section class="card"><h3>תצוגה מקדימה של הדוח</h3><pre style="white-space:pre-wrap;font:inherit;margin:0" class="sm">${esc(report())}</pre></section>`};
VIEWS['v-reports']=reportsView;VIEWS['m-reports']=reportsView;
A.repCopy=()=>copy(report(),'הדוח הועתק');
A.backup=()=>{const o={};for(const c of P.COLS)o[c]=S[c];const b=new Blob([JSON.stringify({portal:'השבטים 10',at:new Date().toISOString(),data:o},null,1)],{type:'application/json'});const u=URL.createObjectURL(b);const l=document.createElement('a');l.href=u;l.download='shvatim10-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('הגיבוי ירד למכשיר — שמרו אותו בדרייב')};
A.csv=()=>{const rows=[['מספר','נפתחה','דירה','קטגוריה','נושא','דחיפות','מטפל','טכנאי','סטטוס','טופלה','דירוג'],...S.tickets.slice().sort((a,b)=>a.no-b.no).map(t=>[t.no,new Date(t.created).toLocaleString('he-IL'),t.apt,catOf(t.cat).n,t.title,URG[t.urg][0],TO[t.to],t.tech||'',ST[t.status][0],t.doneAt?new Date(t.doneAt).toLocaleString('he-IL'):'',t.rating||''])];copy(rows.map(r=>r.join('\t')).join('\n'),'הנתונים הועתקו — הדביקו בגוגל שיטס או באקסל')};

/* ---------- חברת הניהול: לוח בקרה ---------- */
VIEWS['m-dash']=()=>{const s=stats('mgmt');const unas=s.open.filter(t=>!t.tech);const today=S.tickets.filter(t=>t.visit&&sod(t.visit)===sod(now()));const pmSoon=S.pm.filter(p=>p.last&&pmNext(p)<now()+7*D).sort((a,b)=>pmNext(a)-pmNext(b));const pk=S.packages.filter(k=>k.status==='waiting');const vs=S.visitors.filter(v=>sod(v.date)===sod(now()));const urgent=s.open.filter(t=>t.urg==='urgent'||slaInfo(t).over);
 return `<div class="pagehead"><div><h1>${s.open.length} קריאות פתוחות, ${unas.length} בלי טכנאי</h1><p>${s.over.length} חורגות מהיעד · ${today.length} ביקורים היום · ${pmSoon.length} משימות תחזוקה מונעת השבוע</p></div><a class="btn sea" href="#m-orders">${ic('tool',18)}לקריאות השירות</a></div>
 ${P.installCard()}${P.notifyCard(true)}<div class="kpis">${kpi(s.sla+'%','עמידה ביעדי מענה (30 יום)','hl')}${kpi(s.open.length,'פתוחות')}${kpi(s.over.length,'חורגות מהיעד')}${kpi(s.avg?dur(s.avg):'—','זמן טיפול ממוצע')}${kpi(s.csat?s.csat.toFixed(1):'—','דירוג דיירים')}</div>
 <div class="g2"><section class="card"><header><h3>דחוף וחורג מהיעד</h3></header><div class="list">${urgent.map(t=>`<button class="li" data-a="openT" data-id="${t.id}"><span class="ico" style="background:var(--badbg);color:var(--bad)">${ic(catOf(t.cat).ic)}</span><span class="b"><span class="t">${esc(t.title)}</span><span class="xs muted">דירה ${t.apt} · ${esc(t.tech||'לא שובץ')}</span></span>${pill(slaInfo(t).t,slaInfo(t).c)}</button>`).join('')||'<div class="empty">אין קריאות דחופות 👌</div>'}</div></section>
 <section class="card"><header><h3>ממתינות לשיבוץ</h3></header><div class="list">${unas.map(t=>`<button class="li" data-a="openT" data-id="${t.id}"><span class="ico">${ic(catOf(t.cat).ic)}</span><span class="b"><span class="t">${esc(t.title)}</span><span class="xs muted">דירה ${t.apt} · ${rel(t.created)}</span></span>${ic('chevL')}</button>`).join('')||'<div class="empty">הכול משובץ</div>'}</div></section></div>
 <div class="g2">${trendCard()}<section class="card"><header><h3>עומס לפי טכנאי / ספק</h3></header><div class="bars">${S.techs.map(x=>{const n=s.open.filter(t=>t.tech===x).length;return `<div class="bar"><span>${esc(x)}</span><span class="tr"><span class="fl" style="display:block;width:${Math.min(100,n*20)}%"></span></span><b>${n}</b></div>`}).join('')}</div></section></div>
 <div class="g2"><section class="card"><header><h3>תחזוקה מונעת — 7 ימים</h3><a class="btn ghost sm" href="#m-pm">לכל המשימות</a></header><div class="list">${pmSoon.map(p=>`<div class="li" style="cursor:default"><span class="b"><span class="t">${esc(p.task)}</span><span class="xs muted">${esc(p.vendor)}</span></span>${pmPill(p)}</div>`).join('')||'<div class="empty">אין משימות השבוע</div>'}</div></section>
 <section class="card"><header><h3>לובי היום</h3><a class="btn ghost sm" href="#m-lobby">ללובי</a></header><div class="kpis">${kpi(pk.length,'חבילות ממתינות')}${kpi(vs.length,'אורחים צפויים')}${kpi(S.bookings.filter(b=>b.res==='club'&&sod(b.date)===sod(now())&&b.status==='approved').length,'אירועים בחדר הדיירים')}</div></section></div>`};

/* ---------- יומן עבודה ---------- */
VIEWS['m-plan']=()=>{const t0=sod(now());const days=Array.from({length:7},(_,i)=>t0+i*D);const unsch=S.tickets.filter(t=>isOpen(t)&&t.to==='mgmt'&&!t.visit);
 const items=d=>[...S.tickets.filter(t=>t.visit&&sod(t.visit)===d&&isOpen(t)).map(t=>({tm:fT(t.visit),t:t.title,s:'דירה '+t.apt+' · '+(t.tech||''),i:catOf(t.cat).ic,a:'openT',id:t.id})),
  ...S.pm.filter(p=>p.last&&(sod(pmNext(p))===d||(d===t0&&pmNext(p)<t0))).map(p=>({tm:'',t:p.task,s:p.vendor+(pmNext(p)<t0?' · באיחור':''),i:'clock'})),
  ...S.bookings.filter(b=>b.res==='moving'&&sod(b.date)===d&&b.status==='approved').map(b=>({tm:b.slot.split('–')[0],t:'הובלה — ריפוד מעלית שירות',s:'דירה '+b.apt,i:'truck'})),
  ...S.bookings.filter(b=>b.res==='club'&&sod(b.date)===d&&b.status==='approved').map(b=>({tm:'',t:'חדר הדיירים: '+(b.type||'אירוע'),s:'הכנה וניקיון אחרי',i:'users'})),
  ...S.renov.filter(r=>r.status==='approved'&&r.from<=d&&r.to>=d).map(r=>({tm:'',t:'שיפוץ בדירה '+r.apt,s:r.contractor,i:'tool'}))].sort((a,b)=>(a.tm||'99').localeCompare(b.tm||'99'));
 return `<div class="pagehead"><div><h1>יומן עבודה — 7 ימים</h1><p>ביקורים, תחזוקה מונעת, הובלות ואירועים בחדר הדיירים — כל מה שהצוות צריך לדעת.</p></div></div>
 <div class="kan">${days.map(d=>{const it=items(d);return `<div class="col"><h3>${d===t0?'היום':new Date(d).toLocaleDateString('he-IL',{weekday:'long'})}<span class="pill">${fD(d)}</span></h3>${it.map(x=>`<${x.a?'button':'div'} class="tk" ${x.a?`data-a="${x.a}" data-id="${x.id}"`:''}><div class="row">${ic(x.i,16)}${x.tm?`<b>${esc(x.tm)}</b>`:''}</div><span>${esc(x.t)}</span><span class="xs muted">${esc(x.s)}</span></${x.a?'button':'div'}>`).join('')||'<div class="xs muted" style="text-align:center;padding:10px">פנוי</div>'}</div>`}).join('')}</div>
 <section class="card"><header><h3>קריאות ללא מועד ביקור (${unsch.length})</h3></header><div class="list">${unsch.map(t=>`<button class="li" data-a="openT" data-id="${t.id}"><span class="ico">${ic(catOf(t.cat).ic)}</span><span class="b"><span class="t">${esc(t.title)}</span><span class="xs muted">דירה ${t.apt} · ${esc(t.tech||'לא שובץ')}</span></span>${pill(slaInfo(t).t,slaInfo(t).c)}</button>`).join('')||'<div class="empty">לכל הקריאות יש מועד</div>'}</div></section>`};

/* ---------- סבב בניין ---------- */
const ROUND=['תאורת לובי וכניסה','ניקיון מעליות ולובי','דלתות אש סגורות ותקינות','חדרי אשפה פונו','לחץ מים ומשאבות','שער חניון ומחסום','מצלמות אבטחה פעילות','יציאות חירום פנויות','גינה והשקיה','גנרטור — סולר ומצב','חדר הדיירים מסודר ונקי','גג — ניקוז ומעקות'];
VIEWS['m-round']=()=>{const id='r'+P.dkey(now());const r=S.rounds.find(x=>x.id===id)||{id,items:{}};const done=Object.values(r.items).filter(x=>x.ok).length;
 return `<div class="pagehead"><div><h1>סבב בניין יומי</h1><p>${fDW(now())} · ${done} מתוך ${ROUND.length} נבדקו</p></div></div><div class="prog" style="height:12px"><i style="width:${done/ROUND.length*100}%"></i></div>
 <section class="card"><div class="list">${ROUND.map((x,i)=>{const it=r.items[i]||{};return `<label class="li" style="cursor:pointer"><input type="checkbox" data-c="round" data-i="${i}" ${it.ok?'checked':''} style="width:24px;height:24px"><span class="b"><span class="t">${x}</span>${it.ok?`<span class="xs muted">נבדק ב-${fT(it.ts)}</span>`:''}</span>${it.ok?pill('תקין','good'):''}</label>`}).join('')}</div></section>
 <p class="sm muted">נמצאה תקלה בסבב? פתחו קריאה מתוך „קריאות שירות”, או החליפו לתצוגת דייר ופתחו פנייה עם תמונה.</p>`};
C.round=el=>{const id='r'+P.dkey(now());const r=Object.assign({id,items:{}},S.rounds.find(x=>x.id===id)||{});r.items={...r.items,[el.dataset.i]:{ok:el.checked,ts:now()}};save('rounds',r);render()};

/* ---------- לובי (צוות) ---------- */
VIEWS['m-lobby']=()=>{const pk=S.packages.filter(k=>k.status==='waiting').sort((a,b)=>a.ts-b.ts);const vs=S.visitors.filter(v=>v.date>=sod(now())).sort((a,b)=>a.date-b.date);const ins=S.profiles.filter(p=>p.lobby);
 return `<div class="pagehead"><div><h1>לובי וחבילות</h1><p>רישום חבילה שולח התראה לדייר בפורטל. אורחים שנרשמו מראש מופיעים כאן.</p></div></div>
 <section class="card"><h3>רישום חבילה</h3><form data-f="pkg" class="fgrid" style="align-items:end"><label class="f">דירה<input type="number" id="pk-a" name="apt" min="1" max="170" required inputmode="numeric"></label><label class="f">חברת שילוח<select id="pk-c" name="carrier"><option>דואר ישראל</option><option>אמזון</option><option>עלי אקספרס</option><option>UPS</option><option>DHL</option><option>שליח פרטי</option><option>אחר</option></select></label><label class="f">תיאור<input type="text" id="pk-d" name="desc" placeholder="קרטון קטן"></label><label class="f">מיקום<input type="text" id="pk-s" name="shelf" placeholder="מדף A2"></label><button class="btn pri" type="submit">${ic('box',18)}רישום ושליחת התראה</button></form></section>
 <div class="g2"><section class="card"><header><h3>חבילות ממתינות (${pk.length})</h3></header><div class="list">${pk.map(k=>`<div class="li" style="cursor:default"><span class="ico">${ic('box')}</span><span class="b"><span class="t">דירה ${k.apt} · ${esc(k.carrier)}</span><span class="xs muted">${esc(k.desc||'')} · ${esc(k.shelf||'')} · ${rel(k.ts)}</span></span><button class="btn sm sea" data-a="pkDone" data-id="${k.id}">נאספה</button></div>`).join('')||'<div class="empty">אין חבילות ממתינות</div>'}</div></section>
 <section class="card"><header><h3>אורחים צפויים</h3></header><div class="list">${vs.map(v=>`<div class="li" style="cursor:default"><span class="ico">${ic('door')}</span><span class="b"><span class="t">${esc(v.name)} → דירה ${v.apt}</span><span class="xs muted">${esc(v.type)} · ${fD(v.date)} ${esc(v.time||'')}${v.note?' · '+esc(v.note):''}</span></span>${v.status==='arrived'?pill('הגיע','good'):`<button class="btn sm" data-a="visIn" data-id="${v.id}">הגיע</button>`}</div>`).join('')||'<div class="empty">אין אורחים רשומים</div>'}</div></section></div>
 <section class="card"><header><h3>הוראות קבועות מדיירים</h3></header><div class="list">${ins.map(p=>`<div class="li" style="cursor:default"><span class="ico">${ic('flag')}</span><span class="b"><span class="t">דירה ${esc(p.id.slice(1))}</span><span class="sm">${esc(p.lobby)}</span></span></div>`).join('')||'<div class="empty">אין הוראות קבועות</div>'}</div></section>`};
F.pkg=(fd,form)=>{const a=+fd.get('apt');if(!P.aptOk(a)){toast('מספר דירה לא תקין');return}save('packages',{id:uid('k'),apt:a,carrier:fd.get('carrier'),desc:fd.get('desc'),shelf:fd.get('shelf')||'לובי',ts:now(),status:'waiting'});form.reset();toast('נרשם. דירה '+a+' קיבלה התראה בפורטל');render()};
A.pkDone=d=>{const k=S.packages.find(x=>x.id===d.id);k.status='collected';k.collected=now();save('packages',k);render()};
A.visIn=d=>{const v=S.visitors.find(x=>x.id===d.id);v.status='arrived';save('visitors',v);toast('נרשמה הגעה');render()};


/* ---------- העברה מרוכזת לנכסי אריאל בוואטסאפ (בלי ממשק לחברת הניהול) ---------- */
const DEF_MC=[{id:'c1',name:'נכסי אריאל',phone:'052-3604250',role:'',cats:[]},{id:'c2',name:'נכסי אריאל (קו נוסף)',phone:'052-378-1985',role:'',cats:[]}];
const mset=()=>S.settings.find(x=>x.id==='mgmt')||{id:'mgmt',contacts:DEF_MC};
const mcs=()=>{const c=mset().contacts;return c&&c.length?c:DEF_MC};
const waNum=ph=>{let d=String(ph||'').replace(/\D/g,'');if(d.startsWith('0'))d='972'+d.slice(1);return d};
S.mcPick=S.mcPick||{};S.mcSel=S.mcSel||{};
const pickFor=t=>{const L=mcs();return L.find(c=>c.id===S.mcPick[t.id])||L.find(c=>(c.cats||[]).includes(t.cat))||L[0]};
const hrs=h=>{if(h<24)return h+' שעות';const d=Math.round(h/24);return d===1?'יממה':d===2?'יומיים':d+' ימים'};
const suggested=t=>isOpen(t)&&!t.sent&&!t.selfHandle&&(t.to==='mgmt'||catOf(t.cat).to==='mgmt');
const hello=c=>`שלום${c&&c.name&&!/נכסי אריאל/.test(c.name)?' '+c.name.split(' ')[0]:''},`;
function tBlock(t,n){const pr=S.profiles.find(x=>x.id==='a'+t.apt)||{};const plus=t.public?P.plusCount(t)-1:0;
 return `*${n?n+') ':''}#${t.no} · ${catOf(t.cat).n}* · דחיפות: ${URG[t.urg][0]}
${t.title}
📍 דירה ${t.apt} · קומה ${floorOf(t.apt)}${t.loc?' · '+t.loc:''}
${t.desc?'📝 '+t.desc+'\n':''}👤 ${pr.name||'דייר/ת'}${pr.phone?' · '+pr.phone:' · טלפון לא עודכן (לתיאום דרך הוועד)'}${t.access&&t.access.ok?'\n🔑 מאשר/ת כניסה לדירה: '+(t.access.times||'בתיאום'):''}${plus>0?'\n👥 דיווחו על אותה תקלה עוד '+plus+' דירות':''}${t.photo?'\n📷 תמונה מצורפת בנפרד':''}
⏱️ יעד טיפול: תוך ${hrs(Math.round(P.slaHrs(t)))}`}
const oneMsg=(t,c)=>`${hello(c)}
פנייה מדייר בהשבטים 10 להעברה לטיפולכם 🔧

${tBlock(t)}

נשמח לעדכון כאן: כשהפנייה התקבלה, מתי נקבע ביקור וכשטופלה (עם מספר הפנייה #${t.no}).
תודה, ועד הבית`;
const batchMsg=(L,c)=>`${hello(c)}
ריכוז פניות דיירים בהשבטים 10 להעברה לטיפולכם (${L.length}) 🔧

${L.map((t,i)=>tBlock(t,i+1)).join('\n\n— — —\n\n')}

נשמח לעדכון על כל פנייה לפי המספר שלה (#).
תודה, ועד הבית`;
function markSent(L,c){L.forEach(t=>{const first=!t.sent;t.sent={ts:now(),name:c.name,phone:c.phone};t.ackRemind=null;t.to='mgmt';if(['new','triage'].includes(t.status))t.status='assigned';
 if(first)t.msgs=[...t.msgs,{by:'system',text:'הפנייה הועברה לטיפול נכסי אריאל',ts:now()}];t.updated=now();save('tickets',t)})}
function mgmtBox(t){if(S.role!=='vaad'||!isOpen(t))return '';const L=mcs(),c=pickFor(t),sug=suggested(t);
 if(!t.sent&&!sug&&t.to!=='mgmt')return `<div class="row"><button class="btn sm ghost" data-a="mcShow" data-id="${t.id}">${ic('send',16)}העברה לנכסי אריאל</button></div>`;
 const st=t.sent?`הועברה ל${esc(t.sent.name||'נכסי אריאל')} ${rel(t.sent.ts)} · ${t.mgmtAck?'<b style="color:var(--good)">✓ אישרו קבלה '+rel(t.mgmtAck)+'</b>':'<b style="color:var(--warn)">⏳ טרם אישרו קבלה</b>'}`:'<b style="color:var(--coral)">מומלץ להעביר לנכסי אריאל — טרם הועברה</b>';
 return `<div class="card" style="box-shadow:none;border:2px solid ${t.sent?'var(--line)':'var(--coral)'}"><header><h3>${ic('send')} העברה לנכסי אריאל</h3><button class="btn sm ghost" data-a="mcEdit">אנשי קשר</button></header>
 <p class="sm">${st}</p>
 <label class="f">למי לשלוח<select data-c="mcPick" data-id="${t.id}">${L.map(x=>`<option value="${x.id}" ${x.id===c.id?'selected':''}>${esc(x.name)}${x.role?' · '+esc(x.role):''} · ${esc(x.phone)}</option>`).join('')}</select></label>
 <div class="row"><a class="btn ${t.sent?'':'pri'}" data-wa="${t.id}" href="https://wa.me/${waNum(c.phone)}?text=${encodeURIComponent(oneMsg(t,c))}" target="_blank" rel="noopener">${ic('send',18)}${t.sent?'שליחה שוב':'שליחה בוואטסאפ'}</a><button class="btn sm ghost" data-a="mcCopy" data-id="${t.id}">${ic('copy',16)}העתקה</button>${t.photo?`<a class="btn sm ghost" href="${esc(t.photo)}" download="פנייה-${t.no}.jpg">שמירת התמונה</a>`:''}${!t.sent?`<button class="btn sm ghost" data-a="mcSelf" data-id="${t.id}">הוועד מטפל בעצמו</button>`:''}</div>
 ${t.sent?`<div class="row" style="margin-top:6px"><span class="xs muted sp">ענו לכם בוואטסאפ? עדכנו כאן והדייר יקבל הודעה:</span>${t.mgmtAck?'':`<button class="btn sm" data-a="mcAck" data-id="${t.id}">✓ אישרו קבלה</button>`}<button class="btn sm sea" data-a="mcDone" data-id="${t.id}">✓ טופל</button></div><p class="xs muted">מועד ביקור שנקבע — בשדה „מועד ביקור” למטה.</p>`:`<p class="xs muted">נפתח צ׳אט פרטי עם איש הקשר וההודעה מוכנה, עם כל הפרטים שהם צריכים. יש כמה פניות? שלחו אותן יחד מכרטיס „העברה לנכסי אריאל” בלוח הבקרה.</p>`}</div>`}
const _adminTicket=P.adminTicket;
P.adminTicket=t=>{const h=_adminTicket(t),b=mgmtBox(t);if(!b)return h;const i=h.indexOf('<div class="fgrid">');return i<0?h:h.slice(0,i)+b+h.slice(i)};
C.mcPick=el=>{S.mcPick[el.dataset.id]=el.value;render()};
const tk=id=>S.tickets.find(x=>x.id===id);
A.mcShow=d=>{const t=tk(d.id);t.selfHandle=false;t.to='mgmt';save('tickets',t);render()};
A.mcSelf=d=>{const t=tk(d.id);t.selfHandle=true;t.to='vaad';save('tickets',t);toast('סומן: הוועד מטפל בעצמו');render()};
A.mcCopy=d=>{const t=tk(d.id);copy(oneMsg(t,pickFor(t)),'ההודעה הועתקה והפנייה סומנה כמועברת');if(!t.sent){markSent([t],pickFor(t));render()}};
A.mcAck=d=>{const t=tk(d.id);t.mgmtAck=now();if(['new','triage'].includes(t.status))t.status='assigned';t.msgs=[...t.msgs,{by:'system',text:'נכסי אריאל אישרו את קבלת הפנייה',ts:now()}];save('tickets',t);toast('עודכן — הדייר קיבל הודעה');render()};
A.mcDone=d=>{const t=tk(d.id);if(!confirm('לסמן שנכסי אריאל טיפלו בפנייה? הדייר יקבל עדכון ויוכל לאשר או לפתוח מחדש.'))return;t.mgmtAck=t.mgmtAck||now();t.status='done';t.doneAt=now();t.msgs=[...t.msgs,{by:'system',text:'נכסי אריאל טיפלו בפנייה',ts:now()}];save('tickets',t);toast('סומן כמטופל');render()};
document.addEventListener('click',e=>{const a=e.target.closest('[data-wa],[data-wab]');if(!a)return;
 if(a.dataset.wa){const t=tk(a.dataset.wa);if(t)markSent([t],pickFor(t))}
 else{const c=mcs().find(x=>x.id===S.mcBatchTo)||mcs()[0];const L=S.tickets.filter(t=>S.mcSel[t.id]&&isOpen(t));markSent(L,c);S.mcSel={};S.drawer=null;toast('סומנו '+L.length+' פניות כמועברות')}
 setTimeout(render,300)});

// שליחה מרוכזת
C.mcSelT=el=>{S.mcSel[el.dataset.id]=el.checked;render()};
A.mcSelAll=()=>{S.tickets.filter(suggested).forEach(t=>S.mcSel[t.id]=true);render()};
A.mcBatch=()=>{if(!S.tickets.some(t=>S.mcSel[t.id]&&isOpen(t))){toast('סמנו פניות לשליחה');return}S.drawer={kind:'mcbatch'};render()};
C.mcBatchTo=el=>{S.mcBatchTo=el.value;render()};
DRAW.mcbatch=()=>{const L=S.tickets.filter(t=>S.mcSel[t.id]&&isOpen(t)).sort((a,b)=>a.created-b.created);const c=mcs().find(x=>x.id===S.mcBatchTo)||mcs()[0];const msg=batchMsg(L,c);
 return dhead('שליחה מרוכזת לנכסי אריאל',L.length+' פניות בהודעה אחת')+`<div class="db">
 <label class="f">למי לשלוח<select data-c="mcBatchTo">${mcs().map(x=>`<option value="${x.id}" ${x.id===c.id?'selected':''}>${esc(x.name)}${x.role?' · '+esc(x.role):''} · ${esc(x.phone)}</option>`).join('')}</select></label>
 <div class="card" style="box-shadow:none;white-space:pre-line;font-size:13.5px;max-height:46vh;overflow:auto">${esc(msg)}</div>
 <div class="row"><a class="btn pri" data-wab="1" href="https://wa.me/${waNum(c.phone)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${ic('send',18)}שליחה בוואטסאפ</a><button class="btn sm ghost" data-a="mcBatchCopy">${ic('copy',16)}העתקה</button></div>
 ${L.some(t=>t.photo)?`<p class="xs muted">לפניות עם תמונה: ${L.filter(t=>t.photo).map(t=>`<a href="${esc(t.photo)}" download="פנייה-${t.no}.jpg">#${t.no}</a>`).join(' · ')} — שמרו ושלחו בנפרד באותו צ׳אט.</p>`:''}
 <p class="xs muted">אחרי הלחיצה כל הפניות יסומנו „הועברה לנכסי אריאל”, והדיירים יקבלו עדכון.</p></div>`};
A.mcBatchCopy=()=>{const L=S.tickets.filter(t=>S.mcSel[t.id]&&isOpen(t));const c=mcs().find(x=>x.id===S.mcBatchTo)||mcs()[0];copy(batchMsg(L,c),'ההודעה הועתקה');markSent(L,c);S.mcSel={};S.drawer=null;render()};

// מעקב פתוחות אצלם
function followMsg(c){const L=S.tickets.filter(t=>t.to==='mgmt'&&t.sent&&isOpen(t)).sort((a,b)=>a.created-b.created);
 return `${hello(c)}
מעקב פניות פתוחות אצלכם — השבטים 10 (${L.length}):

${L.map(t=>`• #${t.no} ${t.title} · דירה ${t.apt} · פתוחה ${dur(now()-t.created)}${t.visit?' · ביקור '+fD(t.visit):''}${!t.mgmtAck?' · ⏳ טרם אישרתם קבלה':''}${slaInfo(t).over?' · ❗ חורגת מהיעד':''}`).join('\n')||'אין פניות פתוחות 🎉'}

נשמח לעדכון על כל אחת לפי המספר שלה.
תודה, ועד הבית`}
A.mcFollow=()=>{S.drawer={kind:'mcfollow'};render()};
DRAW.mcfollow=()=>dhead('מעקב מול נכסי אריאל','כל מה שפתוח אצלם בהודעה אחת')+`<div class="db"><p class="sm">מומלץ לשלוח פעם בשבוע. ההודעה כוללת כמה זמן כל פנייה פתוחה, מה עוד לא אושר ומה חורג מהיעד.</p>
 ${mcs().map(c=>`<a class="li" href="https://wa.me/${waNum(c.phone)}?text=${encodeURIComponent(followMsg(c))}" target="_blank" rel="noopener"><span class="ico">${ic('send')}</span><span class="b"><span class="t">שליחה ל${esc(c.name)}</span><span class="xs muted" dir="ltr">${esc(c.phone)}</span></span>${ic('chevL')}</a>`).join('')}
 <button class="btn sm ghost" data-a="mcFollowCopy">${ic('copy',16)}העתקת ההודעה</button></div>`;
A.mcFollowCopy=()=>copy(followMsg(mcs()[0]),'ההודעה הועתקה');

// אנשי קשר
A.mcEdit=()=>{S.mcDraft=JSON.parse(JSON.stringify(mcs()));S.drawer={kind:'mcontacts'};render()};
DRAW.mcontacts=()=>{const L=S.mcDraft||mcs();const mcCats=CATS.filter(c=>c.to==='mgmt');return dhead('אנשי קשר בנכסי אריאל','למי מעבירים פניות בוואטסאפ')+`<div class="db"><form data-f="mcontacts" class="list" style="gap:14px">
 ${L.map((c,i)=>`<div class="card" style="box-shadow:none"><div class="fgrid"><label class="f">שם<input name="name${i}" value="${esc(c.name)}" required></label><label class="f">טלפון<input name="phone${i}" value="${esc(c.phone)}" dir="ltr" inputmode="tel" required></label><label class="f">תפקיד<input name="role${i}" value="${esc(c.role||'')}" placeholder="למשל: אחזקה, ניקיון, מנהל אחזקה"></label></div>
 <div class="xs muted" style="margin-top:6px">ברירת מחדל לקטגוריות:</div><div class="chips">${mcCats.map(k=>`<label class="chip"><input type="checkbox" name="cat${i}" value="${k.id}" ${(c.cats||[]).includes(k.id)?'checked':''}> ${esc(k.n)}</label>`).join('')}</div>
 ${L.length>1?`<button type="button" class="btn sm ghost" data-a="mcDel" data-i="${i}">${ic('trash',16)}הסרה</button>`:''}</div>`).join('')}
 <div class="row"><button type="button" class="btn sm" data-a="mcAdd">${ic('plus',16)}איש קשר נוסף</button><span class="sp"></span><button class="btn pri">שמירה</button></div>
 <p class="xs muted">פנייה בקטגוריה שסומנה תוצע אוטומטית לאיש הקשר הזה. אפשר תמיד לבחור אחר לפני השליחה.</p></form></div>`};
const mcRead=()=>{const f=document.querySelector('form[data-f=mcontacts]');if(!f)return;const fd=new FormData(f);S.mcDraft=S.mcDraft.map((c,i)=>({...c,name:fd.get('name'+i)||'',phone:fd.get('phone'+i)||'',role:fd.get('role'+i)||'',cats:fd.getAll('cat'+i)}))};
A.mcAdd=()=>{mcRead();S.mcDraft.push({id:'c'+Date.now().toString(36),name:'',phone:'',role:'',cats:[]});render()};
A.mcDel=d=>{mcRead();S.mcDraft.splice(+d.i,1);render()};
F.mcontacts=()=>{mcRead();const L=S.mcDraft.filter(c=>c.name.trim()&&waNum(c.phone).length>=11);if(!L.length){toast('נא למלא שם וטלפון');return}
 const o={...mset(),id:'mgmt',contacts:L};const i=S.settings.findIndex(x=>x.id==='mgmt');if(i<0)S.settings.push(o);else S.settings[i]=o;save('settings',o);S.drawer=null;toast('אנשי הקשר נשמרו');render()};

// כרטיס בלוח הבקרה של הוועד
P.mgmtCard=()=>{const Q=S.tickets.filter(suggested).sort((a,b)=>a.created-b.created);const O=S.tickets.filter(t=>t.to==='mgmt'&&t.sent&&isOpen(t));const na=O.filter(t=>!t.mgmtAck);const nSel=Q.filter(t=>S.mcSel[t.id]).length;
 return `<section class="card" style="border:2px solid ${Q.length?'var(--coral)':'var(--line)'}"><header><h3>${ic('send')} העברה לנכסי אריאל</h3><div class="row"><button class="btn sm ghost" data-a="mcEdit">אנשי קשר</button><button class="btn sm ghost" data-a="mcFollow">מעקב שבועי</button></div></header>
 <div class="kpis">${kpi(Q.length,'ממתינות להעברה',Q.length?'hl':'')}${kpi(na.length,'הועברו, טרם אישרו קבלה')}${kpi(O.length,'פתוחות אצלם')}</div>
 ${Q.length?`<div class="list">${Q.map(t=>`<label class="li" style="cursor:pointer"><input type="checkbox" data-c="mcSelT" data-id="${t.id}" ${S.mcSel[t.id]?'checked':''} style="width:22px;height:22px;flex:none"><span class="b"><span class="t">#${t.no} ${esc(t.title)}</span><span class="xs muted">${esc(catOf(t.cat).n)} · דירה ${t.apt} · ${rel(t.created)}</span></span>${pill(URG[t.urg][0],URG[t.urg][1])}<button class="btn sm ghost" data-a="openT" data-id="${t.id}">פתיחה</button></label>`).join('')}</div>
 <div class="row"><button class="btn sm ghost" data-a="mcSelAll">סימון הכול</button><span class="sp"></span><button class="btn pri" data-a="mcBatch" ${nSel?'':'disabled'}>${ic('send',18)}שליחה מרוכזת${nSel?' ('+nSel+')':''}</button></div>`:'<div class="empty">אין פניות שממתינות להעברה ✓</div>'}
 ${na.length?`<div class="list" style="margin-top:8px">${na.slice(0,5).map(t=>`<button class="li" data-a="openT" data-id="${t.id}"><span class="b"><span class="t">#${t.no} ${esc(t.title)}</span><span class="xs muted">הועברה ל${esc(t.sent.name||'נכסי אריאל')} ${rel(t.sent.ts)}</span></span>${pill('טרם אישרו','warn')}</button>`).join('')}</div>`:''}</section>`};


/* ---------- פתקים מודפסים לתיבות הדואר: קוד + QR שנכנס בסריקה ---------- */
A.slips=()=>{S.drawer={kind:'slips'};S.slipOpt=S.slipOpt||{mode:'all',from:1,to:174};render()};
DRAW.slips=()=>{const o=S.slipOpt;const n=slipList().length;return dhead('פתקים לתיבות הדואר','קוד אישי + QR לכל דירה')+`<div class="db">
 <p class="sm">מדפיסים פעם אחת ומכניסים לכל תיבת דואר. תיבת הדואר שייכת לדירה — כך הקוד מגיע רק לדיירים שלה, בלי שתצטרכו לטפל בכל דייר.</p>
 <p class="sm">בפתק יש <b>קוד QR</b>: סורקים במצלמה ונכנסים לפורטל אוטומטית, בלי להקליד. מי ששכח את הקוד — סורק שוב את אותו פתק.</p>
 <div class="list">${[['all','כל 170 הדירות'],['range','טווח דירות'],['noprof','רק דירות שעוד לא השלימו פרטים בפורטל']].map(([k,t])=>`<label class="li" style="cursor:pointer"><input type="radio" name="slm" data-c="slipMode" value="${k}" ${o.mode===k?'checked':''}><span class="b"><span class="t">${t}</span></span></label>`).join('')}</div>
 ${o.mode==='range'?`<div class="fgrid"><label class="f">מדירה<input type="number" min="1" max="174" data-c="slipFrom" value="${o.from}"></label><label class="f">עד דירה<input type="number" min="1" max="174" data-c="slipTo" value="${o.to}"></label></div>`:''}
 <button class="btn pri" data-a="slipsGo" ${n?'':'disabled'}>${ic('file',18)}הכנת ${n} פתקים להדפסה (${Math.ceil(n/8)} דפי A4)</button>
 <p class="xs muted">8 פתקים בדף, עם קווי חיתוך. אחרי איפוס קוד לדירה — מדפיסים לה פתק חדש בטווח של דירה אחת.</p></div>`};
C.slipMode=el=>{S.slipOpt.mode=el.value;render()};
C.slipFrom=el=>{S.slipOpt.from=Math.max(1,Math.min(174,+el.value||1));};
C.slipTo=el=>{S.slipOpt.to=Math.max(1,Math.min(174,+el.value||174));};
function slipList(){const o=S.slipOpt||{mode:'all'};let L=(S.codes||[]).slice().sort((a,b)=>a.apt-b.apt);
 if(o.mode==='range'){const a=Math.min(o.from,o.to),b=Math.max(o.from,o.to);L=L.filter(c=>c.apt>=a&&c.apt<=b)}
 if(o.mode==='noprof')L=L.filter(c=>!P.hasProfile(c.apt));return L}
function qrSvg(txt){if(!window.qrcode)return '';const q=qrcode(0,'M');q.addData(txt);q.make();return q.createSvgTag({cellSize:4,margin:0,scalable:true})}
A.slipsGo=()=>{const L=slipList();if(!L.length)return;if(!window.qrcode){toast('רכיב ה-QR עוד נטען, נסו שוב בעוד רגע');return}
 const base=P.siteUrl?P.siteUrl():location.origin+location.pathname;const short=base.replace(/^https?:\/\//,'').replace(/\/$/,'');
 const slip=c=>`<div class="slip"><div class="sh">${P.brandSvg(30,'#0b4f5c')}<div><b>השבטים 10</b><span>פורטל הדיירים · בת ים</span></div></div>
 <div class="sapt">דירה ${c.apt}</div>
 <div class="sbody"><div class="sqr">${qrSvg(base+'#k='+c.apt+'-'+c.code)}<span>סורקים ונכנסים</span></div>
 <ol><li><b>סורקים את הקוד</b> במצלמה של הטלפון — ונכנסים אוטומטית.</li><li>או נכנסים ל-<span dir="ltr">${esc(short)}</span> ומקלידים מספר דירה וקוד:</li></ol></div>
 <div class="scode">הקוד האישי: <b dir="ltr">${esc(c.code)}</b></div>
 <div class="sfoot">📲 בפורטל: התקינו כאפליקציה והפעילו התראות · 🔒 הקוד אישי לדירה — שמרו את הפתק ואל תעבירו אותו</div></div>`;
 const pages=[];for(let i=0;i<L.length;i+=8)pages.push(`<div class="a4pg">${L.slice(i,i+8).map(slip).join('')}</div>`);
 let el=$('#slips');if(!el){el=document.createElement('div');el.id='slips';document.body.appendChild(el)}
 el.innerHTML=`<style>
 #slips{position:fixed;inset:0;z-index:200;overflow:auto;background:#e9eef0;direction:rtl}
 #slips .bar{position:sticky;top:0;z-index:2;display:flex;gap:10px;align-items:center;padding:10px 14px;background:#0b4f5c;color:#fff}
 #slips .bar span{flex:1;font-size:14px}
 #slips .a4pg{width:210mm;height:297mm;margin:12px auto;background:#fff;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,74.25mm);box-shadow:0 2px 10px rgba(0,0,0,.15)}
 #slips .slip{border:1px dashed #9aa9ad;height:74.25mm;box-sizing:border-box;padding:4mm 5mm;display:flex;flex-direction:column;gap:1.4mm;overflow:hidden;color:#142a30;font-family:Rubik,Heebo,Arial,sans-serif}
 #slips .sh{display:flex;align-items:center;gap:2mm;font-size:7.5pt;line-height:1.15}#slips .sh svg{width:7mm;height:7mm}#slips .sh b{display:block;font-size:9.5pt}#slips .sh span{color:#5a6b70}
 #slips .sapt{font-size:17pt;font-weight:800;color:#0b4f5c;line-height:1}
 #slips .sbody{display:flex;gap:4mm;align-items:center}
 #slips .sqr{flex:none;width:24mm;text-align:center;font-size:6.5pt;color:#5a6b70}#slips .sqr svg{width:24mm;height:24mm;display:block}
 #slips ol{margin:0;padding-inline-start:4mm;font-size:8pt;line-height:1.3}#slips li{margin-bottom:.8mm}
 #slips .scode{font-size:10pt;background:#fdeee8;border-radius:2mm;padding:1mm 3mm}#slips .scode b{font-size:14pt;letter-spacing:1.5mm;font-family:Rubik,monospace;color:#e0532a}
 #slips .sfoot{font-size:6.5pt;line-height:1.25;color:#5a6b70;margin-top:auto}
 @media screen and (max-width:820px){#slips .a4pg{zoom:.46}}
 @media print{@page{size:A4;margin:0}html,body{height:auto!important;min-height:0!important;overflow:visible!important;background:#fff!important}body.printing>*:not(#slips){display:none!important}#slips{position:static;overflow:visible;background:#fff}#slips .bar{display:none}#slips .a4pg{margin:0;box-shadow:none;page-break-after:always;break-after:page}}
 </style><div class="bar"><span>${L.length} פתקים · ${pages.length} דפים — בהדפסה: נייר A4, שוליים „ללא”, קנה מידה 100%</span><button class="btn sm" style="background:#fff;color:#0b4f5c" data-a="slipsPrint">הדפסה / שמירה כ-PDF</button><button class="btn sm ghost" style="color:#fff" data-a="slipsClose">סגירה</button></div>${pages.join('')}`;
 document.body.classList.add('printing');S.drawer=null;render()};
A.slipsPrint=()=>window.print();
A.slipsClose=()=>{const el=$('#slips');if(el)el.remove();document.body.classList.remove('printing')};

P.boot();
}
