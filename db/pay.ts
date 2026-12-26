// Edge function "pay" (JWT check off): the client's payment page, the photographer's Stripe account, Stripe's webhooks, and everything that waits in oryx.payments.
// Secrets in Supabase: STRIPE_KEY, and STRIPE_WEBHOOK_SECRET (several with commas). Live keys are refused until LIVE_OK is true.
// Connect as set up with Stripe: Accounts v2, recipient, Express, ORYX covers fees and losses, destination charges without on_behalf_of.
// A payment is believed only when Stripe itself says so: page returns and webhooks are just a reason to look.
import Stripe from 'npm:stripe@23.4.0';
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
const stripe = new Stripe(sk || 'none', {apiVersion: '2026-12-16.endive', maxNetworkRetries: 2, httpClient: Stripe.createFetchHttpClient()});
const as = (account: string, idempotencyKey?: string) => ({stripeAccount: account, ...(idempotencyKey ? {idempotencyKey} : {})});

/* ---------- payment of the client ---------- */
const paid = (s: Row, p: Row) => s.payment_status === 'paid' && s.amount_total === p.amount && s.currency === 'eur';
/** looks at the open Stripe page of a payment and notes the payment if there was one */
async function look(p: Row) {
  if (!p.session) return null;
  const s: Row = await stripe.checkout.sessions.retrieve(p.session);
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
  const s: Row = await stripe.checkout.sessions.create({mode: 'payment', locale: lang as 'en', client_reference_id: p.ref, metadata: {ref: p.ref}, allowed_payment_method_types: ['card'], adaptive_pricing: {enabled: false},
    line_items: [{quantity: 1, price_data: {currency: 'eur', unit_amount: p.amount, product_data: {name: p.title, description: p.photographer}}}],
    payment_intent_data: {description: `${p.ref} ${p.title}`, metadata: {ref: p.ref}, application_fee_amount: p.fee, transfer_data: {destination: p.account}},
    success_url: `${home}?paid=1#${p.token}`, cancel_url: `${home}#${p.token}`}, {idempotencyKey: `${p.token}-pay-${n}`});
  if (await db('pay_set', {p_ref: p.ref, p_from: 'offen', p: {attempt: n, session: s.id}})) return s.url;
  await stripe.checkout.sessions.expire(s.id);   // cancelled in the same moment
  return null;
}
const show = (p: Row) => ({status: p.status, refund: p.refund, amount: p.amount, title: p.title, kind: p.kind, city: p.city, country: p.country, date: p.date, photographer: p.photographer, test: p.test, open: on && p.test === test && p.ready && !p.blocked});

