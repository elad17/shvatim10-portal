-- ===== התראות לטלפון (Web Push) — פורטל השבטים 10 =====
create extension if not exists pg_net;

create table if not exists public.push_subs(
endpoint text primary key,
account text not null,
role text not null,
apt int,
sub jsonb not null,
created_at timestamptz not null default now()
);
create table if not exists public.push_queue(
id bigserial primary key,
target text not null,
title text,
body text,
url text,
created_at timestamptz not null default now(),
taken timestamptz
);
create table if not exists public.push_keys(
id int primary key,
priv jsonb not null,
pub text not null,
created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
alter table public.push_queue enable row level security;
alter table public.push_keys enable row level security;
revoke all on public.push_subs, public.push_queue, public.push_keys from public;
do $$ begin
if exists (select 1 from pg_roles where rolname='anon') then
execute 'revoke all on public.push_subs, public.push_queue, public.push_keys from anon';
end if;
if exists (select 1 from pg_roles where rolname='authenticated') then
execute 'revoke all on public.push_subs, public.push_queue, public.push_keys from authenticated';
end if;
end $$;

-- קריאה לפונקציית השליחה (רצה אחרי שהשמירה הסתיימה)
create or replace function public._push_kick() returns void language plpgsql security definer set search_path = public as $$
begin
perform net.http_post(url := 'https://fobivpwfjscclniqqkja.supabase.co/functions/v1/push', body := '{}'::jsonb);
exception when others then null;
end $$;

-- מי מקבל התראה על מה
create or replace function public._notify() returns trigger language plpgsql security definer set search_path = public as $$
declare
o jsonb := case when tg_op = 'UPDATE' then old.data end;
d jsonb := new.data;
n int; i int; m jsonb; q int := 0; apt text; no text; ttl text; dt text;
st jsonb := '{"new":"חדשה","triage":"בבדיקה","assigned":"הועברה לטיפול","progress":"בטיפול","waiting":"ממתינה לפרטים","done":"טופלה ✅","closed":"נסגרה"}';
begin
if new.deleted then return null; end if;
apt := d->>'apt'; no := coalesce(d->>'no',''); ttl := coalesce(d->>'title','');
if new.col = 'tickets' then
if o is null then
insert into push_queue(target,title,body,url) values ('role:vaad','פנייה חדשה #'||no, ttl||' · דירה '||coalesce(apt,''),'#v-tickets'); q := q+1;
if d->>'to' = 'mgmt' then insert into push_queue(target,title,body,url) values ('role:mgmt','פנייה חדשה #'||no, ttl||' · דירה '||coalesce(apt,''),'#m-orders'); end if;
else
n := coalesce(jsonb_array_length(o->'msgs'),0);
for i in n .. coalesce(jsonb_array_length(d->'msgs'),0)-1 loop
m := d->'msgs'->i;
if m->>'by' in ('vaad','mgmt') and not coalesce((m->>'internal')::boolean,false) and apt is not null then
insert into push_queue(target,title,body,url) values ('apt:'||apt, 'תשובה בפנייה #'||no||' — '||case when m->>'by'='vaad' then 'ועד הבית' else 'נכסי אריאל' end, left(m->>'text',160), '#mine'); q := q+1;
elsif m->>'by' = 'tenant' then
insert into push_queue(target,title,body,url) values ('role:'||coalesce(d->>'to','vaad'), 'הודעה מדירה '||coalesce(apt,'')||' · פנייה #'||no, left(m->>'text',160), case when d->>'to'='mgmt' then '#m-orders' else '#v-tickets' end); q := q+1;
end if;
end loop;
if (d->>'status') is distinct from (o->>'status') and d->>'status' in ('assigned','progress','waiting','done') and apt is not null then
insert into push_queue(target,title,body,url) values ('apt:'||apt, 'עדכון בפנייה #'||no, (st->>(d->>'status'))||' — '||ttl, '#mine'); q := q+1;
end if;
if d->>'to' = 'mgmt' and (o->>'to') is distinct from 'mgmt' then
insert into push_queue(target,title,body,url) values ('role:mgmt','הועברה אליכם פנייה #'||no, ttl||' · דירה '||coalesce(apt,''),'#m-orders'); q := q+1;
end if;
if (d->'quote'->>'status') = 'pending' and (o->'quote'->>'status') is distinct from 'pending' then
insert into push_queue(target,title,body,url) values ('role:vaad','הצעת מחיר מחכה לאישור', coalesce(d->'quote'->>'amount','')||' ₪ · פנייה #'||no, '#v-approve'); q := q+1;
end if;
if (d->>'public') = 'true' and (o->>'public') is distinct from 'true' then
insert into push_queue(target,title,body,url) values ('tenants','תקלה ידועה בבניין ⚠️', ttl||coalesce(' — '||(d->>'publicNote'),''), '#home'); q := q+1;
end if;
end if;
elsif new.col = 'bookings' and d->>'res' = 'club' then
dt := to_char(to_timestamp((d->>'date')::bigint/1000) at time zone 'Asia/Jerusalem','DD.MM.YY');
if o is null and d->>'status' = 'pending' then
insert into push_queue(target,title,body,url) values ('role:vaad','בקשת שריון לחדר הדיירים', dt||' · '||coalesce(d->>'type','')||' · דירה '||coalesce(apt,''), '#v-approve'); q := q+1;
elsif o is not null and (o->>'status') = 'pending' and d->>'status' in ('approved','rejected') and coalesce(apt,'') ~ '^[1-9][0-9]*$' then
insert into push_queue(target,title,body,url) values ('apt:'||apt, case when d->>'status'='approved' then 'השריון לחדר הדיירים אושר ✅' else 'השריון לחדר הדיירים נדחה' end, 'תאריך: '||dt||case when d->>'status'='approved' then ' · נא לשלם לנכסי אריאל לפחות 3 ימים לפני' else ' · לפרטים פנו לוועד' end, '#book'); q := q+1;
end if;
elsif new.col = 'ann' and o is null then
insert into push_queue(target,title,body,url) values ('tenants','📢 '||ttl, left(coalesce(d->>'body',''),160), '#news'); q := q+1;
elsif new.col = 'packages' and o is null and apt is not null then
insert into push_queue(target,title,body,url) values ('apt:'||apt,'חבילה מחכה לך בלובי 📦', coalesce(d->>'carrier','')||' · '||coalesce(d->>'shelf',''), '#lobby'); q := q+1;
elsif new.col = 'events' and o is null then
insert into push_queue(target,title,body,url) values ('tenants','אירוע חדש בבניין 🎉', ttl||' · '||coalesce(d->>'place',''), '#polls'); q := q+1;
end if;
if q > 0 then perform _push_kick(); end if;
return null;
exception when others then return null;
end $$;

drop trigger if exists docs_notify on public.docs;
create trigger docs_notify after insert or update on public.docs for each row execute function public._notify();

-- הרשמה / ביטול / בדיקה (מהדפדפן, עם אסימון הכניסה)
create or replace function public.push_subscribe(p_token text, p_sub jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if coalesce(p_sub->>'endpoint','') !~ '^https://' or p_sub->'keys'->>'p256dh' is null or p_sub->'keys'->>'auth' is null then return _err('הרשמה לא תקינה'); end if;
insert into push_subs(endpoint,account,role,apt,sub) values (p_sub->>'endpoint', s.account, s.role, s.apt, p_sub)
on conflict (endpoint) do update set account = excluded.account, role = excluded.role, apt = excluded.apt, sub = excluded.sub, created_at = now();
return jsonb_build_object('ok',true);
end $$;

create or replace function public.push_unsubscribe(p_token text, p_endpoint text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
delete from push_subs where endpoint = p_endpoint and account = s.account;
return jsonb_build_object('ok',true);
end $$;

create or replace function public.push_test(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if not exists (select 1 from push_subs where account = s.account) then return _err('המכשיר עוד לא רשום להתראות'); end if;
insert into push_queue(target,title,body,url) values ('acct:'||s.account,'בדיקת התראות ✅','מעולה! מעכשיו תקבלו כאן עדכונים מהבניין.','#home');
perform _push_kick();
return jsonb_build_object('ok',true);
end $$;

revoke all on function public.push_subscribe(text,jsonb), public.push_unsubscribe(text,text), public.push_test(text), public._push_kick() from public;
do $$ begin
if exists (select 1 from pg_roles where rolname='anon') then
execute 'grant execute on function public.push_subscribe(text,jsonb), public.push_unsubscribe(text,text), public.push_test(text) to anon';
execute 'revoke all on function public._push_kick(), public._notify() from anon';
end if;
if exists (select 1 from pg_roles where rolname='authenticated') then
execute 'revoke all on function public._push_kick(), public._notify() from authenticated';
end if;
end $$;

select 'התראות הוגדרו' as "סטטוס", count(*) as "מנויים" from public.push_subs;
