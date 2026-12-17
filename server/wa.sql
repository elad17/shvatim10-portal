-- ===== בוט וואטסאפ — השבטים 10 =====
create table if not exists public.wa_phones(
phone text primary key,
apt int not null check (apt between 1 and 170),
name text,
floor int,
status text not null default 'active' check (status in ('active','pending')),
created_at timestamptz not null default now(),
approved_at timestamptz
);
create index if not exists wa_phones_apt on public.wa_phones(apt);
create table if not exists public.wa_log(
id bigserial primary key,
ts timestamptz not null default now(),
phone text, apt int, name text, kind text not null, detail text
);
create index if not exists wa_log_phone on public.wa_log(phone, ts);
create table if not exists public.wa_state(
phone text primary key,
step text,
data jsonb not null default '{}'::jsonb,
updated_at timestamptz not null default now()
);
create table if not exists public.wa_seen(
id text primary key,
ts timestamptz not null default now()
);
create table if not exists public.wa_outbox(
id bigserial primary key,
phone text not null,
body jsonb not null,
created_at timestamptz not null default now(),
sent_at timestamptz,
err text
);
create table if not exists public.wa_locks(
apt int primary key,
created_at timestamptz not null default now()
);
create table if not exists public.wa_config(
id int primary key default 1 check (id = 1),
verify_token text not null default encode(extensions.gen_random_bytes(16),'hex'),
bot_number text,
portal_url text not null default 'https://elad17.github.io/shvatim10-portal/'
);
insert into public.wa_config(id) values (1) on conflict (id) do nothing;
do $$ declare t text; begin
foreach t in array array['wa_phones','wa_log','wa_state','wa_seen','wa_outbox','wa_config','wa_locks'] loop
execute format('alter table public.%I enable row level security', t);
execute format('revoke all on public.%I from public', t);
if exists (select 1 from pg_roles where rolname='anon') then execute format('revoke all on public.%I from anon', t); end if;
if exists (select 1 from pg_roles where rolname='authenticated') then execute format('revoke all on public.%I from authenticated', t); end if;
end loop;
end $$;

create or replace function public._wa_kick() returns void language plpgsql security definer set search_path = public as $$
begin
perform net.http_post(url := 'https://fobivpwfjscclniqqkja.supabase.co/functions/v1/wa?flush=1', body := '{}'::jsonb);
exception when others then null;
end $$;

create or replace function public._wa_codemsg(p_apt int, p_code text) returns text language sql stable security definer set search_path = public as $$
select '✅ הקוד האישי של דירה '||p_apt||': *'||p_code||'*'||chr(10)||chr(10)||
'כניסה לפורטל: '||(select portal_url from wa_config where id=1)||chr(10)||
'במסך הכניסה בוחרים „דייר/ת”, מקלידים מספר דירה '||p_apt||' ואת הקוד.'||chr(10)||chr(10)||
'🔒 הקוד אישי לדירה — לא להעביר לאחרים.'
$$;

