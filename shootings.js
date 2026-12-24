/* The shoot platform: shootings.html (open jobs), shooting-anfragen.html (post a job), fotografen.html (profile).
   Public jobs come from the shoot database (approved by ORYX, never with contact data), or from offers.json when it cannot be reached. Each page starts only the parts it has. */
{
const FEE=15;
const {LIVE,db,esc,mailOk,ref,deliver,check,send,filled,whole,doneHTML,cloth,top}=ORYX.req;
const $=i=>document.getElementById(i);

/* ---------- words ---------- */
const T={
de:{pApp:'Zurück zum Auftrag',lv:{alle:'Auch für Talente',profi:'Nur Profis'},lvL:'Offen für',crit:[['Talent','Sie haben ein Auge dafür und bauen Ihr Portfolio auf.',['Eigene Kamera, die Sie manuell bedienen','Mindestens 10 eigene Bilder zum Ansehen'],'Freie Shootings und alle Aufträge, die auch für Talente offen sind'],['Profi','Sie arbeiten selbstständig und liefern zuverlässig.',['Mindestens 3 fertige Aufträge','Portfolio im passenden Bereich','Angemeldete Selbstständigkeit, damit Sie Rechnungen stellen können'],'Alle Aufträge']],critG:'Das öffnet Ihnen',critN:'Fehlt noch etwas, schreiben wir Ihnen, was es ist.',eJobs:'Als Profi brauchen Sie mindestens 3 fertige Aufträge. Wählen Sie sonst „Talent“.',eReg:'Als Profi brauchen Sie eine Anmeldung. Wählen Sie sonst „Talent“.',eKinds:'Bitte mindestens einen Bereich wählen.',oDh:'Ihr Profil ist bei ORYX',oDp:'Wir prüfen es und schreiben Ihnen per E-Mail. Mit dieser Profilnummer können Sie sich schon jetzt bewerben:',oGo:'Aufträge ansehen',aProf:'Ihre Profilnummer',aNo:'Noch kein Profil?',aNoL:'Einmal anlegen, dann überall bewerben',eProf:'Die Nummer beginnt mit P- und hat danach 6 Zeichen.',aLev:'Dieser Auftrag ist nur für Profis offen.',
kinds:{portrait:'Porträt',paar:'Paar',familie:'Familie',event:'Hochzeit oder Event',business:'Business',produkt:'Produkt oder Essen',auto:'Auto',sonstiges:'Etwas anderes'},
ask:{portrait:'ein Porträt',paar:'Paarfotos',familie:'Familienfotos',event:'Fotos von einem Event',business:'Businessfotos',produkt:'Produktfotos',auto:'Autofotos',sonstiges:'etwas anderes'},
all:'Alle',cities:'Alle Städte',cityL:'Stadt',kindL:'Motiv',dateL:'Termin',budL:'Budget',flex:'flexibel',free:'Freies Shooting (TFP)',offers:'Angebote erwünscht',taken:'Vergeben',demo:'Beispielauftrag',close:'Schließen',
e0h:'Noch ist kein Auftrag offen',e0p:'Geben Sie den ersten auf. Er erscheint hier, sobald ORYX ihn gelesen hat.',e1h:'Für diese Auswahl ist gerade nichts offen',e1p:'Zeigen Sie alle Aufträge oder geben Sie selbst einen auf.',eAll:'Alle zeigen',ePost:'Auftrag aufgeben',eLoad:'Die Aufträge konnten nicht geladen werden',eLoadP:'Laden Sie die Seite neu. Einen Auftrag aufgeben können Sie trotzdem.',
aH:'Für diesen Auftrag bewerben',aName:'Ihr Name',aMail:'E-Mail',aCity:'Ihre Stadt',aPort:'Portfolio oder Instagram',aPrice:'Ihr Preis in Euro',aPriceH:'Davon gehen nach dem Shooting 15 % an ORYX: {f} €. Ihnen bleiben {n} €.',aMsg:'Warum passen Sie zu diesem Auftrag? Optional',aOk:'Ich bin mindestens 18 Jahre alt. Werde ich ausgewählt, zahle ich nach dem Shooting 15 % des vereinbarten Honorars an ORYX. ORYX darf meine Angaben an die auftraggebende Person weitergeben.',aOkF:'Ich bin mindestens 18 Jahre alt. ORYX darf meine Angaben an die auftraggebende Person weitergeben.',aSend:'Bewerbung senden',aTaken:'Dieser Auftrag ist schon vergeben.',
eOk:'Ohne diese Zustimmung können wir nicht vermitteln.',
pDh:'Ihr Auftrag ist bei ORYX',pDp:'Wir lesen ihn und melden uns per E-Mail, bevor er auf der Seite erscheint. Ihre Nummer:',aDh:'Ihre Bewerbung ist bei ORYX',aDp:'Wir melden uns per E-Mail, sobald entschieden ist. Ihre Nummer:',again:'Noch einen Auftrag aufgeben',tEx:'Ihr Titel',
faq:[['Was kostet ein Auftrag?','Das Aufgeben ist kostenlos. Das Honorar vereinbaren Sie direkt mit der Person, die fotografiert. ORYX bekommt davon 15 %, und zwar von der fotografierenden Seite.'],['Welche Aufträge nimmt ORYX an?','Es muss einen echten Auftrag mit klarem Motiv, Ort und Zweck geben. Private Personen und Firmen sind willkommen. Aktaufnahmen, Bilder von Kindern ohne Einwilligung der Eltern und alles Rechtswidrige lehnen wir ab.'],['Was heißt TFP?','TFP steht für „Time for Prints“. Niemand zahlt ein Honorar. Beide Seiten bringen Zeit mit und dürfen die fertigen Bilder nutzen. Dafür nimmt ORYX keine Provision.'],['Wer sieht meine Kontaktdaten?','Auf der Seite stehen nur Motiv, Stadt, Termin, Budget und Beschreibung. Ihren Kontakt bekommt erst die Person, die Sie auswählen.'],['Fotografiert ORYX auch selbst?','Ja. Schreiben Sie in die Beschreibung, dass Sie ORYX möchten, dann melden wir uns direkt bei Ihnen.']]},
en:{pApp:'Back to the job',pp:'This is free. ORYX reads every request and tells you whether we accept it. Only then does it appear on the page, without your name and contact details.',ch:'How we choose',qalt:'I take photos and look for jobs',w2a:'You create your profile once. ORYX checks it against clear criteria.',w2x:'You apply with your price for jobs that fit you.',w2d:'Create a profile',fWho:'Who is the job for?',wP:'Private',wF:'Company',fFirm:'Company name, not shown on the page',fLev:'Who may apply?',lA:'Talents and professionals',lP:'Professionals only',oh:'Show what you can do',op:'Whether you are just starting or make a living from it: here you get jobs that match your skills. That is why ORYX checks every profile before a job is given.',oLev:'Where are you now?',oT:'Talent',oP:'Professional',oKinds:'What do you photograph?',oPort:'Portfolio or Instagram',oCam:'Your camera',oJobs:'Finished jobs so far',j0:'None yet',j1:'1 to 5',j2:'6 to 20',j3:'More than 20',oReg:'Registered as self-employed?',r0:'No',r1:'Planned',r2:'Yes',oText:'What should we know about your work? Optional',oOk:'I am at least 18 years old and show only my own pictures. ORYX may store and check my details, and pass them to the person who posted a job when I apply for it.',oSend:'Send profile for review',
lv:{alle:'Open to talents',profi:'Professionals only'},lvL:'Open to',crit:[['Talent','You have the eye and are building your portfolio.',['Your own camera, which you can use in manual mode','At least 10 of your own pictures to look at'],'Free shoots and every job that is open to talents'],['Professional','You are self-employed and deliver reliably.',['At least 3 finished jobs','A portfolio in the matching field','Registered self-employment, so you can write invoices'],'All jobs']],critG:'This opens up',critN:'If something is still missing, we write and tell you what it is.',eJobs:'Professionals need at least 3 finished jobs. Otherwise choose “Talent”.',eReg:'Professionals need to be registered. Otherwise choose “Talent”.',eKinds:'Please choose at least one field.',oDh:'ORYX has your profile',oDp:'We check it and email you. You can already apply with this profile number:',oGo:'See the jobs',aProf:'Your profile number',aNo:'No profile yet?',aNoL:'Create it once, then apply anywhere',eProf:'The number starts with P- followed by 6 characters.',aLev:'This job is open to professionals only.',
note:'Preview. The forms send nothing here.',h1:'Which picture are you missing?',sub:'Describe what should be photographed. Photographers apply for the job, and ORYX brings you together.',q1:'I need',q2:'in',qgo:'Describe the job',bh:'These pictures are still waiting',bp:'Are you a photographer? Pick a job and apply for it directly.',w1:'You need photos',w1a:'You describe the subject, place and budget. This is free.',w1b:'ORYX reads every job before it appears here. Your name and contact details are never on the page.',w1c:'We send you the applications that fit. You decide who takes the photos.',w1d:'Post a job',w2:'You take photos',w2b:'If you are chosen, you get the contact and arrange the date directly.',w2c:'After the shoot, 15% of your fee goes to ORYX. For free shoots without a fee you pay nothing.',ph:'Describe your shoot',fKind:'What should be photographed?',fTitle:'Job title',phTitle:'Portraits on the beach',fText:'Description',phText:'How many pictures, what mood, what will you use them for?',fCity:'City',fDate:'Date, leave empty if flexible',fBud:'Budget',bPay:'I will pay',bOpen:'Please send me quotes',bTfp:'Free shoot (TFP)',fEur:'Amount in euros',hTfp:'No fee: both sides bring their time and may use the finished pictures.',fName:'Your name',fMail:'Email',fTel:'Phone or WhatsApp, optional',pOk:'I am at least 18 years old. ORYX may publish the job without my contact details and pass my contact to the person I choose.',ds:'Privacy',pSend:'Post the job',prev:'This is how your job will appear on the page:',qh:'Good to know',imp:'Legal notice',
kinds:{portrait:'Portrait',paar:'Couple',familie:'Family',event:'Wedding or event',business:'Business',produkt:'Product or food',auto:'Car',sonstiges:'Something else'},
ask:{portrait:'a portrait',paar:'couple photos',familie:'family photos',event:'photos of an event',business:'business photos',produkt:'product photos',auto:'car photos',sonstiges:'something else'},
all:'All',cities:'All cities',cityL:'City',kindL:'Subject',dateL:'Date',budL:'Budget',flex:'flexible',free:'Free shoot (TFP)',offers:'Quotes welcome',taken:'Taken',demo:'Sample job',close:'Close',
e0h:'No open jobs yet',e0p:'Post the first one. It appears here once ORYX has read it.',e1h:'Nothing open for this selection right now',e1p:'Show all jobs or post one yourself.',eAll:'Show all',ePost:'Post a job',eLoad:'The jobs could not be loaded',eLoadP:'Reload the page. You can still post a job.',
aH:'Apply for this job',aName:'Your name',aMail:'Email',aCity:'Your city',aPort:'Portfolio or Instagram',aPrice:'Your price in euros',aPriceH:'After the shoot, 15% of it goes to ORYX: €{f}. You keep €{n}.',aMsg:'Why are you right for this job? Optional',aOk:'I am at least 18 years old. If I am chosen, I pay ORYX 15% of the agreed fee after the shoot. ORYX may pass my details to the person who posted the job.',aOkF:'I am at least 18 years old. ORYX may pass my details to the person who posted the job.',aSend:'Send application',aTaken:'This job is already taken.',
eOk:'We cannot arrange a shoot without this consent.',
pDh:'ORYX has your job',pDp:'We read it and email you before it appears on the page. Your number:',aDh:'ORYX has your application',aDp:'We email you as soon as there is a decision. Your number:',again:'Post another job',tEx:'Your title',
faq:[['What does a job cost?','Posting is free. You agree the fee directly with the person who takes the photos. ORYX receives 15% of it, paid by the photographer.'],['Which jobs does ORYX accept?','There must be a real job with a clear subject, place and purpose. Private people and companies are welcome. We decline nude shoots, pictures of children without their parents’ consent and anything unlawful.'],['What does TFP mean?','TFP stands for “time for prints”. Nobody pays a fee. Both sides bring their time and may use the finished pictures. ORYX takes no commission on these.'],['Who sees my contact details?','The page shows only subject, city, date, budget and description. Your contact goes only to the person you choose.'],['Does ORYX take photos too?','Yes. Say in the description that you would like ORYX, and we will contact you directly.']]}};
/* plain texts go to the shared language switch, which also fills every data-t in the page */
for(const l in T)ORYX.add({[l]:Object.fromEntries(Object.entries(T[l]).filter(([,v])=>typeof v==='string'))});
let L=ORYX.lang;
const t=k=>T[L][k]??ORYX.t(k);

/* ---------- compositions: format, ground, line, drawing ---------- */
const G='#354024',N='#1C2313',O='#CFAC7F',M='#4A5733',S='#F0DFC1',B='#765628';
const KIND={
portrait:[.8,G,O,'0 0 80 100','<circle cx="42" cy="38" r="13"/><path d="M14 100c0-24 11-37 28-37s28 13 28 37M29 36c2-14 24-16 26 2 1 10 4 12 6 20M29 36c-1 9-3 13-6 19"/>'],
paar:[.8,O,N,'0 0 80 100','<circle cx="31" cy="37" r="10"/><circle cx="51" cy="44" r="9"/><path d="M7 100c0-28 8-43 24-43 8 0 13 4 16 10M31 100c0-24 6-38 20-38 15 0 22 14 22 38"/>'],
familie:[1.5,M,S,'0 0 150 100','<circle cx="42" cy="32" r="9"/><circle cx="104" cy="36" r="8.5"/><circle cx="66" cy="57" r="7"/><circle cx="85" cy="64" r="6"/><path d="M22 100c0-32 6-50 20-50 7 0 11 4 14 11M125 100c0-30-7-47-21-47-7 0-11 4-13 11M50 100c0-18 5-27 16-27 6 0 9 3 11 7M73 100c0-14 3-21 12-21s13 8 13 21"/>'],
event:[1.5,N,O,'0 0 150 100','<path d="M-4 18q26 17 52 2t52 2 54-4"/><circle cx="22" cy="28" r="2.6"/><circle cx="48" cy="24" r="2.6"/><circle cx="74" cy="20" r="2.6"/><circle cx="100" cy="26" r="2.6"/><circle cx="126" cy="26" r="2.6"/><circle cx="63" cy="52" r="7.5"/><circle cx="84" cy="54" r="7"/><path d="M48 100c0-26 4-36 15-36 6 0 9 3 11 7M66 100l10-30c2-6 14-6 16 0l14 30"/>'],
business:[.8,G,S,'0 0 80 100','<circle cx="40" cy="34" r="12"/><path d="M10 100c0-26 10-40 30-40s30 14 30 40M29 62l11 16 11-16M40 78l-4 22M40 78l4 22M10 14h60"/>'],
produkt:[1,O,N,'0 0 100 100','<path d="M0 72h100M36 72V42c0-7 5-7 5-14V18h9v10c0 7 5 7 5 14v30zM36 48h19M62 72c-3 0-5-3-5-7h26c0 4-2 7-5 7zM64 56c0-4 4-4 4-8M72 56c0-4 4-4 4-8"/>'],
auto:[1.6,M,S,'0 0 160 100','<path d="M0 74h22M46 74h66M136 74h24M22 74h-6c-4 0-5-3-5-7 0-9 6-12 18-13l20-3 14-15c2-2 4-3 8-3h30c4 0 7 1 9 4l12 15 18 3c7 1 9 5 9 10 0 6-2 9-6 9h-7M50 51h70M88 33v18"/><circle cx="34" cy="74" r="12"/><circle cx="34" cy="74" r="4"/><circle cx="124" cy="74" r="12"/><circle cx="124" cy="74" r="4"/>'],
sonstiges:[1.5,G,S,'0 0 150 100','<circle cx="104" cy="30" r="10"/><path d="M0 84l38-44 28 32 18-18 32 34M0 92h150"/>']};
const kindOf=k=>KIND[k]?k:'sonstiges';
const frame=(k,taken)=>{const [r,f,l,v,d]=KIND[kindOf(k)];return `<span class="sh-frame" style="--r:${r};--f:${f};--l:${l}"><svg viewBox="${v}" preserveAspectRatio="xMidYMax slice" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg><i class="sh-af"></i>${taken?`<span class="sh-taken">${esc(t('taken'))}</span>`:''}</span>`};

const eur=n=>new Intl.NumberFormat(L==='en'?'en-GB':'de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
const day=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?new Intl.DateTimeFormat(L==='en'?'en-GB':'de-DE',{day:'numeric',month:'long',year:'numeric'}).format(new Date(s+'T12:00')):t('flex');
const money=b=>b===0?t('free'):b>0?eur(b):t('offers');
const facts=o=>`<span class="sh-facts"><b>${esc(money(o.budget))}</b><span>${esc(o.city)}</span><span>${esc(day(o.date))}</span>${o.level==='profi'?`<span>${esc(t('lv').profi)}</span>`:''}</span>`;
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};

const mine=()=>{try{return JSON.parse(localStorage.getItem('oryx-foto')||'null')}catch(e){return null}};
/* ---------- board ---------- */
let drawBoard=()=>{},drawPost=()=>{},drawPhotographer=()=>{};
if($('wall')){
let offers=[],state='load',fk='',fc='';
function drawFilter(){const ks=Object.keys(KIND).filter(k=>offers.some(o=>kindOf(o.kind)===k)),cs=[...new Set(offers.map(o=>o.city))].sort((a,b)=>a.localeCompare(b));
 $('filter').hidden=offers.length<2;
 $('filter').innerHTML=['',...ks].map(k=>`<button type="button" data-k="${k}" aria-pressed="${k===fk}">${esc(k?t('kinds')[k]:t('all'))}</button>`).join('')+(cs.length>1?`<select id="f-city" aria-label="${esc(t('cityL'))}"><option value="">${esc(t('cities'))}</option>${cs.map(c=>`<option ${c===fc?'selected':''}>${esc(c)}</option>`).join('')}</select>`:'')}
function drawWall(){if(state==='load')return;
 const list=offers.filter(o=>(!fk||kindOf(o.kind)===fk)&&(!fc||o.city===fc));
 if(!list.length){const [h,p]=state==='err'?['eLoad','eLoadP']:offers.length?['e1h','e1p']:['e0h','e0p'];
  $('wall').innerHTML=`<li class="sh-empty" style="flex:1 1 100%"><h3>${esc(t(h))}</h3><p>${esc(t(p))}</p><div style="display:flex;flex-wrap:wrap;gap:12px">${offers.length?`<button type="button" class="btn" data-reset>${esc(t('eAll'))}</button>`:''}<a class="btn" href="shooting-anfragen.html">${esc(t('ePost'))}</a></div></li>`;return}
 $('wall').innerHTML=list.map(o=>{const x=o.status==='vergeben';return `<li class="sh-print${x?' taken':''}" style="--r:${KIND[kindOf(o.kind)][0]}"><button type="button" data-open="${esc(o.id)}">${frame(o.kind,x)}<span><h3>${esc(o.title)}</h3>${facts(o)}</span></button></li>`}).join('')}
const drawAsk=()=>{const q=$('q-kind').value||'portrait';$('q-kind').innerHTML=Object.keys(KIND).map(k=>`<option value="${k}" ${k===q?'selected':''}>${esc(t('ask')[k])}</option>`).join('')};
$('filter').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){fk=b.dataset.k;drawFilter();drawWall();$('filter').querySelector('[aria-pressed=true]').focus()}});
$('filter').addEventListener('change',e=>{if(e.target.id==='f-city'){fc=e.target.value;drawWall()}});
$('wall').addEventListener('click',e=>{if(e.target.closest('[data-reset]')){fk=fc='';drawFilter();drawWall();return}const b=e.target.closest('[data-open]');if(b)openOffer(b.dataset.open)});
const file=async f=>{const r=await fetch(f,{cache:'no-cache'});if(!r.ok)throw 0;return (await r.json()).offers||[]};
async function load(){try{const all=LIVE?await db('/rest/v1/jobs?select=id,title,kind,city,date,budget,text,level,status,posted&scope=eq.public').catch(()=>file('offers.json')):await file('shootings-demo.json');
  offers=all.filter(o=>o&&/^S-[A-Z0-9]{4,10}$/.test(o.id)&&(o.status==='vergeben'||(o.status==='offen'&&!(/^\d{4}-/.test(o.date)&&o.date<today())))).sort((a,b)=>(a.status==='vergeben')-(b.status==='vergeben')||String(b.posted).localeCompare(String(a.posted)));state='ok'}
 catch(e){state='err'}
 drawFilter();drawWall();fromHash()}

