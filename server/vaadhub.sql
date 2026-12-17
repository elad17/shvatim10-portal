-- ===== הוועד כמוקד יחיד: אין כניסה וממשק לנכסי אריאל =====
delete from public.sessions where role = 'mgmt';
update public.accounts set code = null, code_hash = extensions.crypt(encode(extensions.gen_random_bytes(24),'hex'), extensions.gen_salt('bf')) where id = 'mgmt';
delete from public.push_subs where role = 'mgmt';
update public.links set revoked = true;
revoke all on function public.link_ticket(text,text), public.link_board(text,boolean), public.work_get(text), public.work_act(text,text,text,bigint) from public;
do $$ begin
if exists (select 1 from pg_roles where rolname='anon') then
execute 'revoke all on function public.link_ticket(text,text), public.link_board(text,boolean), public.work_get(text), public.work_act(text,text,text,bigint) from anon';
end if;
end $$;

-- תזכורות לוועד: פנייה חדשה שלא טופלה 3 שעות / פנייה שהועברה ולא אושרה 24 שעות
create or replace function public._mgmt_watch() returns int language plpgsql security definer set search_path = public as $$
declare x record; nowms bigint := _nowms(); n int := 0;
begin
for x in select id, data from docs where col = 'tickets' and not deleted and data->>'status' not in ('done','closed') loop
if x.data->>'status' = 'new' and (x.data->'sent') is null and (x.data->>'created')::bigint < nowms - 3*3600000 and (x.data->>'sendRemind') is null then
insert into push_queue(target,title,body,url) values ('role:vaad','פנייה #'||(x.data->>'no')||' מחכה לטיפול הוועד', coalesce(x.data->>'title','')||' · דירה '||coalesce(x.data->>'apt','')||' · נפתחה לפני יותר מ-3 שעות', '#v-dash');
update docs set data = data || jsonb_build_object('sendRemind',nowms) where col = 'tickets' and id = x.id; n := n+1;
elsif x.data->>'to' = 'mgmt' and (x.data->'sent') is not null and (x.data->>'mgmtAck') is null and (x.data->'sent'->>'ts')::bigint < nowms - 24*3600000 and (x.data->>'ackRemind') is null then
insert into push_queue(target,title,body,url) values ('role:vaad','נכסי אריאל עוד לא אישרו את פנייה #'||(x.data->>'no'), 'הועברה ל'||coalesce(x.data->'sent'->>'name','נכסי אריאל')||' לפני יותר מיממה · כדאי להזכיר להם', '#v-dash');
update docs set data = data || jsonb_build_object('ackRemind',nowms) where col = 'tickets' and id = x.id; n := n+1;
end if;
end loop;
if n > 0 then perform _push_kick(); end if;
return n;
end $$;
revoke all on function public._mgmt_watch() from public;
do $$ begin if exists (select 1 from pg_roles where rolname='anon') then execute 'revoke all on function public._mgmt_watch() from anon'; end if; end $$;

select 'הוועד הוא המוקד — ממשק נכסי אריאל כובה' as "סטטוס", (select count(*) from public.sessions where role='mgmt') as "חיבורים של נכסי אריאל";
