/* Quote request for every ORYX service. The dashboard reads the first line PROJEKT-ANFRAGE and the keys below it. */
{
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
