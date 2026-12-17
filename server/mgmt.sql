-- ===== פניות לנכסי אריאל בלי כניסה לפורטל — השבטים 10 =====
create table if not exists public.links(
key text primary key,
kind text not null check (kind in ('ticket','board')),
ref text,
created_at timestamptz not null default now(),
revoked boolean not null default false
);
create index if not exists links_ref on public.links(kind, ref);
alter table public.links enable row level security;
revoke all on public.links from public;
do $$ begin
if exists (select 1 from pg_roles where rolname='anon') then execute 'revoke all on public.links from anon'; end if;
if exists (select 1 from pg_roles where rolname='authenticated') then execute 'revoke all on public.links from authenticated'; end if;
end $$;

create or replace function public._ticket_key(p_id text) returns text language plpgsql security definer set search_path = public as $$
declare k text;
begin
select key into k from links where kind = 'ticket' and ref = p_id and not revoked limit 1;
if k is null then
k := encode(extensions.gen_random_bytes(12),'hex');
insert into links(key,kind,ref) values (k,'ticket',p_id);
end if;
return k;
end $$;

-- ועד הבית: קישור אישי לפנייה, וקישור ללוח הפניות
create or replace function public.link_ticket(p_token text, p_id text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role not in ('vaad','mgmt') then return _err('אין הרשאה'); end if;
if not exists (select 1 from docs where col = 'tickets' and id = p_id and not deleted) then return _err('הפנייה לא נמצאה'); end if;
return jsonb_build_object('ok',true,'key',_ticket_key(p_id));
end $$;

create or replace function public.link_board(p_token text, p_reset boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.sessions; k text;
begin
select * into s from sessions where token = p_token and expires_at > now();
if s.token is null then return _err('auth'); end if;
if s.role <> 'vaad' then return _err('אין הרשאה'); end if;
if p_reset then update links set revoked = true where kind = 'board'; end if;
select key into k from links where kind = 'board' and not revoked limit 1;
if k is null then
k := encode(extensions.gen_random_bytes(12),'hex');
insert into links(key,kind) values (k,'board');
end if;
return jsonb_build_object('ok',true,'key',k);
end $$;

create or replace function public._work_ticket(d jsonb) returns jsonb language sql stable security definer set search_path = public as $$
select jsonb_build_object(
'id',d->>'id','no',d->'no','apt',d->'apt','cat',d->'cat','title',d->'title','desc',d->'desc','photo',d->'photo','loc',d->'loc',
'urg',d->'urg','status',d->'status','visit',d->'visit','created',d->'created','doneAt',d->'doneAt','mgmtAck',d->'mgmtAck','access',d->'access',
'sent',d->'sent','tech',d->'tech',
'msgs',coalesce((select jsonb_agg(m) from jsonb_array_elements(coalesce(d->'msgs','[]'::jsonb)) m where not coalesce((m->>'internal')::boolean,false)),'[]'::jsonb),
'res',(select jsonb_build_object('name',p.data->>'name','phone',p.data->>'phone') from docs p where p.col='profiles' and p.id='a'||(d->>'apt') and not p.deleted))
$$;

-- נכסי אריאל: צפייה בפנייה / בלוח, בלי קוד
create or replace function public.work_get(p_key text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare l public.links; d jsonb;
begin
select * into l from links where key = coalesce(p_key,'') and not revoked;
if l.key is null then return _err('הקישור לא תקף. בקשו מוועד הבית קישור חדש.'); end if;
if l.kind = 'ticket' then
select data into d from docs where col = 'tickets' and id = l.ref and not deleted;
if d is null then return _err('הפנייה לא נמצאה'); end if;
return jsonb_build_object('ok',true,'kind','ticket','t',_work_ticket(d));
end if;
return jsonb_build_object('ok',true,'kind','board','list',coalesce((
select jsonb_agg(jsonb_build_object('key',_ticket_key(x.id),'no',x.data->'no','apt',x.data->'apt','cat',x.data->'cat','title',x.data->'title',
'urg',x.data->'urg','status',x.data->'status','created',x.data->'created','visit',x.data->'visit','mgmtAck',x.data->'mgmtAck','sent',x.data->'sent')
order by (x.data->>'created')::bigint)
from docs x where x.col = 'tickets' and not x.deleted and x.data->>'to' = 'mgmt' and x.data->>'status' not in ('done','closed')),'[]'::jsonb));
end $$;

create or replace function public.work_act(p_key text, p_act text, p_note text default null, p_when bigint default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare l public.links; o public.docs; d jsonb; nowms bigint := _nowms(); st text; msgs jsonb; what text; note text := left(trim(coalesce(p_note,'')),1000);
begin
select * into l from links where key = coalesce(p_key,'') and not revoked and kind = 'ticket';
if l.key is null then return _err('הקישור לא תקף. בקשו מוועד הבית קישור חדש.'); end if;
select * into o from docs where col = 'tickets' and id = l.ref and not deleted for update;
if o.id is null then return _err('הפנייה לא נמצאה'); end if;
d := o.data; st := d->>'status'; msgs := coalesce(d->'msgs','[]'::jsonb);
if p_act not in ('ack','sched','done','note') then return _err('פעולה לא מוכרת'); end if;
if st in ('done','closed') and p_act <> 'note' then return _err('הפנייה כבר סומנה כמטופלת'); end if;
if p_act = 'note' and note = '' then return _err('נא לכתוב עדכון'); end if;
if p_act <> 'note' and (d->>'mgmtAck') is null then d := d || jsonb_build_object('mgmtAck',nowms); end if;
if p_act = 'ack' then
what := 'אישרו את קבלת הפנייה';
if st in ('new','triage') then st := 'assigned'; end if;
elsif p_act = 'sched' then
if p_when is null or p_when < nowms - 86400000 or p_when > nowms + 120::bigint*86400000 then return _err('נא לבחור מועד ביקור'); end if;
what := 'קבעו ביקור ל-'||to_char(to_timestamp(p_when/1000) at time zone 'Asia/Jerusalem','DD.MM בשעה HH24:MI');
d := d || jsonb_build_object('visit',p_when);
if st in ('new','triage','assigned','waiting') then st := 'progress'; end if;
elsif p_act = 'done' then
what := 'סימנו שהפנייה טופלה';
st := 'done'; d := d || jsonb_build_object('doneAt',nowms);
else
what := 'הוסיפו עדכון';
end if;
msgs := msgs || jsonb_build_array(jsonb_build_object('by','system','text','נכסי אריאל '||what,'ts',nowms));
if note <> '' then msgs := msgs || jsonb_build_array(jsonb_build_object('by','mgmt','text',note,'ts',nowms+1)); end if;
d := d || jsonb_build_object('status',st,'msgs',msgs,'updated',nowms);
update docs set data = d, updated_at = clock_timestamp() where col = o.col and id = o.id;
insert into push_queue(target,title,body,url) values ('role:vaad','נכסי אריאל · פנייה #'||coalesce(d->>'no',''), what||' — '||coalesce(d->>'title',''), '#v-tickets');
perform _push_kick();
return jsonb_build_object('ok',true,'t',_work_ticket(d));
end $$;

-- כל שעה: תזכורות לוועד על פניות שלא נשלחו / שנכסי אריאל לא אישרו
create or replace function public._mgmt_watch() returns int language plpgsql security definer set search_path = public as $$
declare x record; nowms bigint := _nowms(); n int := 0;
begin
for x in select id, data from docs where col = 'tickets' and not deleted and data->>'to' = 'mgmt' and data->>'status' not in ('done','closed') loop
if (x.data->'sent') is null and (x.data->>'created')::bigint < nowms - 3*3600000 and (x.data->>'sendRemind') is null then
insert into push_queue(target,title,body,url) values ('role:vaad','פנייה #'||(x.data->>'no')||' מחכה לשליחה לנכסי אריאל', coalesce(x.data->>'title','')||' · דירה '||coalesce(x.data->>'apt',''), '#v-dash');
update docs set data = data || jsonb_build_object('sendRemind',nowms) where col = 'tickets' and id = x.id; n := n+1;
elsif (x.data->'sent') is not null and (x.data->>'mgmtAck') is null and (x.data->'sent'->>'ts')::bigint < nowms - 24*3600000 and (x.data->>'ackRemind') is null then
insert into push_queue(target,title,body,url) values ('role:vaad','נכסי אריאל עוד לא אישרו את פנייה #'||(x.data->>'no'), 'נשלחה ל'||coalesce(x.data->'sent'->>'name','נכסי אריאל')||' לפני יותר מיממה · כדאי להזכיר', '#v-dash');
update docs set data = data || jsonb_build_object('ackRemind',nowms) where col = 'tickets' and id = x.id; n := n+1;
end if;
end loop;
if n > 0 then perform _push_kick(); end if;
return n;
end $$;

revoke all on function public._ticket_key(text), public._work_ticket(jsonb), public._mgmt_watch(), public.link_ticket(text,text), public.link_board(text,boolean), public.work_get(text), public.work_act(text,text,text,bigint) from public;
do $$ begin
if exists (select 1 from pg_roles where rolname='anon') then
execute 'grant execute on function public.link_ticket(text,text), public.link_board(text,boolean), public.work_get(text), public.work_act(text,text,text,bigint) to anon';
execute 'revoke all on function public._ticket_key(text), public._work_ticket(jsonb), public._mgmt_watch() from anon';
end if;
if exists (select 1 from pg_roles where rolname='authenticated') then
execute 'revoke all on function public._ticket_key(text), public._work_ticket(jsonb), public._mgmt_watch() from authenticated';
end if;
end $$;

-- תזמון שעתי (pg_cron)
do $$ begin
create extension if not exists pg_cron;
perform cron.unschedule(jobid) from cron.job where jobname = 'sh10-mgmt-watch';
perform cron.schedule('sh10-mgmt-watch','7 * * * *','select public._mgmt_watch()');
exception when others then raise notice 'pg_cron: %', sqlerrm;
end $$;

select 'פניות לנכסי אריאל הוגדרו' as "סטטוס", (select count(*) from cron.job where jobname = 'sh10-mgmt-watch') as "תזכורות";
