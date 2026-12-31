"""Schreibt die Seiten, die Besucher, Suchmaschinen und KI-Dienste lesen: Englisch im Hauptordner, die anderen Sprachen
in /de/, /fr/, /es/, /it/ und /tr/. Alle Texte, Kopf, Fuß, Titel, Beschreibung und Sprachverweise stehen fertig im HTML.
Quelle sind die HTML-Dateien im Hauptordner (Aufbau) und die Texte aus build.py. In den Sprachordnern nichts von Hand ändern.
Titel und Beschreibungen: tools/meta.json. Braucht node, um lang/shoot-*.js zu lesen."""
import html, json, os, re, subprocess
SITE = 'https://oryxstudio.de/'
# True gibt Meta-Robots, robots.txt und Sitemap zusammen frei. Rechtliche Seiten bleiben immer noindex, damit die Anschrift nicht in Suchergebnissen steht.
SEARCH = True
NAMES = {'en': 'English', 'de': 'Deutsch', 'fr': 'Français', 'es': 'Español', 'it': 'Italiano', 'tr': 'Türkçe'}
LANGS = list(NAMES)
PUBLIC = ['index', 'leistungen', 'preise', 'anfrage', 'shootings', 'shooting-anfragen', 'fotografen', 'werkzeuge', 'whatsapp-agent', 'website-kosten', 'logo-kosten', 'website-gap', 'projekte']
LEGAL = ['impressum', 'datenschutz']  # verbindlich nur auf Deutsch und Englisch
CLOSED = ['fotografen-bereich']       # nie in Suchmaschinen
OG = {'website-gap': 'website-gap.jpg'} # eigenes Vorschaubild, sonst og.jpg
esc = lambda s: html.escape(s, False)
attr = lambda s: html.escape(s, True)
url = lambda p, l: SITE + ('' if l == 'en' else l + '/') + ('' if p == 'index' else p + '.html')

def shoot_words():
    js = "const o={};globalThis.ORYX={add:x=>Object.assign(o,x)};for(const l of %s)require('./lang/shoot-'+l+'.js');console.log(JSON.stringify(o))" % json.dumps(LANGS)
    return json.loads(subprocess.run(['node', '-e', js], check=True, capture_output=True, text=True).stdout)

GLOBE = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="10" cy="10" r="7.6"/><path d="M2.4 10h15.2M10 2.4c5 4.6 5 10.6 0 15.2M10 2.4c-5 4.6-5 10.6 0 15.2"/></svg>'
LINKS = [('leistungen', 'navServices'), ('projekte', 'navWork'), ('preise', 'navPrices'), ('shootings', 'navShoots')]
MORE = LINKS + [('werkzeuge', 'navTools')]
FOOT = MORE + [('whatsapp-agent', 'navWa'), ('website-kosten', 'navWeb'), ('logo-kosten', 'navLogo'), ('website-gap', 'navGap')]
# Seiten zu einer Leistung: welche Leistung und wie viele ihrer Preise dort stehen
ONE = {'whatsapp-agent': ('KI-Agent', 2), 'website-kosten': ('Website', 5), 'logo-kosten': ('Marke', 2)}

