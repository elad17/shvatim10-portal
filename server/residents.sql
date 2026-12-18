-- אימות הרשמה מול ספר הדיירים של הוועד
-- הנתונים עצמם נטענים בנפרד (לא נשמרים בקוד)
create table if not exists public.residents(
apt int primary key,
floor int,
status text,
names text,
phones text[] not null default '{}',
owner_phones text[] not null default '{}',
parking text,
updated_at timestamptz not null default now()
);
alter table public.residents enable row level security;
revoke all on public.residents from public;
do $$ begin
if exists (select 1 from pg_roles where rolname='anon') then execute 'revoke all on public.residents from anon'; end if;
if exists (select 1 from pg_roles where rolname='authenticated') then execute 'revoke all on public.residents from authenticated'; end if;
end $$;
alter table public.members add column if not exists listed text;

-- הרחבת טווח הדירות ל-174 בכל מקום
alter table public.members drop constraint if exists members_apt_check;
alter table public.members add constraint members_apt_check check (apt between 1 and 174);
alter table public.wa_phones drop constraint if exists wa_phones_apt_check;
alter table public.wa_phones add constraint wa_phones_apt_check check (apt between 1 and 174);
do $$
declare f record; d text;
begin
for f in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind = 'f' loop
d := pg_get_functiondef(f.oid);
if position('p_apt > 170' in d) > 0 then execute replace(d,'p_apt > 170','p_apt > 174'); end if;
end loop;
end $$;

create or replace function public._roster_match(p_apt int, p_phone text) returns text language sql stable security definer set search_path = public as $$
select case when exists (select 1 from residents where apt = p_apt and p_phone = any(phones)) then 'resident'
when exists (select 1 from residents where apt = p_apt and p_phone = any(owner_phones)) then 'owner'
when exists (select 1 from residents where apt = p_apt and cardinality(phones) > 0) then 'other'
else 'unknown' end
$$;

