import{flour,word}from'./flour.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(pointer:fine)').matches,root=document.documentElement;
const W=word(),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
// the handwriting is also the logo
const d=W.strokes.map(s=>'M'+s.map(([x,y])=>x.toFixed(2)+' '+(2.1-y).toFixed(2)).join('L')).join('');
const mark=`<svg class="mark" viewBox="-.1 -.1 ${(W.w+.3).toFixed(2)} 2.35" aria-hidden="true"><path d="${d}"/></svg>`;
$('.logo').innerHTML=mark;$('.mk').innerHTML=mark;

let lenis;if(fine&&!calm){lenis=new Lenis({lerp:.11});}
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();const y=a.getAttribute('href')=='#top'?0:t.getBoundingClientRect().top+scrollY-(t.id=='order'?80:0);lenis?lenis.scrollTo(y,{duration:1.4}):scrollTo({top:y,behavior:calm?'auto':'smooth'});if(t.id=='order')$('#t').focus({preventScroll:true})}));

/* ---------- the bench ---------- */
const cv=$('#c'),F=calm?null:(()=>{try{return flour(cv,{flour:'img/flour.webp',bench:'img/bench.webp',focus:[.585,.5]})}catch(e){return null}})();
let dirty=true,ready=false,vw=0,vh=0,pen=null;
const place=()=>{const u=vw*(vw<700?.84:vw<1100?.72:.66)/W.w;return{u,x:(vw-W.w*u)/2-u*.1,y:Math.min(vh*.47+u*.6,vh*.6)}};
const seg=(s,i,P)=>F.rub(P.x+s[i-1][0]*P.u,P.y-s[i-1][1]*P.u,P.x+s[i][0]*P.u,P.y-s[i][1]*P.u,P.u*.115,.045);
const writeAll=()=>{const P=place();for(const s of W.strokes)for(let i=1;i<s.length;i++)seg(s,i,P)};
const write=()=>{const P=place();pen={P,s:0,i:1,wait:.0}};
function resize(force){const w=innerWidth,h=$('#bench .pin').clientHeight;if(!force&&w==vw&&Math.abs(h-vh)<120)return;vw=w;vh=h;if(F&&ready){F.size(w,h,Math.min(devicePixelRatio,w<700?2:1.5));pen=null;writeAll();dirty=true}}
if(F){F.load().then(()=>{ready=true;vw=innerWidth;vh=$('#bench .pin').clientHeight;F.size(vw,vh,Math.min(devicePixelRatio,vw<700?2:1.5));dirty=true;F.draw();$('.still').style.visibility='hidden';scrollY>40?writeAll():setTimeout(write,350)}).catch(()=>{root.classList.add('nogl');cv.remove()});
  cv.addEventListener('webglcontextlost',()=>{root.classList.add('nogl');$('.still').style.visibility='';cv.remove();ready=false});
  let last=null;
  const mv=e=>{const r=cv.getBoundingClientRect();for(const q of(e.getCoalescedEvents?.()||[e])){const x=q.clientX-r.left,y=q.clientY-r.top;if(last&&ready){const press=e.buttons||e.pointerType!='mouse';F.rub(last[0],last[1],x,y,(press?1:.42)*clamp(vw*.017,12,34),press?.05:.03);dirty=true}last=[x,y]}};
  cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();last=[e.clientX-r.left,e.clientY-r.top]});
  cv.addEventListener('pointermove',mv);for(const n of['pointerleave','pointercancel','pointerup'])cv.addEventListener(n,e=>{if(n!='pointerup'||e.pointerType!='mouse')last=null});
}else{root.classList.add('nogl');cv.remove()}
let sift=0;$('#sift').addEventListener('click',()=>{sift=1;pen=null});

