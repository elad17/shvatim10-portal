-- ===== הרשמה עצמית בכניסה הראשונה — השבטים 10 =====
create table if not exists public.members(
id text primary key default encode(extensions.gen_random_bytes(8),'hex'),
apt int not null check (apt between 1 and 174),
name text not null,
phone text not null,
parking text,
status text not null default 'pending' check (status in ('active','pending','rejected')),
req_key text unique,
created_at timestamptz not null default now(),
decided_at timestamptz,
decided_by text
);
create index if not exists members_apt on public.members(apt);
alter table public.members enable row level security;
revoke all on public.members from public;
do $$ begin
if exists (select 1 from pg_roles where rolname='anon') then execute 'revoke all on public.members from anon'; end if;
if exists (select 1 from pg_roles where rolname='authenticated') then execute 'revoke all on public.members from authenticated'; end if;
end $$;
create table if not exists public.wa_locks(
apt int primary key,
created_at timestamptz not null default now()
);
alter table public.wa_locks enable row level security;

create or replace function public._session_for_apt(p_apt int) returns text language plpgsql security definer set search_path = public, extensions as $$
declare tok text;
begin
delete from sessions where expires_at < now();
tok := encode(gen_random_bytes(32),'hex');
insert into sessions(token,account,role,apt,expires_at) values (tok,'a'||p_apt,'tenant',p_apt,now() + interval '180 days');
return tok;
end $$;

-- פרטי הנרשם נכנסים גם לפרופיל הדירה, אם הוא עוד ריק
create or replace function public._member_profile(m public.members) returns void language plpgsql security definer set search_path = public as $$
declare p jsonb;
begin
select data into p from docs where col='profiles' and id='a'||m.apt and not deleted;
if p is null or coalesce(p->>'name','') = '' then
insert into docs(col,id,apt,data,deleted,updated_at) values ('profiles','a'||m.apt,m.apt,
coalesce(p,'{}'::jsonb) || jsonb_build_object('id','a'||m.apt,'apt',m.apt,'name',m.name,'phone',m.phone,'parking',coalesce(m.parking,''),'type','בעלים','size',1),false,clock_timestamp())
on conflict (col,id) do update set data = excluded.data, deleted = false, updated_at = clock_timestamp();
elsif coalesce(p->>'parking','') = '' and coalesce(m.parking,'') <> '' then
update docs set data = data || jsonb_build_object('parking',m.parking), updated_at = clock_timestamp() where col='profiles' and id='a'||m.apt;
end if;
end $$;