-- קבלת קוד: הבקשה הראשונה לדירה נקשרת אוטומטית; מספר נוסף לאותה דירה — רק באישור ועד
create or replace function public.wa_claim(p_phone text, p_name text, p_floor int, p_apt int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me public.wa_phones; c text; others text[]; nreq int;
begin
p_phone := regexp_replace(coalesce(p_phone,''),'\D','','g');
if p_phone = '' then return jsonb_build_object('r','error'); end if;
select count(*) into nreq from wa_log where phone = p_phone and kind like 'claim%' and ts > now() - interval '1 day';
if nreq >= 6 then
insert into wa_log(phone,apt,name,kind,detail) values (p_phone,p_apt,p_name,'rate','יותר מדי בקשות ביום');
return jsonb_build_object('r','rate');
end if;
if p_apt is null or p_apt < 1 or p_apt > 170 then return jsonb_build_object('r','bad_apt'); end if;
select * into me from wa_phones where phone = p_phone;
if me.phone is not null and me.apt <> p_apt then
insert into wa_log(phone,apt,name,kind,detail) values (p_phone,p_apt,p_name,'claim_other','המספר מקושר לדירה '||me.apt);
return jsonb_build_object('r','other_apt','apt',me.apt);
end if;
if me.phone is not null and me.status = 'pending' then
return jsonb_build_object('r','pending');
end if;
select code into c from accounts where id = 'a'||p_apt;
if me.phone is not null and me.status = 'active' then
insert into wa_log(phone,apt,name,kind,detail) values (p_phone,p_apt,coalesce(p_name,me.name),'claim_again',null);
return jsonb_build_object('r','sent','code',c,'text',_wa_codemsg(p_apt,c));
end if;
select array_agg(phone) into others from wa_phones where apt = p_apt and status = 'active';
if others is null and exists (select 1 from wa_locks where apt = p_apt) then
insert into wa_phones(phone,apt,name,floor,status) values (p_phone,p_apt,left(p_name,80),p_floor,'pending');
insert into wa_log(phone,apt,name,kind,detail) values (p_phone,p_apt,p_name,'claim_review','הדירה נעולה לאישור ועד');
insert into push_queue(target,title,body,url) values ('role:vaad','בקשה לקוד של דירה '||p_apt||' — ממתינה לאישור', coalesce(p_name,'')||' · '||p_phone, '#v-codes');
perform _push_kick();
return jsonb_build_object('r','review');
end if;
if others is null then
insert into wa_phones(phone,apt,name,floor,status,approved_at) values (p_phone,p_apt,left(p_name,80),p_floor,'active',now());
insert into wa_log(phone,apt,name,kind,detail) values (p_phone,p_apt,p_name,'claim_ok','קומה '||coalesce(p_floor::text,'?'));
return jsonb_build_object('r','sent','code',c,'text',_wa_codemsg(p_apt,c));
end if;
insert into wa_phones(phone,apt,name,floor,status) values (p_phone,p_apt,left(p_name,80),p_floor,'pending');
insert into wa_log(phone,apt,name,kind,detail) values (p_phone,p_apt,p_name,'claim_conflict','הדירה כבר מקושרת ל-'||array_length(others,1)||' מספרים');
insert into push_queue(target,title,body,url) values ('role:vaad','בקשה לקוד של דירה '||p_apt||' ממספר חדש', coalesce(p_name,'')||' · '||p_phone||' · הדירה כבר מקושרת למספר אחר — נדרש אישור', '#v-codes');
perform _push_kick();
return jsonb_build_object('r','conflict','notify',to_jsonb(others));
end $$;

create or replace function public.wa_me(p_phone text) returns jsonb language sql stable security definer set search_path = public as $$
select coalesce((select jsonb_build_object('apt',apt,'name',name,'floor',floor,'status',status) from wa_phones where phone = regexp_replace(coalesce(p_phone,''),'\D','','g')),'{}'::jsonb)
$$;

create or replace function public.wa_code(p_phone text) returns jsonb language plpgsql security definer set search_path = public as $$
declare me public.wa_phones; c text;
begin
select * into me from wa_phones where phone = p_phone and status = 'active';
if me.phone is null then return jsonb_build_object('r','unknown'); end if;
select code into c from accounts where id = 'a'||me.apt;
insert into wa_log(phone,apt,name,kind) values (p_phone,me.apt,me.name,'resend');
return jsonb_build_object('r','sent','code',c,'text',_wa_codemsg(me.apt,c));
end $$;

-- פתיחת פנייה מהבוט — נכנסת לתור של הוועד כמו פנייה מהפורטל
create or replace function public.wa_ticket(p_phone text, p_cat text, p_title text, p_desc text, p_urg text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me public.wa_phones; nowms bigint := _nowms(); d jsonb; tid text; n int;
begin
select * into me from wa_phones where phone = p_phone and status = 'active';
if me.phone is null then return jsonb_build_object('r','unknown'); end if;
select count(*) into n from wa_log where phone = p_phone and kind = 'ticket' and ts > now() - interval '1 day';
if n >= 5 then return jsonb_build_object('r','rate'); end if;
if p_cat not in ('elev','leak','elec','clean','park','sec','garden','noise','idea','other') then p_cat := 'other'; end if;
if p_urg not in ('low','normal','high','urgent') then p_urg := 'normal'; end if;
if coalesce(trim(p_title),'') = '' then return jsonb_build_object('r','bad'); end if;
tid := 'w'||to_char(clock_timestamp(),'YYMMDDHH24MISSMS')||substr(md5(random()::text),1,4);
d := jsonb_build_object('id',tid,'apt',me.apt,'name',coalesce(me.name,''),'cat',p_cat,'loc','','urg',p_urg,
'title',left(trim(p_title),120),'desc',left(trim(coalesce(p_desc,'')),2000),'status','new','to','vaad','tech','',
'created',nowms,'updated',nowms,'public',false,'plusBase',0,'photo','','access',jsonb_build_object('ok',false,'times',''),
'contact','וואטסאפ','no',nextval('ticket_no'),
'msgs',jsonb_build_array(jsonb_build_object('by','system','text','הפנייה נפתחה בבוט הוואטסאפ ('||coalesce(me.name,'')||')','ts',nowms)));
insert into docs(col,id,apt,data,deleted,updated_at) values ('tickets',tid,me.apt,d,false,clock_timestamp());
insert into wa_log(phone,apt,name,kind,detail) values (p_phone,me.apt,me.name,'ticket','#'||(d->>'no'));
return jsonb_build_object('r','ok','no',d->'no');
end $$;

create or replace function public.wa_tickets(p_phone text) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me public.wa_phones;
begin
select * into me from wa_phones where phone = p_phone and status = 'active';
if me.phone is null then return jsonb_build_object('r','unknown'); end if;
return jsonb_build_object('r','ok','list',coalesce((select jsonb_agg(x) from (
select jsonb_build_object('no',data->'no','title',data->'title','status',data->'status','updated',data->'updated','visit',data->'visit',
'last',(select m->>'text' from jsonb_array_elements(data->'msgs') with ordinality e(m,i) where m->>'by' in ('vaad','mgmt') and not coalesce((m->>'internal')::boolean,false) order by i desc limit 1)) x
from docs where col='tickets' and not deleted and (data->>'apt')::int = me.apt
order by (data->>'status' in ('done','closed')), (data->>'updated')::bigint desc limit 6) q),'[]'::jsonb));
end $$;

create or replace function public.wa_free_dates(p_phone text) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me public.wa_phones; setg jsonb; rnd int; d date; ms bigint; res jsonb := '[]'::jsonb; used boolean := false;
begin
select * into me from wa_phones where phone = p_phone and status = 'active';
select data into setg from docs where col='settings' and id='club';
rnd := coalesce((setg->>'round')::int,1);
for d in select generate_series((now() at time zone 'Asia/Jerusalem')::date + 7, (now() at time zone 'Asia/Jerusalem')::date + 75, interval '1 day')::date loop
ms := (extract(epoch from (d::timestamp at time zone 'Asia/Jerusalem'))*1000)::bigint;
if not exists (select 1 from docs where col='bookings' and not deleted and data->>'res'='club'
and abs((data->>'date')::bigint - ms) < 43200000 and data->>'status' not in ('cancelled','rejected')) then
res := res || jsonb_build_array(to_char(d,'DD.MM')||' '||(array['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'])[extract(dow from d)::int+1]);
end if;
exit when jsonb_array_length(res) >= 12;
end loop;
if me.floor is not null and coalesce((setg->>'floorRule')::boolean,true) then
used := exists (select 1 from docs where col='bookings' and not deleted and data->>'res'='club' and coalesce((data->>'committee')::boolean,false)=false
and data->>'floor' = me.floor::text and coalesce((data->>'round')::int,1) = rnd and data->>'status' in ('approved','pending'));
end if;
return jsonb_build_object('dates',res,'fee',coalesce(setg->'fee','150'::jsonb),'deposit',coalesce(setg->'deposit','500'::jsonb),'floor',me.floor,'floorUsed',used);
end $$;

create or replace function public.wa_faq() returns jsonb language sql stable security definer set search_path = public as $$
select coalesce(jsonb_agg(jsonb_build_object('id',id,'q',data->>'q','a',data->>'a') order by length(id), id),'[]'::jsonb) from docs where col='faq' and not deleted
$$;

-- ---------- ממשק הוועד ----------
create or replace function public.admin_wa(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role <> 'vaad' then return _err('אין הרשאה'); end if;
return jsonb_build_object('ok',true,
'phones',coalesce((select jsonb_agg(jsonb_build_object('phone',phone,'apt',apt,'name',name,'floor',floor,'status',status,'created',extract(epoch from created_at)*1000) order by apt, created_at) from wa_phones),'[]'::jsonb),
'log',coalesce((select jsonb_agg(jsonb_build_object('ts',extract(epoch from ts)*1000,'phone',phone,'apt',apt,'name',name,'kind',kind,'detail',detail) order by id desc) from (select * from wa_log order by id desc limit 150) l),'[]'::jsonb),
'bot',(select bot_number from wa_config where id=1),
'locks',coalesce((select jsonb_agg(apt order by apt) from wa_locks),'[]'::jsonb));
end $$;

create or replace function public.admin_wa_approve(p_token text, p_phone text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions; me public.wa_phones; c text;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role <> 'vaad' then return _err('אין הרשאה'); end if;
update wa_phones set status = 'active', approved_at = now() where phone = p_phone returning * into me;
if me.phone is null then return _err('לא נמצא'); end if;
select code into c from accounts where id = 'a'||me.apt;
insert into wa_outbox(phone,body) values (p_phone, jsonb_build_object('type','text','text',jsonb_build_object('body','ועד הבית אישר את המספר שלכם לדירה '||me.apt||' 🎉'||chr(10)||chr(10)||_wa_codemsg(me.apt,c),'preview_url',true)));
insert into wa_log(phone,apt,name,kind,detail) values (p_phone,me.apt,me.name,'approved','אושר ע״י הוועד');
perform _wa_kick();
return jsonb_build_object('ok',true);
end $$;

create or replace function public.admin_wa_unlink(p_token text, p_phone text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions; me public.wa_phones;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role <> 'vaad' then return _err('אין הרשאה'); end if;
delete from wa_phones where phone = p_phone returning * into me;
if me.phone is null then return _err('לא נמצא'); end if;
delete from wa_state where phone = p_phone;
insert into wa_log(phone,apt,name,kind,detail) values (p_phone,me.apt,me.name,'unlinked','נותק ע״י הוועד');
return jsonb_build_object('ok',true);
end $$;

-- איפוס מלא לדירה: קוד חדש (הישן מפסיק לעבוד, כל החיבורים מתנתקים) + אפשרות לנתק את כל הטלפונים
drop function if exists public.admin_apt_reset(text,int,boolean);
create or replace function public.admin_apt_reset(p_token text, p_apt int, p_unlink boolean, p_lock boolean) returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare s public.sessions; c text; n int := 0;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role <> 'vaad' then return _err('אין הרשאה'); end if;
if p_apt is null or p_apt < 1 or p_apt > 170 then return _err('מספר דירה לא תקין'); end if;
c := _newcode(6);
update accounts set code_hash = crypt(c, gen_salt('bf')), code = c, failed = 0, locked_until = null where id = 'a'||p_apt;
delete from sessions where account = 'a'||p_apt;
if p_unlink then
with d as (delete from wa_phones where apt = p_apt returning phone) select count(*) into n from d;
end if;
if p_lock then insert into wa_locks(apt) values (p_apt) on conflict do nothing; end if;
insert into wa_log(apt,kind,detail) values (p_apt,'reset','קוד חדש'||case when p_unlink then ' · נותקו '||n||' מספרים' else '' end||case when p_lock then ' · מספר חדש רק באישור ועד' else '' end);
return jsonb_build_object('ok',true,'code',c,'unlinked',n);
end $$;

create or replace function public.admin_wa_bind(p_token text, p_apt int, p_phone text, p_name text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions; ph text := regexp_replace(coalesce(p_phone,''),'\D','','g');
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role <> 'vaad' then return _err('אין הרשאה'); end if;
if p_apt is null or p_apt < 1 or p_apt > 170 then return _err('מספר דירה לא תקין'); end if;
if ph like '0%' then ph := '972'||substr(ph,2); end if;
if length(ph) < 11 then return _err('מספר טלפון לא תקין'); end if;
delete from wa_phones where phone = ph;
insert into wa_phones(phone,apt,name,status,approved_at) values (ph,p_apt,nullif(trim(coalesce(p_name,'')),''),'active',now());
delete from wa_state where phone = ph;
insert into wa_log(phone,apt,name,kind,detail) values (ph,p_apt,p_name,'bound','קושר ידנית ע״י הוועד');
return jsonb_build_object('ok',true,'phone',ph);
end $$;

create or replace function public.admin_wa_unlock(p_token text, p_apt int) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role <> 'vaad' then return _err('אין הרשאה'); end if;
delete from wa_locks where apt = p_apt;
insert into wa_log(apt,kind,detail) values (p_apt,'unlock','הדירה שוחררה לקישור אוטומטי');
return jsonb_build_object('ok',true);
end $$;

create or replace function public.admin_wa_setnum(p_token text, p_num text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role <> 'vaad' then return _err('אין הרשאה'); end if;
update wa_config set bot_number = nullif(regexp_replace(coalesce(p_num,''),'\D','','g'),'') where id = 1;
return jsonb_build_object('ok',true);
end $$;

revoke all on function public._wa_kick(), public._wa_codemsg(int,text), public.wa_claim(text,text,int,int), public.wa_me(text), public.wa_code(text),
public.wa_ticket(text,text,text,text,text), public.wa_tickets(text), public.wa_free_dates(text), public.wa_faq(),
public.admin_wa(text), public.admin_wa_approve(text,text), public.admin_wa_unlink(text,text), public.admin_apt_reset(text,int,boolean,boolean), public.admin_wa_bind(text,int,text,text), public.admin_wa_unlock(text,int), public.admin_wa_setnum(text,text) from public;
do $$ begin
if exists (select 1 from pg_roles where rolname='anon') then
execute 'grant execute on function public.admin_wa(text), public.admin_wa_approve(text,text), public.admin_wa_unlink(text,text), public.admin_apt_reset(text,int,boolean,boolean), public.admin_wa_bind(text,int,text,text), public.admin_wa_unlock(text,int), public.admin_wa_setnum(text,text) to anon';
execute 'revoke all on function public._wa_kick(), public._wa_codemsg(int,text), public.wa_claim(text,text,int,int), public.wa_me(text), public.wa_code(text), public.wa_ticket(text,text,text,text,text), public.wa_tickets(text), public.wa_free_dates(text), public.wa_faq() from anon';
end if;
if exists (select 1 from pg_roles where rolname='authenticated') then
execute 'revoke all on function public._wa_kick(), public._wa_codemsg(int,text), public.wa_claim(text,text,int,int), public.wa_me(text), public.wa_code(text), public.wa_ticket(text,text,text,text,text), public.wa_tickets(text), public.wa_free_dates(text), public.wa_faq() from authenticated';
end if;
end $$;

select 'בוט הוואטסאפ הוגדר' as "סטטוס", (select verify_token from public.wa_config where id = 1) as "verify_token";