/* ---------- the bread ---------- */
const B=[
 ['croissant','Croissant',2.9,[420,570],'Three days of folding, French butter. Contains wheat, milk, egg.'],
 ['baguette','Baguette',3.2,[420,690,930],'Three bakes a day, because it is best within the hour. Contains wheat.'],
 ['country','Country loaf',6.8,[450,660],'900 g, wheat and emmer sourdough with a dark crust. Contains wheat.'],
 ['rye','Rye tin',7.2,[480],'1 kg, whole rye with sunflower seeds. Better on the second day. Contains rye.'],
 ['bun','Cardamom bun',3.6,[510,810],'Knotted by hand, brushed with butter and sugar. Contains wheat, milk, egg.'],
 ['grain','Field loaf',6.9,[540],'800 g, wholemeal wheat with a soft crumb. Contains wheat.'],
 ['milk','Malt loaf',5.9,[600],'700 g, dark malt and milk, slices well for toast. Contains wheat, barley, milk.'],
 ['focaccia','Tomato focaccia',4.5,[660],'A square for lunch, with rosemary and garlic. Contains wheat.']];
const lo=420,hi=1080,WARM=75,fm=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0'),eur=n=>'€'+n.toFixed(2);
const Q=Object.fromEntries(B.map(b=>[b[0],0]));let day=0,active='';
const rows=$('#rows'),pm=p=>`<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${p}"/></svg>`;
rows.innerHTML=B.map(([k,n,p,o,t])=>`<div class="row" data-k="${k}"><span class="pic"><img src="img/${k}-t.webp" alt="" width="220" height="220"></span><div><h3><button type="button" class="nm" aria-expanded="false">${n}</button></h3><div class="st"></div></div>
<div class="track" aria-hidden="true">${o.map(m=>`<b style="--x:${(m-lo)/(hi-lo)*100}%;--w:${WARM/(hi-lo)*100}%"></b>`).join('')}</div>
<div class="buy"><span class="pr num">${eur(p)}</span><div class="stp"><button type="button" class="m z" aria-label="One ${n} less" tabindex="-1">${pm('M0 6h12')}</button><span class="q num"></span><button type="button" class="p" aria-label="Add one ${n}">${pm('M6 0v12M0 6h12')}</button></div></div>
<div class="det"><div><img loading="lazy" src="img/${k}.webp" alt="${n}"><p class="dim">${t}</p></div></div></div>`).join('');
const wide=matchMedia('(min-width:1024px)');
$('#ph').innerHTML=B.map(([k,n])=>`<img src="img/${k}.webp" loading="lazy" alt="${n}" data-k="${k}">`).join('');
function show(k){if(k==active)return;active=k;const b=B.find(b=>b[0]==k);$$('#ph img').forEach(i=>{const on=i.dataset.k==k;if(i.classList.contains('on')&&!on){$$('#ph .old').forEach(o=>o.classList.remove('old'));i.className='old'}else if(on)i.className='on';});$('#sn').textContent=b[1];$('#sd').textContent=b[4]}
rows.querySelectorAll('.row').forEach(r=>{const k=r.dataset.k;
  r.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse'&&wide.matches)show(k)});r.addEventListener('focusin',()=>wide.matches&&show(k));
  const open=()=>{if(wide.matches)return show(k);const o=!r.classList.contains('open');$$('.row.open').forEach(x=>{x.classList.remove('open');x.querySelector('.nm').ariaExpanded='false'});r.classList.toggle('open',o);r.querySelector('.nm').ariaExpanded=o};
  r.querySelector('.nm').addEventListener('click',open);r.querySelector('.pic').addEventListener('click',open);
  r.querySelector('.p').addEventListener('click',()=>{Q[k]=Math.min(9,Q[k]+1);show(k);paint()});r.querySelector('.m').addEventListener('click',()=>{Q[k]=Math.max(0,Q[k]-1);paint()})});
