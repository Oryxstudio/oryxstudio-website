/* Quote request for every ORYX service. The dashboard reads the first line PROJEKT-ANFRAGE and the keys below it. */
{
ORYX.add({de:{gDh:'Ihre Anfrage ist bei ORYX',gDp:'Wir lesen sie und antworten innerhalb von 48 Stunden. Ihre Nummer:',gAgain:'Noch etwas anfragen',eSv:'Bitte mindestens eine Leistung wählen.',eTel:'Bitte eine Telefonnummer eingeben.'},
en:{gDh:'ORYX has your request',gDp:'We read it and reply within 48 hours. Your number:',gAgain:'Request something else',eSv:'Please choose at least one service.',eTel:'Please enter a phone number.',
gfPrice:'A logo starts at €790, a website at €1,490 and a web app at €7,900. We tell you the fixed price for your project before we begin.',aH1:'What are you planning?',aLead:'Tell us what you need. The request is free and commits you to nothing.',aPkg:'Chosen package:',aPkgX:'Request without a package',aSv:'What do you need? You can choose several.',aPh:'For a single shoot there is a separate way:',aPhL:'Request a shoot',aText:'What do you have in mind?',aTextP:'For example: we open a café in March and need a logo, a menu and a website.',
aBud:'What budget do you have in mind?',aB0:'I do not know yet',aB1:'Up to €500',aB2:'€500 to €1,500',aB3:'€1,500 to €5,000',aB4:'€5,000 or more',aSt:'When should it start?',aS0:'Still open',aS1:'As soon as possible',aS2:'Within the next 4 weeks',aS3:'Within the next 3 months',
aFirm:'Company, optional',aLink:'Website or Instagram, optional',aKon:'How may we reply?',aK0:'Email',aK1:'WhatsApp',aK2:'Phone',aTel:'Your phone number',aGo:'Request a quote',aNx:'What happens next',aN1:'We read your request ourselves.',aN2:'You get an answer within 48 hours: yes, a question, or an honest no.',aN3:'If it fits, a quote with a fixed price and a schedule follows. Only then do you decide.'}});
const {esc,mailOk,ref,deliver,check,send,filled,doneHTML,cloth,top}=ORYX.req,t=ORYX.t,$=i=>document.getElementById(i);
const f=$('quote'),q=new URLSearchParams(location.search),box=$('g-sv');
let pkg=(q.get('paket')||'').replace(/\s+/g,' ').trim().slice(0,60),score='',lastRef='';
const chosen=()=>[...box.querySelectorAll('input:checked')].map(i=>i.value);
const tick=v=>{for(const i of box.querySelectorAll('input'))if(i.value===v)i.checked=true};
const draw=()=>{const c=chosen(),k=f.elements.kontakt.value;$('pkg').hidden=!pkg;$('pkg').querySelector('b').textContent=pkg;$('g-photo').hidden=!(c.length===1&&c[0]==='Foto');$('g-telw').hidden=k==='mail';if(c.length||pkg)$('g-sv-e').textContent=''};
const done=()=>{$('g-done').innerHTML=doneHTML('gDh','gDp',lastRef)+`<button type="button" class="btn" id="g-again">${esc(t('gAgain'))}</button>`;$('g-again').onclick=()=>{lastRef='';$('g-done').hidden=true;f.hidden=false;$('g-text').focus()}};
(q.get('leistung')||'').split(',').forEach(v=>tick(v.trim()));
/* hand-over from the free tools */
try{const h=JSON.parse(sessionStorage.getItem('oryx-tool')||'null');if(h){$('g-text').value=h.msg||'';score=String(h.score||'');tick('Marketing');sessionStorage.removeItem('oryx-tool')}}catch(e){}
$('pkg').querySelector('button').onclick=()=>{pkg='';draw();box.querySelector('input').focus()};
f.addEventListener('change',draw);
f.addEventListener('submit',async e=>{e.preventDefault();if($('g-honey').value||$('g-send').disabled)return;
 const v=i=>$(i).value.trim(),c=chosen(),k=f.elements.kontakt.value,svOk=!!(c.length||pkg);
 $('g-sv-e').textContent=svOk?'':t('eSv');
 const ok=check([['g-text','g-text-e',filled,'eReq'],['g-name','g-name-e',filled,'eReq'],['g-mail','g-mail-e',mailOk,'eMail'],['g-tel','g-tel-e',el=>k==='mail'||el.value.replace(/\D/g,'').length>5,'eTel']]);
 if(!svOk){box.querySelector('input').focus();return}if(!ok)return;
 const r=ref('A'),tel=k==='mail'?'':v('g-tel');
 if(!await send($('g-send'),$('g-fail'),'aGo',()=>deliver('PROJEKT-ANFRAGE','PROJEKT',{name:v('g-name'),email:v('g-mail'),phone:tel,company:v('g-firm')},{Ref:r,Leistungen:c.join(', '),Paket:pkg,Vorhaben:v('g-text'),Budget:f.elements.budget.value,Start:f.elements.start.value,Firma:v('g-firm'),Link:v('g-link'),Kontakt:k,Telefon:tel,FeedScore:score,Sprache:ORYX.lang.toUpperCase()})))return;
 lastRef=r;f.reset();pkg=score='';draw();f.hidden=true;done();$('g-done').hidden=false;$('g-done').focus()});
document.addEventListener('oryx:lang',()=>{draw();if(lastRef)done()});
cloth('maha',top);
}
