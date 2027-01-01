'use strict';
/* Shared state: website, chat and dashboard all read and write this one book. No page code in here. */
const DN = [['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']];
const MN = [['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']];
const tm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const eur = (v, l) => l ? v + ' €' : '€' + v;

class Book {
  constructor(def, now = new Date()) {
    this.d = def; this.now = now; this.list = []; this.asks = []; this.on = []; this.n = 0;
    this.items = def.items.map(i => ({...i, off: false}));
    this.days = [];
    for (let i = 1; this.days.length < 6; i++) {
      const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i), key = t.getMonth() * 100 + t.getDate();
      if (def.hours[t.getDay()] && ![1, 1124, 1125, 1126, 1131].includes(key)) this.days.push({t, wd: t.getDay(), h: def.hours[t.getDay()]});
    }
    for (const [day, at, r, x, name, src] of def.seed) {
      const h = this.days[day].h, b = {day, at, r, name, src, seed: true}, len = def.kind == 'staff' ? this.item(x).min : def.dur;
      if (def.kind == 'staff') Object.assign(b, {item: x, min: len}); else Object.assign(b, {guests: x, min: len});
      if (at >= h[0] && at + (def.kind == 'staff' ? len : 60) <= h[1] && this.isFree(day, at, len, r)) this.list.push({...b, id: ++this.n});
    }
  }
  item(id) { return this.items.find(i => i.id == id); }
  emit(type, b) { this.on.forEach(f => f(type, b)); }
  isFree(day, at, min, r, skip) { return !this.list.some(b => b !== skip && b.day == day && b.r == r && at < b.at + b.min && b.at < at + min); }
  len(q) { return this.d.kind == 'staff' ? this.item(q.item).min : this.d.dur; }
  /* the person or the smallest table that is free, or -1 */
  find(q, day, at, skip) {
    const h = this.days[day].h, len = this.len(q);
    if (at < h[0] || at + (this.d.kind == 'staff' ? len : 90) > h[1]) return -1;
    return this.d.res.findIndex((r, i) => (this.d.kind == 'staff' ? q.who == null || q.who == i : r.s >= q.guests) && this.isFree(day, at, len, i, skip));
  }
  slots(q, day, skip) { const h = this.days[day].h, a = []; for (let t = h[0]; t < h[1]; t += 30) { if (this.find(q, day, t, skip) >= 0) a.push(t); } return a; }
  add(q) {
    const r = this.find(q, q.day, q.at); if (r < 0) return null;
    const b = {id: ++this.n, day: q.day, at: q.at, r, min: this.len(q), item: q.item, guests: q.guests, name: q.name, src: q.src, mine: true, note: q.note};
    this.list.push(b); this.emit('add', b); return b;
  }
  move(b, day, at) { const r = this.find({...b, who: null}, day, at, b); if (r < 0) return false; const keep = this.d.kind == 'staff' && this.isFree(day, at, b.min, b.r, b) ? b.r : r; Object.assign(b, {day, at, r: keep}); this.emit('move', b); return true; }
  drop(b) { this.list = this.list.filter(x => x !== b); this.emit('drop', b); }
  block(day, at, r, min) { if (!this.isFree(day, at, min, r)) return null; const b = {id: ++this.n, day, at, r, min, block: true}; this.list.push(b); this.emit('block', b); return b; }
  ask(text, why) { const a = {id: ++this.n, text, why, done: false}; this.asks.unshift(a); this.emit('ask', a); return a; }
}

