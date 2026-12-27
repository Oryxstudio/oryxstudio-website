-- one thank-you email per request. The function "request" asks here before it sends.
-- At most 2 a day to one address and 80 a day in all: nobody can flood a stranger's mailbox, and the sender's free limit of 100 a day holds.
alter table oryx.requests add column if not exists mailed_at timestamptz;
create or replace function public.mail_claim(p_ref text) returns boolean language plpgsql security definer set search_path='' as $$
declare r oryx.requests;
begin
  perform pg_advisory_xact_lock(hashtext('oryx.mail_claim'));
  select * into r from oryx.requests where ref=p_ref;
  if r.ref is null or r.mailed_at is not null or r.created_at<now()-interval '1 hour'
    or (select count(*) from oryx.requests where mailed_at>now()-interval '1 day' and lower(email)=lower(r.email))>=2
    or (select count(*) from oryx.requests where mailed_at>now()-interval '1 day')>=80 then return false; end if;
  update oryx.requests set mailed_at=now() where ref=p_ref;
  return true;
end$$;
revoke all on function public.mail_claim(text) from public,anon,authenticated;
grant execute on function public.mail_claim(text) to service_role;