// the next six open days, Monday is closed
const today=new Date(),days=[];for(let i=0;days.length<6;i++){const x=new Date(today);x.setDate(x.getDate()+i);const m=today.getHours()*60+today.getMinutes();if(x.getDay()==1||(i==0&&m>hi-30))continue;days.push({x,i})}
const dn=(o,l)=>o.i==0?'Today':o.i==1?'Tomorrow':o.x.toLocaleDateString('en-GB',l?{weekday:'long',day:'numeric',month:'long'}:{weekday:'short',day:'numeric'});
$('#days').innerHTML=days.map((o,i)=>`<label><input type="radio" name="d" value="${i}"${i?'':' checked'}><span>${dn(o)}</span></label>`).join('');
const T=$('#t');
function stock(o,t){let l=-1;for(const m of o)if(m<=t)l=m;return l}
function paint(){const o=days[day];if(o.i==0){const n=new Date(),m=Math.ceil((n.getHours()*60+n.getMinutes()+15)/15)*15;if(+T.value<m)T.value=m}
  const t=+T.value;$('#f').style.setProperty('--t',(t-lo)/(hi-lo));$('#tm').textContent=fm(t);T.setAttribute('aria-valuetext',fm(t));
  let n=0,sum=0,late=0;const list=[];
  for(const[k,nm,p,outs]of B){const r=rows.querySelector(`[data-k=${k}]`),l=stock(outs,t),hot=l>=0&&t-l<=WARM,q=Q[k];
    r.classList.toggle('hot',hot);r.classList.toggle('no',l<0);
    r.querySelector('.st').textContent=l<0?`First tray at ${fm(outs[0])}`:t-l<=5?'Straight from the oven':hot?`Still warm, out at ${fm(l)}`:`Baked at ${fm(l)}`;
    r.querySelector('.q').textContent=q||'';const m=r.querySelector('.m');m.classList.toggle('z',!q);m.tabIndex=q?0:-1;
    if(q){n+=q;sum+=q*p;list.push(`${q} × ${nm}`);if(l<0)late=Math.max(late,outs[0])}}
  $('#cnt').textContent=n;$('#ok').textContent='';
  $('#sum').innerHTML=!n?'<span class="dim">Nothing in the bag yet. Add bread with the plus.</span>':late?`${list.join(', ')}.<br><span style="color:var(--warmtx)">Not everything is baked by ${fm(t)}. Come from ${fm(late)} on.</span>`:`${list.join(', ')}.<br><b class="num">${eur(sum)}</b>, paid at the counter. ${dn(o,1)}, ${fm(t)}.`;
  $('#go').disabled=!n||!!late}
T.addEventListener('input',paint);$('#days').addEventListener('change',e=>{day=+e.target.value;paint()});
$('#go').addEventListener('click',()=>{$('#ok').textContent=`This is where your confirmation appears. It is a design demo, so nothing was sent.`});
show('country');paint();

/* ---------- hours ---------- */
{const H=[['Monday',null],['Tuesday to Friday',[420,1080]],['Saturday',[420,1080]],['Sunday',[420,1080]]],g=today.getDay(),ti=g==1?0:g==6?2:g==0?3:1;H[3][1]=[420,1080];
$('#hours').insertAdjacentHTML('beforeend',H.map(([n,h],i)=>`<tr${i==ti?' class="t"':''}><th scope="row">${n}</th><td>${h?fm(h[0])+' to '+fm(h[1]):'Closed, we sleep'}</td></tr>`).join(''));
const m=today.getHours()*60+today.getMinutes(),op=g!=1&&m>=lo&&m<hi;$('#now').className=op?'o':'';$('#now').textContent=op?`Open now, until ${fm(hi)}`:`Closed now, open ${g==0&&m>=hi||g==1?'Tuesday':m<lo?'today':'tomorrow'} from ${fm(lo)}`}

