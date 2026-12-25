/* Sign-up for one of the 5 free websites or 2 free WhatsApp agents. The dashboard knows them by the line
   "Angebot: free5" or "Angebot: free2" and by [FREE5] or [FREE2] on the last name. */
{
const {mailOk,ref,deliver,check,send,filled,doneHTML,cloth,top,way}=ORYX.req,t=ORYX.t,$=i=>document.getElementById(i),f=$('free'),want=f.elements.want;
/* an offer without free places cannot be chosen */
[...want].forEach(r=>{if(ORYX.places[r.value].free<1){r.disabled=true;r.nextElementSibling.insertAdjacentHTML('afterend',`<small>${t('fwTaken')}</small>`);if(r.checked){const o=[...want].find(x=>!x.disabled&&ORYX.places[x.value].free>0);if(o)o.checked=true}}});
document.addEventListener('click',e=>{const a=e.target.closest('[data-want]'),r=a&&[...want].find(x=>x.value===a.dataset.want);if(r&&!r.disabled)r.checked=true});
{const q=new URLSearchParams(location.search).get('angebot'),r=[...want].find(x=>x.value===q);if(r&&!r.disabled)r.checked=true}
f.addEventListener('submit',async e=>{e.preventDefault();if($('w-honey').value||$('w-send').disabled)return;const v=i=>$(i).value.trim();
 if(!check([['w-shop','w-shop-e',filled,'geShop'],['w-place','w-place-e',filled,'gePlace'],['w-name','w-name-e',filled,'eName'],['w-mail','w-mail-e',mailOk,'eMail']]))return;
 const r=ref('A'),name=v('w-name'),agent=want.value==='agent';
 if(!await send($('w-send'),$('w-fail'),'fwSend',()=>deliver('PROJEKT-ANFRAGE',agent?'FREE2':'FREE5',{name,email:v('w-mail'),phone:v('w-tel'),company:v('w-shop')},{Ref:r,Leistungen:agent?'KI-Agent':'Website',Paket:'',Vorhaben:v('w-goal'),Budget:'offen',Start:'offen',Firma:v('w-shop'),Link:v('w-link'),Kontakt:'mail',Telefon:v('w-tel'),FeedScore:'',Sprache:ORYX.lang.toUpperCase(),Angebot:agent?'free2':'free5',Art:f.elements.art.value,Ort:v('w-place')})))return;
 f.reset();f.hidden=true;$('w-done').innerHTML=doneHTML('fwOkH','fwOkP',r);$('w-done').hidden=false;$('w-done').focus();way()});
cloth('mawqi',top);
}
