/* Shared by shootings.html, shooting-anfragen.html, fotografen.html and anfrage.html:
   checks a form and sends it to the ORYX mailbox and HubSpot, where the dashboard reads it. */
{
const INBOX='hallo@oryxstudio.de',PORTAL='149872944',FORM='9cd9f881-2c7d-434b-8f05-aa601de1dc64';
const LIVE=/(^|\.)oryxstudio\.de$/.test(location.hostname);
const $=i=>document.getElementById(i),t=ORYX.t;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const mailOk=el=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
ORYX.add({de:{sending:'Wird gesendet …',eReq:'Bitte ausfüllen.',eMail:'Diese E-Mail-Adresse ist unvollständig.',eEur:'Bitte einen Betrag in ganzen Euro eingeben.',eDate:'Das Datum liegt in der Vergangenheit.',fail:'Senden hat nicht geklappt. Ihre Angaben sind noch da. Versuchen Sie es noch einmal oder schreiben Sie an',sim:'Vorschau: Es wurde nichts gesendet.'},
en:{sending:'Sending …',eReq:'Please fill this in.',eMail:'This email address is incomplete.',eEur:'Please enter an amount in whole euros.',eDate:'This date is in the past.',fail:'Sending did not work. Your details are still here. Try again or write to',sim:'Preview: nothing was sent.',ds:'Privacy',fName:'Your name',fMail:'Email',fTel:'Phone or WhatsApp, optional',note:'Preview. The forms send nothing here.'}});
const ref=p=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return p+'-'+[...crypto.getRandomValues(new Uint8Array(6))].map(n=>a[n%32]).join('')};
const line=s=>String(s||'').replace(/\s*\n\s*/g,' / ').trim();
async function deliver(tag,mark,who,rows){
 if(!LIVE){await new Promise(r=>setTimeout(r,500));return}
 const toMail=async()=>{const r=await fetch('https://formsubmit.co/ajax/'+INBOX,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({Aktion:tag,...rows,Name:who.name,Mail:who.email,_subject:`${tag}: ${rows.Titel||rows.Auftragstitel||rows.Leistungen||who.name} (${rows.Ref})`,_template:'table',_replyto:who.email})});const j=await r.json().catch(()=>({}));if(!r.ok||String(j.success)==='false')throw 0};
 const toHub=async()=>{const p=who.name.trim().split(/\s+/),last=p.slice(1).join(' ');
  const post=f=>fetch(`https://api-eu1.hsforms.com/submissions/v3/integration/submit/${PORTAL}/${FORM}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:Object.entries(f).map(([name,value])=>({name,value})),context:{pageUri:location.href,pageName:document.title}})});
  const base={firstname:p[0],email:who.email};
  let r=await post({...base,lastname:last,phone:who.phone||'',...(who.company?{company:who.company}:{}),message:[tag,...Object.entries(rows).map(([k,v])=>`${k}: ${line(v)||'-'}`)].join('\n')});
  if(r.status===400)r=await post({...base,lastname:`${last} [${mark}]`.trim()});
  if(!r.ok)throw 0};
 const done=await Promise.allSettled([toMail(),toHub()]);if(!done.some(x=>x.status==='fulfilled'))throw 0}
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
const filled=el=>el.value.trim().length>1,whole=el=>/^\d{1,6}$/.test(el.value.trim())&&+el.value>0;
const doneHTML=(h,p,r)=>`<h3>${esc(t(h))}</h3><p>${esc(t(p))} <code>${r}</code></p>${LIVE?'':`<p>${esc(t('sim'))}</p>`}`;
document.addEventListener('input',e=>{const el=e.target;if(el.hasAttribute&&el.hasAttribute('aria-invalid')){el.removeAttribute('aria-invalid');const m=el.closest('label').querySelector('.sh-e');if(m)m.textContent=''}});
/* a small moving cloth for the top of a form page; phones show the cloth without the ornament */
const cloth=(word,place)=>{const c=new Cloth($('cloth'),{word,hem:.92,place});let p=0;
 ORYX.onFrame((dt,now)=>{if(c.ready)p=Math.min(1,p+dt/2.4);c.progress=1-Math.pow(1-p,2);c.tick(dt,now)});document.addEventListener('oryx:lang',()=>c.gl&&c.draw())};
const top=()=>innerWidth<820?[1.6,.5,.1,.1]:[.8,.47,.3,.66];
if($('note'))$('note').hidden=LIVE;
const loc=()=>({de:'de-DE',en:'en-GB'})[ORYX.lang]||ORYX.lang;
ORYX.req={LIVE,db,esc,mailOk,ref,deliver,check,send,filled,whole,doneHTML,cloth,top,loc};
}
