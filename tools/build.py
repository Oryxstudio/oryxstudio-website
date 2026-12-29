"""Baut Texte und Preise der Website. Quellen: tools/texts.json (alle Sprachen) und tools/prices.json.
Schreibt lang/site-XX.js, lang/pages-XX.js, lang/tools-XX.js, lang/prices-XX.js, lang/cat-XX.js, den Preisteil von preise.html,
danach mit tools/pages.py alle Seiten in allen Sprachen.
Aufruf: python3 tools/build.py"""
import html, json, os, re
import pages
from urllib.parse import quote
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(R)
LANGS = ['en', 'de', 'fr', 'es', 'it', 'tr']
S = json.load(open('tools/texts.json')); T = S['site']; D = json.load(open('tools/prices.json')); os.makedirs('lang', exist_ok=True)
E = lambda s: html.escape(s, False)
def out(name, get):
    for l in LANGS:
        open(f'lang/{name}-{l}.js', 'w').write('/* erzeugt von tools/build.py */\nORYX.add(' + json.dumps({l: get(l)}, ensure_ascii=False, indent=0) + ');\n')

# ---------- Preise ----------
PX = {l: {} for l in LANGS}; n = 0
def t(o, tag='span', cls=''):
    global n; n += 1; k = f'px{n}'
    for l in LANGS: PX[l][k] = E(o[l])
    return f'<{tag}{cls and f" class={cls}"} data-t="{k}">{E(o["en"])}</{tag}>'
def w(k): return f'<span data-t="{k}">{T[k]["en"]}</span>'
def money(p, l):
    if l == 'en': return f'€{p:,}'
    return f'{p:,}'.replace(',', '\u202f' if l == 'fr' else '.') + '\u00a0€'
def eur(p): return t({l: money(p, l) for l in LANGS}, 'b')
def amt(o): return (w('pxFrom') + ' ' if o['from'] else ''), eur(o['price']), w('pm') if o['per'] == 'month' else w('once')
def dots(p, cls='dots'): return f'<ul class="{cls}">' + ''.join(t({l: p[l][i] for l in LANGS}, 'li') for i in range(len(p['en']))) + '</ul>'
def paket(p, cls=''):
    ab, e, per = amt(p); b = 'btn' if p['recommended'] else 'link'
    return f'<article{cls}><h3>{t(p["name"])}</h3>{t(p["for"], "p")}<p class="amt">{ab}{e} {per}</p>{dots(p["points"])}<a class="{b}" href="anfrage.html?paket={quote(p["key"])}" data-t="choose"></a></article>\n'
P = D['packages']; packs = '<div class="plans">\n' + ''.join(paket(p, ' class="main"' if p['recommended'] else '') for p in P[:3]) + '</div>\n'
for p in P[3:]: packs += '<div class="plan-wide">' + paket(p) + '</div>\n'
# Ab-Preis jeder Leistung für Startseite, Leistungen und Formular. Die erste Zeile ist die übliche Leistung
def plain(o, l, ab): return (T['pxFrom'][l] + ' ' if ab else '') + money(o['price'], l) + (' ' + T['pm'][l] if o['per'] == 'month' else '')
rows = ''
for s in D['services']:
    i = s['key'].lower(); o = s['options'][0]; T['fr_' + i] = {l: plain(o, l, len(s['options']) > 1 or o['from']) for l in LANGS}
    ops = ''.join(f'<li><a href="anfrage.html?leistung={s["key"]}&amp;wahl={n_}">{t(o["name"])}{t({l: plain(o, l, o["from"]) for l in LANGS})}<i></i></a></li>' for n_, o in enumerate(s['options']))
    rows += f'<details class="pr" id="p-{i}"><summary><h3>{t(s["name"])}</h3><span class="from" data-t="fr_{i}">{T["fr_" + i]["en"]}</span></summary><div class="in">{dots(s["points"])}<ul class="ops">{ops}</ul></div></details>\n'