/* ---------- the night ---------- */
const night=$('#night'),tape=$('#tape'),figs=$$('#tape figure'),pics=figs.map(f=>f.querySelector('img'));
if(calm){root.classList.add('flat');$('#clock').textContent='16:00 to 7:00'}
let tw=0,cen=[];const meas=()=>{tape.style.transform='';tw=Math.max(0,tape.scrollWidth-innerWidth);cen=figs.map(f=>f.offsetLeft+f.offsetWidth/2)};
const C=[[0,[239,237,233]],[.24,[222,208,194]],[.33,[58,58,82]],[.5,[17,20,32]],[.80,[24,27,42]],[.89,[206,178,158]],[1,[239,229,216]]];
const col=k=>{let i=1;while(i<C.length-1&&C[i][0]<k)i++;const[a,x]=C[i-1],[b,y]=C[i],t=clamp((k-a)/(b-a));return x.map((v,j)=>Math.round(mix(v,y[j],t)))};
let nk=-1;
function drawNight(){const r=night.getBoundingClientRect(),k=clamp(-r.top/(r.height-innerHeight));if(calm||r.top>innerHeight||r.bottom<0||k==nk)return;nk=k;const x=k*tw;tape.style.transform=`translate3d(${-x}px,0,0)`;
  // the clock reads the photo in the middle of the screen
  const m=x+innerWidth*mix(cen[0]/innerWidth,1-(tape.scrollWidth-cen.at(-1))/innerWidth,k);let i=0;while(i<cen.length-2&&cen[i+1]<m)i++;const a=+figs[i].dataset.t,b=+figs[i+1].dataset.t,t=Math.round(mix(a,b,clamp((m-cen[i])/(cen[i+1]-cen[i])))/5)*5%1440;$('#clock').textContent=fm(t);
  const c=col(k),l=(c[0]*.3+c[1]*.59+c[2]*.11)/255;night.style.setProperty('--nb',`rgb(${c})`);night.style.setProperty('--nc',l>.46?'#1D2740':'#F4F1EC');
  pics.forEach((p,j)=>p.style.setProperty('--p',clamp((cen[j]-x-innerWidth/2)/innerWidth,-1,1)*-7-6.9+'%'))}

/* ---------- one loop ---------- */
const hd=$('#hd'),bh=$('#bh'),bench=$('#bench'),htx=$('#htx');let ly=scrollY,up=false,lt=0,pk=-1;
function frame(ts){const dt=Math.min(.25,(ts-lt)/1000||.016);lt=ts;lenis?.raf(ts);const y=scrollY,ih=innerHeight;
  if(Math.abs(y-ly)>5){up=y>ly&&y>ih*1.2;ly=y}
  const bb=bench.getBoundingClientRect(),inB=bb.bottom>0;
  const nr=night.getBoundingClientRect(),fr=$('footer').getBoundingClientRect(),cr=$('#cut').getBoundingClientRect();const nd=!calm&&nr.top<30&&nr.bottom>30;
  const wipe=clamp(-bb.top/(bb.height-vh)/.82);
  hd.classList.toggle('up',up);hd.classList.toggle('solid',bb.bottom<60&&!nd&&!(cr.top<30&&cr.bottom>30));
  hd.classList.toggle('on-dark',(F&&inB&&bb.bottom>40&&wipe*vh>26)||(cr.top<30&&cr.bottom>30)||fr.top<30||(nd&&getComputedStyle(night).getPropertyValue('--nc').includes('F4')));
  bh.classList.toggle('low',!up);$('.logo').classList.toggle('in',!F||!inB||wipe>.75);
  if(F&&ready&&inB){
    if(sift>0){sift-=dt/1.1;F.sift(.10);dirty=true;if(sift<=0){F.sift(1);write()}}
    if(pen){let n=Math.max(1,Math.round(dt*150));if(pen.wait>0){pen.wait-=dt}else while(n--&&pen){const s=W.strokes[pen.s];seg(s,pen.i,pen.P);if(++pen.i>=s.length){pen.s++;pen.i=1;if(pen.s>=W.strokes.length)pen=null;else pen.wait=.13;break}}dirty=true}
    if(wipe!=pk){pk=wipe;F.edge=wipe>0?wipe*1.05:0;F.lit=clamp(wipe*2.2);htx.style.clipPath=`inset(${clamp((wipe*1.05*vh-htx.offsetTop)/htx.offsetHeight)*100}% 0 0 0)`;htx.style.visibility=wipe>.97?'hidden':'';dirty=true}
    if(dirty){F.draw();dirty=false}}
  drawNight();
  if(!calm&&cr.top<ih&&cr.bottom>0)$('[data-py]').style.setProperty('--p',-clamp((ih-cr.top)/(ih+cr.height))*10.5+'%');
  requestAnimationFrame(frame)}
addEventListener('resize',()=>{resize();meas();nk=-1});addEventListener('load',()=>{meas();nk=-1});meas();document.fonts?.ready.then(()=>{meas();nk=-1});
requestAnimationFrame(frame);
window.__e={ready:()=>ready&&!pen};
