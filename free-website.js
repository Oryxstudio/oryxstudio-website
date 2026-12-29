/* Application for one of the 5 free websites. ORYX chooses by the points on the page, the order of arrival does not count.
   The dashboard knows an application by the line "Angebot: free5" and by [FREE5] on the last name. */
{
const {mailOk,ref,deliver,check,send,filled,doneHTML,cloth,top,way}=ORYX.req,$=i=>document.getElementById(i),f=$('free'),ticked=e=>e.checked;
f.addEventListener('change',e=>{if(e.target.type==='checkbox'&&e.target.checked){e.target.removeAttribute('aria-invalid');const x=$(e.target.id+'-e');if(x)x.textContent=''}});
f.addEventListener('submit',async e=>{e.preventDefault();if($('w-honey').value||$('w-send').disabled)return;const v=i=>$(i).value.trim();
 if(!check([['w-shop','w-shop-e',filled,'geShop'],['w-city','w-city-e',filled,'geFill'],['w-land','w-land-e',filled,'geFill'],['w-name','w-name-e',filled,'eName'],['w-mail','w-mail-e',mailOk,'eMail'],['w-prob','w-prob-e',filled,'geFill'],['w-goal','w-goal-e',filled,'geFill'],['w-ok1','w-ok1-e',ticked,'geTick'],['w-ok2','w-ok2-e',ticked,'geTick']]))return;
 const r=ref('A');
 /* advertising stays a separate yes or no. A yes counts only after the person has confirmed it once more by email */
 if(!await send($('w-send'),$('w-fail'),'fwSend',()=>deliver('PROJEKT-ANFRAGE','FREE5',{name:v('w-name'),email:v('w-mail'),phone:'',company:v('w-shop')},{Ref:r,Leistungen:'Website',Paket:'',Vorhaben:v('w-goal'),Problem:v('w-prob'),Budget:'offen',Start:'offen',Firma:v('w-shop'),Link:v('w-link'),Profil:v('w-soc'),Kontakt:'mail',Telefon:'',FeedScore:'',Sprache:ORYX.lang.toUpperCase(),Angebot:'free5',Art:f.elements.art.value,Ort:v('w-city')+', '+v('w-land'),Berechtigt:'ja',Datenschutz:'gelesen',Werbung:$('w-ok3').checked?'ja, Bestätigung per Mail fehlt noch':'nein'})))return;
 f.reset();f.hidden=true;$('w-done').innerHTML=doneHTML('fwOkH','fwOkP',r);$('w-done').hidden=false;$('w-done').focus();way()});
cloth('mawqi',top);
}
