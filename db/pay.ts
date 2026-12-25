// Edge function "pay" (JWT check off): the client's payment page, the photographer's Stripe account, and everything that waits in oryx.payments.
// The Stripe key is the secret STRIPE_KEY in Supabase. Live keys are refused until LIVE_OK is true. A payment is believed only when Stripe itself says so.
const LIVE_OK = false;
const SITE = ['https://oryxstudio.de', 'https://www.oryxstudio.de'], LANGS = ['en', 'de', 'fr', 'es', 'it', 'tr'];
const url = Deno.env.get('SUPABASE_URL')!, keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
const key: string = keys.default ?? Object.values(keys)[0] ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const sk = (Deno.env.get('STRIPE_KEY') ?? '').trim(), test = /^[sr]k_test_/.test(sk), on = test || (LIVE_OK && /^[sr]k_live_/.test(sk));
type Row = Record<string, any>;

async function db(fn: string, args: Row) {
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, {method: 'POST', headers: {apikey: key, ...(key.startsWith('sb_') ? {} : {Authorization: `Bearer ${key}`}), 'Content-Type': 'application/json'}, body: JSON.stringify(args)});
  if (!r.ok) throw Error(`db ${fn} ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}
const form = (o: Row, pre = ''): string[] => Object.entries(o).flatMap(([k, v]) => { const n = pre ? `${pre}[${k}]` : k; return v !== null && typeof v === 'object' ? form(v, n) : [`${encodeURIComponent(n)}=${encodeURIComponent(v)}`]; });
/** one call to Stripe. v2 paths take JSON, v1 paths a form. `as` acts for a photographer's account, `once` keeps a repeated call from acting twice. */
async function stripe(path: string, body?: Row, o: {as?: string; once?: string} = {}) {
  const v2 = path.startsWith('/v2');
  const r = await fetch('https://api.stripe.com' + path, {method: body ? 'POST' : 'GET', headers: {Authorization: `Bearer ${sk}`, 'Stripe-Version': '2026-12-16.endive', ...(o.as ? {'Stripe-Account': o.as} : {}), ...(o.once ? {'Idempotency-Key': o.once} : {}),
    ...(body ? {'Content-Type': v2 ? 'application/json' : 'application/x-www-form-urlencoded'} : {})}, ...(body ? {body: v2 ? JSON.stringify(body) : form(body).join('&')} : {})});
  const j = await r.json();
  if (!r.ok) throw Object.assign(Error(`stripe ${path} ${r.status} ${j.error?.code ?? ''} ${j.error?.message ?? ''}`), {code: j.error?.code ?? 'http_' + r.status});
  return j;
}

/* ---------- payment of the client ---------- */
const paid = (s: Row, p: Row) => s.payment_status === 'paid' && s.amount_total === p.amount && s.currency === 'eur';
/** looks at the open Stripe page of a payment and notes the payment if there was one */
async function look(p: Row) {
  if (!p.session) return null;
  const s = await stripe('/v1/checkout/sessions/' + p.session);
  if (paid(s, p) && (p.status === 'offen' || p.status === 'stornieren'))
    await db('pay_set', {p_ref: p.ref, p_from: p.status, p: {status: p.status === 'offen' ? 'bezahlt' : 'erstatten', intent: s.payment_intent, ...(p.status === 'stornieren' ? {refund: 100} : {})}});
  return s;
}
const back = (lang: string, page: string) => `${SITE[0]}/${lang === 'en' ? '' : lang + '/'}${page}`;
async function checkout(p: Row, lang: string): Promise<string | null> {
  const old = await look(p);
  if (old?.status === 'open') return old.url;
  if (old && paid(old, p)) return null;
  const n = p.attempt + 1, home = back(lang, 'zahlung.html');
  const s = await stripe('/v1/checkout/sessions', {mode: 'payment', locale: lang, client_reference_id: p.ref, metadata: {ref: p.ref}, payment_method_types: {0: 'card'},
    line_items: {0: {quantity: 1, price_data: {currency: 'eur', unit_amount: p.amount, product_data: {name: p.title, description: p.photographer}}}},
    payment_intent_data: {description: `${p.ref} ${p.title}`, metadata: {ref: p.ref}, application_fee_amount: p.fee, on_behalf_of: p.account, transfer_data: {destination: p.account}},
    success_url: `${home}?paid=1#${p.token}`, cancel_url: `${home}#${p.token}`}, {once: `${p.token}-pay-${n}`});
  if (await db('pay_set', {p_ref: p.ref, p_from: 'offen', p: {attempt: n, session: s.id}})) return s.url;
  await stripe(`/v1/checkout/sessions/${s.id}/expire`, {});   // cancelled in the same moment
  return null;
}
const show = (p: Row) => ({status: p.status, refund: p.refund, amount: p.amount, title: p.title, kind: p.kind, city: p.city, country: p.country, date: p.date, photographer: p.photographer, test: p.test, open: on && p.test === test && p.ready && !p.blocked});

