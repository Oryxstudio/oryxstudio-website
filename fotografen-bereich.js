/* Closed area for photographers accepted by ORYX: invitation, login, contract, jobs.
   What someone may see is decided by the database (db/schema.sql), not by this file. */
{
const {LIVE,db,esc,mailOk,ref,deliver,check,send,whole,cloth,top}=ORYX.req,{FEE,KIND,kindOf,frame,facts,money,day,today,t}=ORYX.shoot;
const $=i=>document.getElementById(i),area=$('area'),sheet=$('z-job');
ORYX.add({de:{
hLogin:'Anmelden',pLogin:'Hier arbeiten die Fotografinnen und Fotografen, die ORYX aufgenommen hat.',zMail:'E-Mail',zPass:'Passwort',zShow:'Zeigen',zHide:'Verbergen',goLogin:'Anmelden',
newH:'Noch nicht dabei?',newP:'Legen Sie zuerst ein Profil an. ORYX prüft es und schickt Ihnen nach der Aufnahme einen persönlichen Link.',newL:'Profil anlegen',lostH:'Passwort vergessen?',lostP:'Schreiben Sie uns von Ihrer hinterlegten Adresse. Sie bekommen einen neuen Link.',
hJoin:'Willkommen bei ORYX',pJoin:'Ihr Profil ist angenommen. Legen Sie ein Passwort fest, danach lesen Sie den Vertrag.',setPass:'Ihr Passwort, mindestens 10 Zeichen',goJoin:'Zugang öffnen',haveAcc:'Ich habe schon einen Zugang',
eLogin:'E-Mail oder Passwort stimmen nicht.',eMany:'Zu viele Versuche. Bitte warten Sie ein paar Minuten.',ePass:'Bitte mindestens 10 Zeichen.',eWeak:'Dieses Passwort ist zu leicht zu erraten. Bitte wählen Sie ein anderes.',eCode:'Dieser Link ist abgelaufen oder wurde schon benutzt. Melden Sie sich an oder fordern Sie einen neuen Link an unter',
hNone:'Kein Zugang',pNone:'Für dieses Konto ist der Bereich nicht geöffnet. Fragen beantworten wir unter',out:'Abmelden',
hSign:'Ihr Vertrag',pSign:'Lesen Sie ihn in Ruhe. Mit Ihrer Bestätigung öffnen sich die Aufträge.',hWait:'Willkommen, {n}',pWait:'Ihr Vertrag wird gerade vorbereitet. Wir schreiben Ihnen, sobald er hier zum Lesen bereitliegt.',cVer:'Fassung',cGer:'',
sName:'Vor- und Nachname',sAddr:'Straße, Hausnummer, PLZ und Ort',sOk:'Ich habe den Vertrag gelesen und stimme ihm zu.',eAddr:'Bitte die vollständige Anschrift eintragen.',eSign:'Ohne Ihre Zustimmung kommt der Vertrag nicht zustande.',goSign:'Vertrag verbindlich bestätigen',
hHome:'Hallo, {n}',pHome:'Diese Aufträge passen zu Ihrer Stufe. Bewerben Sie sich direkt mit Ihrem Preis.',jobsH:'Offene Aufträge',jobs0:'Gerade ist nichts offen. Neue Aufträge erscheinen hier, sobald ORYX sie geprüft hat.',priv:'Nur in diesem Bereich',done:'Beworben',
appH:'Ihre Bewerbungen',app0:'Sie haben sich noch nicht beworben.',st_neu:'Wird geprüft',st_gewaehlt:'Sie wurden ausgewählt',st_abgelehnt:'Anderweitig vergeben',
conH:'Ihr Vertrag',conP:'Bestätigt von {n} am {d}, Fassung {v}.',conL:'Vertrag lesen',conPrint:'Drucken oder als PDF sichern',newVer:'Es gibt eine neue Fassung. Sie gilt für Sie erst, wenn Sie zustimmen. Bis dahin bleibt Ihre bisherige Fassung gültig.',
goApply:'Bewerbung senden',okApply:'Ihre Bewerbung ist bei ORYX. Wir melden uns per E-Mail, sobald entschieden ist.',eTwice:'Auf diesen Auftrag haben Sie sich schon beworben.',eClosed:'Dieser Auftrag ist inzwischen vergeben.',
loadE:'Der Bereich konnte nicht geladen werden.',retry:'Noch einmal versuchen',demoN:'Vorschau mit Beispieldaten. Jede E-Mail und jedes Passwort öffnen den Bereich.',demoJ:'Einladung ansehen'},
en:{
hLogin:'Log in',pLogin:'This is where the photographers accepted by ORYX work.',zMail:'Email',zPass:'Password',zShow:'Show',zHide:'Hide',goLogin:'Log in',
newH:'Not a member yet?',newP:'Create a profile first. ORYX checks it and sends you a personal link once you are accepted.',newL:'Create a profile',lostH:'Forgot your password?',lostP:'Write to us from the address in your profile. You will receive a new link.',
hJoin:'Welcome to ORYX',pJoin:'Your profile is accepted. Choose a password, then read the contract.',setPass:'Your password, at least 10 characters',goJoin:'Open my access',haveAcc:'I already have access',
eLogin:'Email or password is not correct.',eMany:'Too many attempts. Please wait a few minutes.',ePass:'Please use at least 10 characters.',eWeak:'This password is too easy to guess. Please choose another one.',eCode:'This link has expired or was already used. Log in, or ask for a new link at',
hNone:'No access',pNone:'This area is not open for this account. Questions? Write to',out:'Log out',
hSign:'Your contract',pSign:'Take your time to read it. The jobs open once you confirm.',hWait:'Welcome, {n}',pWait:'Your contract is being prepared. We will email you as soon as you can read it here.',cVer:'Version',cGer:'The contract is in German. The German text is the binding one.',
sName:'First and last name',sAddr:'Street, number, postcode and city',sOk:'I have read the contract and agree to it.',eAddr:'Please enter your full address.',eSign:'There is no contract without your consent.',goSign:'Confirm the contract',
hHome:'Hello, {n}',pHome:'These jobs match your level. Apply directly with your price.',jobsH:'Open jobs',jobs0:'Nothing is open right now. New jobs appear here once ORYX has checked them.',priv:'Only in this area',done:'Applied',
appH:'Your applications',app0:'You have not applied yet.',st_neu:'Under review',st_gewaehlt:'You were chosen',st_abgelehnt:'Given to someone else',
conH:'Your contract',conP:'Confirmed by {n} on {d}, version {v}.',conL:'Read the contract',conPrint:'Print or save as PDF',newVer:'There is a new version. It applies to you only if you agree. Until then your current version stays valid.',
goApply:'Send application',okApply:'ORYX has your application. We email you as soon as there is a decision.',eTwice:'You have already applied for this job.',eClosed:'This job has been given away in the meantime.',
loadE:'The area could not be loaded.',retry:'Try again',demoN:'Preview with sample data. Any email and password open the area.',demoJ:'See the invitation'}});
const INBOX='<a href="mailto:hallo@oryxstudio.de">hallo@oryxstudio.de</a>';
const fill=(k,o)=>esc(t(k)).replace(/\{(\w)\}/g,(_,x)=>esc(o[x])),first=n=>n.trim().split(/\s+/)[0];

/* ---------- account ---------- */
const store={get(){try{return JSON.parse(localStorage.getItem('oryx-login')||'null')}catch(e){return null}},set(v){try{v?localStorage.setItem('oryx-login',JSON.stringify(v)):localStorage.removeItem('oryx-login')}catch(e){}}};
let ses=store.get();
const keep=j=>{ses={a:j.access_token,r:j.refresh_token,x:Date.now()+j.expires_in*1000};store.set(ses)};
const forget=()=>{ses=null;store.set(null)};
let renewing=null;
const token=async()=>{if(ses.x-Date.now()<60000){renewing=renewing||db('/auth/v1/token?grant_type=refresh_token',{refresh_token:ses.r}).then(keep).finally(()=>renewing=null);await renewing}return ses.a};
const real={
 login:async(email,password)=>keep(await db('/auth/v1/token?grant_type=password',{email,password})),
 async join(r,code,password){const {email}=await db('/functions/v1/join',{ref:r,code,password});await this.login(email,password)},
 async load(){const k=await token(),q=p=>db('/rest/v1/'+p,null,k),[me]=await q('photographers?select=ref,name,email,level,city,contract_version,signed_at,signed_name');
  if(!me)return {};const [contracts,jobs,apps]=await Promise.all([q('contracts?select=version,body&order=created_at.desc'),q('jobs?select=id,title,kind,city,date,budget,text,level,status,scope,posted&status=eq.offen&order=posted.desc'),q('applications?select=ref,job,price,status,created_at&order=created_at.desc')]);
  return {me,contracts,jobs,apps}},
 sign:async(v,n,a)=>db('/rest/v1/rpc/sign_contract',{p_version:v,p_name:n,p_address:a},await token()),
 apply:async(r,j,p,m)=>db('/rest/v1/rpc/apply_job',{p_ref:r,p_job:j,p_price:p,p_message:m},await token()),
 async out(){const a=ses&&ses.a;forget();if(a)await db('/auth/v1/logout',{},a).catch(()=>{})}};
/* preview: same steps, nothing leaves the browser */
const demo=(()=>{const me={ref:'P-DEMO22',name:'Lena Beispiel',email:'lena@beispiel.de',level:'talent',city:'Rostock',contract_version:null,signed_at:null,signed_name:null},apps=[];const w=()=>new Promise(r=>setTimeout(r,350));
 return {async login(){await w();ses={}},async join(){await w();ses={}},
 async load(){const o=(await(await fetch('shootings-demo.json')).json()).offers;return {me:{...me},apps:[...apps],jobs:o.filter(x=>x.status==='offen').map((x,i)=>({...x,scope:i===1?'members':'public'})),
  contracts:[{version:'Beispiel',body:[['Beispieltext',['An dieser Stelle steht der Vertrag zwischen ORYX und der Fotografin oder dem Fotografen. Den echten Text sehen nur aufgenommene Personen nach der Anmeldung.']],['§ 4 Provision',['Für jeden vermittelten und durchgeführten Auftrag erhält ORYX 15 % des vereinbarten Honorars. Bei freien Shootings ohne Honorar fällt nichts an.']]]}]}},
 async sign(v,n){await w();Object.assign(me,{contract_version:v,signed_at:new Date().toISOString(),signed_name:n})},
 async apply(r,j,p){await w();apps.unshift({ref:r,job:j,price:p,status:'neu',created_at:new Date().toISOString()})},async out(){ses=null;me.signed_at=me.contract_version=null;apps.length=0}}})();
const api=LIVE?real:demo;

/* ---------- views ---------- */
let view='login',data=null,invite=null,cur=null,sent=false,fresh=false;
const field=(id,label,attr='',val='')=>`<label class="sh-f"><span>${esc(t(label))}</span><input id="${id}" ${attr} value="${esc(val)}"><span class="sh-e" id="${id}-e" role="alert"></span></label>`;
const pass=(label,auto)=>`<div class="sh-pw">${field('z-pass',label,`type="password" maxlength="72" autocomplete="${auto}"`)}<button type="button" class="link" id="z-eye">${esc(t('zShow'))}</button></div>`;
const head=(h,p,o={})=>{$('z-h').innerHTML=fill(h,o);$('z-lead').innerHTML=typeof p==='string'&&p?p:''};
const text=c=>`<div class="sh-doc">${c.body.map(([h,ps])=>`<h3>${esc(h)}</h3>${ps.length>1?`<ol>${ps.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>`:`<p>${esc(ps[0]||'')}</p>`}`).join('')}</div>`;
const outBtn=()=>`<button type="button" class="link" data-out>${esc(t('out'))}</button>`;
const signForm=(c,old)=>`<section class="sh-paper"><div class="wrap">${old?`<p class="sh-new">${esc(t('newVer'))}</p>`:''}<p class="sh-ver">${esc(t('cVer'))} ${esc(c.version)}${t('cGer')?'. '+esc(t('cGer')):''}</p>${text(c)}</div></section>
<section class="sh-prof"><div class="wrap sh-one"><form class="sh-form" id="z-sign" novalidate><div class="sh-row">${field('z-name','sName','maxlength="120" autocomplete="name"',data.me.name)}${field('z-addr','sAddr','maxlength="300" autocomplete="street-address"')}</div>
<label class="sh-check"><input type="checkbox" id="z-ok"><span>${esc(t('sOk'))}</span><span class="sh-e" id="z-ok-e" role="alert"></span></label><p class="sh-fail" role="alert" hidden></p><div class="sh-acts"><button class="btn">${esc(t('goSign'))}</button>${old?'':outBtn()}</div></form></div></section>`;
const newest=()=>data.contracts[0],signed=()=>data.me.signed_at&&data.contracts.find(c=>c.version===data.me.contract_version);
const V={
 login(){head('hLogin',esc(t('pLogin')));area.innerHTML=`<section class="sh-prof"><div class="wrap"><div class="sh-side"><div><h2>${esc(t('newH'))}</h2><p>${esc(t('newP'))}</p><a class="link" href="fotografen.html">${esc(t('newL'))}</a></div><div><h2>${esc(t('lostH'))}</h2><p>${esc(t('lostP'))} ${INBOX}</p></div></div>
 <form class="sh-form" id="z-login" novalidate>${field('z-mail','zMail','type="email" maxlength="120" autocomplete="username"')}${pass('zPass','current-password')}<p class="sh-fail" role="alert" hidden></p><div><button class="btn">${esc(t('goLogin'))}</button></div></form></div></section>`},
 join(){head('hJoin',esc(t('pJoin')));area.innerHTML=`<section class="sh-prof"><div class="wrap sh-one"><form class="sh-form" id="z-join" novalidate><input type="text" autocomplete="username" value="${esc(invite[0])}" hidden>${pass('setPass','new-password')}<p class="sh-fail" role="alert" hidden></p><div class="sh-acts"><button class="btn">${esc(t('goJoin'))}</button><button type="button" class="link" data-login>${esc(t('haveAcc'))}</button></div></form></div></section>`},
 load(){head('hLogin','');area.innerHTML='<section class="sh-prof sh-load" aria-busy="true"></section>'},
 error(){head('hLogin','');area.innerHTML=`<section class="sh-prof"><div class="wrap sh-one"><p class="sh-fail" role="alert">${esc(t('loadE'))}</p><div class="sh-acts"><button type="button" class="btn" data-retry>${esc(t('retry'))}</button>${outBtn()}</div></div></section>`},
 none(){head('hNone',`${esc(t('pNone'))} ${INBOX}`);area.innerHTML=`<section class="sh-prof"><div class="wrap sh-one"><div>${outBtn()}</div></div></section>`},
 wait(){head('hWait',esc(t('pWait')),{n:first(data.me.name)});area.innerHTML=`<section class="sh-prof"><div class="wrap sh-one"><div>${outBtn()}</div></div></section>`},
 sign(){head('hSign',esc(t('pSign')));area.innerHTML=signForm(newest())},
 home(){const s=signed(),d=new Intl.DateTimeFormat(ORYX.lang==='en'?'en-GB':'de-DE',{dateStyle:'long'}).format(new Date(data.me.signed_at));head('hHome',esc(t('pHome')),{n:first(data.me.name)});
  const jobs=open(),done=new Set(data.apps.map(a=>a.job)),name=a=>{const j=data.jobs.find(x=>x.id===a.job);return j?j.title:a.job};
  area.innerHTML=`<section class="sh-board"><div class="wrap"><div class="sh-bh"><h2>${esc(t('jobsH'))}</h2>${outBtn()}</div>
  ${jobs.length?`<ul class="sh-wall">${jobs.map(o=>`<li class="sh-print" style="--r:${KIND[kindOf(o.kind)][0]}"><button type="button" data-job="${esc(o.id)}">${frame(o.kind)}<span><h3>${esc(o.title)}</h3>${facts(o)}${o.scope==='members'||done.has(o.id)?`<span class="sh-tag">${[o.scope==='members'?t('priv'):'',done.has(o.id)?t('done'):''].filter(Boolean).map(x=>`<b>${esc(x)}</b>`).join('')}</span>`:''}</span></button></li>`).join('')}</ul>`:`<p class="sh-nil">${esc(t('jobs0'))}</p>`}</div></section>
  <section class="sh-prof"><div class="wrap"><div><h2>${esc(t('appH'))}</h2>${data.apps.length?`<ul class="sh-apps">${data.apps.map(a=>`<li><b>${esc(name(a))}</b><span>${esc(money(a.price))}</span><span>${esc(t('st_'+a.status))}</span></li>`).join('')}</ul>`:`<p class="sh-nil">${esc(t('app0'))}</p>`}</div>
  <div><h2>${esc(t('conH'))}</h2><p class="sh-nil">${fill('conP',{n:data.me.signed_name,d,v:data.me.contract_version})}</p>${s?`<details class="sh-con"><summary>${esc(t('conL'))}</summary>${text(s)}<button type="button" class="link" data-print>${esc(t('conPrint'))}</button></details>`:''}</div></div></section>${newest()&&newest()!==s?signForm(newest(),true):''}`}};
/* a talent sees only what a talent may take */
const open=()=>data.jobs.filter(o=>!(/^\d{4}-/.test(o.date)&&o.date<today())&&(o.level!=='profi'||data.me.level==='profi'));
function draw(focus){const old={};area.querySelectorAll('input:not([hidden])').forEach(i=>old[i.id]=i.type==='checkbox'?i.checked:i.value);if(focus)for(const k in old)delete old[k];
 V[view]();for(const k in old){const i=$(k);if(i)typeof old[k]==='boolean'?i.checked=old[k]:i.value=old[k]}
 if(!LIVE){$('z-note').hidden=false;$('z-note').innerHTML=esc(t('demoN'))+(view==='login'?` <button type="button" class="link" data-demo>${esc(t('demoJ'))}</button>`:'')}
 if(focus&&fresh){scrollTo(0,0);if(ORYX.lenis)ORYX.lenis.scrollTo(0,{immediate:true});$('z-h').focus({preventScroll:true})}}
async function enter(){view='load';draw();try{data=await api.load();view=!data.me?'none':signed()||data.me.signed_at?'home':newest()?'sign':'wait'}
 catch(e){if([400,401,403].includes(e.status)){forget();view='login'}else view='error'}
 draw(true);fresh=true}
/* runs a step and puts the reason of a failure into words */
async function step(form,label,job,why){const b=form.querySelector('.btn'),f=form.querySelector('.sh-fail');if(b.disabled)return;let e0=null;const ok=await send(b,f,label,()=>job().catch(e=>{e0=e;throw e}));
 if(!ok&&e0){const m=e0.status===429?esc(t('eMany')):why(e0);if(m)f.innerHTML=m}return ok}
document.addEventListener('submit',async e=>{const id=e.target.id,v=i=>$(i).value.trim();if(!/^z-/.test(id))return;e.preventDefault();
 if(id==='z-login'){if(!check([['z-mail','z-mail-e',mailOk,'eMail'],['z-pass','z-pass-e',x=>x.value.length>0,'eReq']]))return;
  if(await step(e.target,'goLogin',()=>api.login(v('z-mail'),$('z-pass').value),x=>x.status===400?esc(t('eLogin')):'')){fresh=true;enter()}}
 if(id==='z-join'){if(!check([['z-pass','z-pass-e',x=>x.value.length>=10,'ePass']]))return;
  if(await step(e.target,'goJoin',()=>api.join(...invite,$('z-pass').value),x=>x.status===403?`${esc(t('eCode'))} ${INBOX}`:x.info.error==='password'?esc(t('eWeak')):'')){invite=null;fresh=true;enter()}}
 if(id==='z-sign'){if(!check([['z-name','z-name-e',x=>x.value.trim().length>2,'eReq'],['z-addr','z-addr-e',x=>x.value.trim().length>7&&/\d/.test(x.value),'eAddr'],['z-ok','z-ok-e',x=>x.checked,'eSign']]))return;
  const c=newest(),n=v('z-name'),m=data.me;
  if(await step(e.target,'goSign',()=>api.sign(c.version,n,v('z-addr')),()=>'')){
   /* the database holds the contract; this only tells ORYX. The address stays out of the mail. */
   deliver('FOTOGRAF-VERTRAG','VERTRAG',{name:m.name,email:m.email},{Ref:ref('V'),Profil:m.ref,Vertrag:c.version,Name:n,Datum:today(),Sprache:ORYX.lang.toUpperCase()}).catch(()=>{});fresh=true;enter()}}
 if(id==='z-apply'){const o=cur,tfp=o.budget===0;if(!check(tfp?[]:[['z-price','z-price-e',whole,'eEur']]))return;const r=ref('F'),p=tfp?0:+v('z-price'),msg=v('z-msg'),m=data.me;
  if(await step(e.target,'goApply',()=>api.apply(r,o.id,p,msg),x=>x.status===409?esc(t('eTwice')):x.info.message==='job closed'?esc(t('eClosed')):'')){
   deliver('FOTOGRAF-BEWERBUNG','FOTOGRAF',{name:m.name,email:m.email},{Ref:r,Auftrag:o.id,Auftragstitel:o.title,Profil:m.ref,Stufe:m.level,Stadt:m.city||'',Preis:String(p),Nachricht:msg,Sprache:ORYX.lang.toUpperCase()}).catch(()=>{});
   data.apps.unshift({ref:r,job:o.id,price:p,status:'neu'});draw();if(cur===o){sent=true;job();$('z-done').focus()}}}});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='z-eye'){const i=$('z-pass'),on=i.type==='password';i.type=on?'text':'password';b.textContent=t(on?'zHide':'zShow')}
 else if('login' in b.dataset){invite=null;view='login';fresh=true;draw(true)}
 else if('demo' in b.dataset){invite=['P-DEMO22','X'];view='join';fresh=true;draw(true)}
 else if('retry' in b.dataset)enter();else if('print' in b.dataset)print();
 else if('out' in b.dataset){b.disabled=true;await api.out();data=null;view='login';fresh=true;draw(true)}
 else if(b.dataset.job){cur=data.jobs.find(o=>o.id===b.dataset.job);sent=false;sheet.innerHTML='';job();sheet.showModal();sheet.scrollTop=0;if(ORYX.lenis)ORYX.lenis.stop()}});

