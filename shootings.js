/* The shoot platform: shootings.html (open jobs), shooting-anfragen.html (post a job), fotografen.html (profile).
   Public jobs come from the shoot database (approved by ORYX, never with contact data), or from offers.json when it cannot be reached. Each page starts only the parts it has. */
{
const FEE=15;
const {LIVE,db,esc,mailOk,ref,deliver,check,send,filled,whole,doneHTML,cloth,top,loc,steps,way}=ORYX.req;
const $=i=>document.getElementById(i);

/* all words are in lang/shoot-*.js */
let L=ORYX.lang;
const t=ORYX.t;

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

const eur=n=>new Intl.NumberFormat(loc(),{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
const day=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?new Intl.DateTimeFormat(loc(),{day:'numeric',month:'long',year:'numeric'}).format(new Date(s+'T12:00')):t('flex');
const money=b=>b===0?t('free'):b>0?eur(b):t('offers');
/* countries by ISO code; the browser knows their names in every language */
const LAND='AL AD AT BE BA BG HR CY CZ DK EE FI FR DE GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO SM RS SK SI ES SE CH TR UA GB'.split(' ');
/* Stripe can pay photographers only there (docs.stripe.com/connect/cross-border-payouts); jobs can come from every country in LAND */
const PAY='AT BE BG CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IT LI LT LU LV MT NL NO PL PT RO SE SI SK'.split(' ');
const land=c=>LAND.includes(c)?new Intl.DisplayNames([ORYX.lang],{type:'region'}).of(c):'';
const place=o=>[o.city,land(o.country)].filter(Boolean).join(', ');
const byName=cs=>cs.map(c=>[c,land(c)]).sort((a,b)=>a[1].localeCompare(b[1],ORYX.lang));
const drawLand=()=>document.querySelectorAll('[data-land]').forEach(s=>{const v=s.value;s.innerHTML=`<option value="">${esc(t('pickC'))}</option>`+byName(s.dataset.land==='pay'?PAY:LAND).map(([c,n])=>`<option value="${c}">${esc(n)}</option>`).join('');s.value=v});
drawLand();
const facts=o=>`<span class="sh-facts"><b>${esc(money(o.budget))}</b><span>${esc(place(o))}</span><span>${esc(day(o.date))}</span>${o.level==='profi'?`<span>${esc(t('lv').profi)}</span>`:''}</span>`;
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};

const mine=()=>{try{return JSON.parse(localStorage.getItem('oryx-foto')||'null')}catch(e){return null}};
/* ---------- board ---------- */
let drawBoard=()=>{},drawPost=()=>{},drawPhotographer=()=>{};
if($('wall')){
let offers=[],state='load',fk='',fc='';
function drawFilter(){const ks=Object.keys(KIND).filter(k=>offers.some(o=>kindOf(o.kind)===k)),cs=byName([...new Set(offers.map(o=>o.country))].filter(land));
 $('filter').hidden=offers.length<2;
 $('filter').innerHTML=['',...ks].map(k=>`<button type="button" data-k="${k}" aria-pressed="${k===fk}">${esc(k?t('kinds')[k]:t('all'))}</button>`).join('')+(cs.length>1?`<select id="f-land" aria-label="${esc(t('countryL'))}"><option value="">${esc(t('countries'))}</option>${cs.map(([c,n])=>`<option value="${c}" ${c===fc?'selected':''}>${esc(n)}</option>`).join('')}</select>`:'')}
function drawWall(){if(state==='load')return;
 const list=offers.filter(o=>(!fk||kindOf(o.kind)===fk)&&(!fc||o.country===fc));
 if(!list.length){const [h,p]=state==='err'?['eLoad','eLoadP']:offers.length?['e1h','e1p']:['e0h','e0p'];
  $('wall').innerHTML=`<li class="sh-empty" style="flex:1 1 100%"><h3>${esc(t(h))}</h3><p>${esc(t(p))}</p><div style="display:flex;flex-wrap:wrap;gap:12px">${offers.length?`<button type="button" class="btn" data-reset>${esc(t('eAll'))}</button>`:''}<a class="btn" href="shooting-anfragen.html">${esc(t('ePost'))}</a></div></li>`;return}
 $('wall').innerHTML=list.map(o=>{const x=o.status==='vergeben';return `<li class="sh-print${x?' taken':''}" style="--r:${KIND[kindOf(o.kind)][0]}"><button type="button" data-open="${esc(o.id)}">${frame(o.kind,x)}<span><h3>${esc(o.title)}</h3>${facts(o)}</span></button></li>`}).join('')}
const drawAsk=()=>{const q=$('q-kind').value||'portrait';$('q-kind').innerHTML=Object.keys(KIND).map(k=>`<option value="${k}" ${k===q?'selected':''}>${esc(t('ask')[k])}</option>`).join('')};
$('filter').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){fk=b.dataset.k;drawFilter();drawWall();$('filter').querySelector('[aria-pressed=true]').focus()}});
$('filter').addEventListener('change',e=>{if(e.target.id==='f-land'){fc=e.target.value;drawWall()}});
$('wall').addEventListener('click',e=>{if(e.target.closest('[data-reset]')){fk=fc='';drawFilter();drawWall();return}const b=e.target.closest('[data-open]');if(b)openOffer(b.dataset.open)});
const file=async f=>{const r=await fetch(ORYX.base+f,{cache:'no-cache'});if(!r.ok)throw 0;return (await r.json()).offers||[]};
async function load(){try{const all=LIVE?await db('/rest/v1/jobs?select=id,title,kind,city,country,date,budget,text,level,status,posted&scope=eq.public').catch(()=>file('offers.json')):await file('shootings-demo.json');
  offers=all.filter(o=>o&&/^S-[A-Z0-9]{4,10}$/.test(o.id)&&(o.status==='vergeben'||(o.status==='offen'&&!(/^\d{4}-/.test(o.date)&&o.date<today())))).sort((a,b)=>(a.status==='vergeben')-(b.status==='vergeben')||String(b.posted).localeCompare(String(a.posted)));state='ok'}
 catch(e){state='err'}
 drawFilter();drawWall();fromHash()}

