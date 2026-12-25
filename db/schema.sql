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

-- signatures of contracts that ended with a block; no web role can reach this table
create table if not exists oryx.old_signatures(ref text not null,contract_version text,signed_at timestamptz not null,signed_name text,signed_address text,ended_at timestamptz not null default now());
alter table oryx.old_signatures enable row level security;
revoke all on oryx.old_signatures from public,anon,authenticated;

-- who is asking? an accepted photographer, and one with a signed current contract
create or replace function oryx.me() returns text language sql stable security definer set search_path='' as
$$select ref from public.photographers where user_id=auth.uid() and status='angenommen'$$;
create or replace function oryx.signed() returns boolean language sql stable security definer set search_path='' as
$$select exists(select 1 from public.photographers p join public.contracts c on c.version=p.contract_version and c.ready where p.user_id=auth.uid() and p.status='angenommen' and p.signed_at is not null)$$;

alter table public.contracts enable row level security;
alter table public.photographers enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
revoke all on public.contracts,public.photographers,public.jobs,public.applications from anon,authenticated;
grant usage on schema oryx to anon,authenticated;
revoke all on all functions in schema oryx from public;
grant execute on function oryx.me(),oryx.signed() to anon,authenticated;
grant select on public.jobs to anon,authenticated;
grant select on public.contracts,public.applications to authenticated;
grant select(ref,name,email,level,city,country,contract_version,signed_at,signed_name) on public.photographers to authenticated;

drop policy if exists p on public.jobs;
create policy p on public.jobs for select to anon,authenticated using(status in('offen','vergeben') and (scope='public' or (select oryx.signed())));
drop policy if exists p on public.contracts;
create policy p on public.contracts for select to authenticated using(ready and (select oryx.me()) is not null);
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
  if not exists(select 1 from public.contracts where version=p_version and ready) then raise exception 'contract not open' using errcode='22023'; end if;
  update public.photographers set contract_version=p_version,signed_at=now(),signed_name=trim(p_name),signed_address=trim(p_address) where ref=r and (signed_at is null or contract_version is distinct from p_version);
end$$;
create or replace function public.apply_job(p_ref text,p_job text,p_price int,p_message text) returns void language plpgsql security definer set search_path='' as $$
declare r text:=oryx.me();j public.jobs;l text;
begin
  if r is null or not oryx.signed() then raise exception 'no access' using errcode='42501'; end if;
  select * into j from public.jobs where id=p_job and status='offen';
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

-- ORYX: one entry for the dashboard. The argument is base64 of a JSON object, so no visitor text ever becomes SQL.
create or replace function oryx.run(b64 text) returns jsonb language plpgsql set search_path='' as $$
declare a jsonb:=convert_from(decode(b64,'base64'),'UTF8')::jsonb;d text:=a->>'do';n int;
begin
  if d='accept' then  -- back after a block: the old signature moves to the archive, the contract has to be signed again
    with old as(select ref,contract_version,signed_at,signed_name,signed_address from public.photographers where ref=a->>'ref' and status='gesperrt' and signed_at is not null for update),
      kept as(insert into oryx.old_signatures(ref,contract_version,signed_at,signed_name,signed_address) select * from old returning ref)
    update public.photographers p set contract_version=null,signed_at=null,signed_name=null,signed_address=null from kept where p.ref=kept.ref;
    insert into public.photographers(ref,name,email,level,city,country,code_hash,code_until)
    values(a->>'ref',a->>'name',lower(a->>'email'),a->>'level',a->>'city',a->>'country',encode(sha256(convert_to(a->>'code','UTF8')),'hex'),now()+interval '30 days')
    on conflict(ref) do update set name=excluded.name,email=excluded.email,level=excluded.level,city=excluded.city,country=excluded.country,status='angenommen',code_hash=excluded.code_hash,code_until=excluded.code_until;
  elsif d='block' then update public.photographers set status='gesperrt',code_hash=null,code_until=null where ref=a->>'ref';
  elsif d='job' then
    insert into public.jobs(id,title,kind,city,country,date,budget,text,level,status,scope)
    values(a->>'id',a->>'title',a->>'kind',a->>'city',a->>'country',coalesce(a->>'date','flexibel'),(a->>'budget')::int,coalesce(a->>'text',''),coalesce(a->>'level','alle'),coalesce(a->>'status','offen'),coalesce(a->>'scope','public'))
    on conflict(id) do update set title=excluded.title,kind=excluded.kind,city=excluded.city,country=excluded.country,date=excluded.date,budget=excluded.budget,text=excluded.text,level=excluded.level,status=excluded.status,scope=excluded.scope;
  elsif d='job_status' then update public.jobs set status=a->>'status' where id=a->>'id';
  elsif d='application' then update public.applications set status=a->>'status' where ref=a->>'ref';
  elsif d='contract' then  -- text can change until it is released; after that a new version is needed
    insert into public.contracts(version,body,ready) values(a->>'version',a->'body',coalesce((a->>'ready')::boolean,false))
    on conflict(version) do update set body=excluded.body,ready=excluded.ready where not public.contracts.ready;
  elsif d='overview' then return jsonb_build_object(
    'contracts',coalesce((select jsonb_agg(jsonb_build_object('version',version,'ready',ready)) from public.contracts),'[]'),
    'photographers',coalesce((select jsonb_agg(jsonb_build_object('ref',ref,'status',status,'joined',user_id is not null,'contract',case when signed_at is null then null else contract_version end,'signed_at',signed_at,'signed_name',signed_name,'signed_address',signed_address)) from public.photographers),'[]'),
    'jobs',coalesce((select jsonb_agg(jsonb_build_object('id',id,'status',status,'scope',scope)) from public.jobs),'[]'),
    'applications',coalesce((select jsonb_agg(to_jsonb(x)) from public.applications x),'[]'));
  else raise exception 'unknown action %',d; end if;
  get diagnostics n=row_count;
  if n=0 then raise exception 'nothing found for %',d; end if;
  return jsonb_build_object('ok',true);
end$$;
revoke all on function oryx.run(text) from public,anon,authenticated;
