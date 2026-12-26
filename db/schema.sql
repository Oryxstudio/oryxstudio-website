-- ORYX shoot platform: accepted photographers, contracts, jobs, applications.
-- Visitors and photographers reach only what the policies below allow. ORYX itself works through oryx.run(), which is not exposed to the web.
create schema if not exists oryx;
revoke all on schema oryx from public;

create table if not exists public.contracts(
  version text primary key, body jsonb not null, ready boolean not null default false, created_at timestamptz not null default now());
create table if not exists public.photographers(
  ref text primary key check(ref ~ '^P-[A-Z0-9]{6}$'),
  user_id uuid unique references auth.users(id) on delete set null,
  name text not null, email text not null, level text not null check(level in('talent','profi')), city text, country text not null check(country ~ '^[A-Z]{2}$'),
  status text not null default 'angenommen' check(status in('angenommen','gesperrt')),
  code_hash text, code_until timestamptz,
  contract_version text references public.contracts(version), signed_at timestamptz, signed_name text, signed_address text,
  created_at timestamptz not null default now());
create table if not exists public.jobs(
  id text primary key check(id ~ '^S-[A-Z0-9]{4,10}$'), title text not null, kind text not null, city text not null, country text not null check(country ~ '^[A-Z]{2}$'),
  date text not null default 'flexibel' check(date='flexibel' or date ~ '^\d{4}-\d{2}-\d{2}$'), budget int check(budget>=0), text text not null default '',
  level text not null default 'alle' check(level in('alle','profi')), status text not null default 'offen' check(status in('offen','vergeben','zu')),
  scope text not null default 'public' check(scope in('public','members')), posted date not null default current_date);
create table if not exists public.applications(
  ref text primary key check(ref ~ '^F-[A-Z0-9]{6}$'), job text not null references public.jobs(id) on delete cascade,
  photographer text not null references public.photographers(ref) on delete cascade,
  price int not null check(price between 0 and 999999), message text not null default '' check(length(message)<=600),
  status text not null default 'neu' check(status in('neu','gewaehlt','abgelehnt')), created_at timestamptz not null default now(),
  unique(job,photographer));

alter table public.photographers add column if not exists block_reason text;
alter table public.applications add column if not exists reason text;
-- signatures of contracts that ended with a block; no web role can reach this table
create table if not exists oryx.old_signatures(ref text not null,contract_version text,signed_at timestamptz not null,signed_name text,signed_address text,ended_at timestamptz not null default now());
alter table oryx.old_signatures enable row level security;
revoke all on oryx.old_signatures from public,anon,authenticated;

-- who is asking? an accepted photographer, and one with a signed current contract
create or replace function oryx.me() returns text language sql stable security definer set search_path='' as
$$select ref from public.photographers where user_id=auth.uid() and status='angenommen'$$;
-- samples (contract TEST-…, job S-TEST…) are only for sample photographers (P-TEST…), everything else only for real ones
create or replace function oryx.fits(x text) returns boolean language sql stable security definer set search_path='' as
$$select x ~ '^(S-)?TEST'=coalesce(oryx.me() like 'P-TEST%',false)$$;
create or replace function oryx.signed() returns boolean language sql stable security definer set search_path='' as
$$select exists(select 1 from public.photographers p join public.contracts c on c.version=p.contract_version and c.ready where p.user_id=auth.uid() and p.status='angenommen' and p.signed_at is not null and oryx.fits(c.version))$$;

alter table public.contracts enable row level security;
alter table public.photographers enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
revoke all on public.contracts,public.photographers,public.jobs,public.applications from anon,authenticated;
grant usage on schema oryx to anon,authenticated;
revoke all on all functions in schema oryx from public;
grant execute on function oryx.me(),oryx.signed(),oryx.fits(text) to anon,authenticated;
grant select on public.jobs to anon,authenticated;
grant select on public.contracts,public.applications to authenticated;
grant select(ref,name,email,level,city,country,contract_version,signed_at,signed_name) on public.photographers to authenticated;

