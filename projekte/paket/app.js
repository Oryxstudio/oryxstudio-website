'use strict'; {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wide = matchMedia('(min-width:1180px)'), wait = ms => new Promise(r => setTimeout(r, ms));
const I = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {web: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5.5 5 5.5 12 0 17M12 3.5c-5.5 5-5.5 12 0 17"/>', wa: '<path d="M4 20l1.3-4.2A8.3 8.3 0 1 1 8.4 19z"/><path d="M8.6 11.2h7M8.6 14h4"/>', tel: '<path d="M6 3.5h3l1.6 4.2-2 1.5a11 11 0 0 0 5.2 5.2l1.5-2 4.2 1.6v3c0 1.4-1 2.3-2.3 2.2C10.5 18.7 5.3 13.500 4 6 3.800 4.600 4.700 3.500 6 3.500z"/>', cal: '<rect x="4" y="5.500" width="16" height="14.500" rx="2.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>', big: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', small: '<path d="M20 10h-6V4M4 14h6v6M14 10l6-6M10 14l-6 6"/>'};

const st = {biz: 'salon', l: 0, tab: 'chat', dtab: 'cal', day: 0, sel: null, at: 1170, hair: 0, full: null, run: 0, touched: false};
const T = (en, de) => st.l ? de : en, X = a => a[st.l];
const W = {}; /* one world per business */
function world(id) {
  const book = new Book(BIZ[id]), w = W[id] = {book, bot: new Agent(book, st.l), log: [], chips: [], q: {day: null, at: null, item: null, guests: 2, name: ''}, done: null, seenAsks: 0};
  const h = w.bot.hello(); w.log.push({me: 0, t: h.say[0], at: clock()}); w.chips = h.chips;
  book.on.push((type, b) => changed(id, type, b));
  return w;
}
const clock = () => { const d = new Date(); return tm(d.getHours() * 60 + d.getMinutes()); };
const cur = () => W[st.biz], D = () => cur().book.d;
const dayName = (i, long) => { const d = cur().book.days[i], w = DN[st.l][d.wd]; return long ? `${w}${st.l ? ',' : ''} ${d.t.getDate()}${st.l ? '.' : ''} ${MN[st.l][d.t.getMonth()]}` : w; };
const what = b => b.block ? T('Blocked', 'Gesperrt') : D().kind == 'staff' ? X(cur().book.item(b.item).n) : b.guests + T(' guests', ' Gäste');
const srcName = s => ({web: T('Website', 'Website'), wa: 'WhatsApp', tel: T('By phone', 'Telefon')})[s];

/* ---------- frame ---------- */
function frame() {
  document.documentElement.lang = st.l ? 'de' : 'en'; const d = D();
  document.body.dataset.biz = st.biz; document.body.style.setProperty('--a', d.accent); document.body.style.setProperty('--as', d.soft);
  $('#biz').innerHTML = Object.values(BIZ).map(b => `<button data-b="${b.id}" aria-pressed="${b.id == st.biz}">${X(b.what)}</button>`).join('');
  $$('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l == st.l));
  $('#h1').textContent = T('Your customer books. It is already in your calendar.', 'Euer Kunde bucht. Es steht schon in eurem Kalender.');
  $('#lead').textContent = T('Website, WhatsApp agent and dashboard work as one. Book as a customer, then look at it as the owner.', 'Website, WhatsApp-Agent und Dashboard arbeiten zusammen. Bucht als Kunde und seht es als Inhaber.');
  $('#tabs').innerHTML = [['site', 'web', 'Website'], ['chat', 'wa', 'WhatsApp'], ['dash', 'cal', 'Dashboard']].map(([k, i, n]) => `<button role="tab" id="t-${k}" data-tab="${k}" aria-selected="${k == st.tab}">${I(IC[i])}<span>${n}</span><em hidden></em></button>`).join('');
  $('#stage').dataset.tab = st.tab; $('#url').textContent = d.name.toLowerCase() + T('.example', '.beispiel');
  $('#p-site').setAttribute('aria-label', 'Website'); $('#p-chat').setAttribute('aria-label', 'WhatsApp'); $('#p-dash').setAttribute('aria-label', 'Dashboard');
  $('#fine').textContent = T(`${d.name} is invented, and nothing you enter leaves this page. The agent here follows fixed rules in English and German. The one we connect to your number uses AI, understands free text and answers in your customer's language.`, `${d.name} ist erfunden, und nichts verlässt diese Seite. Der Agent hier folgt festen Regeln auf Deutsch und Englisch. Der Agent für eure Nummer nutzt KI, versteht freien Text und antwortet in der Sprache eurer Kunden.`);
  $('#pack').innerHTML = `<h2>${T('What you get', 'Was ihr bekommt')}</h2><div class="cols">` + [
    ['web', T('Your website', 'Eure Website'), [T('Designed for your shop, with your own photos', 'Für euren Laden gestaltet, mit euren eigenen Fotos'), T('Bookings with your real free times', 'Buchung mit euren echten freien Zeiten'), T('Fast on every phone', 'Schnell auf jedem Handy')]],
    ['wa', T('Your WhatsApp agent', 'Euer WhatsApp-Agent'), [T('Answers, books, moves and cancels, day and night', 'Antwortet, bucht, verschiebt und storniert, Tag und Nacht'), T('Says openly that it is an AI', 'Sagt offen, dass er eine KI ist'), T('Hands complaints and allergies to you', 'Gibt Beschwerden und Allergien an euch weiter')]],
    ['cal', T('Your dashboard', 'Euer Dashboard'), [T('Every booking in one calendar', 'Alle Buchungen in einem Kalender'), T('Change a price once, website and agent follow', 'Preis einmal ändern, Website und Agent ziehen mit'), T('Block times, move bookings, answer customers', 'Zeiten sperren, Termine verschieben, Kunden antworten')]]
  ].map(([i, h, l]) => `<div>${I(IC[i], 26)}<h3>${h}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('') + `</div><div class="cta"><p>${T('Shall we build this for your business?', 'Sollen wir das für euren Betrieb bauen?')}</p><a class="gold" href="https://oryxstudio.de/${st.l ? 'de/' : ''}anfrage.html">${T('Request a quote', 'Angebot anfragen')}</a><span>hallo@oryxstudio.de</span></div>`;
  $('#foot').innerHTML = `<p>${T('Example by ORYX Studio.', 'Beispiel von ORYX Studio.')} ${T('Photos', 'Fotos')}: ${st.biz == 'salon' ? 'Giorgio Trovato, Lera Kogan, Daniel' : 'Emanuel Ekström, Pinar Kucuk, Ahmet Koç, mediha ekici, Philipp Hubert, M F, Eaters Collective'} (Unsplash).</p><p><a href="https://oryxstudio.de/${st.l ? 'de/' : ''}impressum.html">${T('Legal notice', 'Impressum')}</a> <a href="https://oryxstudio.de/${st.l ? 'de/' : ''}datenschutz.html">${T('Privacy', 'Datenschutz')}</a></p>`;
  playLabel(); exLabel();
}
function playLabel() { $('#play').textContent = st.run ? T('Stop', 'Stopp') : T('Show me a booking', 'Zeig mir eine Buchung'); }
function exLabel() { $$('.ex').forEach(b => { const on = st.full == b.dataset.ex; b.innerHTML = I(IC[on ? 'small' : 'big'], 17); b.setAttribute('aria-label', on ? T('Back to all three', 'Zurück zu allen drei') : T('Enlarge', 'Vergrößern')); }); }
function tab(k) { st.tab = k; $('#stage').dataset.tab = k; $$('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab == k)); const e = $('#t-' + k + ' em'); if (e) e.hidden = true; if (k == 'dash') toastOff(); if (k == 'chat') chat(); }
function mark(k, n) { const e = $('#t-' + k + ' em'); if (e && !shown(k)) { e.textContent = n || ''; e.hidden = false; } }
const shown = k => wide.matches ? !st.full || st.full == k : st.tab == k;

/* ---------- website ---------- */
function site() { ({salon, food})[st.biz](); slots(); }
const keepScroll = (el, f) => { const y = el.scrollTop; f(); el.scrollTop = y; };
function salon() {
  const B = cur().book, h = HAIR[st.hair];
  $('#site').innerHTML = `<div class="lk" style="--g:${h[2]}"><div class="lh"><b class="logo">Lokke</b><button class="cta1" data-go="bk">${T('Book', 'Buchen')}</button>
<div class="lt"><h2>${T('Colour that suits you before it is on', 'Farbe, die passt, bevor sie drauf ist')}</h2><p>${T('A small studio in Aarhus. Three stylists, honest prices, no rush.', 'Ein kleines Studio in Aarhus. Drei Stylisten, ehrliche Preise, keine Eile.')}</p><div class="sws" role="group" aria-label="${T('Shades', 'Farben')}">${HAIR.map((x, i) => `<button data-hair="${i}" aria-pressed="${i == st.hair}" aria-label="${x[st.l]}" title="${x[st.l]}"><img src="img/still.webp" alt="" style="filter:${x[3]}"></button>`).join('')}</div></div>
<img class="hair" src="img/still.webp" alt="${T('A lock of hair in the chosen shade', 'Eine Haarsträhne in der gewählten Farbe')}" style="filter:${h[3]}"></div>
<div class="lp"><h3>${T('Prices', 'Preise')}</h3><ul>${B.items.map(i => `<li data-price="${i.id}"><span>${X(i.n)}</span><span>${i.min / 60} ${T('h', 'Std.')}</span><b>${eur(i.p, st.l)}</b></li>`).join('')}</ul></div>
<div class="ph"><img src="img/curl.webp" alt="${T('Stylist shaping waves', 'Stylistin formt Wellen')}"><img src="img/back.webp" alt="${T('Ash blonde balayage from behind', 'Aschblondes Balayage von hinten')}"></div>
<div class="bk" id="bk"></div>
<div class="lv"><img src="img/room.webp" alt="${T('The bright studio', 'Das helle Studio')}"><p><b>Lokke</b><br>${X(D().addr)}<br>${T('Tuesday to Saturday', 'Dienstag bis Samstag')}</p></div></div>`;
}
function food() {
  const B = cur().book;
  $('#site').innerHTML = `<div class="mv"><div class="mh"><img src="img/pasta.webp" alt="${T('A hand holding a bowl of spaghetti with ragù', 'Eine Hand hält eine Schale Spaghetti mit Ragù')}"><b class="logo">Morvello</b><button class="cta1" data-go="bk">${T('Book a table', 'Tisch reservieren')}</button><div><h2>${T('Come hungry, stay late', 'Kommt hungrig, bleibt lange')}</h2><p>${T('Eight tables, one short menu, ragù that starts in the morning.', 'Acht Tische, eine kurze Karte und ein Ragù, das morgens beginnt.')}</p></div></div>
<div class="mm"><h3>${T('On the menu', 'Auf der Karte')}</h3><ul>${B.items.map(i => `<li data-price="${i.id}"${i.off ? ' class="off"' : ''}><img src="img/${i.img}.webp" alt=""><span>${X(i.n)}<small>${X(i.d)}</small></span><b>${i.off ? T('Sold out', 'Heute aus') : eur(i.p, st.l)}</b></li>`).join('')}</ul></div>
<div class="bk" id="bk"></div>
<div class="mv2"><img src="img/sun.webp" alt="${T('Tables in the evening sun', 'Tische in der Abendsonne')}"><img src="img/long.webp" alt="${T('A long table with candles', 'Eine lange Tafel mit Kerzen')}"><p><b>Morvello</b><br>${X(D().addr)}<br>${T('Closed on Mondays', 'Montag Ruhetag')}</p></div></div>`;
}
function slots() {
  const el = $('#bk'); if (!el) return; const w = cur(), B = w.book, q = w.q, staff = D().kind == 'staff', id = st.biz;
  if (w.done && B.list.includes(w.done)) {
    const b = w.done; el.innerHTML = `<h3>${T('See you', 'Bis')} ${dayName(b.day)}, ${esc(b.name)}</h3><p>${dayName(b.day, 1)}, ${tm(b.at)}<br>${what(b)}${staff ? T(' with ', ' bei ') + D().res[b.r].id : ''}</p><p class="mut">${T('The confirmation is in your WhatsApp chat. You can move or cancel it there.', 'Die Bestätigung ist im WhatsApp-Chat. Dort könnt ihr auch verschieben oder absagen.')}</p><button class="line" data-again>${T('Make another booking', 'Noch einmal buchen')}</button>`; return;
  }
  if (q.day == null) q.day = 0; if (staff && !q.item) q.item = 'cut';
  const free = B.slots({...q, who: null}, q.day); if (q.at != null && !free.includes(q.at)) q.at = null;
  const chip = (k, v, t, on) => `<button data-q="${k}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
  el.innerHTML = `<h3>${staff ? T('Book your chair', 'Termin buchen') : T('Book your table', 'Tisch reservieren')}</h3>
<div class="ch ${staff ? '' : 'gu'}">${staff ? B.items.map(i => chip('item', i.id, X(i.n), q.item == i.id)).join('') : [2, 3, 4, 5, 6, 8].map(n => chip('guests', n, n, q.guests == n)).join('') + `<span>${T('guests', 'Gäste')}</span>`}</div>
<div class="ch days">${B.days.map((d, i) => chip('day', i, `<small>${DN[st.l][d.wd].slice(0, st.l ? 2 : 3)}</small>${d.t.getDate()}`, q.day == i)).join('')}</div>
<div class="ch times">${free.length ? free.map(t => chip('at', t, tm(t), q.at == t)).join('') : `<p class="mut">${T('Fully booked. Try another day.', 'Ausgebucht. Versucht einen anderen Tag.')}</p>`}</div>
<form class="nm"><label for="bn-${id}">${T('Name', 'Name')}</label><input id="bn-${id}" value="${esc(q.name)}" maxlength="30" autocomplete="off" placeholder="${D().who[1]}"><button${q.at == null ? ' disabled' : ''}>${q.at == null ? T('Choose a time', 'Zeit wählen') : T('Book', 'Buchen') + ' ' + dayName(q.day) + ', ' + tm(q.at)}</button></form>`;
}
$('#site').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const w = cur(), d = b.dataset;
  if (d.go) { $('#bk').scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'nearest'}); $('#site').scrollTo({top: $('#bk').offsetTop - 10, behavior: calm ? 'auto' : 'smooth'}); }
  if (d.hair) { st.hair = +d.hair; const h = HAIR[st.hair]; $('.lk').style.setProperty('--g', h[2]); $('.hair').style.filter = h[3]; $$('.sws button').forEach((x, i) => x.setAttribute('aria-pressed', i == st.hair)); }
  if (d.q) { w.q[d.q] = d.q == 'item' ? d.v : +d.v; const s = `[data-q="${d.q}"][data-v="${d.v}"]`; keepScroll($('#site'), slots); $('#bk ' + s)?.focus({preventScroll: true}); }
  if ('again' in d) { w.done = null; w.q.at = null; slots(); }
});
$('#site').addEventListener('input', e => { if (e.target.matches('.nm input')) cur().q.name = e.target.value; });
$('#site').addEventListener('submit', e => {
  e.preventDefault(); const w = cur(), q = w.q; if (q.at == null) return;
  const from = $('.nm button').getBoundingClientRect(), b = w.book.add({...q, who: null, name: q.name.trim() || D().who[1], src: 'web', from}); if (!b) return slots();
  w.done = b; w.bot.last = b; slots(); $('#site').scrollTo({top: $('#bk').offsetTop - 10});
  bubble(st.biz, 0, w.bot.sure(b)); w.chips = [T('Can I come a day later?', 'Kann ich es verschieben?'), T('I need to cancel', 'Ich muss absagen')]; chat(); mark('chat', 1);
});

