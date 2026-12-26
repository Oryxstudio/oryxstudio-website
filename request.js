/* Shared by shootings.html, shooting-anfragen.html, fotografen.html and anfrage.html:
   checks a form and sends it to the ORYX mailbox and HubSpot, where the dashboard reads it. */
{
const INBOX='hallo@oryxstudio.de',PORTAL='149872944',FORM='9cd9f881-2c7d-434b-8f05-aa601de1dc64';
const LIVE=/(^|\.)oryxstudio\.de$/.test(location.hostname);
const $=i=>document.getElementById(i),t=ORYX.t;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const mailOk=el=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
const ref=p=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return p+'-'+[...crypto.getRandomValues(new Uint8Array(6))].map(n=>a[n%32]).join('')};
const line=s=>String(s||'').replace(/\s*\n\s*/g,' / ').trim();
let trail=null;
async function deliver(tag,mark,who,rows){
 trail=null;if(!LIVE){await new Promise(r=>setTimeout(r,500));return}
 /* the ORYX database keeps every detail. Mail and HubSpot go out beside it, because they tell ORYX that a request is there */
 const toBase=async()=>{const r=await fetch(DB+'/functions/v1/request',{method:'POST',keepalive:true,signal:AbortSignal.timeout(20000),headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({tag,mark,ref:rows.Ref,who:{name:who.name,email:who.email,phone:who.phone||'',company:who.company||''},rows,page:location.pathname,lang:ORYX.lang})});if(!r.ok||(await r.json()).ok!==true)throw 0};
 const toMail=async()=>{const r=await fetch('https://formsubmit.co/ajax/'+INBOX,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({Aktion:tag,...rows,Name:who.name,Mail:who.email,_subject:`${tag}: ${rows.Titel||rows.Auftragstitel||rows.Leistungen||who.name} (${rows.Ref})`,_template:'table',_replyto:who.email})});const j=await r.json().catch(()=>({}));if(!r.ok||String(j.success)==='false')throw 0};
 const toHub=async()=>{const p=who.name.trim().split(/\s+/),last=p.slice(1).join(' ');
  const post=f=>fetch(`https://api-eu1.hsforms.com/submissions/v3/integration/submit/${PORTAL}/${FORM}`,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:Object.entries(f).map(([name,value])=>({name,value})),context:{pageUri:location.href,pageName:document.title}})});
  const base={firstname:p[0],lastname:`${last} [${mark}]`.trim(),email:who.email};
  let r=await post({...base,phone:who.phone||'',...(who.company?{company:who.company}:{}),message:[tag,...Object.entries(rows).map(([k,v])=>`${k}: ${line(v)||'-'}`)].join('\n')});
  if(r.status===400)r=await post(base);
  if(!r.ok)throw 0};
 /* the mail service often needs almost a minute: one confirmed way is enough, keepalive lets the other finish.
    HubSpot drops fields its form does not have without an error, so the kind of request is always on the last name too */
 const d=toBase(),m=toMail(),h=toHub(),all=Promise.any([d,m]);all.catch(()=>{});await Promise.any([d,m,h]);
 trail={mail:all,href:`mailto:${INBOX}?subject=${encodeURIComponent(tag+' '+(rows.Ref||''))}&body=${encodeURIComponent([...Object.entries(rows).map(([k,v])=>`${k}: ${v||'-'}`),`Name: ${who.name}`,`Mail: ${who.email}`].join('\n'))}`}}
/* HubSpot alone confirms only name and email, the details travel by mail and to the database. This line says how far they are */
const way=()=>{const p=document.querySelector('[data-way]');if(!p||!trail)return;const {mail,href}=trail;let end=0;p.hidden=false;
 mail.then(()=>{end=1;p.textContent=t('wayOk')},()=>{end=1;p.innerHTML=`${esc(t('wayFail'))} <a class="link" href="${esc(href)}">${esc(t('wayMail'))}</a>`});
 setTimeout(()=>{if(!end)p.textContent=t('wayWait')},60)};
