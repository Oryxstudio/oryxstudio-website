// Needs npm: it fetches the Stripe package into a temporary folder.
// Runs the function "pay" against a throwaway Postgres and a small imitation of Stripe. Usage: node --experimental-strip-types db/test-pay.mjs
// It proves our own steps and sums, not that Stripe accepts the calls: that needs Stripe's test mode.
import {execFileSync as run} from 'node:child_process';
import {mkdtempSync, copyFileSync, rmSync, readFileSync, writeFileSync} from 'node:fs';
const D = mkdtempSync('/tmp/pay-'), B = '/usr/lib/postgresql/16/bin', H = new URL('.', import.meta.url).pathname;
copyFileSync(H + 'schema.sql', D + '/schema.sql'); run('chown', ['-R', 'postgres', D]);
run('npm', ['i', '--prefix', D, '--ignore-scripts', '--silent', 'stripe@23.4.0']);
const pg = c => run('su', ['postgres', '-c', c], {stdio: 'ignore'});
const sql = q => run('psql', ['-h', D, '-p', '5998', '-U', 'postgres', '-qAt', '-v', 'ON_ERROR_STOP=1', '-c', q], {stdio: ['ignore', 'pipe', 'pipe']}).toString().trim();
const lit = v => v === null ? 'null' : typeof v === 'object' ? `'${JSON.stringify(v).replaceAll("'", "''")}'::jsonb` : typeof v === 'string' ? `'${v.replaceAll("'", "''")}'` : String(v);
const oryx = o => { try { return JSON.parse(sql(`select oryx.run('${Buffer.from(JSON.stringify(o)).toString('base64')}')`)); } catch (e) { return e.stderr.toString().split('\n')[0]; } };
const as = (u, q) => { try { return sql(`set role ${u ? 'authenticated' : 'anon'};set test.uid='${u ?? ''}';${q}`); } catch (e) { return e.stderr.toString().split('\n')[0]; } };
let bad = 0; const is = (n, got, want) => { const g = JSON.stringify(got), w = JSON.stringify(want), ok = want instanceof RegExp ? want.test(g) : g === w; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n, ok ? '' : `got ${g}, wanted ${want instanceof RegExp ? want : w}`); };

/* ---------- Stripe, imitated: sessions, charges, fees and one balance per account ---------- */
const S = {sessions: {}, charges: {}, fees: {}, acc: {}, keys: {}, calls: [], n: 0, late: false}, id = p => p + ++S.n;
const wrong = (code, status = 400) => ({status, j: {error: {code, message: code}}});
function pay(sid) { const s = S.sessions[sid], c = {id: id('ch_'), amount: s.amount_total, amount_refunded: 0, disputed: false, application_fee: id('fee_'), transfer: {destination_payment: id('py_')}, acct: s.dest};
  c.payment_intent = null; S.fees[c.application_fee] = {id: c.application_fee, amount: s.fee, refunded: false, acct: s.dest}; S.charges[c.payment_intent = s.payment_intent = id('pi_')] = c; c.ref = s.ref; S.acc[s.dest].bal += s.amount_total - s.fee; Object.assign(s, {status: 'complete', payment_status: 'paid', url: null}); return c; }