/* ---------- what waits ---------- */
const charge = async (p: Row): Promise<Row> => (await stripe.paymentIntents.retrieve(p.intent, {expand: ['latest_charge.transfer']})).latest_charge as Row;
async function settle(p: Row) {
  const set = (v: Row) => db('pay_set', {p_ref: p.ref, p_from: p.status, p: v});
  if (p.status === 'offen') return void await look(p);
  if (p.status === 'stornieren') {
    const s = await look(p);
    if (s && paid(s, p)) return;                                // paid in the last moment: goes back on the next look
    if (s?.status === 'open') await stripe.checkout.sessions.expire(p.session);
    return void await set({status: 'storniert'});
  }
  const c = await charge(p);
  if (c.disputed) return void await set({status: 'problem', error: 'disputed'});
  if (p.status === 'erstatten') {
    const want = p.amount * p.refund / 100, fee = c.application_fee && await stripe.applicationFees.retrieve(c.application_fee);
    // first ORYX gives its share back, then the money returns from the photographer's account. Each step looks at what is already done.
    if (fee && !fee.refunded) await stripe.applicationFees.createRefund(fee.id, {}, {idempotencyKey: `${p.token}-fee`});
    if (c.amount_refunded < want) await stripe.refunds.create({charge: c.id, amount: want - c.amount_refunded, reverse_transfer: true}, {idempotencyKey: `${p.token}-refund`});
    return void await set(p.refund === 100 ? {status: 'erstattet'} : {status: 'auszahlen', payout_amount: p.amount - want});
  }
  if (p.status === 'auszahlen') {
    if (c.amount_refunded !== (p.refund === 50 ? p.amount / 2 : 0)) return void await set({status: 'problem', error: 'refunded in Stripe'});
    // a photographer outside the euro gets the same share of what arrived in the own currency
    const got = (await stripe.charges.retrieve(c.transfer.destination_payment, {expand: ['balance_transaction']}, as(p.account))).balance_transaction as Row;
    const amount = got.currency === 'eur' ? p.payout_amount : Math.floor(got.net * p.payout_amount / (p.amount - p.fee));
    const have = (await stripe.balance.retrieve({}, as(p.account))).available.find((x: Row) => x.currency === got.currency)?.amount ?? 0;
    if (have < amount) return void await set({error: 'the money is not available at Stripe yet'});
    const out = await stripe.payouts.create({amount, currency: got.currency, description: p.ref, metadata: {ref: p.ref}}, as(p.account, `${p.token}-payout-${p.payout ?? 0}`));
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
/** Stripe's own word decides whether money can go there. The answer is kept for the page, also when it turns to no. */
async function ready(m: Row) {
  const x = await stripe.v2.core.accounts.retrieve(m.account, {include: ['configuration.recipient']}), yes = x.configuration?.recipient?.capabilities?.stripe_balance?.stripe_transfers?.status === 'active';
  if (yes && !m.ready) await stripe.balanceSettings.update({payments: {payouts: {schedule: {interval: 'manual'}}}}, as(m.account));   // the money stays at Stripe until ORYX releases it
  if (yes !== m.ready) await db('pay_account_set', {p_ref: m.ref, p_account: m.account, p_ready: yes});
  return yes;
}
async function open(m: Row) {
  const a = await stripe.v2.core.accounts.create({contact_email: m.email, display_name: m.name, dashboard: 'express', identity: {country: m.country.toLowerCase()}, metadata: {ref: m.ref},
    defaults: {responsibilities: {fees_collector: 'application', losses_collector: 'application'}},
    configuration: {recipient: {capabilities: {stripe_balance: {stripe_transfers: {requested: true}}}}}}, {idempotencyKey: `${m.ref}-account`});
  await db('pay_account_set', {p_ref: m.ref, p_account: a.id, p_ready: false});
  return a.id;
}

/* ---------- webhooks: full and thin events. Every branch asks Stripe for the present state, so a repeated or late event does no harm ---------- */
const hooks = (Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '').split(',').map((x) => x.trim()).filter(Boolean), crypt = Stripe.createSubtleCryptoProvider();
async function hook(body: string, sig: string): Promise<number> {
  let ev: Row | null = null;
  for (const h of hooks) try { if (await stripe.webhooks.signature!.verifyHeaderAsync(body, sig, h, 300, crypt)) { ev = JSON.parse(body); break; } } catch { /* the next secret */ }
  if (!ev) return 400;                                          // also when no secret is set
  if (Boolean(ev.livemode) === test) return 200;
  const type = String(ev.type).replace(/^v1\./, ''), thin = ev.object === 'v2.core.event', it = thin ? ev.related_object?.id : ev.data?.object?.id, acct = thin ? ev.context : ev.account;
  if (!it) return 200;
  if (type.startsWith('v2.core.account')) { const m = await db('pay_account_of', {p_account: it}); if (m) await ready(m); return 200; }
  if (type === 'payout.failed') {
    if (!acct) return 200;
    const o = await stripe.payouts.retrieve(it, {}, as(acct)), p = o.status === 'failed' && o.metadata?.ref && await db('pay_ref', {p_ref: o.metadata.ref});
    if (p && p.payout === o.id && p.status === 'ausgezahlt') await db('pay_set', {p_ref: p.ref, p_from: p.status, p: {status: 'problem', error: 'payout failed: ' + (o.failure_code ?? '')}});
    return 200;
  }
  const of = async (intent: string) => { const i = await stripe.paymentIntents.retrieve(intent); return i.metadata?.ref ? db('pay_ref', {p_ref: i.metadata.ref}) : null; };
  if (type === 'payment_intent.succeeded' || type === 'payment_intent.payment_failed') { const p = await of(it); if (p && ['offen', 'stornieren'].includes(p.status)) await look(p); return 200; }
  if (type === 'charge.refunded' || type === 'charge.dispute.created') {
    const c: Row = await stripe.charges.retrieve(type === 'charge.refunded' ? it : String((await stripe.disputes.retrieve(it)).charge));
    let p = c.payment_intent && await of(c.payment_intent);
    // Stripe sends the payment and the dispute at the same moment, in any order: note the payment first, and look again when someone else was faster
    for (let i = 0; p && i < 4; i++, p = await db('pay_ref', {p_ref: p.ref})) {
      if (p.status === 'offen' || p.status === 'stornieren') { await look(p); continue; }
      const why = c.disputed ? 'disputed' : ['bezahlt', 'erledigt', 'ausgezahlt'].includes(p.status) && !p.refund && c.amount_refunded ? 'refunded in Stripe' : null;
      // money that is still here stops; after the payout only the note remains
      if (!why || await db('pay_set', {p_ref: p.ref, p_from: p.status, p: {error: why, ...(['bezahlt', 'erledigt', 'auszahlen'].includes(p.status) ? {status: 'problem'} : {})}})) break;
    }
  }
  return 200;
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? '';
  const cors = {'Access-Control-Allow-Origin': SITE.includes(origin) ? origin : SITE[0], 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', Vary: 'Origin'};
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), {status, headers: {...cors, 'Content-Type': 'application/json'}});
  if (req.method === 'OPTIONS') return new Response(null, {headers: cors});
  if (req.method !== 'POST') return reply(405, {error: 'method'});
  const sig = req.headers.get('stripe-signature');
  if (sig) try { return reply(on ? await hook(await req.text(), sig) : 400, {}); } catch (e) { console.error('hook', String(e)); return reply(500, {}); }   // Stripe sends it again
  const a: Row = (await req.json().catch(() => null)) ?? {}, lang = LANGS.includes(a.lang) ? a.lang : 'en';
  try {
    if (a.do === 'sync') { if (on) await sync(); return reply(200, {ok: true, on, test, hooks: hooks.length}); }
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
      if (a.do === 'account') return reply(200, {open: true, state: m.account && await ready(m) ? 'ready' : m.account ? 'started' : 'none'});
      const page = back(lang, 'fotografen-bereich.html'), l = await stripe.v2.core.accountLinks.create({account: m.account ?? await open(m), use_case: {type: 'account_onboarding', account_onboarding: {collection_options: {fields: 'eventually_due'}, return_url: page, refresh_url: page}}});
      return reply(200, {url: l.url});
    }
    return reply(400, {error: 'do'});
  } catch (e) { console.error(a.do, String(e)); return reply(500, {error: 'server'}); }
});