/* the shoot database. The key is made to be public: what it may read is decided by the access rules in db/schema.sql. */
const DB='https://cbkuzeenaihvlnyzqtzt.supabase.co',KEY='sb_publishable_kvbGLwrzK-3BvkEOQkqCHA_wFSZUse7';
async function db(path,body,token){const r=await fetch(DB+path,{method:body?'POST':'GET',headers:{apikey:KEY,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const j=await r.json().catch(()=>null);if(!r.ok)throw Object.assign(Error('db'),{status:r.status,info:j||{}});return j}
/* shared by both forms: shows field errors, blocks double sends, keeps the input on failure */
function check(rules){let first=null;for(const [id,err,ok,msg] of rules){const el=$(id),good=ok(el);if(good)el.removeAttribute("aria-invalid");else el.setAttribute('aria-invalid','true');$(err).textContent=good?'':t(msg);if(!good)first=first||el}
 if(first)first.focus();return !first}
async function send(btn,fail,label,job){btn.disabled=true;btn.textContent=t('sending');fail.hidden=true;
 try{await job();return true}catch(e){fail.innerHTML=`${esc(t('fail'))} <a href="mailto:${INBOX}">${INBOX}</a>`;fail.hidden=false;return false}
 finally{btn.disabled=false;btn.textContent=t(label)}}
/* Steps of a form: <div class="sh-step" data-n="key"> inside the form. ok(i) checks one step, show(i) runs after a change.
   Entries are kept in sessionStorage, so a reload, a change of language or a closed page by accident loses nothing. Consent is never kept. */
function steps(f,{key,ok,show=()=>{},lock=[]}){
 const S=[...f.querySelectorAll('.sh-step')],K='oryx-draft-'+key;let at=0,far=0;
 const bar=document.createElement('ol');bar.className='sh-prog';bar.innerHTML=S.map((s,i)=>`<li><button type="button" data-i="${i}">${esc(t(s.dataset.n))}</button></li>`).join('');f.prepend(bar);
 const nav=document.createElement('div');nav.className='sh-go';nav.innerHTML=`<button type="button" class="link" data-b>${esc(t('xBack'))}</button><button type="submit" class="btn" data-f>${esc(t('xNext'))}</button><p class="sh-hint"><span>${esc(t('xStay'))}</span> <button type="button" class="link" data-x>${esc(t('xOver'))}</button></p>`;S[S.length-1].after(nav);
 /* the send button stands where Continue was, its error message above both */
 nav.querySelector('[data-f]').after(f.querySelector('div[data-last]'));nav.before(f.querySelector('.sh-fail'));
 const fields=()=>[...f.elements].filter(e=>e.matches('input,select,textarea')&&(e.id||e.name)&&!e.closest('.sh-hp')&&!e.closest('.sh-check')&&!lock.includes(e.id||e.name));
 const id=e=>e.type==='radio'||e.type==='checkbox'?(e.name||'c')+'='+e.value:e.id||e.name;
 const keep=()=>{try{const v={};for(const e of fields())v[id(e)]=e.type==='radio'||e.type==='checkbox'?e.checked:e.value;sessionStorage.setItem(K,JSON.stringify({at,far,v}))}catch(e){}};
 const clear=()=>{try{sessionStorage.removeItem(K)}catch(e){}};
 const draw=()=>{S.forEach((s,i)=>s.hidden=i!==at);bar.querySelectorAll('button').forEach((b,i)=>{b.disabled=i>far;b.toggleAttribute('data-done',i<at);i===at?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});
  nav.querySelector('[data-b]').hidden=!at;nav.querySelector('[data-f]').hidden=at===S.length-1;f.querySelectorAll('[data-last]').forEach(e=>e.hidden=at!==S.length-1);show(at)};
 const go=(i,focus=1)=>{at=i;far=Math.max(far,i);draw();keep();if(focus){const h=bar.children[i].firstChild;h.focus({preventScroll:true});const y=f.getBoundingClientRect().top;if(y<0||y>innerHeight*.6)(ORYX.lenis?ORYX.lenis.scrollTo(f,{offset:-96,duration:.7}):f.scrollIntoView({block:'start'}))}};
 bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;for(let j=at;j<i;j++)if(!ok(j)){if(j!==at){go(j,0);ok(j)}return}go(i)});
 nav.querySelector('[data-b]').onclick=()=>go(at-1);
 f.addEventListener('input',keep);f.addEventListener('change',keep);
 const api={/* true once every step is right; otherwise moves on, or opens the step with the first mistake */
  ready(){if(at<S.length-1){if(ok(at))go(at+1);return false}for(let i=0;i<S.length;i++)if(!ok(i)){if(i!==at){go(i,0);ok(i)}return false}return true},
  restore(){let d=null;try{d=JSON.parse(sessionStorage.getItem(K)||'null')}catch(e){}if(d&&d.v)for(const e of fields())if(id(e) in d.v){const v=d.v[id(e)];typeof v==='boolean'?e.checked=v:e.value=v}
   at=d?Math.min(d.at||0,S.length-1):0;far=d?d.far||0:0;draw()},
  reset(){clear();at=far=0;draw()},over:nav.querySelector('[data-x]'),go,get at(){return at}};
 return api}
const filled=el=>el.value.trim().length>1,whole=el=>/^\d{1,6}$/.test(el.value.trim())&&+el.value>0;
const doneHTML=(h,p,r)=>`<h3>${esc(t(h))}</h3><p>${esc(t(p))} <code>${r}</code></p><p data-way role="status" hidden></p>${LIVE?'':`<p>${esc(t('sim'))}</p>`}`;
document.addEventListener('input',e=>{const el=e.target;if(el.hasAttribute&&el.hasAttribute('aria-invalid')){el.removeAttribute('aria-invalid');const m=el.closest('label').querySelector('.sh-e');if(m)m.textContent=''}});
/* a small moving cloth for the top of a form page; phones show the cloth without the ornament */
const cloth=(word,place)=>{const c=new Cloth($('cloth'),{word,hem:.92,place});let p=0;
 ORYX.onFrame((dt,now)=>{if(c.ready)p=Math.min(1,p+dt/2.4);c.progress=1-Math.pow(1-p,2);c.tick(dt,now)});document.addEventListener('oryx:lang',()=>c.gl&&c.draw())};
const top=()=>innerWidth<820?[1.6,.5,.1,.1]:[.8,.47,.3,.66];
if($('note'))$('note').hidden=LIVE;
const loc=()=>({de:'de-DE',en:'en-GB'})[ORYX.lang]||ORYX.lang;
ORYX.req={LIVE,steps,way,db,esc,mailOk,ref,deliver,check,send,filled,whole,doneHTML,cloth,top,loc};
}
