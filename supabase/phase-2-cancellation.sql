-- Optional for other features; required for cancellation with retained history.
-- Run once in SQL Editor, after setup.sql and open-registration.sql.
begin;
set local search_path=public,extensions;
alter table public.chiroflow_appointments drop constraint if exists chiroflow_appointments_status_check;
alter table public.chiroflow_appointments add constraint chiroflow_appointments_status_check check(status in ('confirmed','cancelled'));
alter table public.chiroflow_appointments drop constraint if exists chiroflow_appointments_owner_overlap;
alter table public.chiroflow_appointments add constraint chiroflow_appointments_owner_overlap exclude using gist (owner_id with =,tstzrange(start_time,end_time,'[)') with &&) where (status='confirmed');
commit;