/* ---------- one job and the application ---------- */
const sheet=$('offer');let cur=null,curRef='';
const field=(id,label,attr='',err=1)=>`<label class="sh-f"><span>${esc(t(label))}</span><input id="${id}" ${attr}>${err?`<span class="sh-e" id="${id}-e" role="alert"></span>`:''}</label>`;
function drawSheet(){const o=cur,x=o.status==='vergeben',tfp=o.budget===0;
 const keep={};sheet.querySelectorAll('input,textarea').forEach(i=>keep[i.id]=i.type==='checkbox'?i.checked:i.value);
 sheet.innerHTML=`<div class="sh-sheet"><button type="button" class="sh-close" id="s-close">${esc(t('close'))}</button>
 <div class="sh-ofr">${frame(o.kind,x)}<div><h2 id="s-title">${esc(o.title)}</h2><dl><dt>${esc(t('budL'))}</dt><dd>${esc(money(o.budget))}</dd><dt>${esc(t('cityL'))}</dt><dd>${esc(place(o))}</dd><dt>${esc(t('dateL'))}</dt><dd>${esc(day(o.date))}</dd><dt>${esc(t('kindL'))}</dt><dd>${esc(t('kinds')[kindOf(o.kind)])}</dd><dt>${esc(t('lvL'))}</dt><dd>${esc(t(o.level==='profi'?'lP':'lA'))}</dd></dl><p dir="auto">${esc(o.text)}</p>${LIVE?'':`<p class="sh-demo">${esc(t('demo'))}</p>`}</div></div>
 ${x?`<p>${esc(t('aTaken'))}</p>`:curRef?`<div class="sh-done" id="a-done" tabindex="-1">${doneHTML('aDh','aDp',curRef)}</div>`:`<form class="sh-form" id="apply" novalidate><h2>${esc(t('aH'))}</h2>${o.level==='profi'?`<p>${esc(t('aLev'))}</p>`:''}
 <div class="sh-row">${field('a-name','aName','maxlength="80" autocomplete="name"')}${field('a-mail','aMail','type="email" maxlength="120" autocomplete="email"')}</div>
 <div class="sh-row">${field('a-prof','aProf','maxlength="8" dir="ltr" placeholder="P-" autocapitalize="characters" autocomplete="off"')}${tfp?'':field('a-price','aPrice',`inputmode="numeric" maxlength="6" value="${o.budget>0?+o.budget:''}"`)}</div>
 <p class="sh-hint">${esc(t('aNo'))} <a href="fotografen.html?auftrag=${esc(o.id)}" id="a-new">${esc(t('aNoL'))}</a></p>
 ${tfp?'':'<p class="sh-hint" id="a-fee" aria-live="polite"></p>'}
 <label class="sh-f"><span>${esc(t('aMsg'))}</span><textarea id="a-msg" maxlength="600"></textarea></label>
 <label class="sh-check"><input type="checkbox" id="a-ok"><span>${esc(t(tfp?'aOkF':'aOk'))} <a href="datenschutz.html">${esc(t('ds'))}</a></span><span class="sh-e" id="a-ok-e" role="alert"></span></label>
 <label class="sh-hp" aria-hidden="true">x<input type="text" id="a-honey" tabindex="-1" autocomplete="off"></label>
 <p class="sh-fail" id="a-fail" role="alert" hidden></p><div><button class="btn" id="a-send">${esc(t('aSend'))}</button></div></form>`}<p class="sh-hint"><a href="mailto:hallo@oryxstudio.de?subject=${encodeURIComponent(t('repL')+': '+o.id)}&amp;body=${encodeURIComponent(`https://oryxstudio.de/shootings.html#${o.id}\n\n${t('repR')}: \n\n${t('aName')}: `)}">${esc(t('repL'))}</a></p></div>`;
 for(const [i,v] of Object.entries(keep)){const el=$(i);if(el&&sheet.contains(el))typeof v==='boolean'?el.checked=v:el.value=v}
 $('s-close').onclick=()=>sheet.close();const f=$('apply');if(!f)return;
 const me=mine();if(me)for(const [i,k] of [['a-name','name'],['a-mail','mail'],['a-prof','ref']])if(!$(i).value)$(i).value=String(me[k]||'');
 const fee=()=>{const p=$('a-price');if(!p)return;const n=whole(p)?+p.value:0,c=Math.round(n*FEE)/100,q=v=>new Intl.NumberFormat(loc(),{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2}).format(v);$('a-fee').textContent=n?t('aPriceH').replace('{f}',q(c)).replace('{n}',q(n-c)):''};
 fee();f.addEventListener('input',fee);f.addEventListener('submit',apply)}
