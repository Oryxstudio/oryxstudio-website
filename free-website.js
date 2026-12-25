/* Sign-up for one of the 5 free websites. The dashboard knows it by the line "Angebot: free5" and by [FREE5] on the last name. */
{
const {mailOk,ref,deliver,check,send,filled,doneHTML,cloth,top,way}=ORYX.req,t=ORYX.t,$=i=>document.getElementById(i),f=$('free');
f.addEventListener('submit',async e=>{e.preventDefault();if($('w-honey').value||$('w-send').disabled)return;const v=i=>$(i).value.trim();
 if(!check([['w-shop','w-shop-e',filled,'geShop'],['w-place','w-place-e',filled,'gePlace'],['w-name','w-name-e',filled,'eName'],['w-mail','w-mail-e',mailOk,'eMail']]))return;
 const r=ref('A'),name=v('w-name');
 if(!await send($('w-send'),$('w-fail'),'fwSend',()=>deliver('PROJEKT-ANFRAGE','FREE5',{name,email:v('w-mail'),phone:v('w-tel'),company:v('w-shop')},{Ref:r,Leistungen:'Website',Paket:'',Vorhaben:v('w-goal'),Budget:'offen',Start:'offen',Firma:v('w-shop'),Link:v('w-link'),Kontakt:'mail',Telefon:v('w-tel'),FeedScore:'',Sprache:ORYX.lang.toUpperCase(),Angebot:'free5',Art:f.elements.art.value,Ort:v('w-place')})))return;
 f.reset();f.hidden=true;$('w-done').innerHTML=doneHTML('fwOkH','fwOkP',r);$('w-done').hidden=false;$('w-done').focus();way()});
cloth('mawqi',top);
}