# ---------- Studie website-gap: Zahlen aus tools/gap.json, Kartenformen aus tools/gap-map.json (Natural Earth, gemeinfrei) ----------
GAP, SHAPES = json.load(open('tools/gap.json')), json.load(open('tools/gap-map.json'))
STEPS = [30, 40, 50, 60, 70]  # Grenzen der sechs Farbstufen g0 bis g5
step = lambda v: sum(v >= x for x in STEPS)
def pct(v, l): r = int(v + .5); return f'%{r}' if l == 'tr' else f'{r}' + {'en': '%', 'it': '%', 'fr': '\u202f%'}.get(l, '\u00a0%')
def num(n, l): return f'{n:,}'.replace(',', {'en': ',', 'fr': '\u202f', 'es': '\u202f'}.get(l, '.'))
def gap(l, t):
    tip = lambda x: f'{esc(x["name"][l])}: {pct(x["share"], l)}, {num(x["n"], l)} {t("ggCn")}'
    row = lambda x, c='': f'<li{c}><span>{esc(x["name"][l])}</span><i style="--v:{x["share"]}"></i><b>{pct(x["share"], l)}</b></li>'
    C = {x['code']: x for x in GAP['countries']}
    land = ''.join(f'<path class="g{step(C[c]["share"])}" data-c="{c}" d="{d}"><title>{tip(C[c])}</title></path>' for c, d in SHAPES['c'].items() if d)
    land += f'<circle class="g{step(C["MT"]["share"])}" data-c="MT" cx="{SHAPES["mt"][0]}" cy="{SHAPES["mt"][1]}" r="4"><title>{tip(C["MT"])}</title></circle>'
    key = ''.join(f'<li><i class="g{i}"></i>{a}</li>' for i, a in enumerate(['&lt;\u202f30', '30–39', '40–49', '50–59', '60–69', '70\u202f+']))
    return {'GAPMAP': f'<svg viewBox="0 0 {SHAPES["w"]} {SHAPES["h"]}" role="img" aria-label="{attr(t("ggMap"))}"><path class="no" d="{SHAPES["o"]}"/>{land}</svg><ul class="key" aria-hidden="true">{key}<li>%</li></ul>',
            'GAPLAND': ''.join(row(x, f' data-c="{x["code"]}" title="{num(x["n"], l)} {attr(t("ggCn"))}"') for x in GAP['countries']),
            'GAPKIND': ''.join(row(x) for x in GAP['kinds']),
            'GAPCITY': ''.join(row(x) for x in GAP['cities']),
            'GAPFIGS': ''.join(f'<li><b>{pct(v, l)}</b><span>{t(k)}</span></li>' for v, k in [(GAP['share'], 'ggN1'), (GAP['countries'][0]['share'], 'ggN2'), (GAP['countries'][-1]['share'], 'ggN3'), (GAP['gmail'], 'ggN4')])}

def frame(p, l, t):
    """Kopf und Fuß. Den Eingang für Fotografen setzt assets/site.js dazu, solange er dort eingeschaltet ist."""
    up = '' if l == 'en' else '../'; f = './' if p == 'index' else p + '.html'
    item = lambda q, k: f'<a href="{q}.html" data-t="{k}"' + (' aria-current="page"' if q == p else '') + f'>{t(k)}</a>'
    to = lambda x: ('./' if x == l else up if x == 'en' else f'{up}{x}/') + ('' if p == 'index' else p + '.html') or './'
    langs = f'<div class="langs" role="group" aria-label="{attr(t("a_lang"))}" data-ta="lang">{GLOBE}' + ''.join(f'<a href="{to(x)}" hreflang="{x}" lang="{x}" data-lang="{x}"' + (' aria-current="true"' if x == l else '') + f'>{n}</a>' for x, n in NAMES.items()) + '</div>'
    pick = f'<label class="pick">{GLOBE}<span class="long">{NAMES[l]}</span><span class="short">{l.upper()}</span><i></i><select aria-label="{attr(t("a_lang"))}" data-ta="lang">' + ''.join(f'<option value="{x}" lang="{x}"' + (' selected' if x == l else '') + f'>{n}</option>' for x, n in NAMES.items()) + '</select></label>'
    cta = lambda c='': f'<a{c} href="anfrage.html" data-t="navCta">{t("navCta")}</a>'
    head = f'''<a class="skip" href="#main" data-t="skip">{t("skip")}</a>
<header class="nav"><div class="in"><a class="logo" href="{"#top" if p == "index" else "./"}" aria-label="{attr(t("a_home"))}" data-ta="home"><img src="assets/logo/oryx-lockup-on-dark.svg" alt="" width="113" height="50"></a>
<nav aria-label="{attr(t("a_nav"))}" data-ta="nav"><ul>{"".join(f"<li>{item(*x)}</li>" for x in LINKS)}</ul></nav>{pick}
{cta(' class="btn btn-s"')}
<button class="burger" type="button" aria-expanded="false" aria-controls="sheet" aria-label="{attr(t("a_menu"))}" data-ta="menu"><i></i><i></i></button></div></header>
<div class="sheet" id="sheet"><div>{"".join(item(*x) for x in MORE)}</div>{cta(' class="btn"')}{langs}</div>'''
    foot = f'''<footer class="foot"><div class="wrap"><div class="cols">
<div><img src="assets/logo/oryx-lockup-on-dark.svg" alt="ORYX" width="253" height="112" loading="lazy"><p data-t="footAbout">{t("footAbout")}</p></div>
<div><h2 data-t="footPages">{t("footPages")}</h2><ul>{"".join(f"<li>{item(*x)}</li>" for x in FOOT)}</ul></div>
<div><h2 data-t="footContact">{t("footContact")}</h2><ul><li><a href="mailto:hallo@oryxstudio.de">hallo@oryxstudio.de</a></li><li>{cta()}</li></ul></div>
<div><h2 data-t="footLegal">{t("footLegal")}</h2><ul><li>{item("impressum", "imprint")}</li><li>{item("datenschutz", "privacy")}</li></ul></div>
</div><div class="end"><span>© 2026 ORYX Studio</span>{langs}</div></div></footer>'''
    return head, foot