# {Website:0} in einem Text wird zum Ab-Preis der ersten Zeile von Website in prices.json, {=Website:0} nur zum Betrag
OPT = {s['key']: s['options'] for s in D['services']}
def price(m, l): o = OPT[m[2]][int(m[3])]; return money(o['price'], l) if m[1] else plain(o, l, o['from'])
PH = r'\{(=?)([\w-]+):(\d)\}'
for v in T.values():
    for l in LANGS: v[l] = re.sub(PH, lambda m: price(m, l), v[l])
# drei Hauptangebote: der Preis kommt immer aus der Leistung, auf die sie zeigen
MAIN = [(p, OPT[p['service']][p['option']]) for p in D['products']]
for i, (p, o) in enumerate(MAIN): T[f'fr_p{i}'] = {l: plain(o, l, o['from']) for l in LANGS}
def fill(v): return {l: re.sub(PH, lambda m: price(m, l), x) if isinstance(x, str) else [re.sub(PH, lambda m: price(m, l), y) for y in x] for l, x in v.items()}
def produkt(p, o):
    ab, e, per = amt(o)
    return f'<article><h3>{p["key"]}</h3>{t(p["for"], "p")}<p class="amt">{ab}{e} {per}</p>{dots(fill(p["points"]))}<p class="not"><b data-t="pnot"></b>: {t(p["not"])}</p><a class="btn" href="anfrage.html?leistung={p["service"]}&amp;wahl={p["option"]}" data-t="choose"></a></article>\n'
prods = '<div class="plans even">\n' + ''.join(produkt(*x) for x in MAIN) + '</div>\n'
einzel = f'''<section class="sec milk on-light" id="einzeln"><div class="wrap">
<div class="head"><h2 data-t="pxH"></h2><p class="lead" data-t="pxP"></p></div>
<div class="prs">{rows}</div>
<div class="acts after"><a class="btn" href="anfrage.html" data-t="pxSum"></a></div>
{dots(D["notes"], "dots notes")}
<p class="shootnote">{t(D["shootings"])} <a class="link" href="shootings.html" data-t="shCta"></a></p>
</div></section>
'''
h = open('preise.html').read()
h = re.sub(r'(<!-- PAKETE -->\n).*?(<!-- /PAKETE -->)', lambda m: m[1] + packs + m[2], h, flags=re.S)
h = re.sub(r'<!-- EINZEL -->.*?<!-- /EINZEL -->', lambda m: '<!-- EINZEL -->\n' + einzel + '<!-- /EINZEL -->', h, flags=re.S)
h = re.sub(r'(<!-- PRODUKTE -->\n).*?(<!-- /PRODUKTE -->)', lambda m: m[1] + prods + m[2], h, flags=re.S)
open('preise.html', 'w').write(h)

# ---------- Texte ----------
# site: Kopf, Fuß und Allgemeines für jede Seite. pages: die Seiten, die dieses Skript baut
SHARED = re.compile(r'^(nav|foot)|^(skip|imprint|privacy|a_menu|a_lang|a_nav|a_home)$')
out('site', lambda l: {k: v[l] for k, v in T.items() if SHARED.search(k)}); out('pages', lambda l: {k: v[l] for k, v in T.items() if not SHARED.search(k)})
# Leistungen und Preise für den Rechner im Anfrageformular
out('cat', lambda l: {**{k: T[k][l] for k in T if (k.startswith('fr_') and k[3:5] not in ('p0', 'p1', 'p2')) or k == 'pxFrom'}, 'cat': [{'k': s['key'], 'n': s['name'][l], 'o': [[o['name'][l], o['price'], o['per'] == 'month', o['from']] for o in s['options']]} for s in D['services']],
    'packs': [{'k': p['key'], 'n': p['name'][l], 'p': p['price'], 'm': p['per'] == 'month'} for p in P]})
out('tools', lambda l: {'W': S['tools'][l]}); out('prices', lambda l: PX[l])
pages.write({l: {**{k: v[l] for k, v in T.items()}, **PX[l]} for l in LANGS}, D)
print(len(T), 'Texte,', n, 'Preistexte,', len(LANGS), 'Sprachen')
