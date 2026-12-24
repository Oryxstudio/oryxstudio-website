{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],{t,store,save}=ORYX;const W=n=>t('W')[n];
/* ---------- feed score ---------- */
const qs=$$('.q');let scoreTxt='';const hand=(msg,score='')=>{try{sessionStorage.setItem('oryx-tool',JSON.stringify({msg,score}))}catch(e){}};
qs.forEach(q=>q.querySelectorAll('.yn button').forEach(b=>b.addEventListener('click',()=>{q.querySelectorAll('.yn button').forEach(x=>x.setAttribute('aria-pressed',x===b));q.dataset.a=b.classList.contains('y')?'y':'n';score()})));
function score(){let s=0,ans=0;const tips=[];
qs.forEach((q,i)=>{if(q.dataset.a)ans++;if(q.dataset.a==='y')s+=+q.dataset.w;if(q.dataset.a==='n')tips.push(t('tip'+(i+1)))});
$('#score').textContent=s;$('#ringfg').style.strokeDashoffset=502.65*(1-s/100);
$('#verdict').innerHTML=ans<qs.length?(ans?t('vPart'):t('v0')):s>=80?t('v3'):s>=50?t('v2'):t('v1');
$('#tips').innerHTML=tips.slice(0,3).map(x=>`<li>${''}${x}</li>`).join('');
scoreTxt=ans?`${s}/100 (${ans}/6)`:''}
$('#scoreCta').addEventListener('click',()=>{if(scoreTxt)hand(t('scoreMsg').replace('%s',scoreTxt),scoreTxt)});