create or replace function public.portal_register(p_apt int, p_name text, p_phone text, p_parking text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ph text := regexp_replace(coalesce(p_phone,''),'\D','','g'); nm text := left(trim(coalesce(p_name,'')),80);
pk text := left(trim(coalesce(p_parking,'')),60); m public.members; n int; na int; c text; k text; locked boolean; rm text; why text;
begin
if p_apt is null or p_apt < 1 or p_apt > 174 or p_apt in (155,162,166,170) then return _err('מספר דירה לא קיים בבניין'); end if;
if length(nm) < 2 then return _err('נא לכתוב שם מלא'); end if;
if ph like '972%' then ph := '0'||substr(ph,4); end if;
if length(ph) <> 10 or ph not like '05%' then return _err('נא להזין מספר נייד תקין (05X-XXXXXXX)'); end if;
if pk = '' then return _err('נא לכתוב מספר חניה, או לסמן שאין חניה'); end if;
select count(*) into n from members where apt = p_apt and created_at > now() - interval '1 day';
if n >= 8 then return _err('היו יותר מדי בקשות לדירה הזו היום. נסו מחר או פנו לוועד הבית'); end if;
select count(*) into na from members where apt = p_apt and status = 'active';
n := na;
locked := exists (select 1 from wa_locks where apt = p_apt);
rm := _roster_match(p_apt, ph);
if n = 0 and not locked and exists (select 1 from docs where col='profiles' and id='a'||p_apt and not deleted and coalesce(data->>'name','') <> '') then n := 1; end if;
-- הטלפון מופיע ברשימת הוועד לדירה הזו: נכנסים מיד
-- הדירה לא ברשימה בכלל: הראשון נכנס מיד, כמו קודם
if not locked and (rm = 'resident' or (rm = 'unknown' and n = 0)) then
insert into members(apt,name,phone,parking,status,decided_at,decided_by,listed) values (p_apt,nm,ph,pk,'active',now(),case when rm='resident' then 'list' else 'auto' end,rm) returning * into m;
perform _member_profile(m);
if na > 0 then
insert into push_queue(target,title,body,url) values ('apt:'||p_apt,'הצטרפות לחשבון הדירה', nm||' · '||ph||' הצטרף/ה לחשבון הדירה (מופיע/ה ברשימת הדיירים של הוועד).','#profile');
perform _push_kick();
end if;
select code into c from accounts where id = 'a'||p_apt;
return jsonb_build_object('ok',true,'token',_session_for_apt(p_apt),'role','tenant','apt',p_apt,'code',c);
end if;
k := encode(extensions.gen_random_bytes(16),'hex');
insert into members(apt,name,phone,parking,status,req_key,listed) values (p_apt,nm,ph,pk,'pending',k,rm) returning * into m;
if n > 0 then
insert into push_queue(target,title,body,url) values ('apt:'||p_apt,'בקשת הצטרפות לדירה '||p_apt, nm||' · '||ph||' מבקש/ת להצטרף לחשבון הדירה בפורטל. אשרו רק אם זה מישהו מהבית.','#home');
end if;
why := case when locked then 'הדירה נעולה לאישור ועד' when rm = 'owner' then 'טלפון של בעל הדירה' when rm = 'other' then 'הטלפון לא ברשימת הדיירים' else 'הדירה כבר רשומה' end;
insert into push_queue(target,title,body,url) values ('role:vaad','בקשת הצטרפות לדירה '||p_apt, nm||' · '||ph||' · '||why, '#v-codes');
perform _push_kick();
return jsonb_build_object('ok',true,'pending',true,'req',k,'byHouse',n > 0);
end $$;

create or replace function public.members_list(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role not in ('tenant','vaad') then return _err('אין הרשאה'); end if;
return jsonb_build_object('ok',true,'list',coalesce((select jsonb_agg(jsonb_build_object('id',id,'apt',apt,'name',name,'phone',phone,'parking',parking,'status',status,'created',extract(epoch from created_at)*1000,'by',decided_by,'listed',case when s.role='vaad' then listed end) order by apt, created_at)
from members where status <> 'rejected' and (s.role = 'vaad' or apt = s.apt)),'[]'::jsonb),
'roster',case when s.role='vaad' then (select jsonb_object_agg(apt, jsonb_build_object('names',names,'phones',phones,'parking',parking)) from residents) end);
end $$;

create or replace function public.admin_wa(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role <> 'vaad' then return _err('אין הרשאה'); end if;
return jsonb_build_object('ok',true,
'phones',coalesce((select jsonb_agg(jsonb_build_object('phone',phone,'apt',apt,'name',name,'floor',floor,'status',status,'created',extract(epoch from created_at)*1000) order by apt, created_at) from wa_phones),'[]'::jsonb),
'members',coalesce((select jsonb_agg(jsonb_build_object('id',id,'apt',apt,'name',name,'phone',phone,'parking',parking,'status',status,'by',decided_by,'listed',listed,'created',extract(epoch from created_at)*1000) order by apt, created_at) from members where status <> 'rejected'),'[]'::jsonb),
'log',coalesce((select jsonb_agg(jsonb_build_object('ts',extract(epoch from ts)*1000,'phone',phone,'apt',apt,'name',name,'kind',kind,'detail',detail) order by id desc) from (select * from wa_log order by id desc limit 150) l),'[]'::jsonb),
'bot',(select bot_number from wa_config where id=1),
'locks',coalesce((select jsonb_agg(apt order by apt) from wa_locks),'[]'::jsonb),
'roster',coalesce((select jsonb_object_agg(apt, jsonb_build_object('names',names,'phones',phones,'owner',owner_phones,'parking',parking,'status',status)) from residents),'{}'::jsonb));
end $$;

revoke all on function public._roster_match(int,text) from public;
do $$ begin
if exists (select 1 from pg_roles where rolname='anon') then execute 'revoke all on function public._roster_match(int,text) from anon'; end if;
if exists (select 1 from pg_roles where rolname='authenticated') then execute 'revoke all on function public._roster_match(int,text) from authenticated'; end if;
end $$;

-- 174 מספרי דירות; 155, 162, 166, 170 הם "אזורים" ולא דירות
do $$
declare i int; c text;
begin
for i in 171..174 loop
if not exists (select 1 from public.accounts where id = 'a'||i) then
c := public._newcode(6);
insert into public.accounts(id,role,apt,code_hash,code) values ('a'||i,'tenant',i,extensions.crypt(c,extensions.gen_salt('bf')),c);
end if;
end loop;
delete from public.accounts a where a.id in ('a155','a162','a166','a170') and not exists (select 1 from public.members m where m.apt = a.apt and m.status = 'active');
end $$;

select 'אימות מול ספר הדיירים הוגדר' as "סטטוס", (select count(*) from public.accounts where role='tenant') as "דירות";
