/* Quote request for every ORYX service, in three steps. The dashboard reads the first line PROJEKT-ANFRAGE and the keys below it. */
{
const {esc,mailOk,ref,deliver,check,send,filled,doneHTML,cloth,top,steps,way}=ORYX.req,t=ORYX.t,$=i=>document.getElementById(i);
const f=$('quote'),q=new URLSearchParams(location.search),box=$('g-sv');
/* prices come from tools/prices.json through lang/cat-*.js */
const CAT=t('cat'),EN=ORYX.texts.en.cat,PACKS=t('packs');
let pkg=(q.get('paket')||'').replace(/\s+/g,' ').trim().slice(0,60),score='',lastRef='',picks={};
const L=ORYX.lang,eur=n=>L==='en'?'€'+n.toLocaleString('en-GB'):String(n).replace(/\B(?=(\d{3})+$)/g,L==='fr'?'\u202f':'.')+'\u00a0€';
const boxes=()=>[...box.querySelectorAll('input')],chosen=()=>boxes().filter(i=>i.checked).map(i=>i.value);
const tick=v=>{for(const i of boxes())if(i.value===v)i.checked=true};
const cost=(p,m,from)=>`${from?t('pxFrom')+' ':''}${eur(p)}${m?' '+t('sMon'):''}`;
/* one line per service: the options picked, or the usual ones. An agent and ads always have a monthly part, so it is counted from the start */
const USUAL={'KI-Agent':[0,1],Werbung:[0,1]};
function lines(){const out=[],pk=PACKS.find(p=>p.k===pkg);if(pk)out.push({n:`${t('sPack')} ${pk.n}`,p:pk.p,m:pk.m,from:false});
 for(const c of CAT){if(!chosen().includes(c.k))continue;let on=(picks[c.k]||[]).filter(i=>c.o[i]);if(!on.length)on=USUAL[c.k]||[];
  if(on.length)for(const i of on)out.push({n:c.o[i][0],p:c.o[i][1],m:c.o[i][2],from:c.o[i][3]});
  else out.push({n:c.n,p:c.o[0][1],m:c.o[0][2],from:true})}return out}
const total=ls=>[false,true].map(m=>{const x=ls.filter(l=>l.m===m);return x.length?{p:x.reduce((a,l)=>a+l.p,0),m,from:x.some(l=>l.from)}:null}).filter(Boolean);
function drawOptions(){const has=document.activeElement&&document.activeElement.id;
 $('g-opt').innerHTML=chosen().map(k=>{const c=CAT.find(x=>x.k===k);return c&&c.o.length>1?`<fieldset class="sh-opt"><legend>${esc(c.n)} <small>${esc(t('sMore'))}</small></legend><div>${c.o.map((o,i)=>`<label><input type="checkbox" id="w-${c.k}-${i}" data-k="${c.k}" data-i="${i}"${(picks[k]||[]).includes(i)?' checked':''}><span>${esc(o[0])}<b>${esc(cost(o[1],o[2],o[3]))}</b></span></label>`).join('')}</div></fieldset>`:''}).join('');
 if(has&&has.startsWith('w-')&&$(has))$(has).focus()}
function draw(){const c=chosen(),k=f.elements.kontakt.value,ls=lines(),sum=total(ls);$('pkg').hidden=!pkg;$('pkg').querySelector('b').textContent=(PACKS.find(p=>p.k===pkg)||{n:pkg}).n;
 $('g-photo').hidden=!(c.length===1&&c[0]==='Foto');$('g-telw').hidden=k==='mail';if(c.length||pkg)$('g-sv-e').textContent='';
 const s=sum.map(x=>`<b>${esc(cost(x.p,false,x.from))}</b> ${esc(t(x.m?'sMon':'sOnce'))}`);
 $('est').innerHTML=`<h2>${esc(t('sH'))}</h2>`+(ls.length?`<ul>${ls.map(l=>`<li><span>${esc(l.n)}</span><span>${esc(cost(l.p,l.m,l.from))}</span></li>`).join('')}</ul><p class="sum">${s.join('<br>')}</p><p class="sh-hint">${esc(t('sNote'))}</p>`:`<p>${esc(t('s0'))}</p>`);
 $('g-sum').hidden=!ls.length;$('g-sum').innerHTML=`${esc(t('sH'))}: ${s.join(' + ')}`}
const done=()=>{$('g-done').innerHTML=doneHTML('gDh','gDp',lastRef)+`<button type="button" class="btn" id="g-again">${esc(t('gAgain'))}</button>`;$('g-again').onclick=()=>{lastRef='';$('g-done').hidden=true;f.hidden=false;st.go(0)}};
function ok(i){const v=f.elements.kontakt.value;
 if(i===0){const good=!!(chosen().length||pkg);$('g-sv-e').textContent=good?'':t('eSv');if(!good)boxes()[0].focus();return good}
 if(i===1)return check([['g-text','g-text-e',filled,'eReq']]);
 return check([['g-name','g-name-e',filled,'eReq'],['g-mail','g-mail-e',mailOk,'eMail'],['g-tel','g-tel-e',el=>v==='mail'||el.value.replace(/\D/g,'').length>5,'eTel']])}
const st=steps(f,{key:'anfrage',ok});f.querySelector('.sh-go').before($('g-sum'));
/* options are drawn again and again, so their state is kept apart from the form draft */
const saveP=()=>{try{sessionStorage.setItem('oryx-wahl',JSON.stringify({picks,pkg}))}catch(e){}};
const dropP=()=>{picks={};pkg='';try{sessionStorage.removeItem('oryx-wahl')}catch(e){}};
function restart(){dropP();score='';f.reset();st.reset();drawOptions();draw()}
$('pkg').querySelector('button').onclick=()=>{pkg='';saveP();draw();boxes()[0].focus()};
st.over.onclick=()=>{restart();history.replaceState(null,'',location.pathname);st.go(0)};
f.addEventListener('change',e=>{const d=e.target.dataset;if(d.k){const s=new Set(picks[d.k]);e.target.checked?s.add(+d.i):s.delete(+d.i);picks[d.k]=[...s].sort((a,b)=>a-b)}
 else if(e.target.name==='leistung'){if(!e.target.checked)delete picks[e.target.value];drawOptions()}saveP();draw()});
f.addEventListener('submit',async e=>{e.preventDefault();if($('g-honey').value||$('g-send').disabled||!st.ready())return;
 const v=i=>$(i).value.trim(),c=chosen(),k=f.elements.kontakt.value,r=ref('A'),tel=k==='mail'?'':v('g-tel'),sum=total(lines());
 const wahl=c.flatMap(x=>(picks[x]||[]).map(i=>EN.find(y=>y.k===x).o[i][0])).join(', ');
 if(!await send($('g-send'),$('g-fail'),'aGo',()=>deliver('PROJEKT-ANFRAGE','PROJEKT',{name:v('g-name'),email:v('g-mail'),phone:tel,company:v('g-firm')},{Ref:r,Leistungen:c.join(', '),Paket:pkg,Vorhaben:v('g-text'),Budget:f.elements.budget.value,Start:f.elements.start.value,Firma:v('g-firm'),Link:v('g-link'),Kontakt:k,Telefon:tel,FeedScore:score,Sprache:L.toUpperCase(),Auswahl:wahl,Schaetzung:sum.map(x=>`${x.from?'ab ':''}${x.p} EUR ${x.m?'pro Monat':'einmalig'}`).join(' + ')})))return;
 restart();history.replaceState(null,'',location.pathname);lastRef=r;f.hidden=true;done();$('g-done').hidden=false;$('g-done').focus();way()});
document.addEventListener('oryx:lang',()=>{st.restore();
 try{const s=JSON.parse(sessionStorage.getItem('oryx-wahl')||'null');if(s){picks=s.picks||{};if(!q.get('paket'))pkg=s.pkg||''}}catch(e){}
 /* the address wins over the draft: ?leistung=Website,Foto &wahl=1 or ?paket=Pro */
 const want=(q.get('leistung')||'').split(',').map(s=>s.trim()).filter(k=>CAT.some(c=>c.k===k));want.forEach(tick);
 if(want.length===1&&/^\d$/.test(q.get('wahl')||'')){const k=want[0],i=+q.get('wahl');if(CAT.find(c=>c.k===k).o[i])picks[k]=[...new Set([...(picks[k]||[]),i])].sort((a,b)=>a-b)}
 if(want.length||q.get('paket')){st.go(0,0);history.replaceState(null,'',location.pathname+location.hash)}
 /* hand-over from the free tools */
 try{const h=JSON.parse(sessionStorage.getItem('oryx-tool')||'null');if(h){$('g-text').value=h.msg||'';score=String(h.score||'');tick('Marketing');sessionStorage.removeItem('oryx-tool')}}catch(e){}
 saveP();drawOptions();draw()});
cloth('maha',top);
}