async function apply(e){e.preventDefault();if($('a-honey').value||$('a-send').disabled)return;const o=cur,tfp=o.budget===0;
 const rules=[['a-name','a-name-e',filled,'eReq'],['a-mail','a-mail-e',mailOk,'eMail'],['a-prof','a-prof-e',el=>/^P-[A-Z0-9]{6}$/i.test(el.value.trim()),'eProf']];
 if(!tfp)rules.push(['a-price','a-price-e',whole,'eEur']);rules.push(['a-ok','a-ok-e',el=>el.checked,'eOk']);
 if(!check(rules))return;const me=mine(),v=i=>$(i).value.trim(),r=ref('F');
 const ok=await send($('a-send'),$('a-fail'),'aSend',()=>deliver('FOTOGRAF-BEWERBUNG','FOTOGRAF',{name:v('a-name'),email:v('a-mail')},{Ref:r,Auftrag:o.id,Auftragstitel:o.title,Profil:v('a-prof').toUpperCase(),...(me&&me.ref===v('a-prof').toUpperCase()?me.rows:{}),Preis:tfp?'0':v('a-price'),Nachricht:v('a-msg'),Sprache:L.toUpperCase()}));
 if(ok&&cur===o){curRef=r;sheet.innerHTML='';drawSheet();$('a-done').focus();way()}}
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
const draft=()=>({kind,level:post.elements.level.value,title:$('p-title').value.trim()||t('tEx'),city:$('p-city').value.trim()||'Madrid',country:$('p-land').value||($('p-city').value.trim()?'':'ES'),date:$('p-date').value,budget:bud()==='tfp'?0:bud()==='open'?null:whole($('p-eur'))?+$('p-eur').value:150});
function drawCard(){const o=draft();$('card').innerHTML=`${frame(o.kind)}<h3>${esc(o.title)}</h3>${facts(o)}`;$('eur').hidden=bud()!=='pay';$('firm').hidden=post.elements.who.value!=='firma';$('tfp-h').hidden=bud()!=='tfp'}
function drawKinds(){$('p-kinds').innerHTML=Object.keys(KIND).map(k=>`<label><input type="radio" name="kind" value="${k}" id="k-${k}" ${k===kind?'checked':''}><span>${esc(t('kinds')[k])}</span></label>`).join('');}
post.addEventListener('input',()=>{kind=post.elements.kind.value;drawCard()});
const st=steps(post,{key:'shooting',show:i=>$('prev').hidden=i===2,ok:i=>check([
 [['p-title','e-title',filled,'eReq'],['p-text','e-text',filled,'eReq']],
 [['p-city','e-city',filled,'eReq'],['p-land','p-land-e',el=>el.value,'eCountry'],['p-date','e-date',el=>!el.value||el.value>=today(),'eDate'],['p-eur','e-eur',el=>bud()!=='pay'||whole(el),'eEur']],
 [['p-firm','e-firm',el=>post.elements.who.value!=='firma'||filled(el),'eReq'],['p-name','e-name',filled,'eReq'],['p-mail','e-mail',mailOk,'eMail'],['p-ok','e-ok',el=>el.checked,'eOk']]][i])});
