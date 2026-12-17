// השבטים 10 — שליחת התראות לטלפון (Web Push). המפתחות נוצרים כאן בפעם הראשונה ונשמרים במסד הנתונים.
import postgres from 'npm:postgres@3.4.4';
const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { prepare: false, max: 2 });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Content-Type': 'application/json' };
const enc = new TextEncoder();
const b64u = (b: ArrayBuffer | Uint8Array) => { const a = b instanceof Uint8Array ? b : new Uint8Array(b); let s = ''; for (const c of a) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const ub64u = (s: string) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); s += '='.repeat((4 - s.length % 4) % 4); return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number) { const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8)); }
let KEYS: { priv: CryptoKey; pub: string } | null = null;
async function keys() {
if (KEYS) return KEYS;
let rows = await sql`select priv, pub from push_keys where id = 1`;
if (!rows.length) {
const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
const raw = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
await sql`insert into push_keys (id, priv, pub) values (1, ${sql.json(jwk)}, ${b64u(raw)}) on conflict (id) do nothing`;
rows = await sql`select priv, pub from push_keys where id = 1`;
}
const priv = await crypto.subtle.importKey('jwk', rows[0].priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
KEYS = { priv, pub: rows[0].pub };
return KEYS;
}
async function vapid(endpoint: string) {
const k = await keys();
const aud = new URL(endpoint).origin;
const h = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
const p = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:vaad@shvatim10.org' })));
const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k.priv, enc.encode(h + '.' + p));
return 'vapid t=' + h + '.' + p + '.' + b64u(sig) + ', k=' + k.pub;
}
async function encrypt(sub: any, text: string) {
const ua = ub64u(sub.keys.p256dh), auth = ub64u(sub.keys.auth);
const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']) as CryptoKeyPair;
const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256));
const ikm = await hkdf(auth, shared, cat(enc.encode('WebPush: info\0'), ua, asPub), 32);
const salt = crypto.getRandomValues(new Uint8Array(16));
const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(enc.encode(text), new Uint8Array([2]))));
return cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([65]), asPub, ct);
}
async function send(sub: any, payload: unknown) {
const body = await encrypt(sub, JSON.stringify(payload));
const r = await fetch(sub.endpoint, { method: 'POST', headers: { Authorization: await vapid(sub.endpoint), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' }, body });
return r.status;
}
Deno.serve(async (req) => {
if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
try {
const k = await keys();
if (new URL(req.url).searchParams.has('key')) return new Response(JSON.stringify({ key: k.pub }), { headers: CORS });
const items = await sql`update push_queue set taken = now() where id in (select id from push_queue where taken is null order by id limit 50 for update skip locked) returning *`;
let sent = 0;
for (const it of items) {
const t: string = it.target;
let subs: any[] = [];
if (t.startsWith('apt:')) subs = await sql`select endpoint, sub from push_subs where role = 'tenant' and apt = ${Number(t.slice(4))}`;
else if (t.startsWith('role:')) subs = await sql`select endpoint, sub from push_subs where role = ${t.slice(5)}`;
else if (t.startsWith('acct:')) subs = await sql`select endpoint, sub from push_subs where account = ${t.slice(5)}`;
else if (t === 'tenants') subs = await sql`select endpoint, sub from push_subs where role = 'tenant'`;
for (const s of subs) {
try {
const code = await send(s.sub, { title: it.title, body: it.body, url: it.url, tag: 'q' + it.id });
if (code === 404 || code === 410) await sql`delete from push_subs where endpoint = ${s.endpoint}`;
else if (code < 300) sent++;
} catch (_) { /* מכשיר אחד שנכשל לא עוצר את השאר */ }
}
}
await sql`delete from push_queue where taken is not null and taken < now() - interval '1 day'`;
return new Response(JSON.stringify({ ok: true, items: items.length, sent }), { headers: CORS });
} catch (e) {
return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500, headers: CORS });
}
});