/* ---------- what waits ---------- */
const charge = async (p: Row) => (await stripe(`/v1/payment_intents/${p.intent}?expand[]=latest_charge.transfer`)).latest_charge;
async function settle(p: Row) {
  const set = (v: Row) => db('pay_set', {p_ref: p.ref, p_from: p.status, p: v});
  if (p.status === 'offen') return void await look(p);
  if (p.status === 'stornieren') {
    const s = await look(p);
    if (s && paid(s, p)) return;                                // paid in the last moment: goes back on the next look
    if (s?.status === 'open') await stripe(`/v1/checkout/sessions/${p.session}/expire`, {});
    return void await set({status: 'storniert'});
  }
  const c = await charge(p);
  if (c.disputed) return void await set({status: 'problem', error: 'disputed'});
  if (p.status === 'erstatten') {
    const want = p.amount * p.refund / 100, fee = c.application_fee && await stripe('/v1/application_fees/' + c.application_fee);
    // first ORYX gives its share back, then the money returns from the photographer's account. Each step looks at what is already done.
    if (fee && !fee.refunded) await stripe(`/v1/application_fees/${fee.id}/refunds`, {}, {once: `${p.token}-fee`});
    if (c.amount_refunded < want) await stripe('/v1/refunds', {charge: c.id, amount: want - c.amount_refunded, reverse_transfer: true}, {once: `${p.token}-refund`});
    return void await set(p.refund === 100 ? {status: 'erstattet'} : {status: 'auszahlen', payout_amount: p.amount - want});
  }
  if (p.status === 'auszahlen') {
    if (c.amount_refunded !== (p.refund === 50 ? p.amount / 2 : 0)) return void await set({status: 'problem', error: 'refunded in Stripe'});
    // a photographer outside the euro gets the same share of what arrived in the own currency
    const got = (await stripe(`/v1/charges/${c.transfer.destination_payment}?expand[]=balance_transaction`, undefined, {as: p.account})).balance_transaction;
    const amount = got.currency === 'eur' ? p.payout_amount : Math.floor(got.net * p.payout_amount / (p.amount - p.fee));
    const have = (await stripe('/v1/balance', undefined, {as: p.account})).available.find((x: Row) => x.currency === got.currency)?.amount ?? 0;
    if (have < amount) return void await set({error: 'the money is not available at Stripe yet'});
    const out = await stripe('/v1/payouts', {amount, currency: got.currency, description: p.ref, metadata: {ref: p.ref}}, {as: p.account, once: `${p.token}-payout`});
    await set({status: 'ausgezahlt', payout: out.id});
  }
}
async function sync() {
  for (const p of await db('pay_todo', {})) {
    if (p.test !== test) continue;
    try { await settle(p); } catch (e) { console.error(p.ref, String(e)); await db('pay_set', {p_ref: p.ref, p_from: p.status, p: {error: (e as Row).code ?? 'server'}}); }
  }
}