drop policy if exists p on public.jobs;
create policy p on public.jobs for select to anon,authenticated using(status in('offen','vergeben') and (scope='public' or (select oryx.signed())) and (id !~ '^S-TEST' or oryx.fits(id)));
drop policy if exists p on public.contracts;
create policy p on public.contracts for select to authenticated using(ready and (select oryx.me()) is not null and oryx.fits(version));
drop policy if exists p on public.photographers;
create policy p on public.photographers for select to authenticated using(user_id=(select auth.uid()) and status='angenommen');
drop policy if exists p on public.applications;
create policy p on public.applications for select to authenticated using(photographer=(select oryx.me()));

-- what a photographer may do
create or replace function public.sign_contract(p_version text,p_name text,p_address text) returns void language plpgsql security definer set search_path='' as $$
declare r text:=oryx.me();
begin
  if r is null then raise exception 'no access' using errcode='42501'; end if;
  if length(trim(p_name))<3 or length(trim(p_address))<8 or length(p_name)>120 or length(p_address)>300 then raise exception 'name or address missing' using errcode='22023'; end if;
  if not exists(select 1 from public.contracts where version=p_version and ready and oryx.fits(version)) then raise exception 'contract not open' using errcode='22023'; end if;
  update public.photographers set contract_version=p_version,signed_at=now(),signed_name=trim(p_name),signed_address=trim(p_address) where ref=r and (signed_at is null or contract_version is distinct from p_version);
end$$;
create or replace function public.apply_job(p_ref text,p_job text,p_price int,p_message text) returns void language plpgsql security definer set search_path='' as $$
declare r text:=oryx.me();j public.jobs;l text;
begin
  if r is null or not oryx.signed() then raise exception 'no access' using errcode='42501'; end if;
  select * into j from public.jobs where id=p_job and status='offen' and oryx.fits(id);
  if j.id is null then raise exception 'job closed' using errcode='22023'; end if;
  select level into l from public.photographers where ref=r;
  if j.level='profi' and l<>'profi' then raise exception 'professionals only' using errcode='42501'; end if;
  insert into public.applications(ref,job,photographer,price,message) values(p_ref,p_job,r,case when j.budget=0 then 0 else p_price end,coalesce(p_message,''));
end$$;
revoke all on function public.sign_contract(text,text,text),public.apply_job(text,text,int,text) from public,anon;
grant execute on function public.sign_contract(text,text,text),public.apply_job(text,text,int,text) to authenticated;

-- the join function (server side): an invitation code opens an account, or sets a new password. The code dies when the account is linked.
create or replace function public.check_code(p_ref text,p_code text) returns table(email text,user_id uuid) language sql stable security definer set search_path='' as
$$select p.email,coalesce(p.user_id,(select u.id from auth.users u where lower(u.email)=p.email limit 1)) from public.photographers p
  where p.ref=p_ref and p.status='angenommen' and p.code_until>now() and p.code_hash=encode(sha256(convert_to(p_code,'UTF8')),'hex')$$;
create or replace function public.link_user(p_ref text,p_code text,p_user uuid) returns boolean language sql security definer set search_path='' as
$$with x as(update public.photographers p set user_id=p_user,code_hash=null,code_until=null where p.ref=p_ref and p.status='angenommen' and p.code_until>now()
  and p.code_hash=encode(sha256(convert_to(p_code,'UTF8')),'hex') returning 1) select exists(select 1 from x)$$;
revoke all on function public.check_code(text,text),public.link_user(text,text,uuid) from public,anon,authenticated;
grant execute on function public.check_code(text,text),public.link_user(text,text,uuid) to service_role;

-- requests from the forms of the website. The function "request" writes them, only ORYX reads them.
create table if not exists oryx.requests(
  ref text primary key, tag text not null, mark text not null, name text not null, email text not null, phone text not null default '', company text not null default '',
  rows jsonb not null, page text not null default '', lang text not null default 'en', created_at timestamptz not null default now(), done_at timestamptz);
