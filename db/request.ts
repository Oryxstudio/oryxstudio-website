// Edge function "request" (JWT check off): keeps a request from the website's forms in oryx.requests. Mail and HubSpot stay as they are.
// POST {tag, mark, ref, who: {name, email, phone, company}, rows: {}, page, lang} answers {ok, ref}. The same ref twice is kept once.
const SITE = ['https://oryxstudio.de', 'https://www.oryxstudio.de'], LANGS = ['en', 'de', 'fr', 'es', 'it', 'tr'];
const TAGS = ['PROJEKT-ANFRAGE', 'SHOOTING-ANFRAGE', 'FOTOGRAF-PROFIL', 'FOTOGRAF-BEWERBUNG', 'FOTOGRAF-VERTRAG', 'MELDUNG'];
const url = Deno.env.get('SUPABASE_URL')!, keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
const key: string = keys.default ?? Object.values(keys)[0] ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const text = (v: unknown, max: number) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '').trim().slice(0, max);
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
  const r = await fetch(url + '/rest/v1/rpc/request_add', {method: 'POST', headers: {apikey: key, ...(key.startsWith('sb_') ? {} : {Authorization: `Bearer ${key}`}), 'Content-Type': 'application/json'},
    body: JSON.stringify({p: {ref, tag: a.tag, mark: text(a.mark, 20), name, email, phone: text(who.phone, 60), company: text(who.company, 160), rows, page: text(a.page, 300), lang: LANGS.includes(a.lang) ? a.lang : 'en'}})});
  if (!r.ok) { console.error('add', r.status, await r.text()); return reply(500, {error: 'server'}); }
  return (await r.json()) === 'ok' ? reply(200, {ok: true, ref}) : reply(429, {error: 'busy'});
});