/* ---------- account of the photographer ---------- */
const V = 'include[0]=configuration.merchant&include[1]=configuration.recipient';
async function ready(m: Row) {
  const c = (await stripe(`/v2/core/accounts/${m.account}?${V}`)).configuration, up = (x: Row) => x?.status === 'active';
  if (!up(c?.merchant?.capabilities?.card_payments) || !up(c?.merchant?.capabilities?.stripe_balance?.payouts) || !up(c?.recipient?.capabilities?.stripe_balance?.stripe_transfers)) return false;
  await stripe('/v1/balance_settings', {payments: {payouts: {schedule: {interval: 'manual'}}}}, {as: m.account});   // the money stays at Stripe until ORYX releases it
  await db('pay_account_set', {p_ref: m.ref, p_account: m.account, p_ready: true});
  return true;
}
async function open(m: Row) {
  const a = await stripe('/v2/core/accounts', {contact_email: m.email, display_name: m.name, dashboard: 'express', identity: {country: m.country.toLowerCase()}, metadata: {ref: m.ref},
    defaults: {responsibilities: {fees_collector: 'application', losses_collector: 'application'}},
    configuration: {merchant: {mcc: '7221', capabilities: {card_payments: {requested: true}}}, recipient: {capabilities: {stripe_balance: {stripe_transfers: {requested: true}}}}}}, {once: `${m.ref}-account`});
  await db('pay_account_set', {p_ref: m.ref, p_account: a.id, p_ready: false});
  return a.id;
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? '';
  const cors = {'Access-Control-Allow-Origin': SITE.includes(origin) ? origin : SITE[0], 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', Vary: 'Origin'};
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), {status, headers: {...cors, 'Content-Type': 'application/json'}});
  if (req.method === 'OPTIONS') return new Response(null, {headers: cors});
  if (req.method !== 'POST') return reply(405, {error: 'method'});
  const a: Row = (await req.json().catch(() => null)) ?? {}, lang = LANGS.includes(a.lang) ? a.lang : 'en';
  try {
    if (a.do === 'sync') { if (on) await sync(); return reply(200, {ok: true}); }
    if (a.do === 'show' || a.do === 'pay') {
      const get = () => /^[0-9a-f]{32}$/.test(a.token) ? db('pay_get', {p_token: a.token}) : null;
      let p = await get();
      if (!p) return reply(404, {error: 'unknown'});
      if (a.do === 'show') {
        if (p.status === 'offen' && p.session && on && p.test === test) { await look(p); p = await get(); }
        return reply(200, show(p));
      }
      if (p.status !== 'offen' || !show(p).open) return reply(409, {error: 'closed'});
      const to = await checkout(p, lang);
      return to ? reply(200, {url: to}) : reply(409, {error: 'closed'});
    }
    if (a.do === 'account' || a.do === 'onboard') {
      const u = await fetch(url + '/auth/v1/user', {headers: {apikey: key, Authorization: req.headers.get('authorization') ?? ''}});
      if (!u.ok) return reply(401, {error: 'login'});
      const m = await db('pay_account', {p_user: (await u.json()).id});
      if (!m) return reply(403, {error: 'access'});
      if (!on || test !== m.ref.startsWith('P-TEST')) return reply(200, {open: false});
      if (a.do === 'account') return reply(200, {open: true, state: m.ready || (m.account && await ready(m)) ? 'ready' : m.account ? 'started' : 'none'});
      const page = back(lang, 'fotografen-bereich.html'), l = await stripe('/v2/core/account_links', {account: m.account ?? await open(m), use_case: {type: 'account_onboarding', account_onboarding: {collection_options: {fields: 'eventually_due'}, return_url: page, refresh_url: page}}});
      return reply(200, {url: l.url});
    }
    return reply(400, {error: 'do'});
  } catch (e) { console.error(a.do, String(e)); return reply(500, {error: 'server'}); }
});