create index if not exists requests_new on oryx.requests(created_at desc);
alter table oryx.requests enable row level security;
revoke all on oryx.requests from public,anon,authenticated;
-- 'ok' also when the same request arrives twice. At most 6 an hour from one address and 60 in 10 minutes from all, against floods.
create or replace function public.request_add(p jsonb) returns text language plpgsql security definer set search_path='' as $$
begin
  if exists(select 1 from oryx.requests where ref=p->>'ref') then return 'ok'; end if;
  if (select count(*) from oryx.requests where created_at>now()-interval '1 hour' and lower(email)=lower(p->>'email'))>=6
    or (select count(*) from oryx.requests where created_at>now()-interval '10 minutes')>=60 then return 'busy'; end if;
  insert into oryx.requests(ref,tag,mark,name,email,phone,company,rows,page,lang)
    values(p->>'ref',p->>'tag',p->>'mark',p->>'name',p->>'email',p->>'phone',p->>'company',p->'rows',p->>'page',p->>'lang') on conflict do nothing;
  return 'ok';
end$$;
revoke all on function public.request_add(jsonb) from public,anon,authenticated;
grant execute on function public.request_add(jsonb) to service_role;

-- payments. Stripe holds the money, this table only says what was agreed and what has to happen next. The edge function "pay" does it and writes the result.
-- P-TEST… photographers belong to Stripe's test mode, everyone else to live payments; the function never mixes them.
-- offen -> bezahlt -> erledigt -> auszahlen -> ausgezahlt | problem | erstatten -> erstattet (100 %) or auszahlen (50 %) | stornieren -> storniert
alter table public.photographers add column if not exists stripe_account text,add column if not exists stripe_ready boolean not null default false;
create table if not exists oryx.payments(
  ref text primary key references public.applications(ref), token text not null unique default replace(gen_random_uuid()::text,'-',''),
  amount int not null check(amount>=100), fee int not null check(fee between 0 and amount), test boolean not null,
  status text not null default 'offen' check(status in('offen','bezahlt','erledigt','problem','auszahlen','ausgezahlt','stornieren','storniert','erstatten','erstattet')),
  attempt int not null default 0, session text, session_at timestamptz, intent text, paid_at timestamptz, done_at timestamptz,
  refund int check(refund in(50,100)), payout_amount int, payout text, paid_out_at timestamptz, error text, created_at timestamptz not null default now());
create table if not exists oryx.gate(one boolean primary key default true check(one), last timestamptz not null default '-infinity');
insert into oryx.gate default values on conflict do nothing;
alter table oryx.payments enable row level security;
alter table oryx.gate enable row level security;
revoke all on oryx.payments,oryx.gate from public,anon,authenticated;

create or replace function oryx.pay_row(x oryx.payments) returns jsonb language sql stable set search_path='' as
$$select to_jsonb(x)||jsonb_build_object('title',j.title,'kind',j.kind,'city',j.city,'country',j.country,'date',j.date,'photographer',p.name,'blocked',p.status<>'angenommen','account',p.stripe_account,'ready',p.stripe_ready)
  from public.applications a join public.jobs j on j.id=a.job join public.photographers p on p.ref=a.photographer where a.ref=x.ref$$;
create or replace function public.pay_get(p_token text) returns jsonb language sql stable security definer set search_path='' as
$$select oryx.pay_row(x) from oryx.payments x where x.token=p_token$$;
-- everything that waits for Stripe; at most once in 10 seconds, because anyone may ask the function to look
create or replace function public.pay_todo() returns jsonb language plpgsql security definer set search_path='' as $$
begin
  update oryx.gate set last=now() where last<now()-interval '10 seconds';
  if not found then return '[]'; end if;
  return coalesce((select jsonb_agg(oryx.pay_row(x)) from oryx.payments x where x.status in('auszahlen','stornieren','erstatten') or (x.status='offen' and x.session_at>now()-interval '26 hours')),'[]');