/* ---------- chat ---------- */
function bubble(id, me, t, who) { W[id].log.push({me, t, who, at: clock()}); if (id == st.biz) chat(1); }
function chat(fresh) {
  const w = cur(), d = D(); $('#face').textContent = d.name[0]; $('#cname').textContent = d.name; $('#csub').textContent = T('AI assistant', 'KI-Assistent');
  $('#log').innerHTML = w.log.map((m, i) => `<p class="${m.me ? 'me' : m.who ? 'own' : ''}${fresh && i == w.log.length - 1 ? ' in' : ''}">${m.who ? `<b>${esc(m.who)}</b>` : ''}${esc(m.t)}<time>${m.at}</time></p>`).join('') + (w.typing ? '<p class="dots"><i></i><i></i><i></i></p>' : '');
  $('#log').scrollTop = 1e6; $('#msg').placeholder = T('Write as a customer', 'Schreibt als Kunde'); $('#send').setAttribute('aria-label', T('Send', 'Senden')); $('#msg').setAttribute('aria-label', T('Your message', 'Eure Nachricht'));
  $('#chips').innerHTML = w.typing ? '' : w.chips.map(c => `<button>${esc(c)}</button>`).join('');
}
async function send(text, id = st.biz) {
  text = text.trim(); const w = W[id]; if (!text || w.typing) return; bubble(id, 1, text); w.typing = true; w.chips = []; if (id == st.biz) chat();
  await wait(calm ? 0 : 550 + Math.min(700, text.length * 12)); if (W[id] !== w) return;
  const r = w.bot.reply(text); w.typing = false; w.chips = r.chips; r.say.forEach(s => bubble(id, 0, s)); if (id == st.biz) chat(1); return r;
}
$('#say').addEventListener('submit', e => { e.preventDefault(); const i = $('#msg'); if (cur().typing) return; send(i.value); i.value = ''; });
$('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) send(b.textContent); });

/* ---------- dashboard ---------- */
function dash() {
  const w = cur(), B = w.book, open = B.asks.filter(a => !a.done).length; $('#dname').textContent = D().name;
  $('#dnav').innerHTML = [['cal', T('Calendar', 'Kalender')], ['msg', T('Messages', 'Nachrichten')], ['set', D().kind == 'staff' ? T('Prices', 'Preise') : T('Menu', 'Karte')]].map(([k, n]) => `<button role="tab" data-d="${k}" aria-selected="${k == st.dtab}">${n}${k == 'msg' && open ? `<em>${open}</em>` : ''}</button>`).join('');
  const el = $('#dash'), y = $('.main', el)?.scrollTop || 0; el.innerHTML = ({cal, msg, set})[st.dtab](B); if ($('.main', el)) $('.main', el).scrollTop = y;
}
function cal(B) {
  const list = B.list.filter(b => b.day == st.day), real = list.filter(b => !b.block), self = real.filter(b => b.src != 'tel').length, staff = D().kind == 'staff';
  const num = staff ? [eur(real.reduce((s, b) => s + B.item(b.item).p, 0), st.l), T('expected', 'erwartet')] : [real.reduce((s, b) => s + b.guests, 0), T('guests', 'Gäste')];
  return `<div class="dd" role="group" aria-label="${T('Day', 'Tag')}">${B.days.map((d, i) => `<button data-day="${i}" aria-pressed="${i == st.day}"><small>${DN[st.l][d.wd].slice(0, st.l ? 2 : 3)}</small><b>${d.t.getDate()}</b><span>${B.list.filter(b => b.day == i && !b.block).length}</span></button>`).join('')}</div>
<div class="sum"><h3>${dayName(st.day, 1)}</h3><p><b>${real.length}</b> ${T(real.length == 1 ? 'booking' : 'bookings', real.length == 1 ? 'Buchung' : 'Buchungen')} <b>${num[0]}</b> ${num[1]} <b>${self}</b> ${T('without a phone call', 'ohne Telefonat')}</p></div>
<div class="main">${staff ? grid(B, list) : floor(B, list)}</div>${card(B)}`;
}
function grid(B, list) {
  const [a, z] = B.days[st.day].h, H = (z - a) / 60, y = m => (m - a) / (z - a) * 100;
  return `<div class="cg"><div class="hh"></div>${D().res.map(r => `<div class="hh">${r.id}</div>`).join('')}<div class="tc" style="--h:${H}">${Array.from({length: H}, (_, i) => `<span style="top:${i / H * 100}%">${tm(a + i * 60)}</span>`).join('')}</div>${D().res.map((r, i) => `<div class="tr" style="--h:${H}" data-r="${i}">${Array.from({length: H * 2}, (_, k) => a + k * 30).filter(t => t % 60 == a % 60 && B.isFree(st.day, t, 60, i)).map(t => `<button class="fr" data-free="${t}" style="top:${y(t)}%;height:${100 / H}%" aria-label="${T('Block', 'Sperren')} ${tm(t)}, ${r.id}">${T('Block', 'Sperren')}</button>`).join('')}${list.filter(b => b.r == i).map(b => `<button class="ev ${b.block ? 'bl' : ''} ${b.mine ? 'mine' : ''} ${b.min <= 60 ? 'one' : ''}" data-id="${b.id}" aria-pressed="${st.sel == b.id}" style="top:${y(b.at)}%;height:${b.min / 60 / H * 100}%"><b>${b.block ? T('Blocked', 'Gesperrt') : esc(b.name)}</b><span>${b.block ? '' : what(b)}</span>${b.block ? '' : `<i title="${srcName(b.src)}">${I(IC[b.src], 15)}</i>`}</button>`).join('')}</div>`).join('')}</div>`;
}
function floor(B, list) {
  const [a, z] = B.days[st.day].h, last = z - 60; st.at = Math.max(a, Math.min(last, st.at));
  const at = b => b.at <= st.at && st.at < b.at + b.min;
  const seat = (r, on) => { const p = [], R = r.s > 4, w = R ? (r.s == 8 ? 104 : 80) : r.s == 4 ? 44 : 30, h = R ? 34 : r.s == 4 ? 44 : 30, n = r.s / 2; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const x = r.x + (n == 1 ? 0 : (i - (n - 1) / 2) * (w - 14) / (n - 1 || 1)); p.push(`<rect class="${p.length < on ? 'sit' : 'st'}" x="${x - 7}" y="${r.y + s * (h / 2 + 7) - 4}" width="14" height="8" rx="3.5"/>`); } return p.join('') + `<rect class="tb" x="${r.x - w / 2}" y="${r.y - h / 2}" width="${w}" height="${h}" rx="${r.s == 2 ? 15 : 9}"/>`; };
  return `<div class="fl"><svg viewBox="0 0 296 236" role="group" aria-label="${T('Floor plan', 'Tischplan')}"><path class="wall" d="M122 233H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5H288a5 5 0 0 1 5 5V228a5 5 0 0 1-5 5H168" /><rect class="bar2" x="218" y="14" width="64" height="24" rx="6"/><text x="250" y="30">${T('Kitchen', 'Küche')}</text>${D().res.map((r, i) => { const b = list.find(b => b.r == i && at(b)); return `<g class="tab ${b ? b.block ? 'bl' : 'busy' : ''} ${b?.mine ? 'mine' : ''}" tabindex="0" role="button" data-table="${i}" ${b ? `data-id="${b.id}"` : ''} aria-label="${T('Table', 'Tisch')} ${r.id}, ${b ? b.block ? T('blocked', 'gesperrt') : esc(b.name) : T('free', 'frei')}">${seat(r, b && !b.block ? b.guests : 0)}<text x="${r.x}" y="${r.y + 4}">${b && !b.block ? esc(b.name.length > (r.s > 4 ? 14 : r.s == 4 ? 7 : 6) ? b.name.slice(0, r.s > 4 ? 13 : r.s == 4 ? 6 : 5) + '.' : b.name) : r.id}</text></g>`; }).join('')}</svg>
<label class="tl"><span>${T('Tables at', 'Tische um')} <b>${tm(st.at)}</b></span><input type="range" id="slide" min="${a}" max="${last}" step="30" value="${st.at}"></label></div>
<ul class="ls">${list.filter(b => !b.block).sort((x, y) => x.at - y.at).map(b => `<li><button data-id="${b.id}" class="${b.mine ? 'mine' : ''}" aria-pressed="${st.sel == b.id}"><time>${tm(b.at)}</time><b>${esc(b.name)}</b><span>${what(b)}</span><i title="${srcName(b.src)}">${I(IC[b.src], 16)}</i></button></li>`).join('') || `<li class="mut">${T('No bookings yet.', 'Noch keine Buchungen.')}</li>`}</ul>`;
}
function card(B) {
  const b = B.list.find(x => x.id == st.sel && x.day == st.day); if (!b) return `<p class="hint">${D().kind == 'staff' ? T('Tap a booking to move it. Tap a free hour to block it.', 'Tippt auf eine Buchung zum Verschieben, auf eine freie Stunde zum Sperren.') : T('Tap a booking to move it. Tap a free table to block it.', 'Tippt auf eine Buchung zum Verschieben, auf einen freien Tisch zum Sperren.')}</p>`;
  const r = D().res[b.r].id, up = B.slots({...b, who: null}, b.day, b).filter(t => t != b.at).sort((x, y) => Math.abs(x - b.at) - Math.abs(y - b.at)).slice(0, 3).sort((x, y) => x - y);
  if (b.block) return `<div class="card"><p><b>${T('Blocked', 'Gesperrt')}</b><span>${tm(b.at)}, ${D().kind == 'staff' ? r : T('table ', 'Tisch ') + r}</span></p><button data-act="open">${T('Free it again', 'Wieder freigeben')}</button></div>`;
  return `<div class="card"><p><b>${esc(b.name)}</b><span>${tm(b.at)}, ${what(b)}, ${D().kind == 'staff' ? r : T('table ', 'Tisch ') + r}. ${srcName(b.src)}</span></p><div><span>${T('Move to', 'Verschieben auf')}</span>${up.map(t => `<button data-act="mv" data-t="${t}">${tm(t)}</button>`).join('')}<button data-act="drop" class="red">${T('Cancel booking', 'Absagen')}</button></div></div>`;
}
function msg(B) {
  return `<div class="main ms">${B.asks.length ? B.asks.map(a => `<div class="ask${a.done ? ' ok' : ''}"><small>${({bad: T('Complaint', 'Beschwerde'), allergy: T('Allergy', 'Allergie'), human: T('Wants a person', 'Möchte einen Menschen'), group: T('Large group', 'Große Gruppe'), lang: T('Other language', 'Andere Sprache')})[a.why] || T('Open question', 'Offene Frage')}</small><p>${esc(a.text)}</p>${a.done ? `<p class="re">${esc(a.done)}</p>` : `<form data-ask="${a.id}"><input id="re-${a.id}" maxlength="200" autocomplete="off" aria-label="${T('Your reply', 'Eure Antwort')}" value="${esc(a.draft ?? draft(a.why))}"><button>${T('Send', 'Senden')}</button></form>`}</div>`).join('') : `<div class="none">${I(IC.wa, 34)}<h3>${T('Nothing waiting for you', 'Nichts offen')}</h3><p>${T('The agent answers the usual questions itself. Complaints, allergies and anything it does not know land here.', 'Übliche Fragen beantwortet der Agent selbst. Beschwerden, Allergien und Unbekanntes landen hier.')}</p><button class="line" data-try>${D().kind == 'staff' ? T('Send a complaint as a customer', 'Als Kunde eine Beschwerde schicken') : T('Ask about an allergy as a customer', 'Als Kunde nach einer Allergie fragen')}</button></div>`}</div>`;
}
const draft = w => ({bad: T('I am sorry. Come by tomorrow and we will put it right, free of charge.', 'Das tut mir leid. Komm morgen vorbei, wir bringen es kostenlos in Ordnung.'), allergy: T('Thank you for asking. Please call us, then we go through every dish with the kitchen.', 'Danke fürs Nachfragen. Ruf uns bitte an, dann gehen wir jedes Gericht mit der Küche durch.')})[w] || '';
function set(B) {
  const f = D().kind != 'staff';
  return `<div class="main st"><p class="mut">${T('Change something here and look at the website, or ask the agent.', 'Ändert hier etwas und schaut auf die Website oder fragt den Agenten.')}</p>${B.items.map(i => `<div class="row"><label for="pr-${i.id}">${X(i.n)}</label><div><button data-step="-1" data-i="${i.id}" aria-label="${T('Less', 'Weniger')}">−</button><span class="eu"><input id="pr-${i.id}" data-i="${i.id}" type="number" inputmode="numeric" min="1" max="999" value="${i.p}">€</span><button data-step="1" data-i="${i.id}" aria-label="${T('More', 'Mehr')}">+</button>${f ? `<button class="so" data-off="${i.id}" aria-pressed="${i.off}">${T('Sold out', 'Aus')}</button>` : ''}</div></div>`).join('')}</div>`;
}
$('#dnav').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { st.dtab = b.dataset.d; dash(); } });
function price(id, v) { const w = cur(), i = w.book.item(id); i.p = Math.max(1, Math.min(999, Math.round(v) || i.p)); $('#pr-' + id).value = i.p; repaint(id); }
function repaint(id) { const i = cur().book.item(id), e = $(`#site [data-price="${id}"]`); if (e) { e.classList.remove('hit'); e.offsetWidth; e.classList.toggle('off', i.off); $('b', e).textContent = i.off ? T('Sold out', 'Heute aus') : eur(i.p, st.l); } if (e && shown('site')) { const s = $('#site'); s.scrollTo({top: e.offsetTop - s.clientHeight / 2, behavior: calm ? 'auto' : 'smooth'}); } e?.classList.add('hit'); mark('site'); }
$('#dash').addEventListener('click', e => {
  const g = e.target.closest('button,[data-table]'); if (!g) return; const B = cur().book, d = g.dataset;
  if (d.day) { st.day = +d.day; st.sel = null; dash(); }
  else if (d.free) { const b = B.block(st.day, +d.free, +g.parentNode.dataset.r, 60); if (b) { st.sel = b.id; dash(); } }
  else if (d.id) { st.sel = st.sel == d.id ? null : +d.id; const b = B.list.find(x => x.id == d.id); if (D().kind != 'staff' && b && !(b.at <= st.at && st.at < b.at + b.min)) st.at = b.at; dash(); $(`#dash [data-id="${d.id}"]`)?.focus({preventScroll: true}); }
  else if (d.table) { const b = B.block(st.day, st.at, +d.table, 60) || B.block(st.day, st.at, +d.table, 30); if (b) { st.sel = b.id; dash(); } }
  else if (d.act) {
    const b = B.list.find(x => x.id == st.sel); if (!b) return;
    if (d.act == 'mv') { const old = tm(b.at); B.move(b, b.day, +d.t); if (D().kind != 'staff') st.at = b.at; tell(b, T(`Hi ${b.name}, we had to move your booking on ${dayName(b.day)} from ${old} to ${tm(b.at)}. If that does not suit you, just write here.`, `Hallo ${b.name}, wir mussten deine Buchung am ${dayName(b.day)} von ${old} auf ${tm(b.at)} Uhr verschieben. Passt das nicht, schreib einfach hier.`)); }
    else { B.drop(b); st.sel = null; if (d.act == 'drop') tell(b, T(`Hi ${b.name}, sorry, we have to cancel your booking on ${dayName(b.day)} at ${tm(b.at)}. Shall I find another time?`, `Hallo ${b.name}, leider müssen wir deine Buchung am ${dayName(b.day)} um ${tm(b.at)} Uhr absagen. Soll ich eine andere Zeit suchen?`)); }
    dash();
  }
  else if (d.step) price(d.i, B.item(d.i).p + +d.step);
  else if (d.off) { const i = B.item(d.off); i.off = !i.off; dash(); repaint(i.id); }
  else if ('try' in d) { if (!wide.matches) tab('chat'); send(D().kind == 'staff' ? T('My colour from last week came out patchy, I am really unhappy.', 'Meine Farbe von letzter Woche ist fleckig, ich bin echt enttäuscht.') : T('My son has a nut allergy. What can he eat?', 'Mein Sohn hat eine Nussallergie. Was kann er essen?')); }
});
$('#dash').addEventListener('keydown', e => { if ((e.key == 'Enter' || e.key == ' ') && e.target.closest('[data-table]')) { e.preventDefault(); e.target.closest('[data-table]').dispatchEvent(new MouseEvent('click', {bubbles: true})); } });
$('#dash').addEventListener('change', e => { if (e.target.matches('.eu input')) price(e.target.dataset.i, +e.target.value); });
$('#dash').addEventListener('input', e => { if (e.target.id == 'slide') { st.at = +e.target.value; dash(); $('#slide').focus(); } if (e.target.closest('[data-ask]')) cur().book.asks.find(a => a.id == e.target.closest('form').dataset.ask).draft = e.target.value; });
$('#dash').addEventListener('submit', e => { e.preventDefault(); const f = e.target, a = cur().book.asks.find(x => x.id == f.dataset.ask), v = $('input', f).value.trim(); if (!v) return; a.done = v; toastOff(); bubble(st.biz, 0, v, D().owner); dash(); mark('chat', 1); if (!wide.matches) toast(T('Sent to the customer on WhatsApp', 'Per WhatsApp an den Kunden geschickt'), 'chat'); });
function tell(b, text) { if (b.mine) { bubble(st.biz, 0, text); mark('chat', 1); } toast(T(`${b.name} gets a WhatsApp message`, `${b.name} bekommt eine WhatsApp`), b.mine ? 'chat' : null); }

