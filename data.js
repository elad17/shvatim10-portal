/* נתוני דוגמה למגדל השבטים 10, בת ים — כל השמות, המספרים והמועדים כאן הם לדוגמה ויש לעדכן אותם */
(function(){
const H=36e5,D=24*H;
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

const CATS=[
 {id:'elev',n:'מעליות',ic:'elevator',sla:4,to:'mgmt'},
 {id:'leak',n:'נזילה ואינסטלציה',ic:'drop',sla:8,to:'mgmt'},
 {id:'elec',n:'חשמל ותאורה',ic:'bolt',sla:24,to:'mgmt'},
 {id:'clean',n:'ניקיון',ic:'spark',sla:24,to:'mgmt'},
 {id:'park',n:'חניון ושערים',ic:'car',sla:12,to:'mgmt'},
 {id:'sec',n:'אבטחה, לובי ואינטרקום',ic:'shield',sla:12,to:'mgmt'},
 {id:'garden',n:'גינון ושטחים משותפים',ic:'leaf',sla:72,to:'mgmt'},
 {id:'noise',n:'מטרדים ושכנים',ic:'speaker',sla:48,to:'vaad'},
 {id:'idea',n:'הצעה לשיפור',ic:'bulb',sla:168,to:'vaad'},
 {id:'other',n:'אחר / שאלה לוועד',ic:'dots',sla:72,to:'vaad'}
];
const TPL={
 elev:['המעלית לא מגיעה לקומה','דלת המעלית נסגרת לאט מדי','רעש חריג במעלית 3','כפתור קומה במעלית לא מגיב'],
 leak:['נזילה מהתקרה בחדר הרחצה','רטיבות בקיר חדר המדרגות','לחץ מים נמוך בדירה','סתימה בניקוז המרפסת'],
 elec:['נורה שרופה במסדרון','תאורת חדר המדרגות לא נדלקת','מפסק בלובי קופץ','תאורת חוץ דולקת ביום'],
 clean:['לכלוך במעלית השירות','חדר האשפה בקומה מלא','כתם גדול בשטיח הלובי','ריח לא נעים בחניון'],
 park:['שער החניון לא נפתח בשלט','רכב זר חונה בחניה שלי','תאורה חסרה בחניון ‎-2','מחסום החניון נתקע'],
 sec:['דלת הכניסה לא ננעלת','האינטרקום לא מצלצל בדירה','מצלמה בלובי לא פעילה','קוד דלת הלובי לא עובד'],
 garden:['ממטרה דולפת בגינה','ענפים מסתירים את פנס השביל','צמחייה יבשה בכניסה'],
 noise:['רעש מדירה שכנה בשעות הלילה','עבודות שיפוץ בשעות אסורות','ריח עשן סיגריות במסדרון'],
 idea:['להוסיף מתקן לאופניים בחניון','להציב ספסל ליד הכניסה','להאריך את שעות חדר הכושר'],
 other:['בקשה לעותק תקנון הבית','שאלה על הוספת שלט לחניון','איך מעדכנים פרטי שוכר חדש']
};

function make(){
 const now=Date.now(), r=rng(1170);
 const pick=a=>a[Math.floor(r()*a.length)];
 const floorOf=a=>Math.ceil(a/6);
 // דיירים
 const residents=[];
 for(let a=1;a<=170;a++){
  residents.push({apt:a,floor:floorOf(a),name:'',phone:'',type:'',size:'',cars:0});
 }
 const R=a=>residents[a-1];
 const techs=['טכנאי נכסי אריאל','אב הבית','ספק מעליות','ספק אינסטלציה','ספק חשמל'];
 const tickets=[];let no=1000;
 const sys=(text,ts)=>({by:'system',text,ts});
 // פניות היסטוריות
 for(let i=0;i<46;i++){
  const c=pick(CATS),age=r()*30*D,created=now-age,apt=1+Math.floor(r()*170);
  let status,urg=r()<.1?'urgent':r()<.25?'high':r()<.8?'normal':'low';
  const ageD=age/D;
  if(ageD>6) status=r()<.85?'closed':'done';
  else if(ageD>3) status=pick(['done','closed','progress','waiting']);
  else status=pick(['new','triage','assigned','progress','progress','waiting','done']);
  const slaH=c.sla*(urg==='urgent'?.5:urg==='low'?1.5:1);
  const t={id:'t'+(++no),no,apt,name:'',cat:c.id,loc:pick(['בדירה','המסדרון בקומה','לובי','מעליות','חניון','חדר אשפה','גינה']),urg,title:pick(TPL[c.id]),desc:'פרטים נוספים נמסרו בעת פתיחת הפנייה.',status,to:c.to,tech:c.to==='mgmt'&&status!=='new'?pick(techs):'',created,updated:created+Math.min(age,r()*48*H),public:false,plusBase:0,msgs:[sys('הפנייה נפתחה',created)]};
  if(['done','closed'].includes(status)){
   const took=Math.min(age*0.9,slaH*H*(r()<.82?r()*.95:1+r()*1.6));
   t.doneAt=created+took;t.updated=t.doneAt;
   t.msgs.push({by:t.to,text:'הטיפול הסתיים. תודה על הסבלנות!',ts:t.doneAt});
   if(status==='closed'&&r()<.8)t.rating=r()<.6?5:r()<.6?4:3;
  } else if(status!=='new'){
   t.msgs.push({by:t.to,text:'קיבלנו את הפנייה ואנחנו מטפלים בה.',ts:created+H*(1+r()*3)});
  }
  tickets.push(t);
 }
 // פניות של הדירה המדגימה (84)
 tickets.push({id:'t1101',no:1101,apt:84,name:'',cat:'leak',loc:'בדירה',urg:'high',title:'רטיבות בתקרת חדר הרחצה',desc:'כתם רטיבות שהולך וגדל בתקרה, כנראה מהדירה שמעל או מצנרת משותפת.',status:'progress',to:'mgmt',tech:'ספק אינסטלציה',created:now-2*D-3*H,updated:now-5*H,visit:now+14*H,public:false,plusBase:0,
  msgs:[sys('הפנייה נפתחה',now-2*D-3*H),{by:'vaad',text:'היי דנה, העברנו לחברת הניהול. נעדכן בהקדם.',ts:now-2*D-H},{by:'mgmt',text:'אינסטלטור יגיע מחר בין 09:00 ל-11:00 לבדיקה מהדירה שמעל. נא לוודא גישה לחדר הרחצה.',ts:now-5*H},{by:'mgmt',internal:true,text:'לתאם גם עם דירה 89 (קומה מעל).',ts:now-5*H}],access:{ok:true,times:'א׳–ה׳ 09:00–13:00'}});
 tickets.push({id:'t1102',no:1102,apt:84,name:'',cat:'elec',loc:'המסדרון בקומה',urg:'normal',title:'תאורה במסדרון קומה 14 לא עובדת',desc:'שתי נורות ליד המעלית כבויות.',status:'done',to:'mgmt',tech:'אב הבית',created:now-5*D,updated:now-3*D,doneAt:now-3*D,public:false,plusBase:0,
  msgs:[sys('הפנייה נפתחה',now-5*D),{by:'mgmt',text:'הנורות הוחלפו. נשמח לדעת שהכול תקין.',ts:now-3*D}]});
 tickets.push({id:'t1103',no:1103,apt:84,name:'',cat:'park',loc:'חניון',urg:'low',title:'בקשה לשלט חניון נוסף',desc:'רכב שני במשפחה.',status:'closed',to:'mgmt',tech:'אב הבית',created:now-21*D,updated:now-19*D,doneAt:now-19*D,rating:5,public:false,plusBase:0,msgs:[sys('הפנייה נפתחה',now-21*D),{by:'mgmt',text:'השלט מוכן לאיסוף בלובי.',ts:now-19*D}]});
 // תקלות ידועות (מפורסמות לכל הבניין)
 tickets.push({id:'t1104',no:1104,apt:121,name:'',cat:'elev',loc:'מעליות',urg:'urgent',title:'מעלית מס׳ 2 מושבתת — טכנאי בדרך',desc:'המעלית נעצרה בין קומות 11 ל-12 ונוטרלה. אין לכודים.',status:'progress',to:'mgmt',tech:'ספק מעליות',created:now-3*H,updated:now-40*60e3,public:true,publicNote:'הטכנאי צפוי להגיע עד 14:00. בינתיים נא להשתמש במעליות האחרות.',plusBase:11,msgs:[sys('הפנייה נפתחה',now-3*H),{by:'mgmt',text:'ספק המעליות עודכן ובדרך — נכסי אריאל.',ts:now-2*H}]});
 tickets.push({id:'t1105',no:1105,apt:12,name:'',cat:'elec',loc:'חניון',urg:'normal',title:'תאורה חלקית בחניון ‎-2',desc:'כמחצית מהגופים בחלק הצפוני כבויים.',status:'assigned',to:'mgmt',tech:'ספק חשמל',created:now-26*H,updated:now-20*H,public:true,publicNote:'חשמלאי מתוכנן ליום חמישי בבוקר.',plusBase:6,msgs:[sys('הפנייה נפתחה',now-26*H)]});
 tickets.push({id:'t1106',no:1106,apt:57,name:'',cat:'noise',loc:'המסדרון בקומה',urg:'normal',title:'עבודות שיפוץ בשעות המנוחה',desc:'קידוחים בקומה 12 בין 14:00 ל-16:00.',status:'new',to:'vaad',tech:'',created:now-50*60e3,updated:now-50*60e3,public:false,plusBase:0,msgs:[sys('הפנייה נפתחה',now-50*60e3)]});
 tickets.push({id:'t1107',no:1107,apt:140,name:'',cat:'sec',loc:'לובי',urg:'high',title:'דלת הלובי הראשית נשארת פתוחה',desc:'המגנט לא מחזיק, הדלת לא ננעלת בלילה.',status:'triage',to:'mgmt',tech:'',created:now-6*H,updated:now-5*H,public:false,plusBase:0,msgs:[sys('הפנייה נפתחה',now-6*H)]});

 const ann=[
  {id:'a1',cat:'תחזוקה',title:'הפסקת מים מתוכננת — יום ראשון 08:00–11:00',body:'בשל החלפת משאבת המים הראשית תהיה הפסקת מים בכל הבניין ביום ראשון בין 08:00 ל-11:00. מומלץ להצטייד במים מראש. מעליות פועלות כרגיל.',pin:true,ack:true,ackBase:96,ts:now-20*H,by:'vaad',target:'כל הבניין',tag:'water'},
  {id:'a2',cat:'בטיחות',title:'תרגיל פינוי ובדיקת מערכות כיבוי אש',body:'ביום שלישי הבא בין 10:00 ל-12:00 תיערך בדיקה תקופתית למערכות גילוי האש והמתזים. ייתכנו צפצופים קצרים. אין צורך להתפנות.',pin:false,ack:true,ackBase:71,ts:now-2*D,by:'mgmt',target:'כל הבניין'},
  {id:'a3',cat:'תחזוקה',title:'ריסוס הדברה בחדרי המדרגות ובחניון',body:'ביום רביעי יבוצע ריסוס הדברה שגרתי בחדרי המדרגות, חדרי האשפה והחניון. נא להימנע מכניסת חיות מחמד לאזורים אלו במשך 3 שעות.',pin:false,ack:false,ts:now-4*D,by:'mgmt',target:'כל הבניין'},
  {id:'a4',cat:'קהילה',title:'ערב היכרות שכנים בגג המשותף',body:'מזמינים את כל הדיירים לערב היכרות קליל עם כיבוד. נשמח לראות גם את הדיירים החדשים!',pin:false,ack:false,ts:now-5*D,by:'vaad',target:'כל הבניין'},
  {id:'a5',cat:'כללי',title:'נוהל חדר הדיירים החדש',body:'מהיום משריינים את חדר הדיירים רק דרך הפורטל: בוחרים תאריך פנוי בלוח, ממלאים פרטים, והוועד מאשר. השימוש כרוך בדמי שימוש ופיקדון שמשולמים ישירות לנכסי אריאל. הנוהל המלא נמצא בעמוד „חדר הדיירים”.',pin:false,ack:true,ackBase:38,ts:now-9*H,by:'vaad',target:'כל הבניין',tag:'club'},
  {id:'a6',cat:'תחזוקה',title:'ניקוי חלונות חזית — קומות 20–34',body:'מערכת סנפלינג תפעל בחזית המזרחית ביום חמישי. מומלץ לסגור חלונות ותריסים.',pin:false,ack:false,ts:now-11*D,by:'mgmt',target:'קומות 20–34'}
 ];
 const day=d=>{const x=new Date();x.setHours(0,0,0,0);x.setDate(x.getDate()+d);return x.getTime()};
 const events=[
  {id:'e1',title:'ערב היכרות שכנים',date:day(9)+19.5*H,place:'חדר הדיירים',desc:'כיבוד קל, מוזיקה והיכרות. מתאים למשפחות.',rsvpBase:34},
  {id:'e2',title:'אסיפת דיירים כללית',date:day(23)+20*H,place:'חדר הדיירים',desc:'על סדר היום: תקציב שנתי, עמדות טעינה לרכב חשמלי, חידוש חוזה ניקיון.',rsvpBase:41},
  {id:'e3',title:'סדנת מחזור ופינוי פסולת',date:day(14)+18*H,place:'הלובי',desc:'נציג העירייה יסביר על הפרדת פסולת בבניין.',rsvpBase:12}
 ];
 const polls=[
  {id:'p1',q:'התקנת עמדות טעינה לרכב חשמלי בחניון',desc:'הצעה להתקין 6 עמדות טעינה בקומה ‎-1. העלות תחולק רק בין המשתמשים.',opts:[{t:'בעד',base:58},{t:'נגד',base:14},{t:'נמנע/ת',base:9}],ends:day(10),closed:false},
  {id:'p2',q:'שעת סיום אירועים בחדר הדיירים',desc:'עד איזו שעה יתאפשרו אירועים בחדר הדיירים בימי חול?',opts:[{t:'עד 23:00',base:37},{t:'עד 22:00',base:29}],ends:day(5),closed:false},
  {id:'p3',q:'גוון הצבע ללובי המחודש',desc:'ההצבעה הסתיימה. הביצוע מתוכנן לחודש הבא.',opts:[{t:'חול בהיר',base:61},{t:'אפור אבן',base:44},{t:'לבן חם',base:23}],ends:day(-6),closed:true}
 ];
 const resources=[
  {id:'club',n:'חדר הדיירים',ic:'users',desc:'שריון ליום אחד. כל קומה יכולה לשריין פעם אחת בכל סבב. השריון נשלח לאישור הוועד ומאושר סופית לאחר תשלום דמי השימוש והפיקדון לנכסי אריאל.',slots:['כל היום'],cap:1,approve:true,mode:'day'}
 ];
 const bookings=[];

 // (בגרסה הציבורית אין נתוני דיירים — כל השריונים נטענים מהשרת אחרי כניסה)

 const visitors=[
  {id:'v1',apt:84,name:'טכנאי מזגנים — קור טק',type:'טכנאי',date:day(1),time:'10:00–12:00',note:'להכניס לדירה, המפתח אצל השכנה בדירה 85',status:'expected',ts:now-4*H},
  {id:'v2',apt:44,name:'משפחת ברק (הורים)',type:'אורחים',date:day(0),time:'18:00',note:'',status:'expected',ts:now-6*H},
  {id:'v3',apt:118,name:'הובלות המרכז',type:'הובלה',date:day(0),time:'09:00–12:00',note:'',status:'arrived',ts:now-D}
 ];
 const packages=[
  {id:'k1',apt:84,carrier:'דואר ישראל',desc:'חבילה בינונית',shelf:'מדף B3',ts:now-5*H,status:'waiting'},
  {id:'k2',apt:12,carrier:'שליח עלי אקספרס',desc:'מעטפה',shelf:'מדף A1',ts:now-26*H,status:'waiting'},
  {id:'k3',apt:131,carrier:'UPS',desc:'קרטון גדול',shelf:'מחסן לובי',ts:now-2*H,status:'waiting'},
  {id:'k4',apt:84,carrier:'אמזון',desc:'מעטפה מרופדת',shelf:'מדף B1',ts:now-4*D,status:'collected'}
 ];
 const posts=[
  {id:'c1',apt:63,type:'מסירה',title:'עגלת תינוק במצב מצוין',body:'למסירה בחינם, אפשר לאסוף מהלובי בתיאום.',ts:now-7*H,replies:[{apt:91,text:'אשמח! אפשר מחר בערב?',ts:now-5*H}]},
  {id:'c2',apt:120,type:'המלצה',title:'מתקין מזגנים מעולה',body:'עבד אצלנו בשבוע שעבר, מקצועי ומחיר הוגן. הטלפון אצלי בפרטי.',ts:now-D,replies:[]},
  {id:'c3',apt:18,type:'שאלה',title:'מישהו יודע מתי מגיע פינוי גזם?',body:'יש לנו ענפים מהמרפסת.',ts:now-2*D,replies:[{apt:5,text:'לפי מה שראיתי בלוח, בימי שלישי.',ts:now-2*D+3*H}]},
  {id:'c4',apt:77,type:'מכירה',title:'שולחן אוכל מעץ + 6 כיסאות',body:'במצב טוב מאוד, 900 ₪. תמונות בפרטי.',ts:now-3*D,replies:[]},
  {id:'c5',apt:150,type:'קבוצה',title:'הליכת בוקר על הטיילת',body:'יוצאים כל יום שישי ב-07:00 מהלובי. כולם מוזמנים!',ts:now-6*D,replies:[{apt:84,text:'מצטרפת השבוע 🙂',ts:now-5*D}]}
 ];
 const docs=[
  {id:'d1',cat:'תקנון ונהלים',name:'תקנון הבית המשותף',date:now-400*D},
  {id:'d2',cat:'תקנון ונהלים',name:'נוהל שיפוצים ועבודות בדירות',date:now-120*D},
  {id:'d3',cat:'תקנון ונהלים',name:'נוהל חדר הדיירים',date:now-9*H,rules:true},
  {id:'d4',cat:'פרוטוקולים',name:'פרוטוקול אסיפה כללית — שנתית',date:now-70*D},
  {id:'d5',cat:'פרוטוקולים',name:'סיכום ישיבת ועד — חודש שעבר',date:now-25*D},
  {id:'d6',cat:'ביטוח ובטיחות',name:'פוליסת ביטוח מבנה ורכוש משותף',date:now-160*D},
  {id:'d7',cat:'ביטוח ובטיחות',name:'אישור בודק מוסמך למעליות',date:now-50*D},
  {id:'d8',cat:'ביטוח ובטיחות',name:'אישור תקינות מערכות כיבוי אש',date:now-90*D},
  {id:'d9',cat:'חוזים',name:'חוזה חברת הניהול (תקציר לדיירים)',date:now-300*D},
  {id:'d10',cat:'מדריכים',name:'מדריך לדייר החדש',date:now-200*D}
 ];
 const faq=[
  {id:'f1',cat:'elev',q:'המעלית לא מגיעה — מה עושים?',a:'בדקו בדף הבית אם יש תקלה ידועה. אם מישהו לכוד במעלית — לחצו על לחצן החירום במעלית והתקשרו מיד לכבאות (102) ולנכסי אריאל (052-360-4250). בשאר המקרים פתחו פנייה בקטגוריית מעליות.'},
  {id:'f2',cat:'leak',q:'יש נזילה מהתקרה — למי פונים?',a:'נזילה מצנרת משותפת או מהגג — באחריות נכסי אריאל, פתחו פנייה דחופה. נזילה מדירה שכנה — מומלץ לפנות קודם לשכן, ובמקביל לפתוח פנייה כדי שנתעד. במקרה של הצפה — סגרו את ברז המים הראשי והתקשרו לנכסי אריאל (052-360-4250).'},
  {id:'f3',cat:'park',q:'איך מקבלים שלט נוסף לחניון?',a:'פתחו פנייה בקטגוריית חניון ושערים עם מספר הרכב. השלט מוכן לאיסוף בלובי תוך כ-3 ימי עבודה.'},
  {id:'f4',cat:'noise',q:'מה הן שעות המנוחה בבניין?',a:'לפי תקנון הבית (לדוגמה): 14:00–16:00 ו-23:00–07:00 בימי חול, ובסופי שבוע ובחגים כל היום מלבד 10:00–13:00. עבודות רועשות מותרות רק בימים א׳–ה׳ 08:00–14:00 ו-16:00–19:00.'},
  {id:'f5',cat:'other',q:'איך משריינים את חדר הדיירים?',a:'בעמוד „חדר הדיירים” בוחרים תאריך פנוי בלוח, ממלאים שם, קומה, דירה, נייד, סוג אירוע ושעות ושולחים. הוועד מאשר תוך 72 שעות, והשריון סופי אחרי תשלום דמי השימוש והפיקדון לנכסי אריאל. כל קומה משריינת פעם אחת בכל סבב.'},
  {id:'f6',cat:'sec',q:'האינטרקום לא מצלצל אצלי — מה בודקים?',a:'ודאו שהשפופרת מחוברת ושהמצב השקט כבוי. אם התקלה רק אצלכם — זו כנראה יחידת הקצה בדירה (באחריות הדייר). אם שכנים מדווחים על אותה בעיה — פתחו פנייה.'},
  {id:'f7',cat:'clean',q:'מתי מנקים את הבניין?',a:'ניקיון יומי של הלובי והמעליות בבוקר, ניקיון קומות פעמיים בשבוע (א׳, ד׳), ושטיפת חניון פעם בחודש. לוח מלא בעמוד ״מידע ואנשי קשר״.'},
  {id:'f8',cat:'other',q:'איך מקבלים חבילה שנמסרה ללובי?',a:'כשחבילה נרשמת בלובי תקבלו הודעה בפורטל עם מספר המדף. אפשר לאסוף בשעות פעילות הלובי, או לרשום מראש מי יאסוף במקומכם.'},
  {id:'f9',cat:'garden',q:'מתי פינוי גזם ופסולת גושית?',a:'פינוי גזם — בימי שלישי. פסולת גושית מתאמים מול המוקד העירוני (106). אין להשאיר פסולת בחדרי המדרגות.'},
  {id:'f10',cat:'elec',q:'הפסקת חשמל רק בדירה שלי — מה עושים?',a:'בדקו את לוח החשמל בדירה (ממסר פחת). אם הכול תקין ויש הפסקה גם אצל שכנים — פנו לחברת החשמל ופתחו פנייה כדי שנעקוב.'},
  {id:'f11',cat:'other',q:'אני משפץ/ת — מה צריך לעשות?',a:'יש להגיש בקשת שיפוץ דרך ״פנייה חדשה ← אחר״ או ישירות לוועד, כולל מועדים ופרטי קבלן. השיפוץ כפוף לנוהל השיפוצים שבמסמכים.'},
  {id:'f12',cat:'idea',q:'יש לי רעיון לשיפור הבניין',a:'מעולה! פתחו פנייה בקטגוריית ״הצעה לשיפור״. הצעות פופולריות עולות להצבעה בפורטל.'}
 ];
 const vendors=[
  {id:'s1',name:'מעליות הים בע״מ',field:'מעליות',phone:'03-555-0101',end:now+140*D,rating:4.3,sla:4},
  {id:'s2',name:'ניקיון ברק',field:'ניקיון',phone:'03-555-0102',end:now+25*D,rating:3.6,sla:24},
  {id:'s3',name:'גן ירוק',field:'גינון',phone:'03-555-0103',end:now+210*D,rating:4.1,sla:72},
  {id:'s4',name:'אינסטלציה ב.י',field:'אינסטלציה',phone:'03-555-0104',end:now+300*D,rating:4.6,sla:8},
  {id:'s5',name:'חשמל ישיר',field:'חשמל',phone:'03-555-0105',end:now+95*D,rating:4.0,sla:24},
  {id:'s6',name:'אש-טק מערכות כיבוי',field:'כיבוי אש',phone:'03-555-0106',end:now+55*D,rating:4.4,sla:24},
  {id:'s7',name:'מדבירי השרון',field:'הדברה',phone:'03-555-0107',end:now+180*D,rating:4.2,sla:72},
  {id:'s8',name:'שערים ומחסומים פלוס',field:'חניון ושערים',phone:'03-555-0108',end:now-6*D,rating:3.2,sla:12}
 ];
 const pm=[
  {id:'m1',task:'טיפול חודשי במעליות',freq:30,last:now-24*D,vendor:'מעליות הים בע״מ',legal:false},
  {id:'m2',task:'בדיקת בודק מוסמך למעליות',freq:182,last:now-170*D,vendor:'בודק מוסמך',legal:true},
  {id:'m3',task:'הפעלת גנרטור בעומס',freq:30,last:now-33*D,vendor:'אב הבית',legal:false},
  {id:'m4',task:'בדיקת מערכות כיבוי ומתזים',freq:91,last:now-80*D,vendor:'אש-טק מערכות כיבוי',legal:true},
  {id:'m5',task:'בדיקת מערכת גילוי עשן',freq:182,last:now-60*D,vendor:'אש-טק מערכות כיבוי',legal:true},
  {id:'m6',task:'ניקוי וחיטוי מאגרי מים',freq:365,last:now-340*D,vendor:'אינסטלציה ב.י',legal:true},
  {id:'m7',task:'ריסוס הדברה',freq:91,last:now-88*D,vendor:'מדבירי השרון',legal:false},
  {id:'m8',task:'שירות משאבות מים',freq:91,last:now-40*D,vendor:'אינסטלציה ב.י',legal:false},
  {id:'m9',task:'בדיקת הארקות ולוחות חשמל',freq:365,last:now-200*D,vendor:'חשמל ישיר',legal:true},
  {id:'m10',task:'חידוש ביטוח מבנה',freq:365,last:now-352*D,vendor:'סוכן הביטוח',legal:false}
 ];
 const renov=[
  {id:'r1',apt:96,desc:'החלפת ריצוף ושיפוץ מטבח',from:day(8),to:day(30),contractor:'א.ש שיפוצים',status:'pending',ts:now-D},
  {id:'r2',apt:23,desc:'סגירת מרפסת שירות',from:day(3),to:day(5),contractor:'אלומיניום הדר',status:'pending',ts:now-2*D}
 ];
 const meet=[
  {id:'g1',title:'ישיבת ועד חודשית',date:day(-12),notes:'סוכם להוציא מכרז לחברת ניקיון, לבחון עמדות טעינה ולגבש נוהל לחדר הדיירים כולל דמי שימוש.',actions:[{t:'לקבל 3 הצעות מחיר לניקיון',owner:'ועד הבית',done:false},{t:'לפרסם סקר עמדות טעינה',owner:'ועד הבית',done:true},{t:'לפרסם נוהל חדר דיירים בפורטל',owner:'ועד הבית',done:true}]},
  {id:'g2',title:'פגישה עם נכסי אריאל — סקירה רבעונית',date:day(5),notes:'',actions:[{t:'להכין דוח עמידה ביעדי מענה לרבעון',owner:'נכסי אריאל',done:false}]}
 ];
 const marks=[];
 const rounds=[];
 return {settings:[{id:'club',floorRule:true,round:1,fee:150,deposit:500}],residents,techs,tickets,ann,events,polls,resources,bookings,visitors,packages,posts,docs,faq,vendors,pm,renov,meet,marks,rounds,profiles:[],replies:[],deflectBase:47};
}
window.SEED={make,CATS,H,D};
})();