let wtype=store('wtype')||'cafe',ideaOff=0,color='#354024';
const wt=()=>W('types');
function renderTypes(){$('#wtypes').innerHTML=Object.entries(wt()).map(([k,v])=>`<label class="chip"><input type="radio" name="wtype" value="${k}" ${k===wtype?'checked':''}><span>${v}</span></label>`).join('');
$$('#wtypes input').forEach(i=>i.addEventListener('change',()=>{wtype=i.value;save('wtype',wtype);ideaOff=0;renderTools()}))}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function renderIdeas(){const list=W('ideas')[wtype];const o=[0,1,2].map(i=>list[(i+ideaOff)%list.length]);
$('#ideas').innerHTML=o.map((d,i)=>`<li class="idea"><div><h3>${esc(d[0])}</h3><dl><dt>${t('w_hook')}</dt><dd class="hook">${esc(d[1])}</dd><dt>${t('w_plan')}</dt><dd>${esc(d[2])}</dd></dl></div></li>`).join('')}
$('#shuffle').addEventListener('click',()=>{ideaOff++;renderIdeas()});
$('#ideasCta').addEventListener('click',()=>{const list=W('ideas')[wtype];hand(t('w_ideasMsg').replace('%s',[0,1,2].map(i=>list[(i+ideaOff)%list.length][0]).join(', ')))});
function renderBios(){const v=id=>$('#'+id).value.trim();const d={name:v('b-name')||'…',city:v('b-city')||'…',hours:v('b-hours')||'…',offer:v('b-offer')||t('w_offerPh'),type:wt()[wtype],icon:''};
const ini=(d.name[0]||'C').toUpperCase();
$('#bios').innerHTML=W('bio').map((tpl,i)=>{const txt=tpl.map(l=>l.replace(/\{(\w+)\}/g,(_,k)=>d[k])).join('\n');const n=[...txt].length;
return `<div class="bio"><div class="top"><div class="av"><i>${esc(ini)}</i></div><b>${esc(d.name)}</b></div><pre>${esc(txt)}</pre><div class="row"><span class="cnt mono ${n>150?'over':''}">${n}/150 ${t('w_chars')}</span><button class="copy" type="button" data-i="${i}"><span>${t('w_copy')}</span></button></div></div>`}).join('');
$$('#bios .copy').forEach(b=>b.addEventListener('click',async()=>{const txt=b.closest('.bio').querySelector('pre').textContent;try{await navigator.clipboard.writeText(txt)}catch(e){const a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}b.querySelector('span').textContent=t('w_copied');setTimeout(()=>b.querySelector('span').textContent=t('w_copy'),1600)}))}
['b-name','b-city','b-hours','b-offer'].forEach(id=>$('#'+id).addEventListener('input',renderBios));
const COLORS=['#354024','#765628','#7D2F22','#23566B','#6B3A5B'];
$('#swatches').innerHTML=COLORS.map(c=>`<button type="button" style="background:${c}" aria-label="${c}" aria-pressed="${c===color}" data-c="${c}"></button>`).join('');
$$('#swatches button').forEach(b=>b.addEventListener('click',()=>{color=b.dataset.c;$$('#swatches button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderFeed()}));
const PAT=['a','b','c','b','a','c','c','b','a'];
function renderFeed(){const h=$('#p-handle').value.trim().replace(/^@/,'')||'your.shop';$('#fp').style.setProperty('--c',color);$('#fpH').textContent=h;$('#fpAv').textContent=h[0].toUpperCase();
$('#fpT').textContent=`${wt()[wtype]} · ${$('#b-city').value.trim()||'Lisbon'}`;
const words=W('words');$('#fpTiles').innerHTML=PAT.map((p,i)=>`<div class="${p}"><i></i>${esc(words[i])}</div>`).join('')}
$('#p-handle').addEventListener('input',renderFeed);
$('#dl').addEventListener('click',async()=>{const S=1080,G2=6,TW=(S-60-2*G2)/3,TH=TW*1.25,CH=210+3*TH+2*G2+90,c=document.createElement('canvas');c.width=S;c.height=Math.round(CH);const x=c.getContext('2d'),F='El Messiri';
try{await document.fonts.load(`700 40px "${F}"`)}catch(e){}
x.fillStyle='#fff';x.fillRect(0,0,S,c.height);const h=$('#fpH').textContent;
x.fillStyle=color;x.beginPath();x.arc(110,110,62,0,7);x.fill();x.fillStyle='#fff';x.font=`700 56px "El Messiri"`;x.textAlign='center';x.textBaseline='middle';x.fillText(h[0].toUpperCase(),110,114);
x.textAlign='left';x.fillStyle='#1C2313';x.font='700 42px system-ui,sans-serif';x.fillText(h,200,92);x.fillStyle='#737373';x.font='400 32px system-ui,sans-serif';x.fillText($('#fpT').textContent,200,142);
const g=6,tw=(S-60-2*g)/3,th=tw*1.25,words=W('words');
PAT.forEach((p,i)=>{const cx=30+(i%3)*(tw+g),cy=210+Math.floor(i/3)*(th+g);x.fillStyle=p==='a'?color:p==='b'?'#1C2313':'#F0DFC1';x.fillRect(cx,cy,tw,th);
x.fillStyle=p==='a'?'#fff':color;x.save();x.translate(cx+tw-44,cy+24);x.transform(1,0,-.45,1,0,0);x.fillRect(0,0,18,40);x.restore();
x.fillStyle=p==='c'?'#1C2313':'#fff';x.font=`700 44px "${F}"`;x.textAlign='left';const lines=words[i].split(' ');lines.reverse().forEach((w,j)=>x.fillText(w,cx+22,cy+th-26-j*48))});
x.textAlign='center';x.fillStyle='#8C8A85';x.font='400 26px Alexandria,sans-serif';x.fillText('oryxstudio.de',S/2,c.height-34);
const a=document.createElement('a');a.download=`feed-${h}.png`;a.href=c.toDataURL('image/png');a.click()});
function renderTools(){renderTypes();renderIdeas();renderBios();renderFeed()}
/* tabs */
const tabs=$$('[role=tab]');
const selTab=b=>{tabs.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on})};
tabs.forEach((b,i)=>{b.addEventListener('click',()=>selTab(b));b.addEventListener('keydown',e=>{const d=e.key==='ArrowDown'||e.key==='ArrowRight'?1:e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();const n=tabs[(i+d+tabs.length)%tabs.length];selTab(n);n.focus()}})});


score();renderTools();
document.addEventListener('oryx:lang',()=>{score();renderTools();});
}
