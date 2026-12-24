{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],{t,store,save}=ORYX;let L=ORYX.lang;
const W={"ideas": {"de": {"resto": [["Der erste Bissen", "„Das bestellen 8 von 10 Gästen.“", "Nahaufnahme vom Anrichten, Teller zum Tisch, erster Bissen in Zeitlupe."], ["Hinter der Theke", "„So sieht 12 Uhr bei uns aus.“", "Zeitraffer der Küche zur Mittagszeit, Hände, Flammen, fertige Teller."], ["Team stellt sich vor", "„Wer kocht eigentlich Ihr Essen?“", "Jede Person sagt Name und Lieblingsgericht in einem Satz."]], "cafe": [["Latte Art in 10 Sekunden", "„Warten Sie aufs Herz.“", "Von oben gefilmt: Milch, Muster, fertige Tasse, Untertitel mit Preis."], ["Morgenroutine", "„Bevor wir öffnen …“", "Licht an, Kuchen in die Vitrine, Schild umdrehen, erster Gast."], ["Geheimtipp der Woche", "„Das steht nicht auf der Karte.“", "Ein Getränk oder Kuchen, kurz erklärt, mit Abholhinweis."]], "barber": [["Vorher und nachher", "„Wartet auf das Ende.“", "Gleicher Winkel vorher und nachher, schneller Schnitt in der Mitte."], ["Der perfekte Fade", "„So entsteht ein sauberer Übergang.“", "Nahaufnahme der Maschine, drei Stufen, Spiegelmoment am Schluss."], ["Fragen an den Barber", "„Wie oft sollte man nachschneiden?“", "Eine Frage, eine kurze Antwort, Termin-Hinweis im Text."]], "bakery": [["Um 4 Uhr morgens", "„Während Sie schlafen …“", "Teig, Ofen, Dampf, volle Regale bei Öffnung."], ["Frisch aus dem Ofen", "„Hören Sie das Knacken?“", "Brot anschneiden mit Ton, Kruste in Nahaufnahme."], ["Was ist heute fertig?", "„Die Theke um 7:00.“", "Kamerafahrt über die Theke, Namen und Preise als Text."]], "shop": [["Neu im Laden", "„Gerade angekommen.“", "Karton öffnen, drei neue Teile, kurz im Regal zeigen."], ["Drei Looks, ein Teil", "„So kombinieren Sie es.“", "Ein Produkt, drei Kombinationen, schneller Wechsel im Takt."], ["Warum dieser Laden?", "„Hier kaufen Stammkunden seit Jahren.“", "Inhaber erzählt in einem Satz, Bilder vom Laden dazu."]]}, "en": {"resto": [["The first bite", "“8 out of 10 guests order this.”", "Close-up of plating, plate to table, first bite in slow motion."], ["Behind the counter", "“This is noon at our place.”", "Time-lapse of the kitchen at lunch, hands, flames, finished plates."], ["Meet the team", "“Who actually cooks your food?”", "Everyone says their name and favourite dish in one sentence."]], "cafe": [["Latte art in 10 seconds", "“Wait for the heart.”", "Filmed from above: milk, pattern, finished cup, price as subtitle."], ["Morning routine", "“Before we open …”", "Lights on, cake into the display, flip the sign, first guest."], ["Secret tip of the week", "“This is not on the menu.”", "One drink or cake, briefly explained, with a pick-up note."]], "barber": [["Before and after", "“Wait for the end.”", "Same angle before and after, a quick cut in the middle."], ["The perfect fade", "“How a clean fade is made.”", "Close-up of the clipper, three steps, mirror moment at the end."], ["Ask the barber", "“How often should you get a trim?”", "One question, a short answer, booking note in the caption."]], "bakery": [["At 4 in the morning", "“While you are asleep …”", "Dough, oven, steam, full shelves at opening."], ["Fresh from the oven", "“Hear the crackle?”", "Cutting bread with sound, crust in close-up."], ["What is ready today?", "“The counter at 7:00.”", "Camera move over the counter, names and prices as text."]], "shop": [["New in store", "“Just arrived.”", "Open the box, three new items, show them on the shelf."], ["Three looks, one piece", "“How to style it.”", "One product, three combinations, quick cuts on the beat."], ["Why this shop?", "“Regulars have shopped here for years.”", "The owner says one sentence, shots of the shop on top."]]}}, "bio": {"de": [["{type} in {city}", "🕒 {hours}", "{offer}", "📍 Jetzt vorbeikommen ↓"], ["{name} · {type}", "{offer}", "{city} · {hours}", "👇 Route und Reservierung"]], "en": [["{type} in {city}", "🕒 {hours}", "{offer}", "📍 Come by today ↓"], ["{name} · {type}", "{offer}", "{city} · {hours}", "👇 Directions and booking"]]}, "types": {"de": {"resto": "Restaurant", "cafe": "Café", "barber": "Barbershop", "bakery": "Bäckerei", "shop": "Laden"}, "en": {"resto": "Restaurant", "cafe": "Café", "barber": "Barbershop", "bakery": "Bakery", "shop": "Shop"}}, "icons": {}, "words": {"de": ["Neu", "Team", "So entsteht", "Heute frisch", "Ihr Favorit", "Danke", "Hinter den Kulissen", "Angebot", "Bis morgen"], "en": ["New", "Team", "How it is made", "Fresh today", "Your favourite", "Thank you", "Behind the scenes", "Offer", "See you"]}};
/* ---------- feed score ---------- */
const qs=$$('.q');let scoreTxt='';const hand=(msg,score='')=>{try{sessionStorage.setItem('oryx-tool',JSON.stringify({msg,score}))}catch(e){}};
qs.forEach(q=>q.querySelectorAll('.yn button').forEach(b=>b.addEventListener('click',()=>{q.querySelectorAll('.yn button').forEach(x=>x.setAttribute('aria-pressed',x===b));q.dataset.a=b.classList.contains('y')?'y':'n';score()})));
function score(){let s=0,ans=0;const tips=[];
qs.forEach((q,i)=>{if(q.dataset.a)ans++;if(q.dataset.a==='y')s+=+q.dataset.w;if(q.dataset.a==='n')tips.push(t('tip'+(i+1)))});
$('#score').textContent=s;$('#ringfg').style.strokeDashoffset=502.65*(1-s/100);
$('#verdict').innerHTML=ans<qs.length?(ans?t('vPart'):t('v0')):s>=80?t('v3'):s>=50?t('v2'):t('v1');
$('#tips').innerHTML=tips.slice(0,3).map(x=>`<li>${''}${x}</li>`).join('');
scoreTxt=ans?`${s}/100 (${ans}/6)`:''}
$('#scoreCta').addEventListener('click',()=>{if(scoreTxt)hand(t('scoreMsg').replace('%s',scoreTxt),scoreTxt)});