function api(m, p, b, h) {
  const q = p.split('?')[0], one = q.split('/').pop(), me = S.acc[h['Stripe-Account']]; let x;
  if (q === '/v2/core/accounts') { x = id('acct_'); S.acc[x] = {bal: 0, up: false, manual: false, body: b}; return {j: {id: x}}; }
  if (q === '/v2/core/account_links') return {j: {url: 'https://connect.stripe.com/' + b.account}};
  if (q.startsWith('/v2/core/accounts/')) { const st = {status: S.acc[one].up ? 'active' : 'pending'}; return {j: {configuration: {recipient: {capabilities: {stripe_balance: {stripe_transfers: st}}}}}}; }
  if (q === '/v1/balance_settings') { me.manual = b.get('payments[payouts][schedule][interval]') === 'manual'; return {j: {}}; }
  if (q === '/v1/checkout/sessions') { x = id('cs_'); const dest = b.get('payment_intent_data[transfer_data][destination]'); if (!dest || b.has('payment_intent_data[on_behalf_of]')) return wrong('params');
    S.sessions[x] = {id: x, status: 'open', payment_status: 'unpaid', currency: b.get('line_items[0][price_data][currency]'), amount_total: +b.get('line_items[0][price_data][unit_amount]'), fee: +b.get('payment_intent_data[application_fee_amount]'), dest, ref: b.get('payment_intent_data[metadata][ref]'), success_url: b.get('success_url'), url: 'https://checkout.stripe.com/' + x}; return {j: S.sessions[x]}; }
  if (q.endsWith('/expire')) { S.sessions[q.split('/')[4]].status = 'expired'; return {j: {}}; }
  if (q.startsWith('/v1/checkout/sessions/')) return {j: S.sessions[one]};
  if (q.startsWith('/v1/payment_intents/')) return {j: {latest_charge: S.charges[one], metadata: {ref: S.charges[one].ref}}};
  if (q.startsWith('/v1/disputes/')) return {j: {charge: one.replace('dp_', '')}};
  if (q.startsWith('/v1/charges/ch_')) return {j: Object.values(S.charges).find(c => c.id === one)};
  if (q.startsWith('/v1/payouts/')) return {j: S.outs[one]};
  if (q.startsWith('/v1/application_fees/')) { const f = S.fees[q.split('/')[3]]; if (m === 'POST') { if (f.refunded) return wrong('fee_already_refunded'); f.refunded = true; S.acc[f.acct].bal += f.amount; } return {j: f}; }
  if (q === '/v1/refunds') { const c = Object.values(S.charges).find(c => c.id === b.get('charge')), n = +b.get('amount'); if (b.get('reverse_transfer') !== 'true' || c.amount_refunded + n > c.amount || S.acc[c.acct].bal < n) return wrong('refund'); c.amount_refunded += n; S.acc[c.acct].bal -= n; return {j: {id: id('re_')}}; }
  if (q === '/v1/balance') return {j: {available: [{currency: 'eur', amount: S.late ? 0 : me.bal}]}};
  if (q.startsWith('/v1/charges/py_')) return {j: {balance_transaction: {currency: 'eur', net: 1}}};
  if (q === '/v1/payouts') { const n = +b.get('amount'); if (n > me.bal) return wrong('balance_insufficient'); me.bal -= n; (me.out ??= []).push(n); x = id('po_'); (S.outs ??= {})[x] = {id: x, status: 'paid', metadata: {ref: b.get('metadata[ref]')}}; return {j: S.outs[x]}; }
  return wrong('unknown ' + q, 404);
}
let user = null, handler;
globalThis.fetch = async (u, o = {}) => {
  u = String(u); const res = (status, j) => new Response(j === undefined ? null : JSON.stringify(j), {status, headers: {'request-id': 'r'}});
  if (u.includes('/auth/v1/user')) return user ? res(200, {id: user}) : res(401, {});
  if (u.includes('/rest/v1/rpc/')) { const f = u.split('/').pop(), a = JSON.parse(o.body); const out = sql(`set role service_role;select to_jsonb(x) from public.${f}(${Object.entries(a).map(([k, v]) => `${k}=>${lit(v)}`).join(',')}) x`); return f === 'pay_account_set' ? res(204) : res(200, out ? JSON.parse(out) : null); }
  const w = new URL(u), p = w.pathname + w.search, h = Object.fromEntries([...new Headers(o.headers)].map(([k, v]) => [({'stripe-account': 'Stripe-Account', 'idempotency-key': 'Idempotency-Key', authorization: 'Authorization'})[k] ?? k, v])), k = h['Idempotency-Key']; if (h.Authorization !== 'Bearer ' + process.env.STRIPE_KEY) throw Error('key');
  S.calls.push([o.method, p]); if (k && S.keys[k]) return res(200, S.keys[k]);
  const r = api(o.method, p, o.body && (p.startsWith('/v2') ? JSON.parse(o.body) : new URLSearchParams(o.body)), h); if (k && !r.status) S.keys[k] = r.j; return res(r.status ?? 200, r.j);
};
const load = async stripeKey => { process.env.STRIPE_KEY = stripeKey; const f = `${D}/pay${++S.n}.ts`; writeFileSync(f, readFileSync(H + 'pay.ts', 'utf8').replace('npm:stripe@23.4.0', 'stripe')); await import(f); };
globalThis.Deno = {env: {get: n => ({SUPABASE_URL: 'http://x', SUPABASE_SECRET_KEYS: '{"default":"sb_secret_x"}', STRIPE_KEY: process.env.STRIPE_KEY, STRIPE_WEBHOOK_SECRET: process.env.HOOKS})[n]}, serve: f => handler = f};
console.error = (...a) => process.env.SHOW && console.log("   >", ...a);
const ask = async b => { const r = await handler(new Request('http://x/pay', {method: 'POST', headers: {origin: 'https://oryxstudio.de', authorization: 'Bearer t'}, body: JSON.stringify(b)})); return {status: r.status, ...(await r.json())}; };
const sync = async () => { sql(`update oryx.gate set last='-infinity'`); await ask({do: 'sync'}); };
const state = r => sql(`select status from oryx.payments where ref='${r}'`), last = () => Object.keys(S.sessions).at(-1);

