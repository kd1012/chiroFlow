-- Dedicated MVP tables avoid altering any existing clinic data. Run as postgres in SQL Editor.
begin;
create table if not exists public.chiroflow_patients (
 id uuid primary key default gen_random_uuid(), first_name text not null, last_name text not null,
 email text not null unique check (email=lower(email)), phone text not null,
 consent_at timestamptz not null default now(), created_at timestamptz not null default now());
create table if not exists public.chiroflow_appointments (
 id uuid primary key default gen_random_uuid(), patient_id uuid not null references public.chiroflow_patients(id),
 booking_key uuid not null unique, appointment_date date not null, start_time timestamptz not null,
 end_time timestamptz not null check (end_time=start_time+interval '30 minutes'),
 status text not null default 'confirmed' check (status='confirmed'), confirmation_generated boolean not null default false,
 created_at timestamptz not null default now(),
 exclude using gist (tstzrange(start_time,end_time,'[)') with &&));
create table if not exists public.chiroflow_sessions (
 id uuid primary key, owner_id uuid not null references auth.users(id) on delete cascade,
 state jsonb not null, version integer not null default 0, lock_until timestamptz);
alter table public.chiroflow_patients enable row level security;
alter table public.chiroflow_appointments enable row level security;
alter table public.chiroflow_sessions enable row level security;
revoke all on public.chiroflow_patients, public.chiroflow_appointments, public.chiroflow_sessions from anon, authenticated;
grant select,insert,update,delete on public.chiroflow_patients, public.chiroflow_appointments, public.chiroflow_sessions to service_role;
commit;