-- הרשמה: הראשון בדירה נכנס מיד; כל נוסף — באישור מי שכבר רשום בדירה או הוועד
create or replace function public.portal_register(p_apt int, p_name text, p_phone text, p_parking text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ph text := regexp_replace(coalesce(p_phone,''),'\D','','g'); nm text := left(trim(coalesce(p_name,'')),80);
pk text := left(trim(coalesce(p_parking,'')),60); m public.members; n int; na int; c text; k text; locked boolean;
begin
if p_apt is null or p_apt < 1 or p_apt > 174 then return _err('מספר דירה לא תקין (1–174)'); end if;
if length(nm) < 2 then return _err('נא לכתוב שם מלא'); end if;
if ph like '972%' then ph := '0'||substr(ph,4); end if;
if length(ph) <> 10 or ph not like '05%' then return _err('נא להזין מספר נייד תקין (05X-XXXXXXX)'); end if;
if pk = '' then return _err('נא לכתוב מספר חניה, או לסמן שאין חניה'); end if;
select count(*) into n from members where apt = p_apt and created_at > now() - interval '1 day';
if n >= 8 then return _err('היו יותר מדי בקשות לדירה הזו היום. נסו מחר או פנו לוועד הבית'); end if;
select count(*) into na from members where apt = p_apt and status = 'active';
n := na;
locked := exists (select 1 from wa_locks where apt = p_apt);
if n = 0 and not locked and exists (select 1 from docs where col='profiles' and id='a'||p_apt and not deleted and coalesce(data->>'name','') <> '') then n := 1; end if;
if n = 0 and not locked then
insert into members(apt,name,phone,parking,status,decided_at,decided_by) values (p_apt,nm,ph,pk,'active',now(),'auto') returning * into m;
perform _member_profile(m);
select code into c from accounts where id = 'a'||p_apt;
return jsonb_build_object('ok',true,'token',_session_for_apt(p_apt),'role','tenant','apt',p_apt,'code',c);
end if;
k := encode(extensions.gen_random_bytes(16),'hex');
insert into members(apt,name,phone,parking,status,req_key) values (p_apt,nm,ph,pk,'pending',k) returning * into m;
if n > 0 then
insert into push_queue(target,title,body,url) values ('apt:'||p_apt,'בקשת הצטרפות לדירה '||p_apt, nm||' · '||ph||' מבקש/ת להצטרף לחשבון הדירה בפורטל. אשרו רק אם זה מישהו מהבית.','#home');
end if;
insert into push_queue(target,title,body,url) values ('role:vaad','בקשת הצטרפות לדירה '||p_apt, nm||' · '||ph||case when n > 0 then ' · הדירה כבר רשומה' else ' · הדירה נעולה לאישור ועד' end, '#v-codes');
perform _push_kick();
return jsonb_build_object('ok',true,'pending',true,'req',k,'byHouse',n > 0);
end $$;

-- מכשיר שביקש מחכה לאישור; כשמאושר הוא נכנס לבד
create or replace function public.portal_reg_status(p_req text) returns jsonb language plpgsql security definer set search_path = public as $$
declare m public.members; c text;
begin
select * into m from members where req_key = coalesce(p_req,'');
if m.id is null then return _err('הבקשה לא נמצאה'); end if;
if m.status = 'pending' then return jsonb_build_object('ok',true,'pending',true,'apt',m.apt); end if;
update members set req_key = null where id = m.id;
if m.status = 'rejected' then return jsonb_build_object('ok',true,'rejected',true,'apt',m.apt); end if;
select code into c from accounts where id = 'a'||m.apt;
return jsonb_build_object('ok',true,'token',_session_for_apt(m.apt),'role','tenant','apt',m.apt,'code',c);
end $$;

-- מי רשום בדירה (דייר: הדירה שלו בלבד; ועד: הכול)
create or replace function public.members_list(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role not in ('tenant','vaad') then return _err('אין הרשאה'); end if;
return jsonb_build_object('ok',true,'list',coalesce((select jsonb_agg(jsonb_build_object('id',id,'apt',apt,'name',name,'phone',phone,'parking',parking,'status',status,'created',extract(epoch from created_at)*1000,'by',decided_by) order by apt, created_at)
from members where status <> 'rejected' and (s.role = 'vaad' or apt = s.apt)),'[]'::jsonb));
end $$;

create or replace function public.member_decide(p_token text, p_id text, p_ok boolean) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions; m public.members;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
select * into m from members where id = p_id;
if m.id is null then return _err('לא נמצא'); end if;
if not (s.role = 'vaad' or (s.role = 'tenant' and s.apt = m.apt)) then return _err('אין הרשאה'); end if;
if m.status <> 'pending' and p_ok then return jsonb_build_object('ok',true); end if;
update members set status = case when p_ok then 'active' else 'rejected' end, decided_at = now(), decided_by = case when s.role = 'vaad' then 'vaad' else 'house' end where id = p_id returning * into m;
if p_ok then perform _member_profile(m); end if;
if s.role = 'tenant' and not p_ok then
insert into push_queue(target,title,body,url) values ('role:vaad','בקשת הצטרפות לדירה '||m.apt||' נדחתה ע״י הדיירים', m.name||' · '||m.phone||' — כדאי לבדוק', '#v-codes');
perform _push_kick();
end if;
return jsonb_build_object('ok',true);
end $$;

-- הסרת אדם מהדירה (ועד, או מישהו מהדירה)
create or replace function public.member_remove(p_token text, p_id text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions; m public.members;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
select * into m from members where id = p_id;
if m.id is null then return _err('לא נמצא'); end if;
if not (s.role = 'vaad' or (s.role = 'tenant' and s.apt = m.apt)) then return _err('אין הרשאה'); end if;
delete from members where id = p_id;
return jsonb_build_object('ok',true);
end $$;

-- איפוס מלא לדירה: קוד חדש + ניתוק טלפונים ונרשמים + נעילה לאישור ועד
create or replace function public.admin_apt_reset(p_token text, p_apt int, p_unlink boolean, p_lock boolean) returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare s public.sessions; c text; n int := 0; nm int := 0;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role <> 'vaad' then return _err('אין הרשאה'); end if;
if p_apt is null or p_apt < 1 or p_apt > 174 then return _err('מספר דירה לא תקין'); end if;
c := _newcode(6);
update accounts set code_hash = crypt(c, gen_salt('bf')), code = c, failed = 0, locked_until = null where id = 'a'||p_apt;
delete from sessions where account = 'a'||p_apt;
if p_unlink then
with d as (delete from wa_phones where apt = p_apt returning phone) select count(*) into n from d;
with d as (delete from members where apt = p_apt returning id) select count(*) into nm from d;
end if;
if p_lock then insert into wa_locks(apt) values (p_apt) on conflict do nothing; end if;
insert into wa_log(apt,kind,detail) values (p_apt,'reset','קוד חדש'||case when p_unlink then ' · נותקו '||(n+nm)||' רשומים' else '' end||case when p_lock then ' · רישום חדש רק באישור ועד' else '' end);
return jsonb_build_object('ok',true,'code',c,'unlinked',n+nm);
end $$;

-- מסך הוועד: גם הנרשמים בפורטל
create or replace function public.admin_wa(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role <> 'vaad' then return _err('אין הרשאה'); end if;
return jsonb_build_object('ok',true,
'phones',coalesce((select jsonb_agg(jsonb_build_object('phone',phone,'apt',apt,'name',name,'floor',floor,'status',status,'created',extract(epoch from created_at)*1000) order by apt, created_at) from wa_phones),'[]'::jsonb),
'members',coalesce((select jsonb_agg(jsonb_build_object('id',id,'apt',apt,'name',name,'phone',phone,'parking',parking,'status',status,'by',decided_by,'created',extract(epoch from created_at)*1000) order by apt, created_at) from members where status <> 'rejected'),'[]'::jsonb),
'log',coalesce((select jsonb_agg(jsonb_build_object('ts',extract(epoch from ts)*1000,'phone',phone,'apt',apt,'name',name,'kind',kind,'detail',detail) order by id desc) from (select * from wa_log order by id desc limit 150) l),'[]'::jsonb),
'bot',(select bot_number from wa_config where id=1),
'locks',coalesce((select jsonb_agg(apt order by apt) from wa_locks),'[]'::jsonb));
end $$;

revoke all on function public._session_for_apt(int), public._member_profile(public.members), public.portal_register(int,text,text,text), public.portal_reg_status(text), public.members_list(text), public.member_decide(text,text,boolean), public.member_remove(text,text) from public;
do $$ begin
if exists (select 1 from pg_roles where rolname='anon') then
execute 'grant execute on function public.portal_register(int,text,text,text), public.portal_reg_status(text), public.members_list(text), public.member_decide(text,text,boolean), public.member_remove(text,text), public.admin_apt_reset(text,int,boolean,boolean) to anon';
execute 'revoke all on function public._session_for_apt(int), public._member_profile(public.members) from anon';
end if;
if exists (select 1 from pg_roles where rolname='authenticated') then
execute 'revoke all on function public._session_for_apt(int), public._member_profile(public.members) from authenticated';
end if;
end $$;

select 'הרשמה עצמית הוגדרה' as "סטטוס", (select count(*) from public.members) as "רשומים";
