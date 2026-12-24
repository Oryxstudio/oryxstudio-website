{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], {t, reduce, esc, min, mailOk} = ORYX;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), small = matchMedia('(max-width:819px)');

/* ---------- Titelbild: Tuch und Wort ---------- */
const hero = $('.hero'), cloth = new Cloth($('#cloth'), {word: 'maha', hem: .925, place: () => { const c = $('#cloth'); if (small.matches) { const gap = $('#h1').getBoundingClientRect().top - c.getBoundingClientRect().top - 84, H = c.clientHeight; return [.5, (72 + gap / 2) / H, .74, Math.max(90, gap) / H]; } const half = Math.min(.19, .32 * c.clientHeight / c.clientWidth); return [ORYX.lang === 'ar' ? .025 + half : .975 - half, .43, .38, .64]; }});
const cloth2 = new Cloth($('#cloth2'), {word: 'taswir', hem: 2, t: 40, place: () => { const c = $('#cloth2'); return small.matches ? [.5, 170 / c.clientHeight, .84, .5] : [ORYX.lang === 'ar' ? .25 : .755, .5, .43, .6]; }});
let wrote = 0, wrote2 = 0, lastY = scrollY;
/* Zeilen der Überschrift steigen auf. Nur ganze Zeilen, arabische Wörter bleiben verbunden */
const lines = () => { const h = $('#h1'); if (reduce || h.dataset.lang === ORYX.lang) return; h.dataset.lang = ORYX.lang; const words = h.textContent.trim().split(/\s+/); h.innerHTML = words.map(w => `<span>${esc(w)}</span>`).join(' ');
  const rows = []; let top = null; [...h.children].forEach(s => { const y = s.offsetTop; if (top === null || Math.abs(y - top) > 8) { rows.push([]); top = y; } rows[rows.length - 1].push(s.textContent); });
  h.setAttribute('aria-label', words.join(' ')); h.innerHTML = rows.map((r, i) => `<span class="rise" style="--i:${i}" aria-hidden="true"><span>${esc(r.join(' '))}</span></span>`).join(''); };
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; const h = $('#h1'); if (h.dataset.lang) { h.textContent = h.getAttribute('aria-label'); h.removeAttribute('aria-label'); } } });

/* ---------- Leistungen: jedes Wort wird beim Scrollen geschrieben ---------- */
const panels = $$('.panel'), ink = new Ink($('#ink'), {word: 'huwiya', ghost: .06}); let cur = 0, prog = 0;
Ink.preload(panels.map(p => p.dataset.word));
ORYX.onFrame((dt, now) => {
  const hr = hero.getBoundingClientRect(), v = Math.abs(scrollY - lastY); lastY = scrollY;
  if (cloth.ready) wrote = Math.min(1, wrote + dt / 2.6);
  cloth.progress = 1 - Math.pow(1 - wrote, 1.8); cloth.g = Math.min(1, cloth.g + v * .0016); cloth.tick(dt, now);
  if (cloth2.vis && cloth2.canvas.getBoundingClientRect().top < innerHeight * .55) wrote2 = Math.min(1, wrote2 + dt / 2.4); cloth2.progress = 1 - Math.pow(1 - wrote2, 1.8); cloth2.tick(dt, now);
  if (hr.bottom > innerHeight * 1.5 || !panels.length) return;
  const vh = innerHeight, r = panels.map(p => p.getBoundingClientRect().top), line = small.matches ? .72 : .78; let a = 0; r.forEach((y, i) => { if (y < vh * line) a = i; });
  if (a !== cur) { prog = a > cur ? 0 : 1; cur = a; ink.set(panels[a].dataset.word); }
  const aim = clamp((vh * line - r[a]) / (vh * (small.matches ? .42 : .7))), next = r[a + 1] ?? 1e9;
  prog += (aim - prog) * (1 - Math.exp(-dt * 9)); ink.progress = prog; ink.fade = reduce ? 1 : clamp((next - vh * line) / (vh * .14));
});

