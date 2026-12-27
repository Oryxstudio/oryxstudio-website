// The thank-you email after a form on oryxstudio.de. thanks() only writes it, request.ts sends it.
// It carries no advertising: in Germany a confirmation email with advertising needs consent.
// The only words taken from the form are the first name and the number, so nobody can send their own text through ORYX.
type Kind = 'project' | 'shop' | 'shoot' | 'photo' | 'apply';
const SITE = 'https://oryxstudio.de/', IMG = SITE + 'assets/mail/', INBOX = 'hallo@oryxstudio.de';
// lead, label of the request, three steps
type Part = [string, string, string, string, string];
type Words = {hi: string; subject: string; number: string; what: string; next: string; more: string; add: string; why: string; legal: string; privacy: string} & Record<Kind, Part>;
const T: Record<string, Words> = {
  en: {hi: 'Thank you', subject: 'Thank you, we have it', number: 'Your number', what: 'You sent', next: 'What happens next', more: 'Something to add? Reply to this email, it reaches us directly.', add: 'Add something', why: 'You get this email because this address was entered in a form on oryxstudio.de. If that was not you, tell us in a reply and we will delete the details.', legal: 'Legal notice', privacy: 'Privacy',
    project: ['Your request has arrived at ORYX Studio.', 'Project request', 'We read your request ourselves.', 'You get an answer within 48 hours: yes, a question, or an honest no.', 'If it fits, a quote with a fixed price and a schedule follows. Only then do you decide.'],
    shop: ['Your sign-up has arrived at ORYX Studio.', 'Sign-up for a free place', 'We read your sign-up ourselves.', 'Within 48 hours we tell you whether you have one of the free places.', 'If you do, we agree the start date and tell you what we need from you.'],
    shoot: ['Your photo job has arrived at ORYX Studio.', 'Photo job', 'We read your job and email you before it appears on the page.', 'Your name and contact details are never shown there.', 'We send you the applications that fit. You decide who takes the photos.'],
    photo: ['Your photographer profile has arrived at ORYX Studio.', 'Photographer profile', 'We check your profile against clear criteria.', 'We email you the result.', 'If you are accepted, you get your own access and read the contract at your own pace.'],
    apply: ['Your application has arrived at ORYX Studio.', 'Application for a photo job', 'We read your application.', 'We email you as soon as there is a decision.', 'If you are chosen, the client pays first. Then you get the contact and set the date.']},
  de: {hi: 'Vielen Dank', subject: 'Vielen Dank, alles ist angekommen', number: 'Ihre Nummer', what: 'Gesendet', next: 'So geht es weiter', more: 'Möchten Sie etwas ergänzen? Antworten Sie einfach auf diese E-Mail, sie kommt direkt bei uns an.', add: 'Etwas ergänzen', why: 'Sie erhalten diese E-Mail, weil diese Adresse in ein Formular auf oryxstudio.de eingetragen wurde. Waren Sie das nicht, antworten Sie kurz, dann löschen wir die Angaben.', legal: 'Impressum', privacy: 'Datenschutz',
    project: ['Ihre Anfrage ist bei ORYX Studio angekommen.', 'Projektanfrage', 'Wir lesen Ihre Anfrage selbst.', 'Sie bekommen innerhalb von 48 Stunden eine Antwort: Ja, eine Rückfrage oder ein ehrliches Nein.', 'Passt es, folgt ein Angebot mit Festpreis und Zeitplan. Erst dann entscheiden Sie.'],
    shop: ['Ihre Anmeldung ist bei ORYX Studio angekommen.', 'Anmeldung für einen Gratis-Platz', 'Wir lesen Ihre Anmeldung selbst.', 'Innerhalb von 48 Stunden schreiben wir Ihnen, ob Sie einen der Gratis-Plätze haben.', 'Wenn ja, vereinbaren wir den Start und sagen Ihnen, was wir von Ihnen brauchen.'],
    shoot: ['Ihr Fotoauftrag ist bei ORYX Studio angekommen.', 'Fotoauftrag', 'Wir lesen Ihren Auftrag und schreiben Ihnen, bevor er auf der Seite erscheint.', 'Ihr Name und Ihre Kontaktdaten stehen dort nie.', 'Wir schicken Ihnen passende Bewerbungen. Sie entscheiden, wer fotografiert.'],
    photo: ['Ihr Fotografenprofil ist bei ORYX Studio angekommen.', 'Fotografenprofil', 'Wir prüfen Ihr Profil nach klaren Kriterien.', 'Das Ergebnis schreiben wir Ihnen per E-Mail.', 'Werden Sie aufgenommen, bekommen Sie einen eigenen Zugang und lesen den Vertrag in Ruhe.'],
    apply: ['Ihre Bewerbung ist bei ORYX Studio angekommen.', 'Bewerbung auf einen Fotoauftrag', 'Wir lesen Ihre Bewerbung.', 'Wir schreiben Ihnen, sobald entschieden ist.', 'Werden Sie ausgewählt, zahlt zuerst die auftraggebende Seite. Dann bekommen Sie den Kontakt und machen den Termin aus.']},
  fr: {hi: 'Merci', subject: 'Merci, tout est bien arrivé', number: 'Votre numéro', what: 'Vous avez envoyé', next: 'La suite', more: 'Quelque chose à ajouter ? Répondez à cet e-mail, il nous parvient directement.', add: 'Ajouter une information', why: 'Vous recevez cet e-mail parce que cette adresse a été saisie dans un formulaire sur oryxstudio.de. Si ce n’était pas vous, répondez-nous et nous supprimerons les données.', legal: 'Mentions légales', privacy: 'Confidentialité',
    project: ['Votre demande est bien arrivée chez ORYX Studio.', 'Demande de projet', 'Nous lisons votre demande nous-mêmes.', 'Vous recevez une réponse sous 48 heures : un oui, une question ou un non honnête.', 'Si nous pouvons vous aider, vous recevez un devis à prix fixe avec un calendrier. Vous décidez seulement ensuite.'],
    shop: ['Votre inscription est bien arrivée chez ORYX Studio.', 'Inscription pour une place gratuite', 'Nous lisons votre inscription nous-mêmes.', 'Nous vous écrivons sous 48 heures pour vous dire si vous avez l’une des places gratuites.', 'Si c’est le cas, nous fixons ensemble la date de début et vous disons ce qu’il nous faut.'],
    shoot: ['Votre mission photo est bien arrivée chez ORYX Studio.', 'Mission photo', 'Nous lisons votre mission et vous écrivons avant sa publication.', 'Votre nom et vos coordonnées n’y apparaissent jamais.', 'Nous vous envoyons les candidatures qui conviennent. Vous choisissez qui prend les photos.'],
    photo: ['Votre profil de photographe est bien arrivé chez ORYX Studio.', 'Profil de photographe', 'Nous vérifions votre profil selon des critères clairs.', 'Nous vous envoyons le résultat par e-mail.', 'Si votre profil est accepté, vous recevez votre propre accès et lisez le contrat à votre rythme.'],
    apply: ['Votre candidature est bien arrivée chez ORYX Studio.', 'Candidature à une mission photo', 'Nous lisons votre candidature.', 'Nous vous écrivons dès que la décision est prise.', 'Si votre candidature est retenue, le client paie d’abord. Vous recevez ensuite son contact et fixez la date.']},
  es: {hi: 'Gracias', subject: 'Gracias, ha llegado todo', number: 'Tu número', what: 'Has enviado', next: 'Qué pasa ahora', more: '¿Quieres añadir algo? Responde a este correo, nos llega directamente.', add: 'Añadir algo', why: 'Recibes este correo porque esta dirección se escribió en un formulario de oryxstudio.de. Si no has sido tú, respóndenos y borraremos los datos.', legal: 'Aviso legal', privacy: 'Privacidad',
    project: ['Tu solicitud ha llegado a ORYX Studio.', 'Solicitud de proyecto', 'Leemos tu solicitud personalmente.', 'Tienes una respuesta en 48 horas: un sí, una pregunta o un no sincero.', 'Si encaja, recibes un presupuesto con precio fijo y calendario. Solo entonces decides.'],
    shop: ['Tu inscripción ha llegado a ORYX Studio.', 'Inscripción para una plaza gratis', 'Leemos tu inscripción personalmente.', 'En 48 horas te decimos si tienes una de las plazas gratis.', 'Si la tienes, acordamos la fecha de inicio y te decimos qué necesitamos de ti.'],
    shoot: ['Tu encargo de fotos ha llegado a ORYX Studio.', 'Encargo de fotos', 'Leemos tu encargo y te escribimos antes de publicarlo.', 'Tu nombre y tus datos de contacto nunca aparecen en la página.', 'Te enviamos las candidaturas que encajan. Tú decides quién hace las fotos.'],
    photo: ['Tu perfil de fotografía ha llegado a ORYX Studio.', 'Perfil de fotografía', 'Revisamos tu perfil con criterios claros.', 'Te enviamos el resultado por correo.', 'Si te aceptamos, recibes tu propio acceso y lees el contrato con calma.'],
    apply: ['Tu candidatura ha llegado a ORYX Studio.', 'Candidatura para un encargo de fotos', 'Leemos tu candidatura.', 'Te escribimos en cuanto haya una decisión.', 'Si te eligen, el cliente paga primero. Después recibes su contacto y acordáis la fecha.']},
  it: {hi: 'Grazie', subject: 'Grazie, è arrivato tutto', number: 'Il tuo numero', what: 'Hai inviato', next: 'Cosa succede ora', more: 'Vuoi aggiungere qualcosa? Rispondi a questa e-mail, arriva direttamente a noi.', add: 'Aggiungi qualcosa', why: 'Ricevi questa e-mail perché questo indirizzo è stato inserito in un modulo su oryxstudio.de. Se non è opera tua, rispondici e cancelleremo i dati.', legal: 'Note legali', privacy: 'Privacy',
    project: ['La tua richiesta è arrivata a ORYX Studio.', 'Richiesta di progetto', 'Leggiamo la tua richiesta di persona.', 'Ricevi una risposta entro 48 ore: un sì, una domanda o un no sincero.', 'Se il progetto è adatto, ricevi un preventivo a prezzo fisso con i tempi. Solo allora decidi.'],
    shop: ['La tua iscrizione è arrivata a ORYX Studio.', 'Iscrizione per un posto gratis', 'Leggiamo la tua iscrizione di persona.', 'Entro 48 ore ti diciamo se hai uno dei posti gratis.', 'Se ce l’hai, concordiamo la data di inizio e ti diciamo cosa ci serve.'],
    shoot: ['Il tuo incarico fotografico è arrivato a ORYX Studio.', 'Incarico fotografico', 'Leggiamo il tuo incarico e ti scriviamo prima che compaia sulla pagina.', 'Il tuo nome e i tuoi contatti non compaiono mai.', 'Ti inviamo le candidature adatte. Decidi tu chi scatta le foto.'],
    photo: ['Il tuo profilo fotografico è arrivato a ORYX Studio.', 'Profilo fotografico', 'Controlliamo il tuo profilo secondo criteri chiari.', 'Ti inviamo il risultato via e-mail.', 'Se il profilo è accettato, ricevi il tuo accesso e leggi il contratto con calma.'],
    apply: ['La tua candidatura è arrivata a ORYX Studio.', 'Candidatura per un incarico fotografico', 'Leggiamo la tua candidatura.', 'Ti scriviamo appena c’è una decisione.', 'Se la scelta cade su di te, il cliente paga per primo. Poi ricevi il suo contatto e fissate la data.']},
  tr: {hi: 'Teşekkürler', subject: 'Teşekkürler, her şey bize ulaştı', number: 'Numaranız', what: 'Gönderdiğiniz', next: 'Bundan sonra', more: 'Eklemek istediğiniz bir şey mi var? Bu e-postayı yanıtlayın, doğrudan bize ulaşır.', add: 'Bilgi ekleyin', why: 'Bu e-postayı, adresiniz oryxstudio.de üzerindeki bir forma yazıldığı için alıyorsunuz. Bunu siz yapmadıysanız bize yanıt yazın, bilgileri silelim.', legal: 'Yasal bilgiler', privacy: 'Gizlilik',
    project: ['Talebiniz ORYX Studio’ya ulaştı.', 'Proje talebi', 'Talebinizi kendimiz okuyoruz.', '48 saat içinde yanıt alırsınız: evet, bir soru ya da dürüst bir hayır.', 'Uygunsa sabit fiyatlı ve takvimli bir teklif gönderiyoruz. Ancak ondan sonra karar verirsiniz.'],
    shop: ['Kaydınız ORYX Studio’ya ulaştı.', 'Ücretsiz yer için kayıt', 'Kaydınızı kendimiz okuyoruz.', '48 saat içinde ücretsiz yerlerden birinin sizin olup olmadığını bildiririz.', 'Yer sizinse başlangıç tarihini birlikte belirler ve neye ihtiyacımız olduğunu söyleriz.'],
    shoot: ['Çekim ilanınız ORYX Studio’ya ulaştı.', 'Çekim ilanı', 'İlanınızı okuyup sayfada yayınlanmadan önce size e-posta yazıyoruz.', 'Adınız ve iletişim bilgileriniz orada hiçbir zaman görünmez.', 'Uygun başvuruları size göndeririz. Fotoğrafları kimin çekeceğine siz karar verirsiniz.'],
    photo: ['Fotoğrafçı profiliniz ORYX Studio’ya ulaştı.', 'Fotoğrafçı profili', 'Profilinizi açık ölçütlere göre inceliyoruz.', 'Sonucu size e-postayla bildiririz.', 'Kabul edilirseniz kendi erişiminizi alır ve sözleşmeyi rahatça okursunuz.'],
    apply: ['Başvurunuz ORYX Studio’ya ulaştı.', 'Çekim ilanına başvuru', 'Başvurunuzu okuyoruz.', 'Karar verilir verilmez size e-posta yazıyoruz.', 'Seçilirseniz önce müşteri öder. Sonra iletişim bilgilerini alır ve tarihi belirlersiniz.']},
};
const KIND: Record<string, Kind> = {'PROJEKT-ANFRAGE': 'project', 'SHOOTING-ANFRAGE': 'shoot', 'FOTOGRAF-PROFIL': 'photo', 'FOTOGRAF-BEWERBUNG': 'apply'};
const PICTURE: Record<Kind, string> = {project: 'project', shop: 'shop', shoot: 'shoot', photo: 'photo', apply: 'photo'};
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// a first name is letters only. Anything else (a link, a sentence, a number) anywhere in the field and the greeting stands alone
const first = (name: string) => { if (/[:/@.<>\d]/.test(name)) return ''; const n = name.trim().split(/\s+/)[0] ?? ''; return /^\p{L}[\p{L}\p{M}'’-]{1,19}$/u.test(n) ? n : ''; };

export function thanks(r: {tag: string; mark: string; ref: string; name: string; lang: string}) {
  const kind = r.tag === 'PROJEKT-ANFRAGE' && /^FREE/.test(r.mark) ? 'shop' : KIND[r.tag];
  if (!kind) return null;   // contracts and reports get no thank-you
  const lang = T[r.lang] ? r.lang : 'en', t = T[lang], [lead, label, ...steps] = t[kind], name = first(r.name), dir = lang === 'en' ? SITE : `${SITE}${lang}/`;
  const title = name ? `${t.hi}, ${name}` : t.hi, subject = `${t.subject} (${r.ref})`, pic = IMG + PICTURE[kind];
  const mailto = `mailto:${INBOX}?subject=${encodeURIComponent(r.ref)}`;
  const F = "font-family:Alexandria,'Helvetica Neue',Helvetica,Arial,sans-serif", D = "font-family:'El Messiri',Georgia,'Times New Roman',serif";
  const html = `<!DOCTYPE html>
<html lang="${lang}" xmlns:o="urn:schemas-microsoft-com:office:office"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="format-detection" content="telephone=no,date=no,address=no,email=no"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${esc(subject)}</title>
<!--[if mso]><style>*{font-family:Georgia,serif!important}</style><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
<style>
@font-face{font-family:'El Messiri';src:url(${SITE}assets/fonts/el-messiri-latin-wght-normal.woff2) format('woff2');font-weight:400 700;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F}
@font-face{font-family:'El Messiri';src:url(${SITE}assets/fonts/el-messiri-latin-ext-wght-normal.woff2) format('woff2');font-weight:400 700;unicode-range:U+0100-0130,U+0132-0151,U+0154-02BA}
@font-face{font-family:'Alexandria';src:url(${SITE}assets/fonts/alexandria-latin-wght-normal.woff2) format('woff2');font-weight:100 900;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F}
@font-face{font-family:'Alexandria';src:url(${SITE}assets/fonts/alexandria-latin-ext-wght-normal.woff2) format('woff2');font-weight:100 900;unicode-range:U+0100-0130,U+0132-0151,U+0154-02BA}
:root{color-scheme:light only}
body{margin:0;padding:0;-webkit-text-size-adjust:100%}
.btn:hover{background:#1C2313!important}
@media(max-width:480px){.pad{padding-left:22px!important;padding-right:22px!important}.h1{font-size:27px!important}}
</style>
<style>
@media(prefers-reduced-motion:no-preference){
.rise{animation:rise .8s cubic-bezier(.16,1,.3,1) .1s both}
.star{animation:turn 1s cubic-bezier(.16,1,.3,1) both}.s1{animation-delay:.7s}.s2{animation-delay:.95s}.s3{animation-delay:1.2s}}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes turn{from{opacity:0;transform:rotate(-135deg) scale(.3)}to{opacity:1;transform:none}}
</style></head>
<body bgcolor="#F0DFC1" style="margin:0;padding:0;background:#F0DFC1">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${esc(lead)} ${esc(steps[1])}${'&#8199;&#847;'.repeat(60)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F0DFC1"><tr><td align="center" style="padding:0">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
<tr><td bgcolor="#354024" style="background:#354024;font-size:0;line-height:0"><a href="${dir}" style="text-decoration:none"><picture><source media="(prefers-reduced-motion:reduce)" srcset="${pic}.jpg"><img src="${pic}.gif" width="600" alt="ORYX Studio" style="display:block;width:100%;max-width:600px;height:auto;border:0;background:#354024;color:#F0DFC1;${D};font-size:26px;line-height:90px;text-align:center"></picture></a></td></tr>
<tr><td bgcolor="#FBF5E9" class="pad" style="background:#FBF5E9;padding:36px 44px 38px">
<div class="rise"><h1 class="h1" style="margin:0 0 10px;${D};font-weight:700;font-size:31px;line-height:1.15;color:#1C2313">${esc(title)}</h1>
<p style="margin:0;${F};font-size:15px;line-height:1.6;color:#354024">${esc(lead)}</p></div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 30px;border-top:1px solid #CFAC7F;border-bottom:1px solid #CFAC7F"><tr>
<td valign="top" style="padding:13px 14px 13px 0;${F};font-size:13px;line-height:1.5;color:#765628">${esc(t.what)}<br><span style="font-size:15px;color:#1C2313">${esc(label)}</span></td>
<td valign="top" align="right" style="padding:13px 0;${F};font-size:13px;line-height:1.5;color:#765628;white-space:nowrap">${esc(t.number)}<br><span style="font-size:15px;color:#1C2313">${esc(r.ref)}</span></td></tr></table>
<h2 style="margin:0 0 16px;${D};font-weight:700;font-size:20px;line-height:1.25;color:#1C2313">${esc(t.next)}</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps.map((s, i) => `<tr><td width="50" valign="top" style="padding:0 0 16px"><img class="star s${i + 1}" src="${IMG}${i + 1}.png" width="36" height="36" alt="${i + 1}" style="display:block;border:0;${D};font-size:18px;color:#765628"></td><td valign="top" style="padding:6px 0 18px;${F};font-size:15px;line-height:1.6;color:#354024">${esc(s)}</td></tr>`).join('')}</table>
<p style="margin:12px 0 20px;${F};font-size:15px;line-height:1.6;color:#354024">${esc(t.more)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#354024" class="btn" style="background:#354024"><a href="${mailto}" class="btn" style="display:inline-block;padding:14px 28px;${F};font-size:15px;line-height:1.3;font-weight:500;color:#F0DFC1;text-decoration:none;transition:background .25s">${esc(t.add)}</a></td></tr></table>
</td></tr>
<tr><td bgcolor="#1C2313" style="background:#1C2313;font-size:0;line-height:0"><img src="${IMG}band.png" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr>
<tr><td bgcolor="#1C2313" class="pad" style="background:#1C2313;padding:24px 44px 34px;${F};font-size:13px;line-height:1.65;color:#A9B08A">
<p style="margin:0 0 12px"><a href="${dir}" style="color:#F0DFC1;text-decoration:none">oryxstudio.de</a> &nbsp;&nbsp; <a href="${dir}impressum.html" style="color:#F0DFC1;text-decoration:none">${esc(t.legal)}</a> &nbsp;&nbsp; <a href="${dir}datenschutz.html" style="color:#F0DFC1;text-decoration:none">${esc(t.privacy)}</a></p>
<p style="margin:0">${esc(t.why)}</p></td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  const text = `${title}\n\n${lead}\n\n${t.what}: ${label}\n${t.number}: ${r.ref}\n\n${t.next}\n${steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n${t.more}\n\nORYX Studio\n${dir}\n${t.legal}: ${dir}impressum.html\n${t.privacy}: ${dir}datenschutz.html\n\n${t.why}\n`;
  return {subject, html, text};
}
