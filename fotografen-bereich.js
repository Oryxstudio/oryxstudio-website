/* Closed area for photographers accepted by ORYX: invitation, login, contract, jobs.
   What someone may see is decided by the database (db/schema.sql), not by this file. */
{
const {LIVE,db,esc,mailOk,ref,deliver,check,send,whole,cloth,top,loc}=ORYX.req,{FEE,KIND,kindOf,frame,facts,place,money,day,today,t}=ORYX.shoot;
const $=i=>document.getElementById(i),area=$('area'),sheet=$('z-job');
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
 async load(){const k=await token(),q=p=>db('/rest/v1/'+p,null,k),[me]=await q('photographers?select=ref,name,email,level,city,country,contract_version,signed_at,signed_name');
  if(!me)return {};const [contracts,jobs,apps,pays,bank]=await Promise.all([q('contracts?select=version,body&order=created_at.desc'),q('jobs?select=id,title,kind,city,country,date,budget,text,level,status,scope,posted&status=eq.offen&order=posted.desc'),q('applications?select=ref,job,price,status,created_at&order=created_at.desc'),q('rpc/my_payments').catch(()=>[]),me.signed_at?db('/functions/v1/pay',{do:'account'},k).catch(()=>null):null]);
  return {me,contracts,jobs,apps,pays,bank}},
 onboard:async()=>(await db('/functions/v1/pay',{do:'onboard',lang:ORYX.lang},await token())).url,
 done:async r=>db('/rest/v1/rpc/shoot_done',{p_ref:r},await token()),
 sign:async(v,n,a)=>db('/rest/v1/rpc/sign_contract',{p_version:v,p_name:n,p_address:a},await token()),
 apply:async(r,j,p,m)=>db('/rest/v1/rpc/apply_job',{p_ref:r,p_job:j,p_price:p,p_message:m},await token()),
 async out(){const a=ses&&ses.a;forget();if(a)await db('/auth/v1/logout',{},a).catch(()=>{})}};
/* preview: same steps, nothing leaves the browser */
const demo=(()=>{const me={ref:'P-DEMO22',name:'Lena Sample',email:'lena@example.com',level:'talent',city:'Vienna',country:'AT',contract_version:null,signed_at:null,signed_name:null},apps=[],bank={open:true,state:'none'};const w=()=>new Promise(r=>setTimeout(r,350));
 return {async login(){await w();ses={}},async join(){await w();ses={}},
 async load(){const o=(await(await fetch(ORYX.base+'shootings-demo.json')).json()).offers;return {me:{...me},apps:[...apps],pays:[],bank:{...bank},jobs:o.filter(x=>x.status==='offen').map((x,i)=>({...x,scope:i===1?'members':'public'})),
  contracts:[{version:'Sample',body:{de:[['Beispieltext',['An dieser Stelle steht der Vertrag zwischen ORYX und der Fotografin oder dem Fotografen. Den echten Text sehen nur aufgenommene Personen nach der Anmeldung.']],['§ 4 Provision',['Für jeden vermittelten und durchgeführten Auftrag erhält ORYX 15 % des vereinbarten Honorars. Bei freien Shootings ohne Honorar fällt nichts an.']]],
  en:[['Sample text',['The contract between ORYX and the photographer appears here. Only accepted photographers see the real text after logging in.']],['§ 4 Commission',['ORYX receives 15% of the agreed fee for every job it arranged and that took place. Free shoots without a fee cost nothing.']]]}}]}},
 async onboard(){await w();bank.state='ready';return ''},async done(){await w()},
 async sign(v,n){await w();Object.assign(me,{contract_version:v,signed_at:new Date().toISOString(),signed_name:n})},
 async apply(r,j,p){await w();apps.unshift({ref:r,job:j,price:p,status:'neu',created_at:new Date().toISOString()})},async out(){ses=null;me.signed_at=me.contract_version=null;apps.length=0;bank.state='none'}}})();
const api=LIVE?real:demo;