let wtype=store('wtype')||'cafe',ideaOff=0,color='#354024';
const wt=()=>W.types[L]||W.types.de;
function renderTypes(){$('#wtypes').innerHTML=Object.entries(wt()).map(([k,v])=>`<label class="chip"><input type="radio" name="wtype" value="${k}" ${k===wtype?'checked':''}><span>${v}</span></label>`).join('');
$$('#wtypes input').forEach(i=>i.addEventListener('change',()=>{wtype=i.value;save('wtype',wtype);ideaOff=0;renderTools()}))}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function renderIdeas(){const list=(W.ideas[L]||W.ideas.de)[wtype];const o=[0,1,2].map(i=>list[(i+ideaOff)%list.length]);
$('#ideas').innerHTML=o.map((d,i)=>`<li class="idea"><div><h3>${esc(d[0])}</h3><dl><dt>${t('w_hook')}</dt><dd class="hook">${esc(d[1])}</dd><dt>${t('w_plan')}</dt><dd>${esc(d[2])}</dd></dl></div></li>`).join('')}
$('#shuffle').addEventListener('click',()=>{ideaOff++;renderIdeas()});
$('#ideasCta').addEventListener('click',()=>{const list=(W.ideas[L]||W.ideas.de)[wtype];hand(t('w_ideasMsg').replace('%s',[0,1,2].map(i=>list[(i+ideaOff)%list.length][0]).join(', ')))});
function renderBios(){const v=id=>$('#'+id).value.trim();const d={name:v('b-name')||'…',city:v('b-city')||'…',hours:v('b-hours')||'…',offer:v('b-offer')||t('w_offerPh'),type:wt()[wtype],icon:''};
const ini=(d.name[0]||'C').toUpperCase();
$('#bios').innerHTML=(W.bio[L]||W.bio.de).map((tpl,i)=>{const txt=tpl.map(l=>l.replace(/\{(\w+)\}/g,(_,k)=>d[k])).join('\n');const n=[...txt].length;
return `<div class="bio"><div class="top"><div class="av"><i>${esc(ini)}</i></div><b>${esc(d.name)}</b></div><pre>${esc(txt)}</pre><div class="row"><span class="cnt mono ${n>150?'over':''}">${n}/150 ${t('w_chars')}</span><button class="copy" type="button" data-i="${i}"><span>${t('w_copy')}</span></button></div></div>`}).join('');
$$('#bios .copy').forEach(b=>b.addEventListener('click',async()=>{const txt=b.closest('.bio').querySelector('pre').textContent;try{await navigator.clipboard.writeText(txt)}catch(e){const a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}b.querySelector('span').textContent=t('w_copied');setTimeout(()=>b.querySelector('span').textContent=t('w_copy'),1600)}))}
['b-name','b-city','b-hours','b-offer'].forEach(id=>$('#'+id).addEventListener('input',renderBios));
const COLORS=['#354024','#765628','#7D2F22','#23566B','#6B3A5B'];
$('#swatches').innerHTML=COLORS.map(c=>`<button type="button" style="background:${c}" aria-label="${c}" aria-pressed="${c===color}" data-c="${c}"></button>`).join('');
$$('#swatches button').forEach(b=>b.addEventListener('click',()=>{color=b.dataset.c;$$('#swatches button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderFeed()}));
const PAT=['a','b','c','b','a','c','c','b','a'];
function renderFeed(){const h=$('#p-handle').value.trim().replace(/^@/,'')||'ihr.laden';$('#fp').style.setProperty('--c',color);$('#fpH').textContent=h;$('#fpAv').textContent=h[0].toUpperCase();
$('#fpT').textContent=`${wt()[wtype]} · ${$('#b-city').value.trim()||'Rostock'}`;
const words=W.words[L]||W.words.de;$('#fpTiles').innerHTML=PAT.map((p,i)=>`<div class="${p}"><i></i>${esc(words[i])}</div>`).join('')}
$('#p-handle').addEventListener('input',renderFeed);
$('#dl').addEventListener('click',async()=>{const S=1080,G2=6,TW=(S-60-2*G2)/3,TH=TW*1.25,CH=210+3*TH+2*G2+90,c=document.createElement('canvas');c.width=S;c.height=Math.round(CH);const x=c.getContext('2d'),F='El Messiri';
try{await document.fonts.load(`700 40px "${F}"`)}catch(e){}
x.fillStyle='#fff';x.fillRect(0,0,S,c.height);const h=$('#fpH').textContent;
x.fillStyle=color;x.beginPath();x.arc(110,110,62,0,7);x.fill();x.fillStyle='#fff';x.font=`700 56px "El Messiri"`;x.textAlign='center';x.textBaseline='middle';x.fillText(h[0].toUpperCase(),110,114);
x.textAlign='left';x.fillStyle='#1C2313';x.font='700 42px system-ui,sans-serif';x.fillText(h,200,92);x.fillStyle='#737373';x.font='400 32px system-ui,sans-serif';x.fillText($('#fpT').textContent,200,142);
const g=6,tw=(S-60-2*g)/3,th=tw*1.25,words=W.words[L]||W.words.de;
PAT.forEach((p,i)=>{const cx=30+(i%3)*(tw+g),cy=210+Math.floor(i/3)*(th+g);x.fillStyle=p==='a'?color:p==='b'?'#1C2313':'#F0DFC1';x.fillRect(cx,cy,tw,th);
x.fillStyle=p==='a'?'#fff':color;x.save();x.translate(cx+tw-44,cy+24);x.transform(1,0,-.45,1,0,0);x.fillRect(0,0,18,40);x.restore();
x.fillStyle=p==='c'?'#1C2313':'#fff';x.font=`700 44px "${F}"`;x.textAlign='left';const lines=words[i].split(' ');lines.reverse().forEach((w,j)=>x.fillText(w,cx+22,cy+th-26-j*48))});
x.textAlign='center';x.fillStyle='#8C8A85';x.font='400 26px Alexandria,sans-serif';x.fillText('Vorschau · oryxstudio.de',S/2,c.height-34);
const a=document.createElement('a');a.download=`feed-${h}.png`;a.href=c.toDataURL('image/png');a.click()});
function renderTools(){renderTypes();renderIdeas();renderBios();renderFeed()}
/* tabs */
const tabs=$$('[role=tab]');
const selTab=b=>{tabs.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on})};
tabs.forEach((b,i)=>{b.addEventListener('click',()=>selTab(b));b.addEventListener('keydown',e=>{const d=e.key==='ArrowDown'||e.key==='ArrowRight'?1:e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();const n=tabs[(i+d+tabs.length)%tabs.length];selTab(n);n.focus()}})});


score();renderTools();
document.addEventListener('oryx:lang',()=>{L=ORYX.lang;score();renderTools();});
}
