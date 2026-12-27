// Edge function "request" (JWT check off): keeps a request from the website's forms in oryx.requests. Mail and HubSpot stay as they are.
// Then it sends the thank-you email from mail.ts through Resend, without letting the visitor wait. Without the secret RESEND_KEY nothing is sent.
// POST {tag, mark, ref, who: {name, email, phone, company}, rows: {}, page, lang} answers {ok, ref}. The same ref twice is kept once.
declare const EdgeRuntime: {waitUntil(p: Promise<unknown>): void};
import {thanks} from './mail.ts';
const SITE = ['https://oryxstudio.de', 'https://www.oryxstudio.de'], LANGS = ['en', 'de', 'fr', 'es', 'it', 'tr'];
const TAGS = ['PROJEKT-ANFRAGE', 'SHOOTING-ANFRAGE', 'FOTOGRAF-PROFIL', 'FOTOGRAF-BEWERBUNG', 'FOTOGRAF-VERTRAG', 'MELDUNG'];
const url = Deno.env.get('SUPABASE_URL')!, keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
const key: string = keys.default ?? Object.values(keys)[0] ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const text = (v: unknown, max: number) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '').trim().slice(0, max);
const rpc = (name: string, body: unknown) => fetch(url + '/rest/v1/rpc/' + name, {method: 'POST', headers: {apikey: key, ...(key.startsWith('sb_') ? {} : {Authorization: `Bearer ${key}`}), 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
async function thank(r: {tag: string; mark: string; ref: string; name: string; email: string; lang: string}) {
  const mailKey = Deno.env.get('RESEND_KEY'), mail = thanks(r);
  if (!mailKey || !mail) return;
  try {
    const claim = await rpc('mail_claim', {p_ref: r.ref});
    if (!claim.ok) return console.error('claim', claim.status, await claim.text());
    if ((await claim.json()) !== true) return;
    const sent = await fetch('https://api.resend.com/emails', {method: 'POST', signal: AbortSignal.timeout(20000), headers: {Authorization: `Bearer ${mailKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': 'thanks-' + r.ref},
      body: JSON.stringify({from: 'ORYX Studio <hallo@oryxstudio.de>', to: [r.email], reply_to: 'hallo@oryxstudio.de', ...mail})});
    if (!sent.ok) console.error('mail', r.ref, sent.status, await sent.text());
  } catch (e) { console.error('mail', r.ref, String(e)); }
}
Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? '';
  const cors = {'Access-Control-Allow-Origin': SITE.includes(origin) ? origin : SITE[0], 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', Vary: 'Origin'};
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), {status, headers: {...cors, 'Content-Type': 'application/json'}});
  if (req.method === 'OPTIONS') return new Response(null, {headers: cors});
  if (req.method !== 'POST') return reply(405, {error: 'method'});
  if (!SITE.includes(origin)) return reply(403, {error: 'origin'});
  if (Number(req.headers.get('content-length') ?? 0) > 32768) return reply(413, {error: 'size'});
  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > 32768) return reply(413, {error: 'size'});
  let a; try { a = JSON.parse(raw); } catch { a = null; }
  const who = a?.who ?? {}, ref = text(a?.ref, 20), name = text(who.name, 160), email = text(who.email, 160), rows: Record<string, string> = {};
  if (!TAGS.includes(a?.tag) || !/^[A-Z]{1,3}-[A-Z0-9]{6}$/.test(ref) || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !a.rows || typeof a.rows !== 'object' || Array.isArray(a.rows)) return reply(400, {error: 'form'});
  if (text(a.website, 200)) return reply(200, {ok: true, ref});   // a hidden field that only robots fill in
  for (const [k, v] of Object.entries(a.rows).slice(0, 40)) rows[k.slice(0, 40)] = text(v, 5000);
  const lang = LANGS.includes(a.lang) ? a.lang : 'en', mark = text(a.mark, 20);
  const r = await rpc('request_add', {p: {ref, tag: a.tag, mark, name, email, phone: text(who.phone, 60), company: text(who.company, 160), rows, page: text(a.page, 300), lang}});
  if (!r.ok) { console.error('add', r.status, await r.text()); return reply(500, {error: 'server'}); }
  if ((await r.json()) !== 'ok') return reply(429, {error: 'busy'});
  EdgeRuntime.waitUntil(thank({tag: a.tag, mark, ref, name, email, lang}));
  return reply(200, {ok: true, ref});
});