/* ---------- Agent ---------- */
const CHAT = {
de: {name: 'Deutsch', hi: 'Hallo, ich bin der KI-Assistent vom Olivenhof. Was kann ich für Sie tun?', q: [
  ['Habt ihr heute Abend Platz für vier?', 'Ja, um 18:30 Uhr oder um 20:15 Uhr ist ein Tisch für vier frei. Welche Zeit soll ich reservieren?'],
  ['Was gibt es ohne Fleisch?', 'Linsensuppe, gefüllte Weinblätter und unsere gemischte Mezze-Platte. Die Suppe und die Weinblätter sind auch vegan.'],
  ['Mein Essen kam gestern kalt an.', 'Das tut mir leid. Darum kümmert sich ein Mensch: Ich habe Ihre Nachricht an die Inhaberin weitergegeben. Sie meldet sich heute bei Ihnen.']]},
en: {name: 'English', hi: 'Hello, I am the AI assistant of Olivenhof. How can I help?', q: [
  ['Do you have a table for four tonight?', 'Yes, a table for four is free at 6:30 pm or 8:15 pm. Which time should I book?'],
  ['What do you have without meat?', 'Lentil soup, stuffed vine leaves and our mixed mezze platter. The soup and the vine leaves are vegan too.'],
  ['My food arrived cold yesterday.', 'I am sorry about that. A person will take care of it: I have passed your message to the owner, who will contact you today.']]},
ar: {name: 'العربية', hi: 'أهلًا، أنا المساعد الذكي لمطعم Olivenhof. كيف أقدر أساعدك؟', q: [
  ['في مكان لأربع أشخاص اليوم المسا؟', 'نعم، في طاولة لأربعة الساعة 18:30 أو الساعة 20:15. أي وقت أحجز لك؟'],
  ['شو عندكم بدون لحم؟', 'شوربة عدس وورق عنب محشي وصحن مزة مشكّل. الشوربة وورق العنب نباتيان بالكامل.'],
  ['وصلني الأكل بارد مبارح.', 'أعتذر منك. هذا الموضوع يتابعه إنسان: حوّلت رسالتك لصاحبة المطعم وستتواصل معك اليوم.']]},
tr: {name: 'Türkçe', hi: 'Merhaba, ben Olivenhof’un yapay zekâ asistanıyım. Nasıl yardımcı olabilirim?', q: [
  ['Bu akşam dört kişilik yeriniz var mı?', 'Evet, dört kişilik masamız saat 18.30’da veya 20.15’te boş. Hangi saati ayırayım?'],
  ['Etsiz ne var?', 'Mercimek çorbası, yaprak sarma ve karışık meze tabağımız var. Çorba ve sarma aynı zamanda vegan.'],
  ['Dün yemeğim soğuk geldi.', 'Çok üzgünüm. Bununla bir çalışanımız ilgilenecek: Mesajınızı işletme sahibine ilettim, bugün size dönüş yapacak.']]}
};
let cl = null, busy = 0; const log = $('#log'), asks = $('#asks');
const say = (who, txt) => { const p = document.createElement('p'); p.className = who; p.lang = cl; p.dir = 'auto'; p.textContent = txt; log.append(p); log.scrollTo({top: log.scrollHeight, behavior: reduce ? 'auto' : 'smooth'}); return p; };
function chat(l) { cl = l; busy++; log.textContent = ''; say('bot', CHAT[l].hi); asks.innerHTML = CHAT[l].q.map((q, i) => `<button type="button" data-i="${i}" lang="${l}" dir="auto">${esc(q[0])}</button>`).join(''); $$('#aLang input').forEach(i => i.checked = i.value === l); }
$('#aLang').innerHTML = Object.entries(CHAT).map(([l, c]) => `<label class="chip"><input type="radio" name="alang" value="${l}"><span lang="${l}">${c.name}</span></label>`).join('');
$('#aLang').addEventListener('change', e => chat(e.target.value));
asks.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const [q, a] = CHAT[cl].q[b.dataset.i], me = busy; b.disabled = true; say('me', q);
  setTimeout(() => { if (me !== busy) return; const w = say('bot wait', ''); w.innerHTML = '<i></i><i></i><i></i>'; setTimeout(() => { if (me !== busy) return; w.remove(); say('bot', a); if (asks.contains(b)) b.disabled = false; }, reduce ? 200 : 900 + a.length * 5); }, reduce ? 0 : 350); });

/* ---------- Anfrage ---------- */
let day = '';
function days() { const box = $('#days'), d = new Date(), out = [], loc = {de: 'de-DE', en: 'en-GB', ar: 'ar-u-nu-latn'}[ORYX.lang]; d.setHours(12); d.setDate(d.getDate() + 2);
  while (out.length < 8) { if (d.getDay() % 6 && !['12-25', '12-26', '01-01'].includes(d.toISOString().slice(5, 10))) out.push(new Date(d)); d.setDate(d.getDate() + 1); }
  const iso = x => x.toISOString().slice(0, 10), w = new Intl.DateTimeFormat(loc, {weekday: 'short'}), m = new Intl.DateTimeFormat(loc, {day: 'numeric', month: 'short'}); day = day || iso(out[0]);
  box.innerHTML = out.map(x => `<label class="chip"><input type="radio" name="tag" value="${iso(x)}"${iso(x) === day ? ' checked' : ''}><span>${w.format(x)}<small>${m.format(x)}</small></span></label>`).join(''); }
