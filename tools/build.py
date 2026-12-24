"""Baut Texte und Preise der Website. Quellen: tools/texts.json (alle Sprachen) und tools/prices.json.
Schreibt lang/site-XX.js, lang/pages-XX.js, lang/tools-XX.js, lang/prices-XX.js, den Preisteil von preise.html,
den englischen Grundtext in die Seiten und die Sprachverweise für Suchmaschinen.
Aufruf: python3 tools/build.py"""
import html, json, os, re
from urllib.parse import quote
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(R)
LANGS = ['en', 'de', 'fr', 'es', 'it', 'tr']
PAGES = {'index': 't_home', 'leistungen': 't_services', 'preise': 't_prices', 'projekte': 't_work', 'gratis-dreh': 't_free', 'werkzeuge': 't_tools', 'impressum': 't_imprint', 'datenschutz': 't_privacy'}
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
P = D['packages']; main = '<div class="plans">\n' + ''.join(paket(p, ' class="main"' if p['recommended'] else '') for p in P[:3]) + '</div>\n'
for p in P[3:]: main += '<div class="plan-wide">' + paket(p) + '</div>\n'
rows = over = ''
for s in D['services']:
    i = s['key'].lower(); o = s['options'][0]; ab, e, per = amt(o)  # die erste Zeile ist die übliche Leistung
    ab = w('pxFrom') + ' ' if len(s['options']) > 1 else ab
    over += f'<li><a href="#p-{i}">{t(s["name"])}<span>{ab}{e}{" " + per if o["per"] == "month" else ""}</span></a></li>'
    ops = ''
    for o in s['options']:
        ab, e, per = amt(o); ops += f'<div><dt>{t(o["name"])}</dt><dd>{ab}{e}{" " + per if o["per"] == "month" else ""}</dd></div>'
    rows += f'<article class="pr" id="p-{i}"><div><h3>{t(s["name"])}</h3>{dots(s["points"])}<a class="link" href="anfrage.html?leistung={s["key"]}" data-t="askThis"></a></div><dl>{ops}</dl></article>\n'
einzel = f'''<section class="sec milk on-light" id="einzeln"><div class="wrap">
<div class="head"><h2 data-t="pxH"></h2><p class="lead" data-t="pxP"></p></div>
<ul class="over">{over}</ul>
{rows}{dots(D["notes"], "dots notes")}
<p class="shootnote">{t(D["shootings"])} <a class="link" href="shootings.html" data-t="shCta"></a></p>
</div></section>
'''
h = open('preise.html').read()
h = re.sub(r'(<!-- PAKETE -->\n).*?(<!-- /PAKETE -->)', lambda m: m[1] + main + '</div>' + m[2], h, flags=re.S)
h = re.sub(r'<!-- EINZEL -->.*?<!-- /EINZEL -->', lambda m: '<!-- EINZEL -->\n' + einzel + '<!-- /EINZEL -->', h, flags=re.S)
open('preise.html', 'w').write(h)

# ---------- Texte ----------
# site: Kopf, Fuß und Allgemeines für jede Seite. pages: die Seiten, die dieses Skript baut
SHARED = re.compile(r'^(nav|foot)|^(skip|imprint|privacy|a_menu|a_lang|a_nav|a_home)$')
out('site', lambda l: {k: v[l] for k, v in T.items() if SHARED.search(k)}); out('pages', lambda l: {k: v[l] for k, v in T.items() if not SHARED.search(k)})
out('tools', lambda l: {'W': S['tools'][l]}); out('prices', lambda l: PX[l])
for p, title in PAGES.items():
    h = open(p + '.html').read(); f = '' if p == 'index' else p + '.html'
    h = re.sub(r'(data-t="(\w+)"[^>]*>)([^<]*)(</)', lambda m: m[1] + (T[m[2]]['en'] if m[2] in T else m[3]) + m[4], h)
    h = re.sub(r'<[^>]*data-tp="(\w+)"[^>]*>', lambda m: re.sub(r'placeholder="[^"]*"', f'placeholder="{T[m[1]]["en"]}"', m[0]), h)
    h = re.sub(r'<[^>]*data-ta="(\w+)"[^>]*>', lambda m: re.sub(r'aria-label="[^"]*"', f'aria-label="{T["a_" + m[1]]["en"]}"', m[0]), h)
    h = re.sub(r'<title>.*?</title>', f'<title>{T[title]["en"]}</title>', h).replace('<html lang="de">', '<html lang="en">')
    h = re.sub(r'<body[^>]*>', f'<body data-title="{title}">', h)
    h = re.sub(r'(<link rel="alternate" hreflang[^>]*>\n?)+', '', h)
    alt = ''.join(f'<link rel="alternate" hreflang="{l}" href="https://oryxstudio.de/{f}{"" if l == "en" else "?lang=" + l}">' for l in LANGS) + f'<link rel="alternate" hreflang="x-default" href="https://oryxstudio.de/{f}">'
    h = h.replace('</title>\n', '</title>\n' + alt + '\n', 1); open(p + '.html', 'w').write(h)
print(len(T), 'Texte,', n, 'Preistexte,', len(LANGS), 'Sprachen')
