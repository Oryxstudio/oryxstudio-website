/* ORYX: Kopf, Fuß, Sprache, weiches Scrollen, Einblendungen für alle Seiten.
   Seite braucht: <div data-site="header"></div> … <div data-site="footer"></div>
   Eigene Texte: ORYX.add({en:{schluessel:'…'},ar:{…}}) vor DOMContentLoaded, im HTML data-t="schluessel".
   Attribute: data-tp = placeholder, data-ta = aria-label. Bei Sprachwechsel feuert document 'oryx:lang'. */
(() => {
const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const read = () => { try { return JSON.parse(localStorage.getItem('oryx') || '{}'); } catch (e) { return {}; } };
const store = k => read()[k];
const save = (k, v) => { try { localStorage.setItem('oryx', JSON.stringify({...read(), [k]: v})); } catch (e) {} };
const T = {de: {}, en: {}, ar: {}};
const asked = new URLSearchParams(location.search).get('lang'), ok = l => ['de', 'en', 'ar'].includes(l);
let L = ok(asked) ? asked : ok(store('lang')) ? store('lang') : 'de';
if (ok(asked)) save('lang', asked);
root.lang = L; root.dir = L === 'ar' ? 'rtl' : 'ltr';

const add = o => { for (const l in o) Object.assign(T[l], o[l]); };
const t = k => T[L][k] ?? T.de[k] ?? k;
add({
  en: {navWork:'Projects', navServices:'Services', navShoots:'Shoots', navPrices:'Packages', navTools:'Free tools', navCta:'Start a project', skip:'Skip to content',
    footAbout:'Studio from Rostock for branding, websites, apps, photography, video and advertising. Working all over Germany.', footPages:'Pages', footContact:'Contact', footLegal:'Legal', imprint:'Legal notice', privacy:'Privacy', navFree:'Free shoot', footWord:'المها is Arabic for oryx.',
    a_menu:'Menu', a_lang:'Language', a_nav:'Main navigation', a_home:'ORYX, home page'},
  ar: {navWork:'مشاريعنا', navServices:'الخدمات', navShoots:'جلسات التصوير', navPrices:'الباقات', navTools:'أدوات مجانية', navCta:'ابدأ مشروعك', skip:'انتقل إلى المحتوى',
    footAbout:'استوديو من روستوك للهويات البصرية والمواقع والتطبيقات والتصوير والفيديو والإعلان. نعمل في كل ألمانيا.', footPages:'الصفحات', footContact:'تواصل', footLegal:'قانوني', imprint:'بيانات الناشر', privacy:'حماية البيانات', navFree:'تصوير مجاني', footWord:'المها هو اسم الأوريكس بالعربية.',
    a_menu:'القائمة', a_lang:'اللغة', a_nav:'التنقل الرئيسي', a_home:'ORYX، الصفحة الرئيسية'}
});

const base = new URL('..', document.currentScript.src).href, page = location.pathname.split('/').pop() || 'index.html';
const build = () => { const home = document.getElementById('leistungen') ? '' : 'index.html';
const item = (href, k, de) => `<a href="${href}" data-t="${k}"${href === page ? ' aria-current="page"' : ''}>${de}</a>`;
const LINKS = [[home + '#leistungen', 'navServices', 'Leistungen'], ['projekte.html', 'navWork', 'Projekte'], ['shootings.html', 'navShoots', 'Shootings'], [home + '#pakete', 'navPrices', 'Pakete']];
const langs = `<div class="langs" role="group" aria-label="Sprache" data-ta="lang">${['de', 'en', 'ar'].map(l => `<button type="button" data-lang="${l}" lang="${l}" aria-label="${{de: 'Deutsch', en: 'English', ar: 'العربية'}[l]}">${{de: 'DE', en: 'EN', ar: 'ع'}[l]}</button>`).join('')}</div>`;
const header = `<a class="skip" href="#main" data-t="skip">Zum Inhalt springen</a>
<header class="nav"><div class="in"><a class="logo" href="${home || '#top'}" aria-label="ORYX, Startseite" data-ta="home"><img src="assets/logo/oryx-lockup-on-dark.svg" alt="" width="113" height="50"></a>
<nav aria-label="Hauptnavigation" data-ta="nav"><ul>${LINKS.map(l => `<li>${item(...l)}</li>`).join('')}</ul></nav>${langs}
<a class="btn btn-s" href="${home}#anfrage" data-t="navCta">Projekt starten</a>
<button class="burger" type="button" aria-expanded="false" aria-controls="sheet" aria-label="Menü" data-ta="menu"><i></i><i></i></button></div></header>
<div class="sheet" id="sheet"><div>${[...LINKS, ['werkzeuge.html', 'navTools', 'Gratis-Werkzeuge']].map(l => item(...l)).join('')}</div><a class="btn" href="${home}#anfrage" data-t="navCta">Projekt starten</a>${langs}</div>`;
const footer = `<footer class="foot"><div class="wrap"><div class="cols">
<div><img src="assets/logo/oryx-lockup-on-dark.svg" alt="ORYX" width="253" height="112" loading="lazy"><p data-t="footAbout">Studio aus Rostock für Marken, Websites, Apps, Fotografie, Video und Werbung. Wir arbeiten in ganz Deutschland.</p></div>
<div><h2 data-t="footPages">Seiten</h2><ul>${[LINKS[0], LINKS[1], LINKS[2], LINKS[3], [home + '#gratis', 'navFree', 'Gratis-Dreh'], ['werkzeuge.html', 'navTools', 'Gratis-Werkzeuge']].map(l => `<li>${item(...l)}</li>`).join('')}</ul></div>
<div><h2 data-t="footContact">Kontakt</h2><ul><li><a href="mailto:hallo@oryxstudio.de">hallo@oryxstudio.de</a></li><li><a href="${home}#anfrage" data-t="navCta">Projekt starten</a></li></ul></div>
<div><h2 data-t="footLegal">Rechtliches</h2><ul><li>${item('impressum.html', 'imprint', 'Impressum')}</li><li>${item('datenschutz.html', 'privacy', 'Datenschutz')}</li></ul></div>
</div><div class="end"><span>© 2026 ORYX Studio, Malek Suleih</span><span data-t="footWord">المها ist Arabisch für Oryx.</span></div></div></footer>`;
return {header, footer}; };

function paint(first) {
  $$('[data-t]').forEach(e => { const v = t(e.dataset.t); if (e.innerHTML !== v) e.innerHTML = v; });
  $$('[data-tp]').forEach(e => e.placeholder = t(e.dataset.tp));
  $$('[data-ta]').forEach(e => e.setAttribute('aria-label', t('a_' + e.dataset.ta)));
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === L));
  if (T[L].title || T.de.title) document.title = t('title');
  document.dispatchEvent(new CustomEvent('oryx:lang', {detail: {lang: L, first}}));
}
function setLang(l) { L = l; root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr'; save('lang', l); paint(false); }

let lenis = null; const frame = [];
const go = (h, now) => { const el = h === '#top' ? document.body : document.getElementById(h.slice(1)); if (!el) return false; if (lenis) lenis.scrollTo(el, {offset: h === '#top' ? 0 : -(+getComputedStyle(root).getPropertyValue('--nav').replace('px', '')) + 2, duration: 1.3, immediate: !!now}); else el.scrollIntoView(); return true; };

addEventListener('DOMContentLoaded', () => {
  const h = $('[data-site=header]'), f = $('[data-site=footer]'), {header, footer} = build(); if (h) h.innerHTML = header; if (f) f.innerHTML = footer;
  $$('[data-t]').forEach(e => { if (!(e.dataset.t in T.de)) T.de[e.dataset.t] = e.innerHTML; });
  $$('[data-tp]').forEach(e => T.de[e.dataset.tp] = e.placeholder);
  $$('[data-ta]').forEach(e => T.de['a_' + e.dataset.ta] = e.getAttribute('aria-label'));
  T.de.title = T.de.title || document.title;
  paint(true);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-lang]'); if (b) return setLang(b.dataset.lang);
    const a = e.target.closest('a[href^="#"]'); if (a) { const id = a.getAttribute('href'); if (id.length > 1) { setMenu(false); if (go(id)) { e.preventDefault(); if (id === '#main') $('#main').focus(); else history.replaceState(null, '', id === '#top' ? location.pathname + location.search : id); } } }
  });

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
window.ORYX = {add, t, get lang() { return L; }, setLang, reduce, onFrame: fn => frame.push(fn), go, store, save, get lenis() { return lenis; }, base};
})();