end$$;
-- moves a payment on, but only from the state the function has seen
create or replace function public.pay_set(p_ref text,p_from text,p jsonb) returns boolean language plpgsql security definer set search_path='' as $$
begin
  update oryx.payments x set status=coalesce(p->>'status',x.status),attempt=coalesce((p->>'attempt')::int,x.attempt),session=coalesce(p->>'session',x.session),session_at=case when p?'session' then now() else x.session_at end,
    intent=coalesce(p->>'intent',x.intent),payout_amount=coalesce((p->>'payout_amount')::int,x.payout_amount),payout=coalesce(p->>'payout',x.payout),error=p->>'error',
    refund=coalesce((p->>'refund')::int,x.refund),paid_at=case when p?'intent' then coalesce(x.paid_at,now()) else x.paid_at end,paid_out_at=case when p?'payout' then now() else x.paid_out_at end
  where x.ref=p_ref and x.status=p_from;
  return found;
end$$;
create or replace function public.pay_account(p_user uuid) returns jsonb language sql stable security definer set search_path='' as
$$select jsonb_build_object('ref',p.ref,'name',p.name,'email',p.email,'country',p.country,'account',p.stripe_account,'ready',p.stripe_ready) from public.photographers p join public.contracts c on c.version=p.contract_version and c.ready
  where p.user_id=p_user and p.status='angenommen' and p.signed_at is not null$$;
create or replace function public.pay_account_of(p_account text) returns jsonb language sql stable security definer set search_path='' as
$$select jsonb_build_object('ref',ref,'account',stripe_account,'ready',stripe_ready) from public.photographers where stripe_account=p_account$$;
create or replace function public.pay_ref(p_ref text) returns jsonb language sql stable security definer set search_path='' as
$$select oryx.pay_row(x) from oryx.payments x where x.ref=p_ref$$;
create or replace function public.pay_account_set(p_ref text,p_account text,p_ready boolean) returns void language sql security definer set search_path='' as
$$update public.photographers set stripe_account=p_account,stripe_ready=p_ready where ref=p_ref and (stripe_account is null or stripe_account=p_account)$$;
revoke all on function public.pay_get(text),public.pay_todo(),public.pay_set(text,text,jsonb),public.pay_account(uuid),public.pay_account_of(text),public.pay_ref(text),public.pay_account_set(text,text,boolean) from public,anon,authenticated;
grant execute on function public.pay_get(text),public.pay_todo(),public.pay_set(text,text,jsonb),public.pay_account(uuid),public.pay_account_of(text),public.pay_ref(text),public.pay_account_set(text,text,boolean) to service_role;
-- the photographer sees the state of the own payments and reports a finished shoot
create or replace function public.my_payments() returns table(ref text,status text) language sql stable security definer set search_path='' as
$$select x.ref,x.status from oryx.payments x join public.applications a on a.ref=x.ref where a.photographer=oryx.me()$$;
create or replace function public.shoot_done(p_ref text) returns void language plpgsql security definer set search_path='' as $$
begin
  update oryx.payments x set status='erledigt',done_at=now() from public.applications a join public.jobs j on j.id=a.job
    where a.ref=x.ref and x.ref=p_ref and a.photographer=oryx.me() and x.status='bezahlt' and (j.date='flexibel' or j.date<=to_char(now()+interval '14 hours','YYYY-MM-DD'));
  if not found then raise exception 'not open' using errcode='22023'; end if;
end$$;
revoke all on function public.my_payments(),public.shoot_done(text) from public,anon;
grant execute on function public.my_payments(),public.shoot_done(text) to authenticated;
-- asks the edge function to look now; it needs no secret, because it only does what this table says. Without pg_net (local test) nothing happens.
create or replace function oryx.kick() returns void language plpgsql set search_path='' as $$
begin
  if to_regnamespace('net') is not null then execute $q$select net.http_post(url:='https://cbkuzeenaihvlnyzqtzt.supabase.co/functions/v1/pay',body:='{"do":"sync"}'::jsonb)$q$; end if;