/* ---------- what connects them ---------- */
let tt; function toast(t, to) { const e = $('#toast'); e.innerHTML = `<span>${esc(t)}</span>${to && !shown(to) ? `<button data-tab="${to}">${T('Look', 'Ansehen')}</button>` : ''}`; e.className = 'on'; clearTimeout(tt); tt = setTimeout(toastOff, 6000); }
function toastOff() { $('#toast').className = ''; }
$('#toast').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tab(b.dataset.tab); toastOff(); } });
function changed(id, type, b) {
  if (id != st.biz) return;
  if (type == 'ask') { dash(); mark('dash', cur().book.asks.filter(a => !a.done).length); if (st.dtab != 'msg') toast(T(`${D().owner} has a message to answer`, `${D().owner} hat eine Nachricht zu beantworten`), 'dash'); const t = $('#dnav em'); t?.classList.add('pop'); return; }
  if (type == 'add' || (type == 'move' && b.mine)) { st.day = b.day; st.dtab = 'cal'; st.sel = null; if (D().kind != 'staff') st.at = b.at; }
  if (type == 'drop' && cur().done === b) cur().done = null;
  if (type != 'block') keepScroll($('#site'), slots); else slots();
  dash();
  if (type == 'add') { arrive(b); mark('dash', 1); if (!shown('dash')) toast(T(`New booking: ${b.name}, ${dayName(b.day)} ${tm(b.at)}`, `Neue Buchung: ${b.name}, ${dayName(b.day)} ${tm(b.at)}`), 'dash'); }
  else if (type == 'move' && b.mine) { $$(`#dash [data-id="${b.id}"]`).forEach(x => x.classList.add('new')); mark('dash', 1); }
}
/* the booking itself travels from where it was made to its place in the calendar */
function arrive(b) {
  const to = $(`#dash [data-id="${b.id}"]`); if (!to) return; to.scrollIntoView({block: 'nearest'}); const all = $$(`#dash [data-id="${b.id}"]`);
  if (calm || !shown('dash')) return all.forEach(x => x.classList.add('new'));
  const src = b.src == 'web' ? $('#site') : $('#log'), f = src.getBoundingClientRect(), g = to.getBoundingClientRect(); if (!f.width || !g.width) return;
  const c = document.createElement('div'); c.className = 'fly'; c.innerHTML = `${I(IC[b.src], 17)}<b>${esc(b.name)}</b><span>${dayName(b.day)} ${tm(b.at)}</span>`; document.body.append(c); all.forEach(x => x.classList.add('hold'));
  const w = c.offsetWidth, h = c.offsetHeight, x0 = f.left + f.width / 2 - w / 2, y0 = Math.min(innerHeight - 60, f.bottom - 70), x1 = g.left + g.width / 2 - w / 2, y1 = g.top + g.height / 2 - h / 2, top = Math.min(y0, y1) - 90, K = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t, x = u * u * x0 + 2 * u * t * (x0 + (x1 - x0) * .45) + t * t * x1, y = u * u * y0 + 2 * u * t * top + t * t * y1; K.push({transform: `translate(${x}px,${y}px) scale(${1 + .16 * Math.sin(Math.PI * t)})`, opacity: i == 0 ? 0 : 1}); }
  c.animate(K, {duration: 1150, easing: 'cubic-bezier(.5,0,.15,1)', fill: 'both'}).finished.catch(() => {}).then(() => { c.remove(); $$(`#dash [data-id="${b.id}"]`).forEach(x => { x.classList.remove('hold'); x.classList.add('new'); }); });
}

