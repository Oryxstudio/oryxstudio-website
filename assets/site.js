/* ORYX: Sprache, Menü, weiches Scrollen, Einblendungen für alle Seiten.
   Jede Sprache hat eigene Seiten: Englisch im Hauptordner, die anderen in /de/, /fr/, /es/, /it/, /tr/. Kopf, Fuß und
   alle Texte stehen fertig im HTML, geschrieben von tools/pages.py. Hier kommen nur die Texte dazu, die Skripte brauchen.
   Eigene Dateien einer Seite: <script src="assets/site.js" data-texts="tools"> lädt zusätzlich lang/tools-XX.js.
   Attribute: data-t = Text, data-tp = placeholder, data-ta = aria-label. Beim Start feuert document 'oryx:lang'. */
(() => {
const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const read = () => { try { return JSON.parse(localStorage.getItem('oryx') || '{}'); } catch (e) { return {}; } };
const store = k => read()[k];
const save = (k, v) => { try { localStorage.setItem('oryx', JSON.stringify({...read(), [k]: v})); } catch (e) {} };
/* Sprachen der Website. Neue Sprache: hier, in tools/build.py und in tools/pages.py eintragen. Fehlt ein Text, erscheint er auf Englisch. */
const LANGS = [['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['it', 'Italiano'], ['tr', 'Türkçe']];
const L = root.lang, T = Object.fromEntries(LANGS.map(([l]) => [l, {}])), ok = l => LANGS.some(x => x[0] === l);
const base = new URL('..', document.currentScript.src).href;
/* dieselbe Seite in einer anderen Sprache, mit allen Angaben hinter ? und # */
const at = l => { const u = new URL(location.href), q = u.searchParams; q.delete('lang'); return base + (l === 'en' ? '' : l + '/') + u.pathname.split('/').pop() + (q.toString() ? '?' + q : '') + u.hash; };
const setLang = l => { if (!ok(l)) return; save('lang', l); if (l !== L) location.assign(at(l)); };
/* alte Adressen mit ?lang= führen auf die Seite in dieser Sprache */
const asked = new URLSearchParams(location.search).get('lang');
if (ok(asked)) { save('lang', asked); if (asked === L) history.replaceState(null, '', at(L)); else location.replace(at(asked)); }

const add = o => { for (const l in o) if (T[l]) Object.assign(T[l], o[l]); };
const t = k => T[L][k] ?? T.en[k] ?? T.de[k] ?? k;
/* die Texte der Seite und Englisch als Ersatz kommen vor dem ersten Bild */
const files = ['site', ...(document.currentScript.dataset.texts || '').split(' ').filter(Boolean)];
for (const l of new Set(['en', L])) files.forEach(f => document.write(`<script src="${base}lang/${f}-${l}.js"><\/script>`));

/* Bereich für angenommene Fotografen. Auf oryxstudio.de bleibt der Eintrag aus, bis die Datenbank dahinter getestet ist;
   danach nur noch: const LOGIN = 'fotografen-bereich.html'; */
const LOGIN = /(^|\.)oryxstudio\.de$/.test(location.hostname) ? '' : 'fotografen-bereich.html';
const login = () => { if (!LOGIN) return;
  const a = k => `<a href="${LOGIN}" data-t="${k}"${location.pathname.endsWith('/' + LOGIN) ? ' aria-current="page"' : ''}></a>`;
  $('.pick').insertAdjacentHTML('beforebegin', `<span class="login">${a('navLogin')}</span>`);
  $('#sheet > div').insertAdjacentHTML('beforeend', a('navLoginL')); $('.foot ul').insertAdjacentHTML('beforeend', `<li>${a('navLoginL')}</li>`); };

/* Freie Plätze der Gratis-Angebote, die einzige Stelle dafür: nach jeder Bestätigung im Dashboard hier von Hand senken.
   data-places="site" zeigt die Zahl, data-open verschwindet bei 0, data-full erscheint dann. */
const PLACES = {site: {total: 5, free: 5}, reel: {total: 20, free: 20}};
const places = () => { $$('[data-places]').forEach(e => { const {total, free} = PLACES[e.dataset.places]; e.querySelector('[data-left]').textContent = free; e.querySelector('.marks').innerHTML = Array.from({length: total}, (_, i) => `<i${i < free ? '' : ' class="t"'}></i>`).join('');
  if (free < 1) { $$('[data-open]').forEach(x => x.hidden = true); $$('[data-full]').forEach(x => x.hidden = false); } }); };

/* Wer eine andere Sprache liest, bekommt einen Hinweis statt einer Weiterleitung. Nach der Wahl kommt er nicht wieder */
const HINT = {en: ['This page is also available in English.', 'Read in English', 'Close'], de: ['Diese Seite gibt es auch auf Deutsch.', 'Auf Deutsch lesen', 'Schließen'], fr: ['Cette page existe aussi en français.', 'Lire en français', 'Fermer'], es: ['Esta página también está en español.', 'Leer en español', 'Cerrar'], it: ['Questa pagina è disponibile anche in italiano.', 'Leggi in italiano', 'Chiudi'], tr: ['Bu sayfanın Türkçesi de var.', 'Türkçe oku', 'Kapat']};
const hint = () => { if (store('hint') || /bot|crawl|spider|slurp/i.test(navigator.userAgent)) return;
  const l = ok(store('lang')) ? store('lang') : (navigator.languages || []).map(x => x.slice(0, 2).toLowerCase()).find(ok); if (!l || l === L) return;
  const d = document.createElement('aside'), [p, yes, no] = HINT[l]; d.className = 'hint'; d.lang = l;
  d.innerHTML = `<p>${p}</p><a class="link" hreflang="${l}" data-lang="${l}">${yes}</a><button class="link" type="button">${no}</button>`;
  d.querySelector('a').href = at(l); d.querySelector('button').onclick = () => { save('hint', 1); d.hidden = true; }; document.body.append(d); };

function paint() {
  $$('[data-t]').forEach(e => { const v = t(e.dataset.t); if (e.innerHTML !== v) e.innerHTML = v; });
  $$('[data-tp]').forEach(e => e.placeholder = t(e.dataset.tp));
  $$('[data-ta]').forEach(e => e.setAttribute('aria-label', t('a_' + e.dataset.ta)));
  document.dispatchEvent(new CustomEvent('oryx:lang', {detail: {lang: L, first: true}}));
}

let lenis = null; const frame = [];
const go = (h, now) => { const el = h === '#top' ? document.body : document.getElementById(h.slice(1)); if (!el) return false; if (el.tagName === 'DETAILS') el.open = true; if (lenis) lenis.scrollTo(el, {offset: h === '#top' ? 0 : -(+getComputedStyle(root).getPropertyValue('--nav').replace('px', '')) + 2, duration: 1.3, immediate: !!now}); else el.scrollIntoView(); return true; };

addEventListener('DOMContentLoaded', () => {
  login(); places(); paint(); hint();
  document.addEventListener('click', e => {
    const b = e.target.closest('a[data-lang]'); if (b && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); return setLang(b.dataset.lang); }
    const a = e.target.closest('a[href^="#"]'); if (a) { const id = a.getAttribute('href'); if (id.length > 1) { setMenu(false); if (go(id)) { e.preventDefault(); if (id === '#main') $('#main').focus(); else history.replaceState(null, '', id === '#top' ? location.pathname + location.search : id); } } }
  });

  document.addEventListener('change', e => { if (e.target.matches('.pick select')) setLang(e.target.value); });
  /* beim Zurückgehen stellt der Browser sonst die letzte Wahl wieder her */
  addEventListener('pageshow', () => $$('.pick select').forEach(s => s.value = L));

  /* Menü */
  const nav = $('.nav'), mb = $('.burger'), sheet = $('#sheet');
  const setMenu = o => { if (!mb || (mb.getAttribute('aria-expanded') === 'true') === o) return; mb.setAttribute('aria-expanded', o); sheet.classList.toggle('open', o); document.body.style.overflow = o ? 'hidden' : ''; nav.classList.remove('hide'); $$('main,[data-site=footer]').forEach(x => x.inert = o); if (lenis) o ? lenis.stop() : lenis.start(); };
  if (mb) { mb.addEventListener('click', () => setMenu(mb.getAttribute('aria-expanded') !== 'true')); addEventListener('keydown', e => { if (e.key === 'Escape' && mb.getAttribute('aria-expanded') === 'true') { setMenu(false); mb.focus(); } }); matchMedia('(min-width:1021px)').addEventListener('change', () => setMenu(false)); }
  let last = 0; const onScroll = () => { if (!nav) return; const y = scrollY; nav.classList.toggle('solid', y > 40); if (y > last + 5 && y > 500 && !sheet.classList.contains('open') && !nav.contains(document.activeElement)) nav.classList.add('hide'); else if (y < last - 5 || y < 200) nav.classList.remove('hide'); last = y; };
  addEventListener('scroll', onScroll, {passive: true}); onScroll();
  if (nav) nav.addEventListener('focusin', () => nav.classList.remove('hide'));

  /* eine Schleife für alles: erst scrollen, dann zeichnen */
  if (window.Lenis && !reduce) lenis = new Lenis({lerp: .11});
  let prev = performance.now(); const tick = now => { const dt = Math.min(.05, (now - prev) / 1000); prev = now; if (lenis) lenis.raf(now); for (const fn of frame) fn(dt, now); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  if (location.hash.length > 1) addEventListener('load', () => setTimeout(() => go(location.hash, true), 60));

  /* Bilder: schräger Zug. Videos: nur im Blick */
  if (!reduce) root.classList.add('anim');
  /* der Beobachter hängt am Rahmen, weil das beschnittene Bild selbst nicht als sichtbar zählt */
  $$('.stroke').forEach(e => { const p = e.parentElement, o = new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) { e.classList.add('in'); o.disconnect(); } }, {rootMargin: '0px 0px -10% 0px'}); o.observe(p); });
  const vio = new IntersectionObserver(es => es.forEach(({target: v, isIntersecting: s}) => { if (s && !reduce) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }), {threshold: .25});
  $$('video[data-auto]').forEach(v => vio.observe(v));
});
window.ORYX = {add, places: PLACES, t, langs: LANGS, texts: T, lang: L, setLang, reduce, onFrame: fn => frame.push(fn), go, store, save, get lenis() { return lenis; }, base};
})();