/* ---------- one job ---------- */
function job(){const o=cur,tfp=o.budget===0,a=data.apps.find(x=>x.job===o.id),old=['z-price','z-msg'].map(i=>$(i)&&$(i).value);
 sheet.innerHTML=`<div class="sh-sheet"><button type="button" class="sh-close" id="z-close">${esc(t('close'))}</button><div class="sh-ofr">${frame(o.kind)}<div><h2 id="z-title">${esc(o.title)}</h2><dl><dt>${esc(t('budL'))}</dt><dd>${esc(money(o.budget))}</dd><dt>${esc(t('cityL'))}</dt><dd>${esc(o.city)}</dd><dt>${esc(t('dateL'))}</dt><dd>${esc(day(o.date))}</dd></dl><p dir="auto">${esc(o.text)}</p></div></div>
 ${a?`<div class="sh-done" id="z-done" tabindex="-1"><p>${esc(t(sent?'okApply':'st_'+a.status))}</p></div>`:`<form class="sh-form" id="z-apply" novalidate>${tfp?'':field('z-price','aPrice','inputmode="numeric" maxlength="6"',o.budget>0?o.budget:'')+'<p class="sh-hint" id="z-fee" aria-live="polite"></p>'}
 <label class="sh-f"><span>${esc(t('aMsg'))}</span><textarea id="z-msg" maxlength="600"></textarea></label><p class="sh-fail" role="alert" hidden></p><div><button class="btn">${esc(t('goApply'))}</button></div></form>`}</div>`;
 $('z-close').onclick=()=>sheet.close();if(a)return;['z-price','z-msg'].forEach((i,k)=>{if($(i)&&old[k]!=null)$(i).value=old[k]});
 const fee=()=>{const p=$('z-price');if(!p)return;const n=whole(p)?+p.value:0,c=Math.round(n*FEE)/100,q=v=>new Intl.NumberFormat(ORYX.lang==='en'?'en-GB':'de-DE',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2}).format(v);$('z-fee').textContent=n?t('aPriceH').replace('{f}',q(c)).replace('{n}',q(n-c)):''};
 fee();$('z-apply').addEventListener('input',fee)}
sheet.addEventListener('close',()=>{cur=null;sheet.innerHTML='';if(ORYX.lenis)ORYX.lenis.start()});
document.addEventListener('oryx:lang',()=>{draw();if(cur)job()});

/* the invitation: read once, then out of the address bar and the history */
const m=location.hash.match(/^#(P-[A-Z0-9]{6})\.([A-Z0-9]{20})$/);if(m){invite=[m[1],m[2]];view='join';history.replaceState(null,'',location.pathname+location.search)}
else if(ses&&LIVE)enter();
cloth('taswir',top);
}