/* ---------- guided example ---------- */
async function play() {
  if (st.run) return stop(); const run = st.run = Date.now(), id = st.biz, live = () => st.run == run; playLabel();
  const go = async f => { if (live()) await f(); }, type = async t => { const i = $('#msg'); i.value = ''; for (const c of t) { if (!live()) return; i.value += c; await wait(calm ? 0 : 26); } await wait(300); if (!live()) return; i.value = ''; await send(t, id); };
  st.full = null; delete $('#stage').dataset.full; exLabel(); if (!wide.matches) tab('chat');
  world(id); site(); chat(); dash(); const w = cur(), staff = D().kind == 'staff', q = staff ? {item: 'balayage'} : {guests: 4};
  let day = 1, at; for (const d of [1, 2, 0, 3]) { const f = w.book.slots(q, d), p = staff ? 840 : 1170; const g = f.filter(t => t >= p)[0] ?? f[0]; if (g != null) { day = d; at = g; break; } }
  await wait(700);
  await go(() => type(staff ? T(`Hi! Do you have time for a balayage on ${dayName(day)}?`, `Hallo! Habt ihr am ${dayName(day)} Zeit für ein Balayage?`) : T(`Hi, a table for 4 on ${dayName(day)} please`, `Hallo, einen Tisch für 4 am ${dayName(day)} bitte`)));
  await wait(1300); await go(() => type(T(`${tm(at)} would be great`, `${tm(at)} Uhr wäre super`)));
  await wait(1300); await go(() => type(D().who[0]));
  await wait(1500); if (!live()) return; if (!wide.matches) { tab('dash'); $$('#dash .mine').forEach(x => x.classList.add('new')); }
  st.run = 0; playLabel();
}
function stop() { st.run = 0; playLabel(); }
$('#play').addEventListener('click', play);
/* anything the visitor does inside the demo ends the example */
for (const ev of ['pointerdown', 'keydown']) $('#stage').addEventListener(ev, e => { if (e.isTrusted) { st.touched = true; if (st.run) { stop(); $('#msg').value = ''; } } }, true);