/* ---------- one job and the application ---------- */
const sheet=$('offer');let cur=null,curRef='';
const field=(id,label,attr='',err=1)=>`<label class="sh-f"><span>${esc(t(label))}</span><input id="${id}" ${attr}>${err?`<span class="sh-e" id="${id}-e" role="alert"></span>`:''}</label>`;
function drawSheet(){const o=cur,x=o.status==='vergeben',tfp=o.budget===0;
 const keep={};sheet.querySelectorAll('input,textarea').forEach(i=>keep[i.id]=i.type==='checkbox'?i.checked:i.value);
 sheet.innerHTML=`<div class="sh-sheet"><button type="button" class="sh-close" id="s-close">${esc(t('close'))}</button>
 <div class="sh-ofr">${frame(o.kind,x)}<div><h2 id="s-title">${esc(o.title)}</h2><dl><dt>${esc(t('budL'))}</dt><dd>${esc(money(o.budget))}</dd><dt>${esc(t('cityL'))}</dt><dd>${esc(o.city)}</dd><dt>${esc(t('dateL'))}</dt><dd>${esc(day(o.date))}</dd><dt>${esc(t('kindL'))}</dt><dd>${esc(t('kinds')[kindOf(o.kind)])}</dd><dt>${esc(t('lvL'))}</dt><dd>${esc(t(o.level==='profi'?'lP':'lA'))}</dd></dl><p dir="auto">${esc(o.text)}</p>${LIVE?'':`<p class="sh-demo">${esc(t('demo'))}</p>`}</div></div>
 ${x?`<p>${esc(t('aTaken'))}</p>`:curRef?`<div class="sh-done" id="a-done" tabindex="-1">${doneHTML('aDh','aDp',curRef)}</div>`:`<form class="sh-form" id="apply" novalidate><h2>${esc(t('aH'))}</h2>${o.level==='profi'?`<p>${esc(t('aLev'))}</p>`:''}
 <div class="sh-row">${field('a-name','aName','maxlength="80" autocomplete="name"')}${field('a-mail','aMail','type="email" maxlength="120" autocomplete="email"')}</div>
 <div class="sh-row">${field('a-prof','aProf','maxlength="8" dir="ltr" placeholder="P-" autocapitalize="characters" autocomplete="off"')}${tfp?'':field('a-price','aPrice',`inputmode="numeric" maxlength="6" value="${o.budget>0?+o.budget:''}"`)}</div>
 <p class="sh-hint">${esc(t('aNo'))} <a href="fotografen.html?auftrag=${esc(o.id)}" id="a-new">${esc(t('aNoL'))}</a></p>
 ${tfp?'':'<p class="sh-hint" id="a-fee" aria-live="polite"></p>'}
 <label class="sh-f"><span>${esc(t('aMsg'))}</span><textarea id="a-msg" maxlength="600"></textarea></label>
 <label class="sh-check"><input type="checkbox" id="a-ok"><span>${esc(t(tfp?'aOkF':'aOk'))} <a href="datenschutz.html">${esc(t('ds'))}</a></span><span class="sh-e" id="a-ok-e" role="alert"></span></label>
 <label class="sh-hp" aria-hidden="true">x<input type="text" id="a-honey" tabindex="-1" autocomplete="off"></label>
 <p class="sh-fail" id="a-fail" role="alert" hidden></p><div><button class="btn" id="a-send">${esc(t('aSend'))}</button></div></form>`}</div>`;
 for(const [i,v] of Object.entries(keep)){const el=$(i);if(el&&sheet.contains(el))typeof v==='boolean'?el.checked=v:el.value=v}
 $('s-close').onclick=()=>sheet.close();const f=$('apply');if(!f)return;
 const me=mine();if(me)for(const [i,k] of [['a-name','name'],['a-mail','mail'],['a-prof','ref']])if(!$(i).value)$(i).value=String(me[k]||'');
 const fee=()=>{const p=$('a-price');if(!p)return;const n=whole(p)?+p.value:0,c=Math.round(n*FEE)/100,q=v=>new Intl.NumberFormat(L==='en'?'en-GB':'de-DE',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2}).format(v);$('a-fee').textContent=n?t('aPriceH').replace('{f}',q(c)).replace('{n}',q(n-c)):''};
 fee();f.addEventListener('input',fee);f.addEventListener('submit',apply)}
