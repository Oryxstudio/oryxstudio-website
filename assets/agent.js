/* Beispielgespräch mit einem KI-Agenten */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], {reduce} = ORYX, esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const CHAT = {
de: {name: 'Deutsch', en: 'German', hi: 'Hallo, ich bin der KI-Assistent vom Olivenhof. Was kann ich für Sie tun?', q: [
  ['Habt ihr heute Abend Platz für vier?', 'Ja, um 18:30 Uhr oder um 20:15 Uhr ist ein Tisch für vier frei. Welche Zeit soll ich reservieren?'],
  ['Was gibt es ohne Fleisch?', 'Linsensuppe, gefüllte Weinblätter und unsere gemischte Mezze-Platte. Die Suppe und die Weinblätter sind auch vegan.'],
  ['Mein Essen kam gestern kalt an.', 'Das tut mir leid. Darum kümmert sich ein Mensch: Ich habe Ihre Nachricht an die Inhaberin weitergegeben. Sie meldet sich heute bei Ihnen.']]},
en: {name: 'Englisch', en: 'English', hi: 'Hello, I am the AI assistant of Olivenhof. How can I help?', q: [
  ['Do you have a table for four tonight?', 'Yes, a table for four is free at 6:30 pm or 8:15 pm. Which time should I book?'],
  ['What do you have without meat?', 'Lentil soup, stuffed vine leaves and our mixed mezze platter. The soup and the vine leaves are vegan too.'],
  ['My food arrived cold yesterday.', 'I am sorry about that. A person will take care of it: I have passed your message to the owner, who will contact you today.']]},
ar: {name: 'Arabisch', en: 'Arabic', hi: 'أهلًا، أنا المساعد الذكي لمطعم Olivenhof. كيف أقدر أساعدك؟', q: [
  ['في مكان لأربع أشخاص اليوم المسا؟', 'نعم، في طاولة لأربعة الساعة 18:30 أو الساعة 20:15. أي وقت أحجز لك؟'],
  ['شو عندكم بدون لحم؟', 'شوربة عدس وورق عنب محشي وصحن مزة مشكّل. الشوربة وورق العنب نباتيان بالكامل.'],
  ['وصلني الأكل بارد مبارح.', 'أعتذر منك. هذا الموضوع يتابعه إنسان: حوّلت رسالتك لصاحبة المطعم وستتواصل معك اليوم.']]},
tr: {name: 'Türkisch', en: 'Turkish', hi: 'Merhaba, ben Olivenhof’un yapay zekâ asistanıyım. Nasıl yardımcı olabilirim?', q: [
  ['Bu akşam dört kişilik yeriniz var mı?', 'Evet, dört kişilik masamız saat 18.30’da veya 20.15’te boş. Hangi saati ayırayım?'],
  ['Etsiz ne var?', 'Mercimek çorbası, yaprak sarma ve karışık meze tabağımız var. Çorba ve sarma aynı zamanda vegan.'],
  ['Dün yemeğim soğuk geldi.', 'Çok üzgünüm. Bununla bir çalışanımız ilgilenecek: Mesajınızı işletme sahibine ilettim, bugün size dönüş yapacak.']]}
};
let cl = null, busy = 0; const log = $('#log'), asks = $('#asks');
const say = (who, txt) => { const p = document.createElement('p'); p.className = who; p.lang = cl; p.dir = 'auto'; p.textContent = txt; log.append(p); log.scrollTo({top: log.scrollHeight, behavior: reduce ? 'auto' : 'smooth'}); return p; };
function chat(l) { cl = l; busy++; log.textContent = ''; say('bot', CHAT[l].hi); asks.innerHTML = CHAT[l].q.map((q, i) => `<button type="button" data-i="${i}" lang="${l}" dir="auto">${esc(q[0])}</button>`).join(''); $$('#aLang input').forEach(i => i.checked = i.value === l); }
const names = () => { $('#aLang').innerHTML = Object.entries(CHAT).map(([l, c]) => `<label class="chip"><input type="radio" name="alang" value="${l}"><span>${ORYX.lang === 'en' ? c.en : c.name}</span></label>`).join(''); };
$('#aLang').addEventListener('change', e => chat(e.target.value));
asks.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const [q, a] = CHAT[cl].q[b.dataset.i], me = busy; b.disabled = true; say('me', q);
  setTimeout(() => { if (me !== busy) return; const w = say('bot wait', ''); w.innerHTML = '<i></i><i></i><i></i>'; setTimeout(() => { if (me !== busy) return; w.remove(); say('bot', a); if (asks.contains(b)) b.disabled = false; }, reduce ? 200 : 900 + a.length * 5); }, reduce ? 0 : 350); });

/* erstes Beispiel startet, sobald das Gespräch zu sehen ist */
new IntersectionObserver((es, o) => { if (es[es.length - 1].isIntersecting) { o.disconnect(); if (!log.querySelector('.me')) asks.querySelector('button').click(); } }, {threshold: .6}).observe($('.phone'));

document.addEventListener('oryx:lang', () => { names(); chat(ORYX.lang); });
}