try {
  pg(`${B}/initdb -D ${D}/db -A trust && ${B}/pg_ctl -w -D ${D}/db -o '-k ${D} -p 5998 -c listen_addresses=' -l ${D}/log start`);
  sql(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key,email text);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;grant usage on schema auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;alter default privileges in schema public grant all on tables to anon,authenticated,service_role;alter default privileges in schema public grant all on functions to anon,authenticated,service_role`);
  for (let i = 0; i < 2; i++) run('psql', ['-h', D, '-p', '5998', '-U', 'postgres', '-q', '-v', 'ON_ERROR_STOP=1', '-f', D + '/schema.sql'], {stdio: ['ignore', 'ignore', 'pipe']});
  const U = '11111111-1111-1111-1111-111111111111', R = '22222222-2222-2222-2222-222222222222', NEW = i => 'F-TEST0' + i;
  sql(`insert into auth.users values('${U}','a@x.de'),('${R}','b@x.de');insert into contracts values('TEST-1','[]',true);insert into photographers(ref,user_id,name,email,level,city,country,contract_version,signed_at) values('P-TESTAA','${U}','Lena O''Hara','a@x.de','talent','Wien','AT','TEST-1',now()),('P-REAL22','${R}','Real','b@x.de','talent','Wien','AT','TEST-1',now())`);
  for (let i = 1; i <= 7; i++) sql(`insert into jobs(id,title,kind,city,country,date) values('S-JOB${i}','Family & dog','familie','Wien','AT',${i === 7 ? `to_char(now()+interval '70 days','YYYY-MM-DD')` : `'flexibel'`});insert into applications(ref,job,photographer,price,status) values('${NEW(i)}','S-JOB${i}','P-TESTAA',120,'${i === 6 ? 'neu' : 'gewaehlt'}')`);
  sql(`insert into applications(ref,job,photographer,price,status) values('F-REAL22','S-JOB1','P-REAL22',100,'gewaehlt')`);
  const start = i => oryx({do: 'payment', application: NEW(i)}), old = i => sql(`update oryx.payments set done_at=now()-interval '4 days' where ref='${NEW(i)}'`);

  await load('sk_live_x'); is('live key is refused', await ask({do: 'account'}).then(r => (user = U, ask({do: 'account'}))), {status: 200, open: false});
  await load(''); is('no key: payouts closed', await ask({do: 'account'}), {status: 200, open: false});
  await load('sk_test_x');
  user = null; is('account needs a login', (await ask({do: 'onboard'})).status, 401);
  user = R; is('test mode is closed for real photographers', await ask({do: 'onboard'}), {status: 200, open: false});
  is('no payment without a payout account', start(1), /not set up payouts/);
  user = U; is('no account yet', (await ask({do: 'account'})).state, 'none');
  is('photographer goes to Stripe', (await ask({do: 'onboard', lang: 'de'})).url, /connect\.stripe\.com/);
  const A = Object.keys(S.acc)[0], B0 = S.acc[A].body; is('account exactly as set up with Stripe', [B0.dashboard, B0.defaults.responsibilities, Object.keys(B0.configuration)], ['express', {fees_collector: 'application', losses_collector: 'application'}, ['recipient']]); is('unfinished account', (await ask({do: 'account'})).state, 'started');
  await ask({do: 'onboard'}); is('second click opens no second account', Object.keys(S.acc).length, 1);
  S.acc[A].up = true; is('finished account', (await ask({do: 'account'})).state, 'ready'); is('Stripe pays out only when told', S.acc[A].manual, true);

  is('only a chosen photographer', start(6), /choose the photographer/); is('not more than 60 days ahead', start(7), /60 days/);
  const T = start(1).token; is('link again is the same', start(1).token, T);
  const s0 = await ask({do: 'show', token: T}); is('client sees the job', [s0.status, s0.open, s0.photographer, s0.title], ['offen', true, "Lena O'Hara", 'Family & dog']);
  is('client sees no ids', Object.keys(s0).some(k => /^ref$|account|session|fee|token/.test(k)), false);
  is('wrong link', (await ask({do: 'show', token: 'f'.repeat(32)})).status, 404); is('broken link', (await ask({do: 'show', token: "' or 1"})).status, 404);
  const [p1, p2] = await Promise.all([ask({do: 'pay', token: T, lang: 'de'}), ask({do: 'pay', token: T, lang: 'de'})]); is('two clicks, one payment page', [p1.url === p2.url, Object.keys(S.sessions).length], [true, 1]);
  is('sum and share', [S.sessions[last()].amount_total, S.sessions[last()].fee, S.sessions[last()].dest], [12000, 1800, A]); is('back to the German page', S.sessions[last()].success_url, `https://oryxstudio.de/de/zahlung.html?paid=1#${T}`);
  is('not paid yet', (await ask({do: 'show', token: T})).status, 'offen');
  S.sessions[last()].status = 'expired'; await ask({do: 'pay', token: T}); is('expired page: a new one', Object.keys(S.sessions).length, 2);
  pay(last()); is('paid', (await ask({do: 'show', token: T})).status, 'bezahlt'); is('no second payment', (await ask({do: 'pay', token: T})).status, 409);
  is('no payout before the shoot', oryx({do: 'payout', application: NEW(1)}), /nothing found/);
  is('visitor sees no payments', as(null, 'select * from my_payments()'), /permission denied/);
  is('stranger sees none', as(R, 'select * from my_payments()'), ''); is('stranger cannot report', as(R, `select shoot_done('${NEW(1)}')`), /not open/);
  for (const f of ['pay_todo()', `pay_get('${T}')`, `pay_set('${NEW(1)}','bezahlt','{"status":"auszahlen"}')`, `pay_account('${U}')`]) is('photographer cannot call ' + f.split('(')[0], as(U, 'select ' + f), /permission denied/);
  is('payments table closed', as(U, 'select * from oryx.payments'), /permission denied/);
  as(U, `select shoot_done('${NEW(1)}')`); is('shoot reported', as(U, 'select * from my_payments()'), `${NEW(1)}|erledigt`);
  is('three days first', oryx({do: 'payout', application: NEW(1)}), /nothing found/); old(1);
  oryx({do: 'payout', application: NEW(1)}); S.late = true; await sync(); is('money not there yet: waits', [state(NEW(1)), sql(`select error from oryx.payments where ref='${NEW(1)}'`)], ['auszahlen', 'the money is not available at Stripe yet']);
  S.late = false; await sync(); await sync(); is('paid out once, 85%', [state(NEW(1)), S.acc[A].out, S.acc[A].bal], ['ausgezahlt', [10200], 0]);

  const t2 = start(2).token; await ask({do: 'pay', token: t2}); pay(last()); await sync(); is('client closed the page: found anyway', state(NEW(2)), 'bezahlt');
  oryx({do: 'refund', application: NEW(2), percent: 100}); await sync(); await sync(); is('full refund', [state(NEW(2)), Object.values(S.charges)[1].amount_refunded, S.acc[A].bal], ['erstattet', 12000, 0]);
  const t3 = start(3).token; await ask({do: 'pay', token: t3}); pay(last()); await sync(); oryx({do: 'refund', application: NEW(3), percent: 50}); await sync(); is('late cancellation: half back', [state(NEW(3)), Object.values(S.charges)[2].amount_refunded], ['auszahlen', 6000]);
  await sync(); is('the other half goes to the photographer', [state(NEW(3)), S.acc[A].out.at(-1), S.acc[A].bal], ['ausgezahlt', 6000, 0]);
  const t4 = start(4).token; await ask({do: 'pay', token: t4}); const s4 = last(); oryx({do: 'refund', application: NEW(4), percent: 100}); await sync(); is('cancelled before payment: page closed', [state(NEW(4)), S.sessions[s4].status, (await ask({do: 'pay', token: t4})).status], ['storniert', 'expired', 409]);
  start(4); await ask({do: 'pay', token: t4}); oryx({do: 'refund', application: NEW(4), percent: 100}); pay(last()); await sync(); await sync(); is('paid while being cancelled: all back', [state(NEW(4)), S.acc[A].bal], ['erstattet', 0]);
  const t5 = start(5).token; await ask({do: 'pay', token: t5}); const c5 = pay(last()); await sync(); oryx({do: 'payment_done', application: NEW(5)}); oryx({do: 'payment_problem', application: NEW(5)}); old(5); is('a problem stops the payout', oryx({do: 'payout', application: NEW(5)}), /nothing found/);
  oryx({do: 'payment_done', application: NEW(5)}); c5.disputed = true; oryx({do: 'payout', application: NEW(5)}); await sync(); is('a disputed card payment is not paid out', state(NEW(5)), 'problem');
  is('refund of 30% does not exist', oryx({do: 'refund', application: NEW(5), percent: 30}), /nothing found/);
  is('a job with a payment cannot be deleted', (() => { try { sql(`delete from jobs where id='S-JOB1'`); return 'deleted'; } catch { return 'kept'; } })(), 'kept');
  /* webhooks */
  const {default: Stripe} = await import(D + '/node_modules/stripe/esm/stripe.esm.node.js'), sdk = new Stripe('x');
  const hook = async (ev, secret = 'whsec_b') => { const body = JSON.stringify({livemode: false, ...ev}); return (await handler(new Request('http://x/pay', {method: 'POST', headers: {'stripe-signature': sdk.webhooks.generateTestHeaderString({payload: body, secret})}, body}))).status; };
  const full = (type, id, o) => ({object: 'event', type, data: {object: {id}}, ...o}), thin = (type, id, o) => ({object: 'v2.core.event', type, related_object: {id}, ...o});
  const po = sql(`select payout from oryx.payments where ref='${NEW(1)}'`); S.outs[po].status = 'failed';
  is('no webhook secret: refused', await hook(full('payout.failed', po, {account: A})), 400);
  process.env.HOOKS = 'whsec_a, whsec_b'; await load('sk_test_x');
  is('wrong signature: refused', [await hook(full('payout.failed', po, {account: A}), 'whsec_x'), state(NEW(1))], [400, 'ausgezahlt']);
  is('failed payout comes back', [await hook(full('payout.failed', po, {account: A})), state(NEW(1))], [200, 'problem']);
  S.acc[A].bal += 10200; oryx({do: 'payment_done', application: NEW(1)}); old(1); oryx({do: 'payout', application: NEW(1)}); await sync(); is('and can be sent again', [state(NEW(1)), S.acc[A].out.at(-1), sql(`select payout from oryx.payments where ref='${NEW(1)}'`) !== po], ['ausgezahlt', 10200, true]);
  is('late event of the old payout changes nothing', [await hook(thin('v1.payout.failed', po, {context: A})), state(NEW(1))], [200, 'ausgezahlt']);
  const c1 = Object.values(S.charges)[0]; c1.disputed = true; await hook(full('charge.dispute.created', 'dp_' + c1.id)); is('dispute after the payout: noted', [state(NEW(1)), sql(`select error from oryx.payments where ref='${NEW(1)}'`)], ['ausgezahlt', 'disputed']);
  S.acc[A].up = false; await hook(thin('v2.core.account[configuration.recipient].capability_status_updated', A)); is('account blocked by Stripe: closed here too', sql(`select stripe_ready from photographers where ref='P-TESTAA'`), 'f');
  S.acc[A].up = true; await hook(thin('v2.core.account[requirements].updated', A)); is('and open again', sql(`select stripe_ready from photographers where ref='P-TESTAA'`), 't');
  sql(`insert into jobs(id,title,kind,city,country,date) values('S-JOB8','X','auto','Wien','AT','flexibel');insert into applications(ref,job,photographer,price,status) values('F-TEST08','S-JOB8','P-TESTAA',50,'gewaehlt')`);
  await ask({do: 'pay', token: start(8).token}); const c8 = pay(last()); await hook(full('payment_intent.succeeded', c8.payment_intent)); is('paid by webhook', state(NEW(8)), 'bezahlt');
  sql(`insert into jobs(id,title,kind,city,country,date) values('S-JOB9','X','auto','Wien','AT','flexibel');insert into applications(ref,job,photographer,price,status) values('F-TEST09','S-JOB9','P-TESTAA',50,'gewaehlt')`);
  await ask({do: 'pay', token: start(9).token}); const c9 = pay(last()); c9.disputed = true; await hook(full('charge.dispute.created', 'dp_' + c9.id)); await hook(full('payment_intent.succeeded', c9.payment_intent)); is('dispute arrives before the payment: stopped', [state(NEW(9)), sql(`select error from oryx.payments where ref='${NEW(9)}'`)], ['problem', 'disputed']);
  c8.amount_refunded = 100; await hook(thin('v1.charge.refunded', c8.id)); is('refunded by hand at Stripe: stopped', state(NEW(8)), 'problem');
  is('overview', oryx({do: 'overview'}).payments.length, 7);
  const n = S.calls.length; await ask({do: 'sync'}); await ask({do: 'sync'}); is('asking often costs nothing', S.calls.length - n, 0);
} finally { try { pg(`${B}/pg_ctl -D ${D}/db stop -m immediate`); } catch {} rmSync(D, {recursive: true, force: true}); }
console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