async function apply(e){e.preventDefault();if($('a-honey').value||$('a-send').disabled)return;const o=cur,tfp=o.budget===0;
 const rules=[['a-name','a-name-e',filled,'eReq'],['a-mail','a-mail-e',mailOk,'eMail'],['a-prof','a-prof-e',el=>/^P-[A-Z0-9]{6}$/i.test(el.value.trim()),'eProf']];
 if(!tfp)rules.push(['a-price','a-price-e',whole,'eEur']);rules.push(['a-ok','a-ok-e',el=>el.checked,'eOk']);
 if(!check(rules))return;const me=mine(),v=i=>$(i).value.trim(),r=ref('F');
 const ok=await send($('a-send'),$('a-fail'),'aSend',()=>deliver('FOTOGRAF-BEWERBUNG','FOTOGRAF',{name:v('a-name'),email:v('a-mail')},{Ref:r,Auftrag:o.id,Auftragstitel:o.title,Profil:v('a-prof').toUpperCase(),...(me&&me.ref===v('a-prof').toUpperCase()?me.rows:{}),Preis:tfp?'0':v('a-price'),Nachricht:v('a-msg'),Sprache:L.toUpperCase()}));
 if(ok&&cur===o){curRef=r;sheet.innerHTML='';drawSheet();$('a-done').focus()}}