const clean=()=>{post.reset();kind='portrait';$('k-portrait').checked=true;st.reset();drawCard()};
st.over.onclick=()=>{clean();st.go(0)};
function showForm(){post.hidden=false;$('prev').hidden=false;$('p-done').hidden=true;lastRef=''}
function showDone(){$('p-done').innerHTML=doneHTML('pDh','pDp',lastRef)+`<button type="button" class="btn" id="p-again">${esc(t('again'))}</button>`;$('p-again').onclick=()=>{showForm();st.go(0)}}
post.addEventListener('submit',async e=>{e.preventDefault();if(post.elements._honey.value||$('p-send').disabled)return;
 if(!st.ready())return;const co=post.elements.who.value==='firma';
 const o=draft(),r=ref('S');
 const ok=await send($('p-send'),$('p-fail'),'pSend',()=>deliver('SHOOTING-ANFRAGE','SHOOTING',{name:$('p-name').value.trim(),email:$('p-mail').value.trim(),phone:$('p-tel').value.trim(),company:co?$('p-firm').value.trim():''},{Ref:r,Titel:o.title,Art:kind,Stadt:o.city,Land:o.country,Datum:o.date||'flexibel',Budget:o.budget===null?'offen':String(o.budget),Level:o.level,Auftraggeber:co?'firma':'privat',Firma:co?$('p-firm').value.trim():'',Beschreibung:$('p-text').value.trim(),Telefon:$('p-tel').value.trim(),Sprache:L.toUpperCase()}));
 if(!ok)return;lastRef=r;clean();post.hidden=true;$('prev').hidden=true;showDone();$('p-done').hidden=false;$('p-done').focus();way()});
$('p-date').min=today();
/* a subject or city chosen on the shoots page wins over the draft */
drawPost=()=>{drawKinds();st.restore();const m=q.get('motiv'),c=(q.get('stadt')||'').trim().slice(0,40);if(KIND[m])$('k-'+m).checked=true;if(c)$('p-city').value=c;if(m||c)history.replaceState(null,'',location.pathname);kind=post.elements.kind.value;drawCard()};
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
const isPro=()=>prof.elements.level.value==='profi';
const st=steps(prof,{key:'profil',ok:i=>{if(i===0)return check([['o-name','o-name-e',filled,'eReq'],['o-mail','o-mail-e',mailOk,'eMail'],['o-city','o-city-e',filled,'eReq'],['o-land','o-land-e',el=>el.value,'eCountry']]);
 if(i===2)return check([['o-ok','o-ok-e',el=>el.checked,'eOk']]);
 const some=picked().length>0;$('o-kinds-e').textContent=some?'':t('eKinds');const good=check([['o-port','o-port-e',el=>el.value.trim().length>3,'eReq'],['o-cam','o-cam-e',filled,'eReq'],['o-jobs','o-jobs-e',el=>!isPro()||el.value!=='0','eJobs'],['o-reg','o-reg-e',el=>!isPro()||el.value==='ja','eReg']]);
 if(!some)$('ok-portrait').focus();return some&&good}});
