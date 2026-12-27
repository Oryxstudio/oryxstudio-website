// Checks the function "request" without a database. Usage: node --experimental-strip-types db/test-request.mjs
let handler, sent = [], answer = 'ok', bad = 0;
globalThis.EdgeRuntime = {waitUntil: () => {}};
globalThis.Deno = {env: {get: n => ({SUPABASE_URL: 'http://db', SUPABASE_SECRET_KEYS: '{"default":"sb_secret_x"}'})[n]}, serve: h => handler = h};
globalThis.fetch = async (u, o) => { sent.push(JSON.parse(o.body).p); return new Response(JSON.stringify(answer), {status: 200}); };
await import('./request.ts');
const good = {tag: 'PROJEKT-ANFRAGE', mark: 'PROJEKT', ref: 'A-ABC234', who: {name: ' Eva ', email: 'e@x.de'}, rows: {Budget: 'offen', Zahl: 5, Falsch: {a: 1}}, page: 'https://oryxstudio.de/anfrage.html', lang: 'de'};
const ask = async (b, h = {}) => { sent = []; const r = await handler(new Request('http://x', {method: 'POST', headers: {origin: 'https://oryxstudio.de', ...h}, body: typeof b === 'string' ? b : JSON.stringify(b)})); return [r.status, sent.length]; };
const is = (n, g, w) => { const ok = JSON.stringify(g) === JSON.stringify(w); if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n, ok ? '' : JSON.stringify(g)); };
is('good request', await ask(good), [200, 1]); is('cleaned', [sent[0].name, sent[0].rows], ['Eva', {Budget: 'offen', Zahl: '5', Falsch: ''}]);
is('other site', await ask(good, {origin: 'https://evil.example'}), [403, 0]); is('no origin', await ask(good, {origin: ''}), [403, 0]);
is('robot field', await ask({...good, website: 'x'}), [200, 0]); is('wrong ref', await ask({...good, ref: "A'--"}), [400, 0]); is('wrong mail', await ask({...good, who: {name: 'E', email: 'x'}}), [400, 0]);
is('unknown kind', await ask({...good, tag: 'X'}), [400, 0]); is('no rows', await ask({...good, rows: []}), [400, 0]); is('not json', await ask('{'), [400, 0]); is('null', await ask('null'), [400, 0]);
is('too big', await ask({...good, rows: {a: 'x'.repeat(40000)}}), [413, 0]); answer = 'busy'; is('flood', await ask(good), [429, 1]);
process.exitCode = bad ? 1 : 0;
