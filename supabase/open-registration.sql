-- Run AFTER the original setup.sql. Safe to rerun. Requires empty old patient/appointment tables
-- or records already assigned to owners. Never silently deletes existing records.
begin;
create extension if not exists btree_gist with schema extensions;
set local search_path = public, extensions;
alter table public.chiroflow_patients add column if not exists owner_id uuid references auth.users(id) on delete cascade;
alter table public.chiroflow_appointments add column if not exists owner_id uuid references auth.users(id) on delete cascade;
alter table public.chiroflow_patients alter column owner_id set not null;
alter table public.chiroflow_appointments alter column owner_id set not null;
alter table public.chiroflow_patients drop constraint if exists chiroflow_patients_email_key;
alter table public.chiroflow_patients drop constraint if exists chiroflow_patients_owner_email_key;
alter table public.chiroflow_patients add constraint chiroflow_patients_owner_email_key unique(owner_id,email);
alter table public.chiroflow_appointments drop constraint if exists chiroflow_appointments_patient_id_fkey;
alter table public.chiroflow_appointments drop constraint if exists chiroflow_appointments_owner_patient_fkey;
alter table public.chiroflow_patients drop constraint if exists chiroflow_patients_owner_id_key;
alter table public.chiroflow_patients add constraint chiroflow_patients_owner_id_key unique(owner_id,id);
alter table public.chiroflow_appointments add constraint chiroflow_appointments_owner_patient_fkey foreign key(owner_id,patient_id) references public.chiroflow_patients(owner_id,id) on delete cascade;
-- Remove the original global overlap exclusion (auto-generated name varies).
do $$ declare c record; begin
 for c in select conname from pg_constraint where conrelid='public.chiroflow_appointments'::regclass and contype='x' loop
 execute format('alter table public.chiroflow_appointments drop constraint %I',c.conname);
 end loop;
end $$;
alter table public.chiroflow_appointments add constraint chiroflow_appointments_owner_overlap exclude using gist (owner_id with =, tstzrange(start_time,end_time,'[)') with &&);
create table if not exists public.chiroflow_usage(day date not null, owner_key text not null, turns integer not null default 0, primary key(day,owner_key));
alter table public.chiroflow_usage enable row level security;
revoke all on public.chiroflow_usage from public, anon, authenticated;
-- Atomic daily cap: 60 turns/account and 300 total, UTC. Only the server can call it.
create or replace function public.chiroflow_take_turn(p_owner uuid) returns boolean
language plpgsql security definer set search_path=pg_catalog,public as $$
declare d date := (now() at time zone 'UTC')::date; g integer; u integer;
begin
 insert into public.chiroflow_usage(day,owner_key) values(d,'global') on conflict do nothing;
 select turns into g from public.chiroflow_usage where day=d and owner_key='global' for update;
 if g>=300 then return false; end if;
 insert into public.chiroflow_usage(day,owner_key) values(d,p_owner::text) on conflict do nothing;
 select turns into u from public.chiroflow_usage where day=d and owner_key=p_owner::text for update;
 if u>=60 then return false; end if;
 update public.chiroflow_usage set turns=turns+1 where day=d and owner_key in ('global',p_owner::text);
 return true;
end $$;
revoke all on function public.chiroflow_take_turn(uuid) from public, anon, authenticated;
grant execute on function public.chiroflow_take_turn(uuid) to service_role;
commit;
