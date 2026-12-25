/* Payment page of a client: zahlung.html#<token>. The function "pay" (db/pay.ts) knows the job and the price; the card details are entered at Stripe. */
{
const {LIVE,db,esc,cloth,top}=ORYX.req,{KIND,kindOf,frame,place,day,t}=ORYX.shoot;
const $=i=>document.getElementById(i),area=$('area'),INBOX='<a class="link" href="mailto:hallo@oryxstudio.de">hallo@oryxstudio.de</a>';
const token=(location.hash.match(/^#([0-9a-f]{32})$/)||[])[1],eur=c=>new Intl.NumberFormat(ORYX.lang,{style:'currency',currency:'EUR',minimumFractionDigits:c%100?2:0}).format(c/100);
/* preview: a sample job, nothing is paid */
let demo={status:'offen',open:true,test:true,amount:12000,title:'Family photos in the park',kind:'familie',city:'Vienna',country:'AT',date:'flexibel',photographer:'Lena Sample'};
const call=async b=>{if(LIVE)return db('/functions/v1/pay',{...b,token,lang:ORYX.lang});await new Promise(r=>setTimeout(r,400));if(b.do==='pay')demo={...demo,status:'bezahlt'};return demo};
let p=null,view='load',tries=0,busy=false,bad=false;
const DONE=['bezahlt','erledigt','problem','auszahlen','ausgezahlt'];
const words=()=>view==='load'?['pyH','']:view==='none'?['pyNoH','pyNo',1]:view==='error'?['pyOffH','pyOff',1]
 :p.refund===50&&DONE.concat('erstatten').includes(p.status)?['pyHalfH','pyBack']:DONE.includes(p.status)?['pyOkH','pyOk']:/^erstatt/.test(p.status)?['pyBackH','pyBack']:/^storn/.test(p.status)?['pyCanH','pyCan']
 :view==='wait'?['pyWaitH','pyWait']:p.open?['pyH','pyLead']:['pyOffH','pyOff',1];
function draw(){const [h,s,mail]=words();$('z-h').textContent=t(h);$('z-lead').innerHTML=s?esc(t(s)).replace('{p}',()=>esc(p&&p.photographer))+(mail?' '+INBOX:''):'';
 $('z-note').hidden=!(p&&p.test);$('z-note').textContent=t('pyTest');
 if(!p){area.innerHTML=`<section class="sh-prof sh-load"${view==='load'?' aria-busy="true"':''}></section>`;return}
 const pay=h==='pyH';
 area.innerHTML=`<section class="sh-prof"><div class="wrap sh-one"><div class="sh-ofr">${frame(p.kind)}<div><h2>${esc(p.title)}</h2><dl><dt>${esc(t('pyFee'))}</dt><dd>${esc(eur(p.amount))}</dd><dt>${esc(t('pyPh'))}</dt><dd>${esc(p.photographer)}</dd><dt>${esc(t('cityL'))}</dt><dd>${esc(place(p))}</dd><dt>${esc(t('dateL'))}</dt><dd>${esc(day(p.date))}</dd></dl>
 ${pay?`<p>${esc(t('pyDeal'))}</p>${bad?`<p class="sh-fail" role="alert">${esc(t('pyOffH'))}. ${esc(t('pyOff'))} <a href="mailto:hallo@oryxstudio.de">hallo@oryxstudio.de</a></p>`:''}<div class="sh-acts"><button type="button" class="btn" id="y-go"${busy?' disabled':''}>${esc(busy?t('sending'):t('pyGo').replace('{m}',eur(p.amount)))}</button></div>`:h==='pyOkH'?`<p>${esc(t('pyProb'))} ${INBOX}</p>`:''}</div></div></div></section>`}
async function load(){if(LIVE&&!token){view='none';return draw()}
 try{p=await call({do:'show'});view='show';
  /* back from Stripe: the payment can take a moment to show up */
  if(p.status==='offen'&&/[?&]paid=1/.test(location.search)&&tries<8){view='wait';setTimeout(load,1500+500*tries++)}}
 catch(e){p=null;view=e.status===404?'none':'error'}
 draw()}
document.addEventListener('click',async e=>{if(!e.target.closest('#y-go')||busy)return;busy=true;bad=false;draw();
 try{const r=await call({do:'pay'});if(r.url){location.href=r.url;return}busy=false;await load()}
 catch(x){busy=false;bad=x.status!==409;x.status===409?load():draw()}});
/* the browser's back button brings the page back as it was left */
addEventListener('pageshow',e=>{if(e.persisted){busy=false;load()}});
document.addEventListener('oryx:lang',draw);
draw();load();cloth('taswir',top);
}