$('#days').addEventListener('change', e => day = e.target.value);
$$('[data-pkg]').forEach(a => a.addEventListener('click', () => $(`#form input[value="${a.dataset.pkg}"]`).checked = true));
$$('[data-pick]').forEach(a => a.addEventListener('click', () => $(`#picks input[value="${a.dataset.pick}"]`).checked = true));
ORYX.form($('#form'), [['f-name', 'e-name', min(1), 'eName'], ['f-shop', 'e-shop', min(1), 'eShop'], ['f-mail', 'e-mail', mailOk, 'eMail']], d => ({
  payload: {Leistungen: d.leistungen || '-', Paket: d.paket, Wunschtermin: `${d.tag} (${d.slot})`, Name: d.name, Geschaeft: d.geschaeft, Mail: d.email, Telefon: d.telefon || '-', Nachricht: d.nachricht || '-', FeedScore: d.score || '-', Sprache: ORYX.lang.toUpperCase(), _subject: `Neue Anfrage: ${d.geschaeft} · ${d.leistungen || d.paket} · ${d.tag}`, _template: 'table', _replyto: d.email},
  message: `TERMIN: ${d.tag} (${d.slot})\nPaket: ${d.paket}\nLeistungen: ${d.leistungen || '-'}\nFeed-Score: ${d.score || '-'}\nSprache: ${ORYX.lang.toUpperCase()}\n${d.nachricht || ''}`}), () => 'send', 'okName');
$('#again').addEventListener('click', () => { const f = $('#form'); f.reset(); day = ''; days(); f.classList.remove('done'); $('#f-name').focus(); });
/* Übernahme aus den Werkzeugen */
try { const h = JSON.parse(sessionStorage.getItem('oryx-tool') || 'null'); if (h) { $('#f-msg').value = h.msg || ''; $('#f-score').value = h.score || ''; $('#picks input[value="Marketing"]').checked = true; sessionStorage.removeItem('oryx-tool'); } } catch (e) {}

/* ---------- Gratis-Dreh: nach jeder bestätigten Anmeldung FREI um 1 senken ---------- */
const TOTAL = 20, FREI = 20, full = FREI <= 0;
$('#gNum').textContent = FREI; $('#gSlots').innerHTML = Array.from({length: TOTAL}, (_, i) => `<i${i < FREI ? '' : ' class="t"'}></i>`).join('');
if (full) { $('#gNote').dataset.t = 'gFull'; $('#gform .send').dataset.t = 'gWait'; }
ORYX.form($('#gform'), [['g-shop', 'ge-shop', min(1), 'geShop'], ['g-adr', 'ge-adr', min(3), 'geAdr'], ['g-name', 'ge-name', min(1), 'eName'], ['g-mail', 'ge-mail', mailOk, 'eMail']], d => { const tag = full ? 'WARTELISTE GRATIS-DREH' : 'GRATIS-DREH'; return {
  payload: {Aktion: tag, Art: d.art, Geschaeft: d.geschaeft, Adresse: d.adresse, Wunsch: d.wunsch || '-', Drehzeit: d.zeit, Name: d.name, Telefon: d.telefon || '-', Mail: d.email, Instagram: d.instagram || '-', Sprache: ORYX.lang.toUpperCase(), _subject: `${tag}: ${d.geschaeft} (${d.art})`, _template: 'table', _replyto: d.email},
  message: `${tag}\nArt: ${d.art}\nAdresse: ${d.adresse}\nWunsch: ${d.wunsch || '-'}\nDrehzeit: ${d.zeit}\nInstagram: ${d.instagram || '-'}\nTelefon: ${d.telefon || '-'}`, mark: full ? ' [WARTE]' : ' [GRATIS]'}; }, () => full ? 'gWait' : 'gSend', 'gOkName');

/* erstes Beispiel startet, sobald das Gespräch zu sehen ist */
new IntersectionObserver((es, o) => { if (es[es.length - 1].isIntersecting) { o.disconnect(); if (!log.querySelector('.me')) asks.querySelector('button').click(); } }, {threshold: .6}).observe($('.phone'));

document.addEventListener('oryx:lang', () => { days(); chat(ORYX.lang); const h = $('#h1'); h.removeAttribute('aria-label'); delete h.dataset.lang; if (document.fonts.status === 'loaded') lines(); else document.fonts.ready.then(lines); for (const c of [cloth, cloth2]) if (c.gl) c.draw(); });
}
