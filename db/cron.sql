-- Once, on Supabase only: every 10 minutes ask the function "pay" to look, if something waits. Finds payments of clients who closed the page.
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;
select cron.schedule('oryx-pay','*/10 * * * *',$$select oryx.kick() where exists(select 1 from oryx.payments where status in('auszahlen','stornieren','erstatten') or (status='offen' and session_at>now()-interval '26 hours'))$$);
