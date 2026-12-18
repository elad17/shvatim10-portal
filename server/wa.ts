// השבטים 10 — בוט וואטסאפ (WhatsApp Cloud API של מטא). פועל כ-Edge Function בשם wa.
import postgres from 'npm:postgres@3.4.4';
const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { prepare: false, max: 2 });
const TOKEN = Deno.env.get('WA_TOKEN') || '';
const PHONE_ID = Deno.env.get('WA_PHONE_ID') || '';
const APP_SECRET = Deno.env.get('WA_APP_SECRET') || '';
const VER = Deno.env.get('WA_API_VERSION') || 'v25.0';
const db = { q: (text: string, params: unknown[] = []) => sql.unsafe(text, params as any[]) as unknown as Promise<any[]> };

// ---------- תוכן ----------
const CATS: [string, string][] = [['elev','מעליות'],['leak','נזילה ואינסטלציה'],['elec','חשמל ותאורה'],['clean','ניקיון'],['park','חניון ושערים'],['sec','אבטחה, לובי ואינטרקום'],['garden','גינון ושטחים משותפים'],['noise','מטרדים ושכנים'],['idea','הצעה לשיפור'],['other','אחר / שאלה לוועד']];
const ST: Record<string, string> = { new: 'חדשה', triage: 'בבדיקה', assigned: 'הועברה לטיפול', progress: 'בטיפול', waiting: 'ממתינה', done: 'טופלה ✅', closed: 'נסגרה' };
const URG: Record<string, string> = { normal: 'רגילה', high: 'דחופה', urgent: 'חירום' };
type Out = Record<string, unknown>;
const T = (body: string): Out => ({ type: 'text', text: { body, preview_url: true } });
const B = (body: string, btns: [string, string][]): Out => ({ type: 'interactive', interactive: { type: 'button', body: { text: body }, action: { buttons: btns.slice(0, 3).map(([id, title]) => ({ type: 'reply', reply: { id, title: title.slice(0, 20) } })) } } });
const L = (body: string, button: string, rows: [string, string, string?][], section = 'אפשרויות'): Out => ({ type: 'interactive', interactive: { type: 'list', body: { text: body }, action: { button: button.slice(0, 20), sections: [{ title: section.slice(0, 24), rows: rows.slice(0, 10).map(([id, title, d]) => ({ id, title: title.slice(0, 24), ...(d ? { description: d.slice(0, 72) } : {}) })) }] } } });
const norm = (s: string) => s.replace(/[\u0591-\u05C7]/g, '').replace(/[^\u05D0-\u05EA0-9a-z ]/gi, ' ').toLowerCase().split(/\s+/).filter(Boolean)
  .map(w => w.length > 3 ? w.replace(/^(וה|שה|וב|ול|ומ|ה|ו|ב|ל|מ|ש|כ)/, '') : w).filter(w => w.length >= 2);
const local = (p: string) => p.startsWith('972') ? '0' + p.slice(3) : p;
const STOP = new Set(['את','של','על','עם','זה','מה','איך','למי','יש','אני','לא','אם','או','גם','כל','רק','כי','אפשר','צריך','פונים','עושים','שלי','לי']);

async function menu(me: any, cfg: any): Promise<Out[]> {
  if (me.apt && me.status === 'active') return [L(`שלום${me.name ? ' ' + String(me.name).split(' ')[0] : ''} 👋 כאן הבוט של ועד הבית — השבטים 10 (דירה ${me.apt}).\nבמה אפשר לעזור?`, 'תפריט', [
    ['code', 'קוד הכניסה שלי', 'שליחה חוזרת של הקוד האישי לפורטל'],
    ['tnew', 'פתיחת פנייה', 'תקלה, מטרד או שאלה לוועד הבית'],
    ['tmine', 'הפניות שלי', 'מה קורה עם הפניות של הדירה'],
    ['club', 'חדר הדיירים', 'תאריכים פנויים ומחיר'],
    ['faq', 'שאלות נפוצות', 'תשובות מהירות'],
    ['portal', 'קישור לפורטל', cfg.portal_url]], 'השבטים 10')];
  if (me.apt && me.status === 'pending') return [T(`הבקשה לקוד של דירה ${me.apt} ממתינה לאישור ועד הבית ⏳\nתקבלו את הקוד כאן מיד אחרי האישור.`), B('בינתיים:', [['faq', 'שאלות נפוצות'], ['portal', 'קישור לפורטל']])];
  return [B('שלום 👋 כאן הבוט של ועד הבית — השבטים 10, בת ים.\nכאן מקבלים את הקוד האישי לפורטל הדיירים, ועונים על שאלות.', [['claim', 'קבלת קוד כניסה'], ['faq', 'שאלות נפוצות'], ['portal', 'קישור לפורטל']])];
}