def data(p, l, t, meta, prices):
    """Strukturierte Daten. Nur was auf der Seite steht: keine Kunden, Bewertungen oder Preise von anderswo."""
    org = {'@id': SITE + '#oryx'}; out = []
    if p == 'index':
        out += [{'@type': 'ProfessionalService', **org, 'name': 'ORYX Studio', 'url': SITE, 'description': meta[p][l][1], 'email': 'hallo@oryxstudio.de', 'image': SITE + 'assets/img/og.jpg',
                 'address': {'@type': 'PostalAddress', 'addressCountry': 'DE'}, 'areaServed': {'@type': 'Place', 'name': 'Europe'}, 'knowsLanguage': LANGS},
                {'@type': 'WebSite', '@id': url(p, l) + '#site', 'name': 'ORYX Studio', 'url': url(p, l), 'inLanguage': l, 'publisher': org}]
    elif p in PUBLIC:
        out.append({'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'ORYX Studio', 'item': url('index', l)}, {'@type': 'ListItem', 'position': 2, 'name': meta[p][l][0].split(' | ')[0], 'item': url(p, l)}]})
    if p == 'website-gap':
        out.append({'@type': 'Dataset', 'name': 'Europe’s website gap 2026', 'description': meta[p][l][1], 'url': url(p, l), 'datePublished': '2026-12-26', 'inLanguage': l, 'isAccessibleForFree': True, 'creator': {'@type': 'Organization', **org, 'name': 'ORYX Studio', 'url': SITE}, 'spatialCoverage': 'Europe', 'variableMeasured': 'Share of independent businesses that list no website of their own, in percent', 'isBasedOn': 'https://overturemaps.org/', 'license': url(p, l) + '#nutzen', 'distribution': {'@type': 'DataDownload', 'encodingFormat': 'text/csv', 'contentUrl': SITE + 'assets/data/oryx-website-gap-2026.csv'}})
    if p == 'preise' or p in ONE:
        def offer(o):
            s = {'@type': 'UnitPriceSpecification', 'priceCurrency': 'EUR', ('minPrice' if o['from'] else 'price'): o['price']}
            if o['per'] == 'month': s.update(unitCode='MON', referenceQuantity={'@type': 'QuantitativeValue', 'value': 1, 'unitCode': 'MON'})
            return {'@type': 'Offer', 'name': o['name'][l], 'priceSpecification': s}
        for s in prices['services']:
            if p in ONE:
                if s['key'] != ONE[p][0]: continue
                s = {**s, 'options': s['options'][:ONE[p][1]]}
            out.append({'@type': 'Service', 'name': s['name'][l], 'description': '. '.join(s['points'][l]), 'url': f'{url("preise", l)}#p-{s["key"].lower()}', 'provider': {'@type': 'ProfessionalService', **org, 'name': 'ORYX Studio', 'url': SITE}, 'areaServed': {'@type': 'Place', 'name': 'Europe'}, 'offers': [offer(o) for o in s['options']]})
    return '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': out}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + '</script>\n' if out else ''

def head(p, l, t, meta, prices):
    title, desc = meta[p][l]; dupe = p in LEGAL and l not in ('en', 'de'); of = ['en', 'de'] if p in LEGAL else LANGS
    h = f'<title>{esc(title)}</title>\n' + ('' if SEARCH and p not in CLOSED + LEGAL else '<meta name="robots" content="noindex, nofollow">\n')
    if desc: h += f'<meta name="description" content="{attr(desc)}">\n'
    if p in CLOSED: return h
    h += f'<link rel="canonical" href="{url(p, "en" if dupe else l)}">\n'
    if not dupe: h += ''.join(f'<link rel="alternate" hreflang="{x}" href="{url(p, x)}">\n' for x in of) + f'<link rel="alternate" hreflang="x-default" href="{url(p, "en")}">\n'
    if desc: h += f'<meta property="og:title" content="{attr(title)}">\n<meta property="og:description" content="{attr(desc)}">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="ORYX Studio">\n<meta property="og:url" content="{url(p, l)}">\n<meta property="og:image" content="{SITE}assets/img/{OG.get(p, "og.jpg")}">\n<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">\n'
    return h + data(p, l, t, meta, prices)

def between(h, name, new):
    a, b = f'<!-- {name} -->', f'<!-- /{name} -->'; i, j = h.index(a) + len(a), h.index(b); return h[:i] + new + h[j:]

def write(texts, prices):
    """texts: {sprache: {schluessel: html}} aus build.py"""
    meta, shoot = json.load(open('tools/meta.json')), shoot_words()
    for l in LANGS:
        words = {**{k: v for k, v in shoot[l].items() if isinstance(v, str)}, **texts[l]}
        if l != 'en': os.makedirs(l, exist_ok=True)
        for p in PUBLIC + LEGAL + CLOSED:
            src = open(p + '.html').read()
            # die Seiten rund um Shootings nutzen eigene Schlüssel, die mit denen der anderen Seiten zusammenfallen können
            w = {**words, **{k: v for k, v in shoot[l].items() if isinstance(v, str)}} if re.search('data-texts="shoot( cat)?"', src) else words
            t = w.__getitem__
            h = src.replace('<html lang="en">', f'<html lang="{l}">', 1)
            a, b = frame(p, l, t)
            h = between(between(between(h, 'HEAD', '\n' + head(p, l, t, meta, prices)), 'HEADER', a), 'FOOTER', b)
            h = re.sub(r'(<[^>]*data-t="([^"]+)"[^>]*>)([^<]*)(</)', lambda m: m[1] + t(m[2]) + m[4], h)
            h = re.sub(r'<[^>]*data-tp="(\w+)"[^>]*>', lambda m: re.sub(r'placeholder="[^"]*"', lambda _: f'placeholder="{attr(t(m[1]))}"', m[0]), h)
            h = re.sub(r'<[^>]*data-ta="(\w+)"[^>]*>', lambda m: re.sub(r'aria-label="[^"]*"', lambda _: f'aria-label="{attr(t("a_" + m[1]))}"', m[0]), h)
            # Listen, die shootings.js sonst erst im Browser füllt
            S = shoot[l]
            if p == 'shootings': h = between(h, 'FAQ', ''.join(f'<details><summary>{esc(q)}</summary><p>{esc(x)}</p></details>' for q, x in S['faq']))
            if p == 'fotografen': h = between(h, 'CRIT', ''.join(f'<div><h3>{esc(n)}</h3><p>{esc(d)}</p><ul class="dots">{"".join(f"<li>{esc(x)}</li>" for x in li)}</ul><p><b>{esc(S["critG"])}:</b> {esc(g)}</p></div>' for n, d, li, g in S['crit']) + f'<p>{esc(S["critN"])}</p>')
            if p == 'website-gap':
                for k, v in gap(l, t).items(): h = between(h, k, v)
            if l != 'en':  # Dateien liegen eine Ebene höher, Seiten im selben Ordner
                h = re.sub(r'(\s(?:src|href|poster)=")(?!https?:|mailto:|tel:|data:|[#./])((?![\w-]+\.html)[^"]+")', r'\1../\2', h)
                h = re.sub(r'<!-- /?[A-Z]+ -->', '', h)
                h = re.sub(r'<!DOCTYPE html>\n', f'<!DOCTYPE html>\n<!-- erzeugt von tools/pages.py aus ../{p}.html -->\n', h, count=1)
            open(('' if l == 'en' else l + '/') + p + '.html', 'w').write(h)
    # Das Gratis-Angebot ist beendet. Alte Links und Suchtreffer landen bei den Website-Preisen
    for l in LANGS:
        to = url('website-kosten', l)
        open(('' if l == 'en' else l + '/') + 'free-website.html', 'w').write(f'<!DOCTYPE html>\n<html lang="{l}"><head><meta charset="utf-8"><title>ORYX Studio</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=website-kosten.html"><link rel="canonical" href="{to}"></head><body><a href="website-kosten.html">{texts[l]["navWeb"]}</a></body></html>\n')
    alt = lambda p: ''.join(f'<xhtml:link rel="alternate" hreflang="{x}" href="{url(p, x)}"/>' for x in LANGS) + f'<xhtml:link rel="alternate" hreflang="x-default" href="{url(p, "en")}"/>'
    open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + ''.join(f'<url><loc>{url(p, l)}</loc>{alt(p)}</url>\n' for p in PUBLIC for l in LANGS) + '</urlset>\n')
    open('robots.txt', 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n' if SEARCH else 'User-agent: *\nDisallow: /\n')
    print(len(PUBLIC + LEGAL + CLOSED) * len(LANGS), 'Seiten,', 'für Suchmaschinen offen' if SEARCH else 'für Suchmaschinen gesperrt')