/* The demo agent. It follows fixed rules in English and German; the product uses AI for free text. */
class Agent {
  constructor(book, lang) { this.b = book; this.l = lang; this.reset(); }
  reset() { this.q = {}; this.want = null; this.last = null; }
  t(en, de) { return this.l ? de : en; }
  day(i, long) { const d = this.b.days[i], w = DN[this.l][d.wd]; return long ? w + (this.l ? ', ' + d.t.getDate() + '. ' : ' ' + d.t.getDate() + ' ') + MN[this.l][d.t.getMonth()] : w; }
  hello() { const n = this.b.d.name; return {say: [this.t(`Hi, this is ${n}'s AI assistant. I can book for you, change a booking or answer questions.`, `Hallo, hier ist der KI-Assistent von ${n}. Ich buche für dich, ändere Termine und beantworte Fragen.`)], chips: this.start()}; }
  start() {
    const f = this.b.days[1].wd, d = DN[this.l][f];
    return this.b.d.kind == 'staff'
      ? [this.t(`A balayage on ${d}?`, `Balayage am ${d}?`), this.t('What does a cut cost?', 'Was kostet ein Haarschnitt?'), this.t('When are you open?', 'Wann habt ihr offen?')]
      : [this.t(`A table for 4 on ${d}`, `Ein Tisch für 4 am ${d}`), this.t('My son has a nut allergy', 'Mein Sohn hat eine Nussallergie'), this.t('What is on the menu?', 'Was gibt es zu essen?')];
  }
  read(raw) {
    let s = ' ' + raw.toLowerCase().replace(/[!?,;]/g, ' ') + ' '; const o = {};
    const cnt = re => (s.match(re) || []).length;
    const de = cnt(/\b(ich|und|für|einen|eine|ein|um|uhr|bitte|hallo|habt|ihr|wann|kostet|danke|morgen|tisch|termin|guten|mein|gibt|ja|nein|wo|wir|ist|der|die|das|noch|mit|zu)\b|[äöüß]/g);
    const en = cnt(/\b(i|and|for|please|hello|hi|the|what|when|you|my|table|at|yes|no|where|thanks|tomorrow|on|with|is|a|do|we|how|are|book|would)\b/g);
    if (de != en) o.l = de > en ? 1 : 0;
    const food = this.b.d.kind == 'tables', pm = h => (food ? h < 12 : h < 8) ? h + 12 : h;
    /* time first, so that its digits are not read as guests */
    let m;
    if (/\b(after|ab|nach|from)\s+\d/.test(s)) o.after = true;
    if (m = s.match(/\b(\d{1,2})[:.](\d{2})\s*(uhr|pm|am(?!\s+[a-zäöü])|h\b)?/)) { o.at = (m[3] == 'pm' && +m[1] < 12 ? +m[1] + 12 : m[3] == 'am' ? +m[1] : pm(+m[1])) * 60 + (+m[2] >= 30 ? 30 : 0); }
    else if (m = s.match(/\b(\d{1,2})\s*(uhr|pm|am(?!\s+[a-zäöü])|o'clock|h)\b/)) o.at = (m[2] == 'pm' ? +m[1] % 12 + 12 : m[2] == 'am' ? +m[1] : pm(+m[1])) * 60;
    else if (m = s.match(/\b(?:at|um|gegen|around|ab|after|nach)\s+(\d{1,2})\b(?!\s*(people|personen|leute|guests|gäste|\.))/)) o.at = pm(+m[1]) * 60;
    else if ((this.want == 'at' || this.want == 'move' && this.mv?.day != null) && (m = s.match(/^\s*(?:ok\s+|please\s+)?(\d{1,2})\s+(?:please|bitte)?\s*$/))) o.at = pm(+m[1]) * 60;
    if (m && o.at != null) s = s.replace(m[0], ' ');
    if (o.at == null) {
      if (/\b(evening|tonight|abends?|abend)\b/.test(s)) { o.at = food ? 1140 : 960; o.after = true; }
      else if (/\b(afternoon|nachmittags?)\b/.test(s)) { o.at = 840; o.after = true; }
      else if (/\b(noon|midday|mittags?)\b/.test(s)) { o.at = 720; o.after = true; }
    }
    if (/\b(today|heute|tonight)\b/.test(s)) o.today = true;
    const days = [['sun', 'son'], ['mon', 'mon'], ['tue', 'die'], ['wed', 'mit'], ['thu', 'don'], ['fri', 'fre'], ['sat', 'sam']];
    const wd = days.findIndex((_, i) => new RegExp('\\b(' + DN[0][i].toLowerCase() + '|' + DN[1][i].toLowerCase() + '|' + ['sun', 'mon', 'tues?', 'wed', 'thurs?', 'fri', 'sat'][i] + ')(s|abend|nachmittag|mittag)?\\b').test(s));
    if (wd >= 0) o.wd = wd;
    else if (/\btomorrow\b|\bmorgen\b/.test(s.replace(/guten morgen/g, ''))) o.wd = new Date(this.b.now.getFullYear(), this.b.now.getMonth(), this.b.now.getDate() + 1).getDay();
    if (/samstagabend|freitagabend|sonntagabend/.test(s) && o.at == null) { o.at = 1140; o.after = true; }
    if (food) {
      const W = [[], ['alone', 'allein'], ['two', 'zwei', 'zu zweit'], ['three', 'drei'], ['four', 'vier'], ['five', 'fünf'], ['six', 'sechs'], ['seven', 'sieben'], ['eight', 'acht']];
      if (m = s.match(/\b(\d{1,2})\s*(people|persons?|personen|leute|guests|gäste|adults|erwachsene|of us|er\b)/) || s.match(/\b(?:for|für|fuer|zu|are|sind)\s+(\d{1,2})\b(?!\.)/)) o.guests = +m[1];
      else { const i = W.findIndex(a => a.some(w => new RegExp('\\b' + w + '\\b').test(s))); if (i > 0) o.guests = i; else if (this.want == 'guests' && (m = s.match(/\b(\d{1,2})\b/))) o.guests = +m[1]; }
    } else {
      for (const [id, re] of [['balayage', /balayage|highlights?|strähn/], ['colour', /colou?r|farbe|färb|\bdye\b/], ['gloss', /gloss|toner|tönung/], ['cut', /\bcut|hair ?cut|schnitt|schneid|trim|föhn/]]) if (re.test(s)) { o.item = id; break; }
      const w = this.b.d.res.findIndex(r => s.includes(' ' + r.id.toLowerCase() + ' ')); if (w >= 0 && this.want != 'name') o.who = w;
    }
    if (m = raw.match(/(?:my name is|name is|i'm|i am|this is|ich bin|ich heiße|ich heisse|auf den namen|name ist|under the name|under)\s+([A-ZÄÖÜ][\p{L}'-]+(?: [A-ZÄÖÜ][\p{L}'-]+)?)/iu)) if (!/^(looking|here|a|the|not|allerg)/i.test(m[1])) o.name = m[1];
    const is = (k, re) => { if (re.test(s)) o[k] = true; };
    is('yes', /\b(yes|yep|yeah|ok|okay|sure|perfect|great|ja|jo|gerne|passt|perfekt|super)\b/); is('no', /\b(no|nope|nein|lieber nicht)\b/);
    is('cancel', /cancel|absag|storn|can't come|cannot come|nicht kommen/); is('move', /\b(move|reschedule|change|later|earlier)\b|verschieb|umbuch|später|früher/);
    is('price', /price|cost|how much|preis|kostet|kosten|wie viel|wieviel|teuer/); is('hours', /open|hours|close|offen|geöffnet|öffnungs|schließ|geschlossen/);
    is('where', /where|address|parking|park\b|wo seid|wo ist|adresse|parken|parkplatz|find you/); is('menu', /menu|to eat|dish|speisekarte|zu essen|gericht|vegetari|vegan|food/);
    is('allergy', /allerg|gluten|celiac|zöliakie|nuts?\b|nuss|laktose|lactose/); is('bad', /cold|bad|awful|refund|complain|angry|terrible|kalt|schlecht|beschwer|sauer|geld zurück|enttäusch|fleckig|patchy/);
    is('human', /human|a person|someone|call me|speak to|mensch|mitarbeiter|anrufen|ruf mich|sprechen/); is('thanks', /thank|danke|merci/); is('hi', /\b(hi|hello|hey|hallo|moin|servus|guten (tag|morgen|abend))\b/);
    is('book', /\b(book|booking|table|appointment|reserve|reservation|free|slot|tisch|termin|reservier\w*|buchen|frei|platz)\b/);
    is('bot', /\b(bot|robot|ai|ki|real person|echt)\b/);
    return o;
  }
  hand(raw, why, en, de) { this.b.ask(raw, why); return {say: [this.t(en, de)], chips: []}; }
  reply(raw) {
    const o = this.read(raw), B = this.b, D = B.d, staff = D.kind == 'staff', own = D.owner;
    if (o.l != null) this.l = o.l;
    if (/[\u0600-\u06ff\u0400-\u04ff]/.test(raw)) return this.hand(raw, 'lang', `The real agent answers in your language. This demo only knows English and German, so I passed your message to ${own}.`, `Der echte Agent antwortet in deiner Sprache. Diese Demo kann nur Deutsch und Englisch, darum geht deine Nachricht an ${own}.`);
    if (o.bad) { this.want = null; return this.hand(raw, 'bad', `I'm sorry about that. ${own} should answer this in person. I've passed it on and you'll hear back right here.`, `Das tut mir leid. Darauf soll ${own} selbst antworten. Ich habe es weitergegeben, die Antwort kommt hier im Chat.`); }
    if (o.human) return this.hand(raw, 'human', `Of course. I've told ${own}, who will write to you here.`, `Klar. ${own} weiß Bescheid und schreibt dir hier.`);
    if (o.allergy && staff) return this.hand(raw, 'allergy', `Thanks for telling me. I never guess about allergies, so ${own} will check our products and answer here.`, `Danke für den Hinweis. Bei Allergien rate ich nie: ${own} prüft unsere Produkte und antwortet hier.`);
    if (o.allergy) { this.q.note = raw; return this.hand(raw, 'allergy', `Thanks for telling me. I never guess about allergies, so ${own} will check with the kitchen and answer here. Shall I book a table in the meantime?`, `Danke für den Hinweis. Bei Allergien rate ich nie: ${own} fragt in der Küche nach und antwortet hier. Soll ich schon einen Tisch buchen?`); }
    if (o.cancel) {
      if (!this.last || !B.list.includes(this.last)) return {say: [this.t('I can\'t see a booking from this number. What can I do for you?', 'Zu dieser Nummer sehe ich keine Buchung. Was kann ich für dich tun?')], chips: this.start()};
      const b = this.last; this.reset(); B.drop(b); return {say: [this.t(`Done, ${this.day(b.day)} at ${tm(b.at)} is cancelled and free again. See you another time!`, `Erledigt, ${this.day(b.day)} um ${tm(b.at)} ist abgesagt und wieder frei. Bis zum nächsten Mal!`)], chips: this.start()};
    }
    if ((o.move || this.want == 'move') && this.last && B.list.includes(this.last)) return this.shift(o);
    if (o.bot) return {say: [this.t(`I'm an AI assistant. If you'd rather talk to a person, say so and ${own} takes over.`, `Ich bin ein KI-Assistent. Wenn du lieber mit einem Menschen sprichst, sag es kurz und ${own} übernimmt.`)], chips: this.start()};
    const say = [];
    if (o.price || o.menu) {
      if (o.item) { const i = B.item(o.item); this.q.item = o.item; this.want = 'day'; return {say: [this.t(`${i.n[0]} is ${eur(i.p, 0)} and takes about ${i.min / 60} h. Which day suits you?`, `${i.n[1]} kostet ${eur(i.p, 1)} und dauert etwa ${i.min / 60} Std. Welcher Tag passt dir?`)], chips: this.dayChips()}; }
      const l = B.items.map(i => i.n[this.l] + '  ' + (i.off ? this.t('sold out today', 'heute aus') : eur(i.p, this.l))).join('\n');
      return {say: [l, this.t(staff ? 'Which one would you like?' : 'Shall I keep a table for you?', staff ? 'Was darf es sein?' : 'Soll ich dir einen Tisch freihalten?')], chips: staff ? this.itemChips() : this.start().slice(0, 1)};
    }
    if (o.where) return {say: [this.t(`We're at ${D.addr[0]}.`, `Du findest uns hier: ${D.addr[1]}.`)], chips: this.start()};
    if (o.hours && !o.item && !o.guests && !this.want) {
      if (o.wd != null) { const h = D.hours[o.wd], w = DN[this.l][o.wd]; return {say: [h ? this.t(`Yes, on ${w} from ${tm(h[0])} to ${tm(h[1])}.`, `Ja, am ${w} von ${tm(h[0])} bis ${tm(h[1])} Uhr.`) : this.t(`No, we're closed on ${w}s.`, `Nein, ${w} ist Ruhetag.`)], chips: this.start()}; }
      return {say: [[2, 3, 4, 5, 6, 0].filter(d => D.hours[d]).map(d => `${DN[this.l][d].slice(0, this.l ? 2 : 3)}  ${tm(D.hours[d][0])} – ${tm(D.hours[d][1])}`).join('\n'), this.t('Would you like to book?', 'Möchtest du buchen?')], chips: this.start().slice(0, 1)};
    }
    if (o.thanks && !this.want) return {say: [this.t('You\'re welcome. See you soon!', 'Gern. Bis bald!')], chips: []};
    if (o.no && this.want && Object.keys(o).filter(k => k != 'l').length == 1) { this.reset(); return {say: [this.t('No problem. Write whenever you like.', 'Kein Problem. Schreib einfach, wenn du etwas brauchst.')], chips: this.start()}; }
    /* the booking itself: take what was said, ask only for what is missing */
    const q = this.q, had = o.item || o.guests || o.wd != null || o.at != null || o.book || o.name || o.who != null;
    if (o.item) q.item = o.item; if (o.guests) q.guests = o.guests; if (o.who != null) q.who = o.who; if (o.name) q.name = o.name;
    if (!had && this.want == 'name') { const n = raw.trim().replace(/[.!?]+$/, '').replace(/^(it's|its|auf|for|für)\s+/i, ''); if (n.length < 32 && !/\d/.test(n) && n.split(/\s+/).length < 4 && !o.yes) q.name = n[0].toUpperCase() + n.slice(1); }
    else if (!had && !o.yes) {
      if (o.hi) return this.hello();
      return this.hand(raw, 'unknown', `I don't want to guess here, so I've passed your question to ${own}. The answer comes in this chat.`, `Da will ich nicht raten und habe deine Frage an ${own} weitergegeben. Die Antwort kommt hier im Chat.`);
    }
    if (o.today && o.wd == null) say.push(this.t('For today please call us. From tomorrow on I can book for you.', 'Für heute ruf bitte kurz an. Ab morgen kann ich dir etwas buchen.'));
    if (o.wd != null) {
      const i = B.days.findIndex(d => d.wd == o.wd);
      if (i < 0) say.push(this.t(`We're closed on ${DN[0][o.wd]}.`, `${DN[1][o.wd]} haben wir geschlossen.`)), delete q.day; else { if (q.day != null && q.day != i && o.at == null) delete q.at; q.day = i; }
    }
    if (o.at != null) q.at = o.at, q.after = !!o.after;
    if (staff && !q.item) { this.want = 'item'; say.push(this.t('What would you like to have done?', 'Was darf es sein?')); return {say, chips: this.itemChips()}; }
    if (!staff && !q.guests) { this.want = 'guests'; say.push(this.t('Gladly. How many of you are coming?', 'Gern. Wie viele seid ihr?')); return {say, chips: [2, 3, 4, 6].map(n => n + this.t(' people', ' Personen'))}; }
    if (!staff && q.guests > D.max) { const g = q.guests; this.reset(); return this.hand(raw, 'group', `${g} people is a party, so ${own} plans that personally. I've passed it on and you'll hear back here.`, `Mit ${g} Personen ist das schon ein Fest, das plant ${own} persönlich. Ich habe es weitergegeben, die Antwort kommt hier.`); }
    if (q.day == null) { this.want = 'day'; say.push(this.t('Which day suits you?', 'Welcher Tag passt dir?')); return {say, chips: this.dayChips()}; }
    const free = B.slots(q, q.day);
    if (!free.length) { const d = q.day; delete q.day; delete q.at; this.want = 'day'; say.push(this.t(`${this.day(d)} is full. Another day?`, `${this.day(d)} ist leider voll. Geht ein anderer Tag?`)); return {say, chips: this.dayChips()}; }
    if (q.at == null || (q.after && !free.includes(q.at))) {
      const l = q.at != null ? free.filter(t => t >= q.at) : free, pick = this.spread(l.length ? l : free); this.want = 'at'; delete q.at; q.after = false;
      say.push(this.t(`On ${this.day(q.day, 1)} I have ${this.or(pick)}. Which one?`, `Am ${this.day(q.day, 1)} habe ich ${this.or(pick)} Uhr. Was passt?`)); return {say, chips: pick.map(tm)};
    }
    if (!free.includes(q.at)) {
      const near = [...free].sort((a, b) => Math.abs(a - q.at) - Math.abs(b - q.at)).slice(0, 3).sort((a, b) => a - b), t = q.at; delete q.at; this.want = 'at';
      say.push(this.t(`${tm(t)} is taken. ${this.or(near)} would work.`, `${tm(t)} Uhr ist schon weg. ${this.or(near)} Uhr ginge.`)); return {say, chips: near.map(tm)};
    }
    if (!q.name) {
      this.want = 'name'; const r = B.find(q, q.day, q.at);
      say.push(staff ? this.t(`${tm(q.at)} on ${this.day(q.day)} is free with ${D.res[r].id}: ${B.item(q.item).n[0]}, ${eur(B.item(q.item).p, 0)}. What name shall I put down?`, `${this.day(q.day)} um ${tm(q.at)} ist bei ${D.res[r].id} frei: ${B.item(q.item).n[1]}, ${eur(B.item(q.item).p, 1)}. Auf welchen Namen?`)
        : this.t(`A table for ${q.guests} on ${this.day(q.day)} at ${tm(q.at)} is free. What name shall I put down?`, `Ein Tisch für ${q.guests} am ${this.day(q.day)} um ${tm(q.at)} ist frei. Auf welchen Namen?`));
      return {say, chips: D.who.slice(0, 1)};
    }
    const b = B.add({...q, src: 'wa'}); if (!b) { delete q.at; return this.reply(this.day(q.day)); }
    this.reset(); this.last = b; say.push(this.sure(b)); return {say, chips: [this.t('Can I come a day later?', 'Kann ich es verschieben?'), this.t('I need to cancel', 'Ich muss absagen')], booked: b};
  }
  shift(o) {
    const B = this.b, b = this.last, q = {...b, who: null}; let i = o.wd != null ? B.days.findIndex(d => d.wd == o.wd) : this.mv?.day ?? null;
    if (i == null || i < 0) { this.want = 'move'; this.mv = {}; return {say: [this.t('Sure. Which day instead?', 'Klar. Welcher Tag passt besser?')], chips: this.dayChips(b.day)}; }
    const f = B.slots(q, i, b);
    if (o.at == null || !f.includes(o.at)) { this.want = 'move'; this.mv = {day: i}; const p = this.spread(f); if (!p.length) { this.mv = {}; return {say: [this.t(`${this.day(i)} is full. Another day?`, `${this.day(i)} ist voll. Ein anderer Tag?`)], chips: this.dayChips(b.day)}; } return {say: [this.t(`On ${this.day(i)} I have ${this.or(p)}.`, `Am ${this.day(i)} habe ich ${this.or(p)} Uhr.`)], chips: p.map(tm)}; }
    B.move(b, i, o.at); this.want = null; this.mv = null;
    return {say: [this.t(`Moved to ${this.day(i, 1)} at ${tm(o.at)}. The old time is free again.`, `Verschoben auf ${this.day(i, 1)}, ${tm(o.at)} Uhr. Die alte Zeit ist wieder frei.`)], chips: [], booked: b};
  }
  sure(b) {
    const D = this.b.d, w = D.kind == 'staff';
    return w ? this.t(`Booked, ${b.name}. ${this.day(b.day, 1)}, ${tm(b.at)}, ${this.b.item(b.item).n[0]} with ${D.res[b.r].id}. See you there!`, `Gebucht, ${b.name}. ${this.day(b.day, 1)}, ${tm(b.at)} Uhr, ${this.b.item(b.item).n[1]} bei ${D.res[b.r].id}. Bis dann!`)
      : this.t(`Booked, ${b.name}. Table for ${b.guests}, ${this.day(b.day, 1)}, ${tm(b.at)}. See you there!`, `Reserviert, ${b.name}. Tisch für ${b.guests}, ${this.day(b.day, 1)}, ${tm(b.at)} Uhr. Bis dann!`);
  }
  spread(a) { if (a.length < 5) return a; return [0, 1, 2, 3].map(i => a[Math.round(i * (a.length - 1) / 3)]); }
  or(a) { const s = a.map(tm); return s.length < 2 ? s.join('') : s.slice(0, -1).join(', ') + this.t(' or ', ' oder ') + s.at(-1); }
  itemChips() { return this.b.items.filter(i => !i.off).map(i => i.n[this.l]); }
  dayChips(no) { return this.b.days.map((_, i) => i).filter(i => i !== no).slice(0, 4).map(i => this.day(i)); }
}
if (typeof module != 'undefined') module.exports = {Book, Agent, tm};
