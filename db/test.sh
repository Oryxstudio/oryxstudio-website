#!/bin/bash
# Checks the access rules on a throwaway local Postgres. Usage: db/test.sh
set -e; D=$(mktemp -d); B=/usr/lib/postgresql/16/bin; H=$(cd "$(dirname "$0")"; pwd); cp "$H/schema.sql" $D/; chown -R postgres $D
trap 'su postgres -c "$B/pg_ctl -D $D/db stop -m immediate >/dev/null"; rm -rf $D' EXIT
su postgres -c "$B/initdb -D $D/db -A trust >/dev/null && $B/pg_ctl -w -D $D/db -o '-k $D -p 5999 -c listen_addresses=' -l $D/log start >/dev/null"
P="psql -h $D -p 5999 -U postgres -qAt -v ON_ERROR_STOP=1"
$P -c "create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key,email text);create function auth.uid() returns uuid language sql stable as \$\$select nullif(current_setting('test.uid',true),'')::uuid\$\$;grant usage on schema auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;alter default privileges in schema public grant all on tables to anon,authenticated,service_role;alter default privileges in schema public grant all on functions to anon,authenticated,service_role"
$P -f $D/schema.sql 2>/dev/null; $P -f $D/schema.sql 2>/dev/null   # twice: it must be repeatable
U1=11111111-1111-1111-1111-111111111111; U2=22222222-2222-2222-2222-222222222222; fail=0
run(){ $P -c "select oryx.run('$(printf %s "$1"|base64 -w0)')"; }
as(){ $P -c "set role $1;set test.uid='$2';$3" 2>&1|sed 's/^ERROR:  //'|head -1; }
is(){ if [[ "$2" == $3 ]];then echo "ok   $1";else echo "FAIL $1: got '$2', wanted '$3'";fail=1;fi; }
$P -c "insert into auth.users values('$U1','a@x.de'),('$U2','b@x.de')"
CODE=ABCDEFGHJKLMNPQRSTUV
run '{"do":"accept","ref":"P-AAAAAA","name":"O'"'"'Neil; drop table jobs","email":"A@x.de","level":"talent","city":"Rostock","country":"DE","code":"'$CODE'"}' >/dev/null
run '{"do":"job","id":"S-OPEN01","title":"offen","kind":"auto","city":"Köln","country":"DE","budget":200}' >/dev/null
run '{"do":"job","id":"S-MEMB01","title":"intern","kind":"auto","city":"Köln","country":"DE","budget":200,"scope":"members"}' >/dev/null
run '{"do":"job","id":"S-PROF01","title":"profi","kind":"auto","city":"Köln","country":"DE","budget":200,"level":"profi"}' >/dev/null
run '{"do":"contract","version":"v1","body":[["a","b"]]}' >/dev/null
is "visitor sees public jobs only" "$(as anon '' 'select count(*) from jobs')" 2
is "visitor cannot read photographers" "$(as anon '' 'select ref from photographers')" "permission denied*"
is "visitor cannot run ORYX actions" "$(as anon '' "select oryx.run('e30=')")" "permission denied*"
is "photographer cannot run ORYX actions" "$(as authenticated $U1 "select oryx.run('e30=')")" "permission denied*"
is "visitor cannot check codes" "$(as anon '' "select check_code('P-AAAAAA','$CODE')")" "permission denied*"
is "wrong code" "$(as service_role '' "select count(*) from check_code('P-AAAAAA','XBCDEFGHJKLMNPQRSTUV')")" 0
is "right code finds email and an account made before" "$(as service_role '' "select email,user_id from check_code('P-AAAAAA','$CODE')")" "a@x.de|$U1"
is "account without acceptance sees no profile" "$(as authenticated $U2 'select count(ref) from photographers')" 0
is "link with wrong code" "$(as service_role '' "select link_user('P-AAAAAA','XBCDEFGHJKLMNPQRSTUV','$U2')")" f
is "link" "$(as service_role '' "select link_user('P-AAAAAA','$CODE','$U1')")" t
is "code works once" "$(as service_role '' "select link_user('P-AAAAAA','$CODE','$U2')")" f
is "accepted sees own profile" "$(as authenticated $U1 'select ref from photographers')" P-AAAAAA
is "code hash stays hidden" "$(as authenticated $U1 'select code_hash from photographers')" "permission denied*"
is "draft contract hidden" "$(as authenticated $U1 'select count(*) from contracts')" 0
is "draft contract cannot be signed" "$(as authenticated $U1 "select sign_contract('v1','Anna Test','Weg 1, 18055 Rostock')")" "contract not open"
run '{"do":"contract","version":"v1","body":[["a","b"]],"ready":true}' >/dev/null
is "released contract cannot change" "$(run '{"do":"contract","version":"v1","body":[["x","y"]]}' 2>&1|head -1)" "*nothing found*"
is "members jobs closed before signing" "$(as authenticated $U1 'select count(*) from jobs')" 2
is "no application before signing" "$(as authenticated $U1 "select apply_job('F-AAAAAA','S-OPEN01',150,'')")" "no access"
is "stranger cannot sign" "$(as authenticated $U2 "select sign_contract('v1','Anna Test','Weg 1, 18055 Rostock')")" "no access"
as authenticated $U1 "select sign_contract('v1','Anna Test','Weg 1, 18055 Rostock')" >/dev/null
is "signed opens members jobs" "$(as authenticated $U1 'select count(*) from jobs')" 3
is "talent cannot take a profi job" "$(as authenticated $U1 "select apply_job('F-AAAAAB','S-PROF01',150,'')")" "professionals only"
as authenticated $U1 "select apply_job('F-AAAAAA','S-MEMB01',150,'hi')" >/dev/null
is "application stored" "$(as authenticated $U1 'select job from applications')" S-MEMB01
is "one application per job" "$(as authenticated $U1 "select apply_job('F-AAAAAC','S-MEMB01',150,'')")" "duplicate key*"
is "stranger sees no applications" "$(as authenticated $U2 'select count(*) from applications')" 0
is "photographer cannot change data" "$(as authenticated $U1 "update jobs set title='x'")" "permission denied*"
is "photographer cannot promote itself" "$(as authenticated $U1 "update photographers set level='profi'")" "permission denied*"
is "overview" "$(run '{"do":"overview"}')" '*"signed_name": "Anna Test"*'
run '{"do":"accept","ref":"P-AAAAAA","name":"Anna","email":"a@x.de","level":"talent","city":"Rostock","country":"DE","code":"'$CODE'"}' >/dev/null
is "a new link keeps the signature" "$(as authenticated $U1 'select count(*) from jobs')" 3
run '{"do":"block","ref":"P-AAAAAA"}' >/dev/null
is "blocked loses everything" "$(as authenticated $U1 'select (select count(ref) from photographers)+(select count(*) from contracts)+(select count(*) from applications)+(select count(*) from jobs)')" 2
run '{"do":"accept","ref":"P-AAAAAA","name":"Anna","email":"a@x.de","level":"talent","city":"Rostock","country":"DE","code":"'$CODE'"}' >/dev/null
is "back after a block: must sign again" "$(as authenticated $U1 'select (select count(*) from jobs),signed_at is null from photographers')" "2|t"
is "old signature is kept" "$($P -c 'select signed_name from oryx.old_signatures')" "Anna Test"
is "old signatures stay hidden" "$(as authenticated $U1 'select * from oryx.old_signatures')" "permission denied*"
# samples and real people stay apart
$P -c "insert into auth.users values('33333333-3333-3333-3333-333333333333','t@x.de');insert into photographers(ref,user_id,name,email,level,city,country) values('P-TESTAA','33333333-3333-3333-3333-333333333333','Lena','t@x.de','talent','Wien','AT')"
T3=33333333-3333-3333-3333-333333333333
run '{"do":"contract","version":"TEST-1","body":[["a","b"]],"ready":true}' >/dev/null
run '{"do":"job","id":"S-TEST1","title":"sample","kind":"auto","city":"Köln","country":"DE","budget":200,"scope":"members"}' >/dev/null
run '{"do":"job","id":"S-TEST2","title":"sample","kind":"auto","city":"Köln","country":"DE","budget":200}' >/dev/null
is "real photographer sees only the real contract" "$(as authenticated $U1 "select string_agg(version,',') from contracts")" v1
is "real photographer cannot sign the sample" "$(as authenticated $U1 "select sign_contract('TEST-1','Anna Test','Weg 1, 18055 Rostock')")" "contract not open"
as authenticated $U1 "select sign_contract('v1','Anna Test','Weg 1, 18055 Rostock')" >/dev/null
is "real photographer sees no sample jobs" "$(as authenticated $U1 'select count(*) from jobs')" 3
is "visitor sees no sample jobs" "$(as anon '' 'select count(*) from jobs')" 2
is "real photographer cannot take a sample job" "$(as authenticated $U1 "select apply_job('F-AAAAAD','S-TEST1',150,'')")" "job closed"
is "sample photographer sees only the sample contract" "$(as authenticated $T3 "select string_agg(version,',') from contracts")" TEST-1
is "sample photographer cannot sign the real one" "$(as authenticated $T3 "select sign_contract('v1','Lena Test','Weg 1, 18055 Rostock')")" "contract not open"
as authenticated $T3 "select sign_contract('TEST-1','Lena Test','Weg 1, 18055 Rostock')" >/dev/null
is "sample photographer cannot take a real job" "$(as authenticated $T3 "select apply_job('F-AAAAAE','S-OPEN01',150,'')")" "job closed"
as authenticated $T3 "select apply_job('F-AAAAAE','S-TEST1',150,'')" >/dev/null
is "sample photographer takes a sample job" "$(as authenticated $T3 'select job from applications')" S-TEST1
run '{"do":"application","ref":"F-AAAAAE","status":"abgelehnt","reason":"other style"}' >/dev/null
is "reason of a rejection is kept" "$($P -c "select reason from applications where ref='F-AAAAAE'")" "other style"
# requests
add(){ as service_role '' "select request_add('{\"ref\":\"$1\",\"tag\":\"PROJEKT-ANFRAGE\",\"mark\":\"PROJEKT\",\"name\":\"Eva\",\"email\":\"$2\",\"phone\":\"\",\"company\":\"\",\"rows\":{\"Budget\":\"offen\"},\"page\":\"/\",\"lang\":\"de\"}')"; }
is "request kept" "$(add A-AAAAAA e@x.de)" ok
is "same request twice" "$(add A-AAAAAA e@x.de)" ok
is "kept once" "$($P -c 'select count(*) from oryx.requests')" 1
for i in 1 2 3 4 5;do add A-BBBBB$i E@x.de >/dev/null;done
is "seventh in an hour waits" "$(add A-CCCCCC e@x.de)" busy
is "someone else still gets through" "$(add A-DDDDDD f@x.de)" ok
is "visitor cannot add around the function" "$(as anon '' "select request_add('{}')")" "permission denied*"
is "photographer cannot read requests" "$(as authenticated $U1 'select * from oryx.requests')" "permission denied*"
is "requests for the dashboard" "$(run '{"do":"requests"}')" '{"ok": true, "requests": [[]{*"rows": {"Budget": "offen"}*'
run '{"do":"request_done","ref":"A-AAAAAA"}' >/dev/null
is "done, also twice" "$(run '{"do":"request_done","ref":"A-AAAAAA"}')" '{"ok": true}'
$P -c "update oryx.requests set created_at=now()-interval '200 days' where ref='A-AAAAAA'"
is "old requests go" "$(run '{"do":"requests_purge","days":180}')" '*"deleted": 1*'
is "purge needs a period" "$(run '{"do":"requests_purge"}' 2>&1|head -1)" "*30 or more*"
is "backup without codes" "$(run '{"do":"backup"}' | grep -c code_hash)" 0
is "backup holds requests" "$(run '{"do":"backup"}')" '*A-DDDDDD*'
is "unknown photographer is an error" "$(run '{"do":"block","ref":"P-ZZZZZZ"}' 2>&1|head -1)" "*nothing found*"
is "job without a country is an error" "$(run '{"do":"job","id":"S-NOLAND","title":"x","kind":"auto","city":"Köln"}' 2>&1|head -1)" "*country*"
exit $fail