$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st.touched = true; if (st.run) stop(); tab(b.dataset.tab); } });
$('#stage').addEventListener('click', e => { const b = e.target.closest('.ex'); if (!b) return; st.full = st.full == b.dataset.ex ? null : b.dataset.ex; if (st.full) $('#stage').dataset.full = st.full; else delete $('#stage').dataset.full; exLabel(); });
$('#biz').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.b != st.biz) { history.replaceState(null, '', '#' + b.dataset.b + (st.l ? '-de' : '')); open(b.dataset.b, st.l); } });
$('#lang').addEventListener('click', e => { const b = e.target.closest('button'); if (b && +b.dataset.l != st.l) { history.replaceState(null, '', '#' + st.biz + (+b.dataset.l ? '-de' : '')); open(st.biz, +b.dataset.l, 1); } });
function open(biz, l, lang) {
  stop(); if (lang || l != st.l) { st.l = l; for (const k in W) delete W[k]; } st.biz = biz; st.day = 0; st.sel = null; st.dtab = 'cal'; st.at = 1170; toastOff(); if (!W[biz]) world(biz);
  frame(); site(); chat(); dash(); $('#site').scrollTop = 0;
}
function route() { const m = location.hash.match(/^#(salon|food|restaurant)(-de)?$/), de = (navigator.language || '').startsWith('de'); open(m ? m[1] == 'salon' ? 'salon' : 'food' : st.biz, m ? m[2] ? 1 : 0 : de ? 1 : 0, 1); }
addEventListener('hashchange', route); route();
if (!calm) setTimeout(() => { if (!st.touched && !st.run && scrollY < 200) play(); }, 1600);
}