end$$;
revoke all on function oryx.pay_row(oryx.payments),oryx.kick() from public,anon,authenticated;

-- ORYX: one entry for the dashboard. The argument is base64 of a JSON object, so no visitor text ever becomes SQL.
create or replace function oryx.run(b64 text) returns jsonb language plpgsql set search_path='' as $$
declare a jsonb:=convert_from(decode(b64,'base64'),'UTF8')::jsonb;d text:=a->>'do';n int;k text;
begin
  if d='accept' then  -- back after a block: the old signature moves to the archive, the contract has to be signed again
    with old as(select ref,contract_version,signed_at,signed_name,signed_address from public.photographers where ref=a->>'ref' and status='gesperrt' and signed_at is not null for update),
      kept as(insert into oryx.old_signatures(ref,contract_version,signed_at,signed_name,signed_address) select * from old returning ref)
    update public.photographers p set contract_version=null,signed_at=null,signed_name=null,signed_address=null from kept where p.ref=kept.ref;
    insert into public.photographers(ref,name,email,level,city,country,code_hash,code_until)
    values(a->>'ref',a->>'name',lower(a->>'email'),a->>'level',a->>'city',a->>'country',encode(sha256(convert_to(a->>'code','UTF8')),'hex'),now()+interval '30 days')
    on conflict(ref) do update set name=excluded.name,email=excluded.email,level=excluded.level,city=excluded.city,country=excluded.country,status='angenommen',block_reason=null,code_hash=excluded.code_hash,code_until=excluded.code_until;
  elsif d='block' then update public.photographers set status='gesperrt',block_reason=a->>'reason',code_hash=null,code_until=null where ref=a->>'ref';
  elsif d='job' then
    insert into public.jobs(id,title,kind,city,country,date,budget,text,level,status,scope)
    values(a->>'id',a->>'title',a->>'kind',a->>'city',a->>'country',coalesce(a->>'date','flexibel'),(a->>'budget')::int,coalesce(a->>'text',''),coalesce(a->>'level','alle'),coalesce(a->>'status','offen'),coalesce(a->>'scope','public'))
    on conflict(id) do update set title=excluded.title,kind=excluded.kind,city=excluded.city,country=excluded.country,date=excluded.date,budget=excluded.budget,text=excluded.text,level=excluded.level,status=excluded.status,scope=excluded.scope;
  elsif d='job_status' then update public.jobs set status=a->>'status' where id=a->>'id';
  elsif d='application' then update public.applications set status=a->>'status',reason=a->>'reason' where ref=a->>'ref';
  elsif d='contract' then  -- text can change until it is released; after that a new version is needed
    insert into public.contracts(version,body,ready) values(a->>'version',a->'body',coalesce((a->>'ready')::boolean,false))
    on conflict(version) do update set body=excluded.body,ready=excluded.ready where not public.contracts.ready;
  elsif d='payment' then  -- the link for the client: zahlung.html#<token>. Asking again gives the same link.
    if not exists(select 1 from public.applications where ref=a->>'application' and status='gewaehlt' and price>0) then raise exception 'choose the photographer first; a free shoot needs no payment'; end if;
    if not exists(select 1 from public.applications x join public.photographers p on p.ref=x.photographer where x.ref=a->>'application' and p.stripe_ready and p.status='angenommen') then raise exception 'the photographer has not set up payouts yet'; end if;
    if exists(select 1 from public.applications x join public.jobs j on j.id=x.job where x.ref=a->>'application' and j.date<>'flexibel' and j.date::date>current_date+60) then raise exception 'the shoot is more than 60 days away'; end if;
    insert into oryx.payments(ref,amount,fee,test) select ref,price*100,price*15,photographer like 'P-TEST%' from public.applications where ref=a->>'application'
    on conflict(ref) do update set status='offen',session=null,session_at=null,refund=null,error=null where oryx.payments.status='storniert';
    select token into k from oryx.payments where ref=a->>'application';
    return jsonb_build_object('ok',true,'token',k);
  elsif d='payment_done' then update oryx.payments set status='erledigt',done_at=coalesce(done_at,now()),error=null where ref=a->>'application' and status in('bezahlt','problem');
  elsif d='payment_problem' then update oryx.payments set status='problem' where ref=a->>'application' and status in('bezahlt','erledigt');
  elsif d='payout' then  -- three days for a complaint
    update oryx.payments set status='auszahlen',payout_amount=amount-fee where ref=a->>'application' and status='erledigt' and done_at<=now()-interval '3 days';
  elsif d='refund' then  -- 100: all back. 50: late cancellation, the other half goes to the photographer, nothing to ORYX. Not paid yet: the link closes.
    update oryx.payments set status=case when status='offen' then 'stornieren' else 'erstatten' end,refund=(a->>'percent')::int where ref=a->>'application' and status in('offen','bezahlt','erledigt','problem') and a->>'percent' in('50','100');
  elsif d='requests' then return jsonb_build_object('ok',true,'requests',coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (select * from oryx.requests order by created_at desc limit 200) x),'[]'));
  elsif d='request_done' then update oryx.requests set done_at=coalesce(done_at,now()) where ref=a->>'ref';
  elsif d='requests_purge' then  -- days: how long requests are kept
    if coalesce((a->>'days')::int,0)<30 then raise exception 'days must be 30 or more'; end if;
    delete from oryx.requests where created_at<now()-make_interval(days=>(a->>'days')::int);
    get diagnostics n=row_count; return jsonb_build_object('ok',true,'deleted',n);
  elsif d='backup' then  -- everything but invitation codes and payment links; to be kept in a private place
    return jsonb_build_object('at',now(),'contracts',(select jsonb_agg(to_jsonb(x)) from public.contracts x),'photographers',(select jsonb_agg(to_jsonb(x)-'code_hash'-'code_until') from public.photographers x),
    'jobs',(select jsonb_agg(to_jsonb(x)) from public.jobs x),'applications',(select jsonb_agg(to_jsonb(x)) from public.applications x),'payments',(select jsonb_agg(to_jsonb(x)-'token') from oryx.payments x),
    'old_signatures',(select jsonb_agg(to_jsonb(x)) from oryx.old_signatures x),'requests',(select jsonb_agg(to_jsonb(x)) from oryx.requests x));
  elsif d='overview' then return jsonb_build_object(
    'contracts',coalesce((select jsonb_agg(jsonb_build_object('version',version,'ready',ready)) from public.contracts),'[]'),
    'photographers',coalesce((select jsonb_agg(jsonb_build_object('ref',ref,'status',status,'joined',user_id is not null,'contract',case when signed_at is null then null else contract_version end,'signed_at',signed_at,'signed_name',signed_name,'signed_address',signed_address,'payouts',case when stripe_ready then 'bereit' when stripe_account is null then 'fehlt' else 'offen' end)) from public.photographers),'[]'),
    'jobs',coalesce((select jsonb_agg(jsonb_build_object('id',id,'status',status,'scope',scope)) from public.jobs),'[]'),
    'applications',coalesce((select jsonb_agg(to_jsonb(x)) from public.applications x),'[]'),
    'payments',coalesce((select jsonb_agg(to_jsonb(x)-'session'-'intent'-'attempt'||jsonb_build_object('pay_by',x.paid_at::date+85,'payout_from',(x.done_at+interval '3 days'))) from oryx.payments x),'[]'));
  else raise exception 'unknown action %',d; end if;
  get diagnostics n=row_count;
  if n=0 then raise exception 'nothing found for %',d; end if;
  if d in('payout','refund') then perform oryx.kick(); end if;
  return jsonb_build_object('ok',true);
end$$;
revoke all on function oryx.run(text) from public,anon,authenticated;