st.over.onclick=()=>{prof.reset();st.reset();st.go(0)};
/* one profile per person: show the number sent from this device instead of an empty form */
function have(){const me=mine(),on=!!(me&&/^P-[A-Z0-9]{6}$/.test(me.ref))&&!profRef;$('o-have').hidden=!on;prof.hidden=on||!!profRef;if(!on)return;
 $('o-have').innerHTML=`<h3>${esc(t('hvH'))}</h3><p>${esc(t('hvP'))} <code>${esc(me.ref)}</code></p><a class="btn" href="shootings.html${job?'#'+job:'#auftraege'}">${esc(t(job?'pApp':'oGo'))}</a><div class="acts"><button type="button" class="link" data-new>${esc(t('hvNew'))}</button><button type="button" class="link" data-del>${esc(t('hvDel'))}</button></div>`;
 const open=()=>{$('o-have').hidden=true;prof.hidden=false;st.go(st.at)};
 $('o-have').querySelector('[data-new]').onclick=open;$('o-have').querySelector('[data-del]').onclick=()=>{try{localStorage.removeItem('oryx-foto')}catch(e){}open()}}
/* what stays after the 15%: same rounding as in the application */
const calc=()=>{const n=+$('k-in').value,c=Math.round(n*FEE)/100,q=v=>new Intl.NumberFormat(loc(),{style:'currency',currency:'EUR',minimumFractionDigits:v%1?2:0,maximumFractionDigits:2}).format(v);$('k-fee').textContent=q(n);$('k-ox').textContent=q(c);$('k-me').textContent=q(n-c);$('k-in').style.setProperty('--p',(n-50)/14.5+'%');$('k-in').setAttribute('aria-valuetext',q(n))};
$('k-in').addEventListener('input',calc);
prof.addEventListener('change',e=>{if(e.target.name==='level')for(const i of ['o-jobs','o-reg']){$(i).removeAttribute('aria-invalid');$(i+'-e').textContent=''}if(e.target.closest('#o-kinds'))$('o-kinds-e').textContent=''});
prof.addEventListener('submit',async e=>{e.preventDefault();if($('o-honey').value||$('o-send').disabled)return;if(!st.ready())return;const pro=isPro(),ks=picked(),v=i=>$(i).value.trim();
 const r=ref('P'),who={name:v('o-name'),email:v('o-mail'),phone:v('o-tel')};
 /* repeated in every application: HubSpot keeps only the last message of a contact */
 const rows={Stufe:pro?'profi':'talent',Stadt:v('o-city'),Land:v('o-land'),Bereiche:ks.join(', '),Portfolio:v('o-port'),Kamera:v('o-cam'),Auftraege:$('o-jobs').value,Angemeldet:$('o-reg').value};
 if(!await send($('o-send'),$('o-fail'),'oSend',()=>deliver('FOTOGRAF-PROFIL','PROFIL',who,{Ref:r,...rows,Text:v('o-text'),Telefon:who.phone,Sprache:L.toUpperCase()})))return;
 profRef=r;try{localStorage.setItem('oryx-foto',JSON.stringify({ref:r,name:who.name,mail:who.email,rows}))}catch(e){}
 prof.reset();st.reset();drawProf();have();$('o-done').hidden=false;$('o-done').focus();way()});
drawPhotographer=()=>{drawProf();st.restore();have();calc()};
cloth('taswir',top);
}

ORYX.shoot={FEE,KIND,kindOf,frame,facts,place,money,day,today,t};
document.addEventListener('oryx:lang',()=>{L=ORYX.lang;drawLand();drawBoard();drawPost();drawPhotographer()});
}
