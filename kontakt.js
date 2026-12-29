/* Request for a free discovery call. ORYX confirms the time by email.
   BOOKING: the address of the HubSpot meeting page. As long as it is empty, only the form is shown. */
{
const BOOKING='';
const {mailOk,ref,deliver,check,send,filled,doneHTML,cloth,top,way}=ORYX.req,$=i=>document.getElementById(i),f=$('call');
if(BOOKING){$('k-cal').href=BOOKING;$('k-cal').hidden=false;$('k-go').className='link'}
let zone='';try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
if(zone){$('k-tz').lastElementChild.textContent=zone.replace(/_/g,' ');$('k-tz').hidden=false}
const byPhone=()=>f.elements.art.value==='Telefon';
{const q=new URLSearchParams(location.search).get('thema'),r=[...f.elements.thema].find(x=>x.value===q);if(r)r.checked=true}
f.addEventListener('change',e=>{if(e.target.name==='art'&&!byPhone()){$('k-tel').removeAttribute('aria-invalid');$('k-tel-e').textContent=''}});
f.addEventListener('submit',async e=>{e.preventDefault();if($('k-honey').value||$('k-send').disabled)return;const v=i=>$(i).value.trim();
 if(!check([['k-name','k-name-e',filled,'eName'],['k-mail','k-mail-e',mailOk,'eMail'],['k-tel','k-tel-e',x=>!byPhone()||/\d{5}/.test(x.value.replace(/\D/g,'')),'geFill'],['k-when','k-when-e',filled,'geFill']]))return;
 const r=ref('K'),topic=f.elements.thema.value;
 if(!await send($('k-send'),$('k-fail'),'koSend',()=>deliver('PROJEKT-ANFRAGE','PROJEKT',{name:v('k-name'),email:v('k-mail'),phone:v('k-tel'),company:''},{Ref:r,Leistungen:topic==='Offen'?'':topic,Paket:'',Vorhaben:['Kennenlerngespräch',v('k-text')].filter(Boolean).join(': '),Budget:'offen',Start:'offen',Termin:v('k-when'),Zeitzone:zone,Gespraech:f.elements.art.value,Firma:'',Link:'',Kontakt:byPhone()?'telefon':'mail',Telefon:v('k-tel'),FeedScore:'',Sprache:ORYX.lang.toUpperCase()})))return;
 f.reset();f.hidden=true;$('k-done').innerHTML=doneHTML('koOkH','koOkP',r);$('k-done').hidden=false;$('k-done').focus();way()});
cloth('mawqi',top);
}