function openOffer(id){const o=offers.find(x=>x.id===id);if(!o)return;cur=o;curRef='';sheet.innerHTML='';drawSheet();if(!sheet.open){sheet.showModal();if(ORYX.lenis)ORYX.lenis.stop()}sheet.scrollTop=0;history.replaceState(null,'','#'+id)}
sheet.addEventListener('close',()=>{if(ORYX.lenis)ORYX.lenis.start();history.replaceState(null,'',location.pathname+location.search);cur=null});
sheet.addEventListener('mousedown',e=>{if(e.target===sheet){const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right)sheet.close()}});
const fromHash=()=>{const m=location.hash.match(/^#(S-[A-Z0-9]{4,10})$/);if(m&&(!cur||cur.id!==m[1]))openOffer(m[1])};
addEventListener('hashchange',fromHash);

drawBoard=()=>{drawAsk();$('faq').innerHTML=t('faq').map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');drawFilter();drawWall();if(cur)drawSheet()};
load();
cloth('taswir',()=>{const ch=$('cloth').clientHeight,h=parseFloat(getComputedStyle(document.querySelector('.hero.short .in')).paddingTop)-84;return innerWidth<820?[.5,(72+h/2)/ch,.8,h/ch]:[.73,.42,.44,.6]});
}

/* ---------- post a job ---------- */
if($('post')){
const post=$('post'),q=new URLSearchParams(location.search);let kind=KIND[q.get('motiv')]?q.get('motiv'):'portrait',lastRef='';
const bud=()=>post.elements.bud.value;
const draft=()=>({kind,level:post.elements.level.value,title:$('p-title').value.trim()||t('tEx'),city:$('p-city').value.trim()||'Rostock',date:$('p-date').value,budget:bud()==='tfp'?0:bud()==='open'?null:whole($('p-eur'))?+$('p-eur').value:150});
function drawCard(){const o=draft();$('card').innerHTML=`${frame(o.kind)}<h3>${esc(o.title)}</h3>${facts(o)}`;$('eur').hidden=bud()!=='pay';$('firm').hidden=post.elements.who.value!=='firma';$('tfp-h').hidden=bud()!=='tfp'}
function drawKinds(){$('p-kinds').innerHTML=Object.keys(KIND).map(k=>`<label><input type="radio" name="kind" value="${k}" id="k-${k}" ${k===kind?'checked':''}><span>${esc(t('kinds')[k])}</span></label>`).join('');}
post.addEventListener('input',()=>{kind=post.elements.kind.value;drawCard()});
function showForm(){post.hidden=false;$('prev').hidden=false;$('p-done').hidden=true;lastRef=''}
function showDone(){$('p-done').innerHTML=doneHTML('pDh','pDp',lastRef)+`<button type="button" class="btn" id="p-again">${esc(t('again'))}</button>`;$('p-again').onclick=()=>{showForm();$('p-title').focus()}}
post.addEventListener('submit',async e=>{e.preventDefault();if(post.elements._honey.value||$('p-send').disabled)return;
 const co=post.elements.who.value==='firma';
 if(!check([['p-firm','e-firm',el=>!co||filled(el),'eReq'],['p-title','e-title',filled,'eReq'],['p-text','e-text',filled,'eReq'],['p-city','e-city',filled,'eReq'],['p-date','e-date',el=>!el.value||el.value>=today(),'eDate'],['p-eur','e-eur',el=>bud()!=='pay'||whole(el),'eEur'],['p-name','e-name',filled,'eReq'],['p-mail','e-mail',mailOk,'eMail'],['p-ok','e-ok',el=>el.checked,'eOk']]))return;
 const o=draft(),r=ref('S');
 const ok=await send($('p-send'),$('p-fail'),'pSend',()=>deliver('SHOOTING-ANFRAGE','SHOOTING',{name:$('p-name').value.trim(),email:$('p-mail').value.trim(),phone:$('p-tel').value.trim(),company:co?$('p-firm').value.trim():''},{Ref:r,Titel:o.title,Art:kind,Stadt:o.city,Datum:o.date||'flexibel',Budget:o.budget===null?'offen':String(o.budget),Level:o.level,Auftraggeber:co?'firma':'privat',Firma:co?$('p-firm').value.trim():'',Beschreibung:$('p-text').value.trim(),Telefon:$('p-tel').value.trim(),Sprache:L.toUpperCase()}));
 if(!ok)return;lastRef=r;post.reset();kind='portrait';$('k-portrait').checked=true;drawCard();post.hidden=true;$('prev').hidden=true;showDone();$('p-done').hidden=false;$('p-done').focus()});
$('p-city').value=(q.get('stadt')||'').trim().slice(0,40);$('p-date').min=today();
drawPost=()=>{drawKinds();drawCard();if(lastRef)showDone()};
cloth('taswir',top);
}

/* ---------- photographer profile: once, then the number is enough ---------- */
if($('prof')){
const prof=$('prof'),job=(location.search.match(/[?&]auftrag=(S-[A-Z0-9]{4,10})(&|$)/)||[])[1];let profRef='';
const picked=()=>[...$('o-kinds').querySelectorAll('input:checked')].map(i=>i.value);
function drawProf(){const on=picked();
 $('crit').innerHTML=t('crit').map(([h,p,l,g])=>`<div><h3>${esc(h)}</h3><p>${esc(p)}</p><ul class="dots">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p><b>${esc(t('critG'))}:</b> ${esc(g)}</p></div>`).join('')+`<p>${esc(t('critN'))}</p>`;
 $('o-kinds').innerHTML=Object.keys(KIND).map(k=>`<label><input type="checkbox" value="${k}" id="ok-${k}" ${on.includes(k)?'checked':''}><span>${esc(t('kinds')[k])}</span></label>`).join('');
 if(profRef)$('o-done').innerHTML=doneHTML('oDh','oDp',profRef)+`<a class="btn" href="shootings.html${job?'#'+job:'#auftraege'}">${esc(t(job?'pApp':'oGo'))}</a>`}
prof.addEventListener('change',e=>{if(e.target.name==='level')for(const i of ['o-jobs','o-reg']){$(i).removeAttribute('aria-invalid');$(i+'-e').textContent=''}if(e.target.closest('#o-kinds'))$('o-kinds-e').textContent=''});
prof.addEventListener('submit',async e=>{e.preventDefault();if($('o-honey').value||$('o-send').disabled)return;const pro=prof.elements.level.value==='profi',ks=picked(),v=i=>$(i).value.trim();
 $('o-kinds-e').textContent=ks.length?'':t('eKinds');
 const ok1=check([['o-name','o-name-e',filled,'eReq'],['o-mail','o-mail-e',mailOk,'eMail'],['o-city','o-city-e',filled,'eReq'],['o-port','o-port-e',el=>el.value.trim().length>3,'eReq'],['o-cam','o-cam-e',filled,'eReq'],['o-jobs','o-jobs-e',el=>!pro||el.value!=='0','eJobs'],['o-reg','o-reg-e',el=>!pro||el.value==='ja','eReg'],['o-ok','o-ok-e',el=>el.checked,'eOk']]);
 if(!ok1)return;if(!ks.length){$('ok-portrait').focus();return}
 const r=ref('P'),who={name:v('o-name'),email:v('o-mail'),phone:v('o-tel')};
 /* repeated in every application: HubSpot keeps only the last message of a contact */
 const rows={Stufe:pro?'profi':'talent',Stadt:v('o-city'),Bereiche:ks.join(', '),Portfolio:v('o-port'),Kamera:v('o-cam'),Auftraege:$('o-jobs').value,Angemeldet:$('o-reg').value};
 if(!await send($('o-send'),$('o-fail'),'oSend',()=>deliver('FOTOGRAF-PROFIL','PROFIL',who,{Ref:r,...rows,Text:v('o-text'),Telefon:who.phone,Sprache:L.toUpperCase()})))return;
 profRef=r;try{localStorage.setItem('oryx-foto',JSON.stringify({ref:r,name:who.name,mail:who.email,rows}))}catch(e){}
 prof.reset();drawProf();prof.hidden=true;$('o-done').hidden=false;$('o-done').focus()});
drawPhotographer=drawProf;
cloth('taswir',top);
}

ORYX.shoot={FEE,KIND,kindOf,frame,facts,money,day,today,t};
document.addEventListener('oryx:lang',()=>{L=ORYX.lang;drawBoard();drawPost();drawPhotographer()});
}
