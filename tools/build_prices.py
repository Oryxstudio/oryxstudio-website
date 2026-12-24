"""Setzt die Preise aus tools/prices.json in preise.html ein (zwischen den Marken PAKETE und EINZEL).
Aufruf: python3 tools/build_prices.py"""
import html, json, os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = json.load(open(os.path.join(R, 'tools/prices.json')))
E = html.escape; EN = {}; n = 0
def t(o, tag='span', cls=''):
    """Text auf Deutsch ins HTML, Englisch in die Liste"""
    global n; n += 1; k = f'px{n}'; EN[k] = E(o['en'], False); return f'<{tag}{cls and f" class={cls}"} data-t="{k}">{E(o["de"], False)}</{tag}>'
def eur(p): return t({'de': f'{p:,}'.replace(',', '.') + ' €', 'en': f'€{p:,}'}, 'b')
def amt(o):
    ab = '<span data-t="pxFrom">ab</span> ' if o['from'] else ''
    per = '<span data-t="pm">pro Monat</span>' if o['per'] == 'month' else '<span data-t="once">einmalig</span>'
    return ab, eur(o['price']), per
def dots(p): return '<ul class="dots">' + ''.join(t({'de': a, 'en': b}, 'li') for a, b in zip(p['de'], p['en'])) + '</ul>'
def paket(p, cls=''):
    ab, e, per = amt(p); b = 'btn' if p['recommended'] else 'link'
    from urllib.parse import quote
    return f'<article{cls}><h3>{t(p["name"])}</h3>{t(p["for"], "p")}<p class="amt">{ab}{e} {per}</p>{dots(p["points"])}<a class="{b}" href="anfrage.html?paket={quote(p["key"])}" data-t="choose">Auswählen</a></article>\n'
P = D['packages']; main = '<div class="plans">\n' + ''.join(paket(p, ' class="main"' if p['recommended'] else '') for p in P[:3]) + '</div>\n'
for p in P[3:]: main += '<div class="plan-wide">' + paket(p) + '</div>\n'
rows = over = ''
for s in D['services']:
    ops = ''
    lo = s['options'][0]; a = lo['from'] or len(s['options']) > 1  # die erste Zeile ist die übliche Leistung
    over += f'<li><a href="#p-{s["key"].lower()}">{t(s["name"])}<span>{"<span data-t=\"pxFrom\">ab</span> " if a else ""}{eur(lo["price"])}{" <span data-t=\"pm\">pro Monat</span>" if lo["per"] == "month" else ""}</span></a></li>'
    for o in s['options']:
        ab, e, per = amt(o); ops += f'<div><dt>{t(o["name"])}</dt><dd>{ab}{e}{" " + per if o["per"] == "month" else ""}</dd></div>'
    rows += f'<article class="pr" id="p-{s["key"].lower()}"><div><h3>{t(s["name"])}</h3>{dots(s["points"])}<a class="link" href="anfrage.html?leistung={s["key"]}" data-t="askThis">Dafür anfragen</a></div><dl>{ops}</dl></article>\n'
notes = ''.join(t({'de': a, 'en': b}, 'li') for a, b in zip(D['notes']['de'], D['notes']['en']))
EN['pxFrom'] = 'from'
einzel = f'''<section class="sec milk on-light" id="einzeln"><div class="wrap">
<div class="head"><h2 data-t="pxH">Jede Leistung einzeln.</h2><p class="lead" data-t="pxP">Den genauen Festpreis bekommen Sie nach einem kurzen Gespräch, bevor wir anfangen.</p></div>
<ul class="over">{over}</ul>
{rows}<ul class="dots notes">{notes}</ul>
<p class="shootnote">{t(D["shootings"])} <a class="link" href="shootings.html" data-t="shCta">Zu den Shootings</a></p>
</div></section>
'''
EN.update(pxH='Every service on its own.', pxP='You get the exact fixed price after a short talk, before we start.')
f = os.path.join(R, 'preise.html'); s = open(f).read()
s = re.sub(r'(<!-- PAKETE -->\n).*?(<!-- /PAKETE -->)', lambda m: m[1] + main + '</div>' + m[2], s, flags=re.S)
s = re.sub(r'<!-- EINZEL -->.*?<!-- /EINZEL -->', lambda m: '<!-- EINZEL -->\n' + einzel + '<!-- /EINZEL -->', s, flags=re.S)
s = re.sub(r'<script id="px">.*?</script>\n', '', s, flags=re.S).replace('</head>', '<script id="px">ORYX.add(' + json.dumps({'en': EN}, ensure_ascii=False).replace('</', '<\\/') + ')</script>\n</head>', 1)
open(f, 'w').write(s); print(len(P), 'Pakete,', len(D['services']), 'Leistungen')