export async function handle(dbx: { q: (t: string, p?: unknown[]) => Promise<any[]> }, phone: string, msg: { text?: string; id?: string }): Promise<{ to: string; body: Out }[]> {
  const out: { to: string; body: Out }[] = [];
  const say = (...b: Out[]) => b.forEach(x => out.push({ to: phone, body: x }));
  const cfg = (await dbx.q('select portal_url, bot_number from wa_config where id = 1'))[0] || { portal_url: '' };
  const me = (await dbx.q('select public.wa_me($1) r', [phone]))[0].r || {};
  const st = (await dbx.q("select step, data, updated_at < now() - interval '30 minutes' as old from wa_state where phone = $1", [phone]))[0] || { step: null, data: {}, old: false };
  const setState = (step: string | null, data: unknown = {}) => dbx.q('insert into wa_state(phone,step,data,updated_at) values ($1,$2,$3::jsonb,now()) on conflict (phone) do update set step=excluded.step, data=excluded.data, updated_at=now()', [phone, step, JSON.stringify(data)]);
  const text = (msg.text || '').trim(); const id = msg.id || '';
  const words = norm(text);
  const active = me.apt && me.status === 'active';
  const stale = !!st.old;
  let step: string | null = stale ? null : st.step; const data: any = st.data || {};

  // פקודות כלליות
  if (/^(תפריט|menu|התחלה|ביטול|0)$/i.test(text) || id === 'menu' || id === 'cancel') { await setState(null); say(...await menu(me, cfg)); return out; }
  if (!step && !id && /(שלום|היי|הי|hello|hi|בוקר טוב|ערב טוב)/i.test(text) && text.length < 25) { say(...await menu(me, cfg)); return out; }
  let act = id;
  if (!step && !act) {
    if (/(שכחתי|קוד|סיסמ)/.test(text)) act = active ? 'code' : 'claim';
    else if (/(פני[יה]ה|תקלה|לפתוח)/.test(text) && active && text.length < 30) act = 'tnew';
    else if (/(חדר ה?דיירים|שריון|לשריין)/.test(text)) act = 'club';
  }

  // ----- קבלת קוד: שם מלא, קומה, דירה, אישור -----
  if (act === 'claim') {
    if (active) { const r = (await dbx.q('select public.wa_code($1) r', [phone]))[0].r; say(T(r.text), B('עוד משהו?', [['menu', 'תפריט']])); return out; }
    if (me.status === 'pending') { say(...await menu(me, cfg)); return out; }
    await setState('c_name'); say(T('נשלח לכם את הקוד האישי של הדירה 🔑\nמה השם המלא שלכם? (שם פרטי ומשפחה)')); return out;
  }
  if (step === 'c_name' && !id) {
    if (text.length < 2 || text.length > 60) { say(T('נא לכתוב שם מלא (שם פרטי ומשפחה)')); return out; }
    await setState('c_floor', { name: text }); say(T(`תודה ${text.split(' ')[0]}! באיזו קומה אתם גרים? (מספר בלבד)`)); return out;
  }
  if (step === 'c_floor' && !id) {
    const f = parseInt(text.replace(/\D/g, ''), 10);
    if (!(f >= 0 && f <= 40)) { say(T('נא לכתוב את מספר הקומה בספרות, למשל 6')); return out; }
    await setState('c_apt', { ...data, floor: f }); say(T('ומה מספר הדירה? (1–174)')); return out;
  }
  if (step === 'c_apt' && !id) {
    const a = parseInt(text.replace(/\D/g, ''), 10);
    if (!(a >= 1 && a <= 174)) { say(T('מספר הדירה צריך להיות בין 1 ל-174. נסו שוב:')); return out; }
    const d2 = { ...data, apt: a }; await setState('c_confirm', d2);
    say(B(`לוודא שהפרטים נכונים:\n👤 ${d2.name}\n🏢 קומה ${d2.floor} · דירה ${a}\n📱 ${local(phone)}\n\nהקוד יישלח למספר הזה, והמספר יקושר לדירה ${a}.`, [['c_ok', 'כן, לשלוח קוד'], ['claim', 'תיקון']]));
    return out;
  }
  if (act === 'c_ok' && step === 'c_confirm') {
    const r = (await dbx.q('select public.wa_claim($1,$2,$3,$4) r', [phone, data.name, data.floor, data.apt]))[0].r;
    await setState(null);
    if (r.r === 'sent') { say(T(r.text), B('מה עוד?', [['menu', 'תפריט']])); return out; }
    if (r.r === 'conflict') {
      say(T(`דירה ${data.apt} כבר מקושרת למספר טלפון אחר.\nשלחנו בקשה לוועד הבית לאשר את המספר שלכם — הקוד יישלח לכאן מיד אחרי האישור ⏳\n\nאם זו טעות במספר הדירה, כתבו „תפריט” ונסו שוב.`));
      const lp = local(phone); const masked = lp.slice(0, 3) + '-•••-' + lp.slice(-4);
      for (const o of (r.notify || [])) out.push({ to: o, body: T(`🔔 הודעה מהבוט של ועד הבית: התקבלה בקשה לקוד של דירה ${data.apt} ממספר אחר (${masked}, בשם ${data.name}).\nאם זה מישהו מהבית — אין צורך לעשות דבר. אם לא מוכר לכם — פנו לוועד הבית.`) });
      return out;
    }
    if (r.r === 'review') { say(T(`הבקשה לקוד של דירה ${data.apt} הועברה לאישור ועד הבית ⏳\nהקוד יישלח לכאן מיד אחרי האישור.`)); return out; }
    if (r.r === 'other_apt') { say(T(`המספר הזה כבר מקושר לדירה ${r.apt}. אם עברתם דירה או שנפלה טעות — פנו לוועד הבית והם יעדכנו.`)); return out; }
    if (r.r === 'pending') { say(...await menu({ ...me, apt: data.apt, status: 'pending' }, cfg)); return out; }
    if (r.r === 'rate') { say(T('היו יותר מדי ניסיונות מהמספר הזה היום. נסו שוב מחר, או פנו לוועד הבית.')); return out; }
    say(T('משהו השתבש. נסו שוב בעוד רגע או כתבו „תפריט”.')); return out;
  }

  // ----- שכחתי קוד -----
  if (act === 'code') {
    if (!active) { await setState('c_name'); say(T('עוד לא קישרנו את המספר הזה לדירה. מה השם המלא שלכם?')); return out; }
    const r = (await dbx.q('select public.wa_code($1) r', [phone]))[0].r; say(T(r.text), B('מה עוד?', [['menu', 'תפריט']])); return out;
  }

  // ----- פתיחת פנייה -----
  if (act === 'tnew') {
    if (!active) { say(T('כדי לפתוח פנייה בוואטסאפ צריך קודם לקשר את המספר לדירה.'), B('לקשר עכשיו?', [['claim', 'קבלת קוד כניסה'], ['menu', 'תפריט']])); return out; }
    await setState('t_cat'); say(L('בחרו את סוג הפנייה:\n🚨 במקרה חירום (אש, לכודים במעלית, הצפה) — התקשרו מיד: כבאות 102 · מד״א 101 · משטרה 100', 'סוג הפנייה', CATS.map(([k, n]) => [`cat:${k}`, n]), 'קטגוריות')); return out;
  }
  if (act.startsWith('cat:') && step === 't_cat') {
    const cat = act.slice(4); await setState('t_title', { cat });
    say(T(`${(CATS.find(c => c[0] === cat) || ['', ''])[1]} ✓\nכתבו במשפט אחד מה הבעיה (למשל: נזילה מהתקרה באמבטיה)`)); return out;
  }
  if (step === 't_title' && !id) {
    if (text.length < 3) { say(T('נא לכתוב משפט קצר שמתאר את הבעיה')); return out; }
    await setState('t_desc', { ...data, title: text.slice(0, 120) });
    say(B('יש עוד פרטים? איפה בדיוק, ממתי, האם זה חוזר על עצמו… (כתבו בהודעה, או דלגו)', [['skip', 'דלג']])); return out;
  }
  if (step === 't_desc' && (id === 'skip' || (!id && text))) {
    await setState('t_urg', { ...data, desc: id === 'skip' ? '' : text.slice(0, 2000) });
    say(B('כמה דחוף?', [['u:normal', 'רגיל'], ['u:high', 'דחוף'], ['u:urgent', 'חירום / סכנה']])); return out;
  }
  if (act.startsWith('u:') && step === 't_urg') {
    const d2 = { ...data, urg: act.slice(2) }; await setState('t_confirm', d2);
    say(B(`לשלוח לוועד הבית?\n📂 ${(CATS.find(c => c[0] === d2.cat) || ['', ''])[1]} · ${URG[d2.urg]}\n📝 ${d2.title}${d2.desc ? '\n' + d2.desc : ''}`, [['t_ok', 'שליחה'], ['cancel', 'ביטול']])); return out;
  }
  if (act === 't_ok' && step === 't_confirm') {
    const r = (await dbx.q('select public.wa_ticket($1,$2,$3,$4,$5) r', [phone, data.cat, data.title, data.desc || '', data.urg]))[0].r;
    await setState(null);
    if (r.r === 'ok') { say(T(`✅ פנייה #${r.no} נפתחה ונשלחה לוועד הבית.\nאפשר לעקוב, להוסיף תמונה ולקבל עדכונים בפורטל:\n${cfg.portal_url}#mine${data.urg === 'urgent' ? '\n\n🚨 אם יש סכנה מיידית — התקשרו גם לכבאות 102 / מד״א 101.' : ''}`), B('מה עוד?', [['menu', 'תפריט'], ['tmine', 'הפניות שלי']])); return out; }
    if (r.r === 'rate') { say(T('נפתחו כבר 5 פניות היום מהמספר הזה. להמשך — דרך הפורטל או פנו לוועד הבית.')); return out; }
    say(T('לא הצלחנו לפתוח את הפנייה. נסו שוב או פתחו בפורטל.')); return out;
  }

  // ----- הפניות שלי -----
  if (act === 'tmine') {
    if (!active) { say(...await menu(me, cfg)); return out; }
    const r = (await dbx.q('select public.wa_tickets($1) r', [phone]))[0].r;
    const lst = (r.list || []) as any[];
    say(T(lst.length ? `הפניות של דירה ${me.apt}:\n\n` + lst.map(t => `• #${t.no} ${t.title}\n   ${ST[t.status] || t.status}${t.visit ? ' · ביקור ' + new Date(t.visit).toLocaleDateString('he-IL', { timeZone: 'Asia/Jerusalem', day: '2-digit', month: '2-digit' }) : ''}${t.last ? '\n   💬 ' + String(t.last).slice(0, 90) : ''}`).join('\n\n') + `\n\nלפרטים ולהתכתבות: ${cfg.portal_url}#mine` : 'אין עדיין פניות לדירה. רוצים לפתוח אחת?'), B('מה עוד?', lst.length ? [['menu', 'תפריט'], ['tnew', 'פנייה חדשה']] : [['tnew', 'פתיחת פנייה'], ['menu', 'תפריט']]));
    return out;
  }

  // ----- חדר הדיירים -----
  if (act === 'club') {
    const r = (await dbx.q('select public.wa_free_dates($1) r', [phone]))[0].r;
    say(T(`🎉 חדר הדיירים — תאריכים פנויים בשבועות הקרובים:\n${(r.dates || []).join(' · ') || 'אין תאריכים פנויים בתקופה הקרובה'}\n\n💰 דמי שימוש ${r.fee} ₪ · פיקדון ${r.deposit} ₪\n📏 שריון 7 ימים עד 6 חודשים מראש, שריון אחד לכל קומה בסבב.${r.floor != null ? (r.floorUsed ? `\n⚠️ קומה ${r.floor} כבר שריינה בסבב הנוכחי.` : `\n✓ קומה ${r.floor} עוד לא שריינה בסבב הנוכחי.`) : ''}\n\nלשריון ולנוהל המלא — בפורטל:\n${cfg.portal_url}#book`), B('מה עוד?', [['menu', 'תפריט']]));
    return out;
  }

  // ----- שאלות נפוצות -----
  const faq = async () => ((await dbx.q('select public.wa_faq() r'))[0].r || []) as any[];
  if (act === 'faq') {
    const F = await faq();
    if (!F.length) { say(T(`אין עדיין שאלות נפוצות. אפשר לשאול כאן בכתב, או לפנות לוועד דרך הפורטל: ${cfg.portal_url}`)); return out; }
    say(L('על מה השאלה? (אפשר גם פשוט לכתוב את השאלה)', 'שאלות נפוצות', F.slice(0, 10).map(f => [`f:${f.id}`, f.q.length > 24 ? f.q.slice(0, 23) + '…' : f.q, f.q.length > 24 ? f.q.slice(0, 72) : undefined] as [string, string, string?]), 'שאלות')); return out;
  }
  if (act.startsWith('f:')) {
    const f = (await faq()).find(x => x.id === act.slice(2));
    if (f) { say(T(`❓ ${f.q}\n\n${f.a}`), B('עזר?', [['menu', 'תפריט'], ['faq', 'שאלה אחרת']])); return out; }
  }
  if (act === 'portal') { say(T(`פורטל הדיירים של השבטים 10:\n${cfg.portal_url}\n\nכניסה עם מספר הדירה והקוד האישי.${active ? '' : ' עוד אין לכם קוד? כתבו „קוד”.'}`)); return out; }

  // ----- טקסט חופשי: חיפוש בשאלות הנפוצות -----
  if (!step && text) {
    const F = await faq(); const qw = words.filter(w => !STOP.has(w));
    let best: any = null, bs = 0;
    for (const f of F) { const fw = new Set(norm(f.q + ' ' + f.a)); const s = qw.reduce((n, w) => n + (fw.has(w) ? (norm(f.q).includes(w) ? 2 : 1) : 0), 0); if (s > bs) { bs = s; best = f; } }
    if (best && bs >= 2) { say(T(`❓ ${best.q}\n\n${best.a}`), B('זה מה שחיפשתם?', [['menu', 'תפריט'], active ? ['tnew', 'פתיחת פנייה'] : ['faq', 'שאלות נפוצות']])); return out; }
    say(T('לא בטוח שהבנתי 🙂 אפשר לבחור מהתפריט:')); say(...await menu(me, cfg)); return out;
  }
  // לחיצה על כפתור ישן / שלב לא צפוי
  await setState(null); say(...await menu(me, cfg)); return out;
}

