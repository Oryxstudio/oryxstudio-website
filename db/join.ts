// Edge function "join" (JWT check off, the invitation code is the check): opens an account, or sets a new password when ORYX sent a new code.
const SITE = ['https://oryxstudio.de', 'https://www.oryxstudio.de'];
const url = Deno.env.get('SUPABASE_URL')!, keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
const key: string = keys.default ?? Object.values(keys)[0] ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const api = (path: string, method: string, body: unknown) =>
  fetch(url + path, {method, headers: {apikey: key, ...(key.startsWith('sb_') ? {} : {Authorization: `Bearer ${key}`}), 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? '';
  const cors = {'Access-Control-Allow-Origin': SITE.includes(origin) ? origin : SITE[0], 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', Vary: 'Origin'};
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), {status, headers: {...cors, 'Content-Type': 'application/json'}});
  if (req.method === 'OPTIONS') return new Response(null, {headers: cors});
  if (req.method !== 'POST') return reply(405, {error: 'method'});
  const {ref, code, password} = (await req.json().catch(() => null)) ?? {};
  if (!/^P-[A-Z0-9]{6}$/.test(ref) || !/^[A-Z0-9]{20}$/.test(code)) return reply(403, {error: 'code'});
  if (typeof password !== 'string' || password.length < 10 || password.length > 72) return reply(400, {error: 'password'});
  const fail = async (step: string, r: Response) => { console.error(step, r.status, await r.text()); return reply(500, {error: 'server'}); };
  const found = await api('/rest/v1/rpc/check_code', 'POST', {p_ref: ref, p_code: code});
  if (!found.ok) return fail('check', found);
  const [row] = await found.json();
  if (!row) return reply(403, {error: 'code'});
  const user = row.user_id
    ? await api('/auth/v1/admin/users/' + row.user_id, 'PUT', {password, email_confirm: true})
    : await api('/auth/v1/admin/users', 'POST', {email: row.email, password, email_confirm: true});
  if (!user.ok) {
    const e = await user.clone().json().catch(() => ({}));
    return e.error_code === 'weak_password' ? reply(400, {error: 'password'}) : fail('user', user);
  }
  const link = await api('/rest/v1/rpc/link_user', 'POST', {p_ref: ref, p_code: code, p_user: (await user.json()).id});
  if (!link.ok) return fail('link', link);
  return (await link.json()) === true ? reply(200, {email: row.email}) : reply(403, {error: 'code'});
});