/* ---------- views ---------- */
let view='login',data=null,invite=null,cur=null,sent=false,fresh=false;
const field=(id,label,attr='',val='')=>`<label class="sh-f"><span>${esc(t(label))}</span><input id="${id}" ${attr} value="${esc(val)}"><span class="sh-e" id="${id}-e" role="alert"></span></label>`;
const pass=(label,auto)=>`<div class="sh-pw">${field('z-pass',label,`type="password" maxlength="72" autocomplete="${auto}"`)}<button type="button" class="link" id="z-eye">${esc(t('zShow'))}</button></div>`;
const head=(h,p,o={})=>{$('z-h').innerHTML=fill(h,o);$('z-lead').innerHTML=typeof p==='string'&&p?p:''};
/* the contract in German (binding) and English (for reading) */
let conLang='';
const text=c=>{const l=conLang||(ORYX.lang==='de'?'de':'en');return `<div class="sh-pick sh-cl">${[['de','Deutsch'],['en','English']].map(([k,n])=>`<button type="button" class="link" data-con="${k}" aria-pressed="${k===l}" lang="${k}">${n}</button>`).join('')}</div><div class="sh-doc" lang="${l}">${c.body[l].map(([h,ps])=>`<h3>${esc(h)}</h3>${ps.length>1?`<ol>${ps.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>`:`<p>${esc(ps[0]||'')}</p>`}`).join('')}</div>`};
const outBtn=()=>`<button type="button" class="link" data-out>${esc(t('out'))}</button>`;
const signForm=(c,old)=>`<section class="sh-paper"><div class="wrap">${old?`<p class="sh-new">${esc(t('newVer'))}</p>`:''}<p class="sh-ver">${esc(t('cVer'))} ${esc(c.version)}<br>${esc(t('cLangs'))}</p>${text(c)}</div></section>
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
 home(){const s=signed(),d=new Intl.DateTimeFormat(loc(),{dateStyle:'long'}).format(new Date(data.me.signed_at));head('hHome',esc(t('pHome')),{n:first(data.me.name)});
  const jobs=open(),done=new Set(data.apps.map(a=>a.job)),name=a=>{const j=data.jobs.find(x=>x.id===a.job);return j?j.title:a.job};
  area.innerHTML=`<section class="sh-board"><div class="wrap"><div class="sh-bh"><h2>${esc(t('jobsH'))}</h2>${outBtn()}</div>
  ${jobs.length?`<ul class="sh-wall">${jobs.map(o=>`<li class="sh-print" style="--r:${KIND[kindOf(o.kind)][0]}"><button type="button" data-job="${esc(o.id)}">${frame(o.kind)}<span><h3>${esc(o.title)}</h3>${facts(o)}${o.scope==='members'||done.has(o.id)?`<span class="sh-tag">${[o.scope==='members'?t('priv'):'',done.has(o.id)?t('done'):''].filter(Boolean).map(x=>`<b>${esc(x)}</b>`).join('')}</span>`:''}</span></button></li>`).join('')}</ul>`:`<p class="sh-nil">${esc(t('jobs0'))}</p>`}</div></section>
  <section class="sh-prof"><div class="wrap"><div><h2>${esc(t('appH'))}</h2>${data.apps.length?`<ul class="sh-apps">${data.apps.map(a=>`<li><b>${esc(name(a))}</b><span>${esc(money(a.price))}</span><span>${esc(t(payOf(a)?'ps_'+(PS[payOf(a)]||payOf(a)):'st_'+a.status))}</span>${payOf(a)==='bezahlt'?`<button type="button" class="link" data-done="${esc(a.ref)}">${esc(t('pyDone'))}</button><span class="sh-e" role="alert"></span>`:''}</li>`).join('')}</ul>`:`<p class="sh-nil">${esc(t('app0'))}</p>`}</div>
  <div>${bankBox()}<h2>${esc(t('conH'))}</h2><p class="sh-nil">${fill('conP',{n:data.me.signed_name,d,v:data.me.contract_version})}</p>${s?`<details class="sh-con"><summary>${esc(t('conL'))}</summary>${text(s)}<button type="button" class="link" data-print>${esc(t('conPrint'))}</button></details>`:''}</div></div></section>${newest()&&newest()!==s?signForm(newest(),true):''}`}};
/* payments: Stripe keeps the bank details, the database only the state */
const PS={stornieren:'storno',storniert:'storno',erstatten:'storno',erstattet:'storno'},payOf=a=>((data.pays||[]).find(x=>x.ref===a.ref)||{}).status;
const bankBox=()=>{const b=data.bank;if(!b||!b.open)return '';const [p,go]={none:['pyM0','pyMGo'],started:['pyM1','pyMGo1'],ready:['pyM2']}[b.state];return `<div class="sh-bank"><h2>${esc(t('pyMH'))}</h2><p class="sh-nil">${esc(t(p))}</p>${go?`<p class="sh-fail" role="alert" hidden></p><button type="button" class="btn" data-bank="${go}">${esc(t(go))}</button>`:''}</div>`};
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
   deliver('FOTOGRAF-BEWERBUNG','FOTOGRAF',{name:m.name,email:m.email},{Ref:r,Auftrag:o.id,Auftragstitel:o.title,Profil:m.ref,Stufe:m.level,Stadt:m.city||'',Land:m.country,Preis:String(p),Nachricht:msg,Sprache:ORYX.lang.toUpperCase()}).catch(()=>{});
   data.apps.unshift({ref:r,job:o.id,price:p,status:'neu'});draw();if(cur===o){sent=true;job();$('z-done').focus()}}}});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='z-eye'){const i=$('z-pass'),on=i.type==='password';i.type=on?'text':'password';b.textContent=t(on?'zHide':'zShow')}
 else if('login' in b.dataset){invite=null;view='login';fresh=true;draw(true)}
 else if(b.dataset.con){conLang=b.dataset.con;const o=area.querySelector('.sh-con');const was=o&&o.open;draw();if(was)area.querySelector('.sh-con').open=true;area.querySelector(`[data-con=${conLang}]`).focus()}
 else if('demo' in b.dataset){invite=['P-DEMO22','X'];view='join';fresh=true;draw(true)}
 else if(b.dataset.bank){const f=b.previousElementSibling;let to='';if(await send(b,f,b.dataset.bank,async()=>{to=await api.onboard()}))to?location.href=to:enter()}
 else if(b.dataset.done){const e2=b.nextElementSibling;b.disabled=true;try{await api.done(b.dataset.done);data.pays=data.pays.map(x=>x.ref===b.dataset.done?{...x,status:'erledigt'}:x);draw()}catch(x){b.disabled=false;e2.textContent=t(x.info&&x.info.message==='not open'?'pyDoneE':'fail')+(x.info&&x.info.message==='not open'?'':' hallo@oryxstudio.de')}}
 else if('retry' in b.dataset)enter();else if('print' in b.dataset)print();
 else if('out' in b.dataset){b.disabled=true;await api.out();data=null;view='login';fresh=true;draw(true)}
 else if(b.dataset.job){cur=data.jobs.find(o=>o.id===b.dataset.job);sent=false;sheet.innerHTML='';job();sheet.showModal();sheet.scrollTop=0;if(ORYX.lenis)ORYX.lenis.stop()}});

/* ---------- one job ---------- */
function job(){const o=cur,tfp=o.budget===0,a=data.apps.find(x=>x.job===o.id),old=['z-price','z-msg'].map(i=>$(i)&&$(i).value);
 sheet.innerHTML=`<div class="sh-sheet"><button type="button" class="sh-close" id="z-close">${esc(t('close'))}</button><div class="sh-ofr">${frame(o.kind)}<div><h2 id="z-title">${esc(o.title)}</h2><dl><dt>${esc(t('budL'))}</dt><dd>${esc(money(o.budget))}</dd><dt>${esc(t('cityL'))}</dt><dd>${esc(place(o))}</dd><dt>${esc(t('dateL'))}</dt><dd>${esc(day(o.date))}</dd></dl><p dir="auto">${esc(o.text)}</p></div></div>
 ${a?`<div class="sh-done" id="z-done" tabindex="-1"><p>${esc(t(sent?'okApply':'st_'+a.status))}</p></div>`:`<form class="sh-form" id="z-apply" novalidate>${tfp?'':field('z-price','aPrice','inputmode="numeric" maxlength="6"',o.budget>0?o.budget:'')+'<p class="sh-hint" id="z-fee" aria-live="polite"></p>'}
 <label class="sh-f"><span>${esc(t('aMsg'))}</span><textarea id="z-msg" maxlength="600"></textarea></label><p class="sh-fail" role="alert" hidden></p><div><button class="btn">${esc(t('goApply'))}</button></div></form>`}</div>`;
 $('z-close').onclick=()=>sheet.close();if(a)return;['z-price','z-msg'].forEach((i,k)=>{if($(i)&&old[k]!=null)$(i).value=old[k]});
 const fee=()=>{const p=$('z-price');if(!p)return;const n=whole(p)?+p.value:0,c=Math.round(n*FEE)/100,q=v=>new Intl.NumberFormat(loc(),{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2}).format(v);$('z-fee').textContent=n?t('aPriceH').replace('{f}',q(c)).replace('{n}',q(n-c)):''};
 fee();$('z-apply').addEventListener('input',fee)}
sheet.addEventListener('close',()=>{cur=null;sheet.innerHTML='';if(ORYX.lenis)ORYX.lenis.start()});
document.addEventListener('oryx:lang',()=>{draw();if(cur)job()});

/* the invitation: read once, then out of the address bar and the history */
const m=location.hash.match(/^#(P-[A-Z0-9]{6})\.([A-Z0-9]{20})$/);if(m){invite=[m[1],m[2]];view='join';history.replaceState(null,'',location.pathname+location.search)}
else if(ses&&LIVE)enter();
cloth('taswir',top);
}