// ---------- מטא ----------
async function send(to: string, body: Out) {
  const r = await fetch(`https://graph.facebook.com/${VER}/${PHONE_ID}/messages`, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to, ...body }) });
  if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 300));
}
async function sigOk(raw: string, header: string | null) {
  if (!APP_SECRET) return true;
  if (!header || !header.startsWith('sha256=')) return false;
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(APP_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(raw)));
  const hex = [...mac].map(b => b.toString(16).padStart(2, '0')).join('');
  const got = header.slice(7); if (got.length !== hex.length) return false;
  let d = 0; for (let i = 0; i < hex.length; i++) d |= hex.charCodeAt(i) ^ got.charCodeAt(i); return d === 0;
}
async function flush() {
  const items = await db.q('update wa_outbox set sent_at = now() where id in (select id from wa_outbox where sent_at is null order by id limit 20 for update skip locked) returning *');
  for (const it of items) { try { await send(it.phone, it.body); } catch (e) { await db.q('update wa_outbox set err = $2 where id = $1', [it.id, String(e)]); await db.q("insert into wa_log(phone,kind,detail) values ($1,'send_fail',$2)", [it.phone, String(e).slice(0, 300)]); } }
  return items.length;
}

Deno.serve(async (req) => {
  const u = new URL(req.url);
  try {
    if (req.method === 'GET' && u.searchParams.get('hub.mode') === 'subscribe') {
      const vt = (await db.q('select verify_token from wa_config where id = 1'))[0]?.verify_token;
      return u.searchParams.get('hub.verify_token') === vt ? new Response(u.searchParams.get('hub.challenge') || '') : new Response('forbidden', { status: 403 });
    }
    if (u.searchParams.has('flush')) return Response.json({ ok: true, sent: await flush() });
    if (req.method !== 'POST') return new Response('ok');
    const raw = await req.text();
    if (!(await sigOk(raw, req.headers.get('x-hub-signature-256')))) return new Response('bad signature', { status: 401 });
    const body = JSON.parse(raw || '{}');
    for (const e of body.entry || []) for (const c of e.changes || []) for (const m of (c.value?.messages || [])) {
      const fresh = await db.q('insert into wa_seen(id) values ($1) on conflict do nothing returning id', [m.id]);
      if (!fresh.length) continue;
      const msg = m.type === 'text' ? { text: m.text?.body } : m.type === 'interactive' ? { id: m.interactive?.button_reply?.id || m.interactive?.list_reply?.id } : m.type === 'button' ? { text: m.button?.text } : { text: '' };
      let outs: { to: string; body: Out }[];
      if (!msg.text && !msg.id) outs = [{ to: m.from, body: T('אני יודע לקרוא רק הודעות כתובות 🙂 כתבו „תפריט”. תמונות לפנייה מצרפים בפורטל.') }];
      else outs = await handle(db, m.from, msg);
      for (const o of outs) { try { await send(o.to, o.body); } catch (err) { await db.q("insert into wa_log(phone,kind,detail) values ($1,'send_fail',$2)", [o.to, String(err).slice(0, 300)]); } }
    }
    await db.q("delete from wa_seen where ts < now() - interval '3 days'");
    return new Response('ok');
  } catch (e) {
    console.error(e);
    return new Response('ok'); // מחזירים 200 כדי שמטא לא ישלחו שוב ושוב
  }
});
