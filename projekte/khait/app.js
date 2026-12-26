'use strict';(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const T={en:{
lab:'Website concept by ORYX Studio. Khait is an invented shop: addresses, hours and prices are examples.',
lb2:'Kanafeh, Amsterdam',n1:'Kanafeh',n2:'Coffee and more',n3:'Shops',h1:'Kanafeh that keeps on pulling',
lead:'Khait means thread. Crisp threads on top, long threads of cheese below. Choose yours here and collect it warm.',c1:'Choose your kanafeh',c2:'Find a shop',
s1:'Pastry on top',s1p:'Fine strands of kataifi, buttered and baked until they turn deep orange.',s2:'Syrup and pistachio',s2p:'Warm syrup soaks in, then chopped nuts go over it.',s3:'Cheese below',s3p:'Soft and white. When it is hot, it pulls into long threads.',
mh:'Three ways to have it',mp:'Every plate is one portion, finished when you walk in.',
classic:'Coarse',classicD:'Long loose strands with plenty of crunch.',nablusi:'Fine',nablusiD:'A close, even crumb that melts into the cheese.',pistachio:'Pistachio',pistachioD:'Coarse strands under a thick layer of nuts.',
add:'Add',less:'One less',more:'One more',ch:'Coffee, and something for the way home',
turkish:'Turkish coffee',spanish:'Cardamom latte',iced:'Mint tea',bas:'Basbusa',b1:'1 piece',b2:'500 g',b3:'1 kg',moj:'Basbusa is a semolina cake soaked in syrup. It keeps for three days, if you let it.',
potA:'Copper pot of Turkish coffee in hot sand',cupA:'Turkish coffee in a patterned cup',cvA:'Tray of kanafeh, a slice lifting out with long threads of cheese',
sh:'Three shops in Amsterdam',dub:t=>`It is ${t} in Amsterdam.`,open:t=>`Open until ${t}`,opens:(d,t)=>`Closed, opens ${d} at ${t}`,today:'today',tomorrow:'tomorrow',closed:'Closed',tba:'Opening in spring',tbaP:'The oven is on its way. Until then, De Pijp is ten minutes by bike.',map:'Order from here',call:'',
days:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
bag:n=>n?`Order (${n})`:'Order',dt:'Your order for collection',close:'Close',empty:'Nothing here yet. Pick a kanafeh first.',emptyB:'See the kanafeh',where:'Where do you collect?',when:'Which day?',time:'What time?',tbaS:'from spring',
total:'Total, paid at the shop',go:'Place the order',er:'Pick a time first.',okH:'Your order is ready to go',okP:(s,d,t)=>`Collection at ${s}, ${d} at ${t}.`,okN:'This is a demonstration. Khait is invented, so nothing was sent and nothing was charged.',again:'Start again',
added:n=>`${n} added to the order`,fh:'Khait is a website concept, designed and built by ORYX Studio',
fn:'The shop is invented. Its addresses, opening hours and prices are examples, and orders placed here go nowhere.<br><br>The kanafeh is not a photo. It was modelled and rendered in 3D for this page.<br><br>Coffee photos: Timothy Dachraoui and Vincent Yap, Unsplash.'
},ar:{
lab:'تصميم تجريبي من ORYX Studio. محل «خيط» متخيّل، والعناوين والساعات والأسعار أمثلة.',
lb2:'كنافة في أمستردام',n1:'الكنافة',n2:'القهوة والمزيد',n3:'الفروع',h1:'كنافة تمتد ولا تنقطع',
lead:'اسمنا خيط: خيوط مقرمشة فوق، وخيوط جبنة طويلة تحت. اختر كنافتك هنا واستلمها ساخنة.',c1:'اختر كنافتك',c2:'أقرب فرع',
s1:'العجينة فوق',s1p:'خيوط كنافة رفيعة بالسمنة، تُخبز حتى يصير لونها برتقاليًا غامقًا.',s2:'قطر وفستق',s2p:'قطر دافئ تتشربه العجينة، وفوقه فستق مجروش.',s3:'والجبنة تحت',s3p:'طرية وبيضاء، ولمّا تكون ساخنة تمتد خيوطًا طويلة.',
mh:'ثلاثة أنواع',mp:'كل صحن لشخص واحد، ويُجهّز حين تصل.',
classic:'خشنة',classicD:'خيوط طويلة مفرودة وقرمشة كثيرة.',nablusi:'ناعمة',nablusiD:'وجه ناعم متماسك يذوب مع الجبنة.',pistachio:'بالفستق',pistachioD:'خيوط خشنة تحت طبقة سميكة من الفستق.',
add:'أضف',less:'أنقص واحدة',more:'زد واحدة',ch:'قهوة، وشيء للطريق',
turkish:'قهوة تركية',spanish:'لاتيه بالهيل',iced:'شاي بالنعنع',bas:'بسبوسة',b1:'قطعة',b2:'500 غ',b3:'1 كغ',moj:'البسبوسة كعكة سميد مشرّبة بالقطر، وتبقى طرية ثلاثة أيام.',
potA:'ركوة نحاس فيها قهوة تركية على الرمل الساخن',cupA:'قهوة تركية في فنجان مزخرف',cvA:'صينية كنافة ترتفع منها قطعة بخيوط جبنة طويلة',
sh:'ثلاثة فروع في أمستردام',dub:t=>`الساعة الآن ${t} في أمستردام.`,open:t=>`مفتوح حتى ${t}`,opens:(d,t)=>`مغلق، يفتح ${d} الساعة ${t}`,today:'اليوم',tomorrow:'غدًا',closed:'مغلق',tba:'يفتح في الربيع',tbaP:'الفرن في الطريق. وحتى ذلك الحين، فرع دي بايب على بُعد عشر دقائق بالدراجة.',map:'اطلب من هذا الفرع',call:'',
days:['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],
bag:n=>n?`الطلب (${n})`:'الطلب',dt:'طلبك للاستلام',close:'إغلاق',empty:'لا يوجد شيء بعد. اختر كنافتك أولًا.',emptyB:'شاهد الأنواع',where:'من أي فرع تستلم؟',when:'أي يوم؟',time:'أي ساعة؟',tbaS:'من الربيع',
total:'المجموع، والدفع في الفرع',go:'أرسل الطلب',er:'اختر الساعة أولًا.',okH:'طلبك جاهز للإرسال',okP:(s,d,t)=>`الاستلام من ${s}، ${d} الساعة ${t}.`,okN:'هذا عرض تجريبي. المحل متخيّل، فلم يُرسل شيء ولم يُدفع أي مبلغ.',again:'ابدأ من جديد',
added:n=>`أُضيف إلى الطلب: ${n}`,fh:'«خيط» تصميم تجريبي لموقع، صممه وبرمجه ORYX Studio',
fn:'المحل متخيّل. العناوين وساعات العمل والأسعار أمثلة، والطلبات هنا لا تصل إلى أحد.<br><br>الكنافة ليست صورة، بل مجسّم ثلاثي الأبعاد صُنع لهذه الصفحة.<br><br>صور القهوة: Timothy Dachraoui و Vincent Yap، ‏Unsplash.'
}};
const PL=[['classic',7.5],['nablusi',7.5],['pistachio',9]],DR=[['turkish',3.2],['spanish',4.8],['iced',3]],BA=[['b1',4],['b2',11],['b3',21]];
const PRICE=Object.fromEntries([...PL,...DR,...BA]);
const SH=[{id:'pij',en:'De Pijp',ar:'دي بايب',ad:'Garenstraat 14 (example address)',h:[[12,22],0,[14,22],[14,22],[14,22],[12,23],[12,23]]},
{id:'noo',en:'Noord',ar:'نورد',ad:'Spoelkade 3 (example address)',h:[[12,21],0,0,[15,21],[15,21],[13,22],[12,22]]},
{id:'oos',en:'Oost',ar:'أوست',ad:'Weverspad 27 (example address)'}];
let L='en',t=T.en,cart={},S={shop:0,day:null,time:null};
const eur=v=>'€'+v.toFixed(2),nameOf=k=>k[0]=='b'&&k.length==2?`${t.bas}, ${t[k]}`:t[k],hm=m=>`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`;
function dub(){const o=window.__now?new Date(window.__now):new Date(),p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(o).map(x=>[x.type,x.value]));return{d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),m:+p.hour*60+ +p.minute}}
const dn=(i,d)=>i==0?t.today:i==1?t.tomorrow:t.days[(d+i)%7];
function status(s){const n=dub(),h=s.h[n.d];if(h&&n.m>=h[0]*60&&n.m<h[1]*60)return[1,t.open(h[1]+':00')];for(let i=0;i<8;i++){const x=s.h[(n.d+i)%7];if(x&&(i||n.m<x[0]*60))return[0,t.opens(dn(i,n.d),x[0]+':00')]}}
/* text */
const ctl=k=>cart[k]?`<span class="sp"><button data-dec="${k}" aria-label="${t.less}: ${nameOf(k)}">−</button><span class="num">${cart[k]}</span><button data-inc="${k}" aria-label="${t.more}: ${nameOf(k)}">+</button></span>`:`<button class="ad" data-inc="${k}" aria-label="${t.add}: ${nameOf(k)}">${t.add}</button>`;
function draw(){t=T[L];document.documentElement.lang=L;document.documentElement.dir=L=='ar'?'rtl':'ltr';
$$('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);$$('[data-alt]').forEach(e=>e.alt=t[e.dataset.alt]);$('#cv').setAttribute('aria-label',t.cvA);
const lb=$('#lang');lb.textContent=L=='en'?'العربية':'English';lb.lang=L=='en'?'ar':'en';
$('#pl').innerHTML=PL.map(([k,p])=>`<article class="pl"><div class="im"><img src="img/${k}.webp" width="1100" height="900" alt=""></div><div class="t"><h3>${t[k]}</h3><p class="mut">${t[k+'D']}</p><div class="r"><span class="pr num" dir="ltr">${eur(p)}</span><span data-c="${k}">${ctl(k)}</span></div></div></article>`).join('');
const row=([k,p])=>`<li><span>${t[k]}</span><span class="num" dir="ltr">${eur(p)}</span><span data-c="${k}">${ctl(k)}</span></li>`;
$('#li').innerHTML=`<h2>${t.ch}</h2><ul>${DR.map(row).join('')}</ul><h3>${t.bas}</h3><ul>${BA.map(row).join('')}</ul><p class="note">${t.moj}</p>`;
$('#fn').innerHTML=t.fn;shops();count()}
function shops(){const n=dub();$('#dub').textContent=t.dub(hm(n.m));
$('#wk').innerHTML=SH.map(s=>{const st=s.h&&status(s);
return`<article class="sp1"><div><h3>${s[L]}</h3><address class="mut" dir="ltr" style="text-align:${L=='ar'?'right':'left'}">${s.ad}</address>${st?`<p class="op ${st[0]?'y':''}"><i></i>${st[1]}</p>`:''}<div class="ln">${s.h?`<button data-from="${SH.indexOf(s)}" style="text-decoration:underline;text-underline-offset:4px;min-height:44px">${t.map}</button>`:""}</div></div>`+
(s.h?`<div class="gr">${[1,2,3,4,5,6,0].map((d,i)=>{const h=s.h[d],a=x=>(x-12)/12*100;return`<div class="d ${d==n.d?'td':''}"><span>${t.days[d]}</span><div class="tr">${h?`<b style="left:${a(h[0])}%;right:${100-a(h[1])}%;transition-delay:${i*60}ms"></b>`:''}${d==n.d&&n.m>=720?`<i class="now" style="left:${a(n.m/60)}%"></i>`:''}</div><span class="num">${h?h[0]+':00 – '+h[1]+':00':t.closed}</span></div>`}).join('')}</div>`:`<div class="tba"><p style="font-weight:600">${t.tba}</p><p class="mut">${t.tbaP}</p></div>`)+'</article>'}).join('');$$('.sp1').forEach(e=>io.observe(e))}
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&(e.target.classList.add('in'),io.unobserve(e.target))),{threshold:.25});
function count(){const n=Object.values(cart).reduce((a,b)=>a+b,0);$('#bag').textContent=t.bag(n);$$('[data-c]').forEach(e=>{const h=ctl(e.dataset.c);if(e.dataset.h!==h){e.innerHTML=h;e.dataset.h=h}})}
/* order dialog */
const dl=$('#dl'),days=s=>{const n=dub(),o=[];for(let i=0;i<8&&o.length<5;i++){const h=s.h[(n.d+i)%7];if(!h)continue;const f=Math.max(h[0]*60+15,i?0:Math.ceil((n.m+30)/15)*15),a=[];for(let m=f;m<=h[1]*60-15;m+=15)a.push(m);if(a.length)o.push({i,l:dn(i,n.d),a})}return o};
function order(){const ks=Object.keys(cart),hd=`<div class="dh"><h2 id="dt" style="font-size:18px">${t.dt}</h2><button data-x>${t.close}</button></div>`;
if(!ks.length){dl.innerHTML=hd+`<div class="ok"><p>${t.empty}</p><button class="b" data-x="mn">${t.emptyB}</button></div>`;return}
const s=SH[S.shop],D=days(s);let d=D.find(x=>x.i===S.day)||D[0];S.day=d.i;if(!d.a.includes(S.time))S.time=null;const pb=(on,at,l,dis)=>`<button aria-pressed="${!!on}" ${at} ${dis?'disabled':''}>${l}</button>`;
const st=$('#sl')?.scrollTop;
dl.innerHTML=hd+`<div class="dg"><div><fieldset><legend>${t.where}</legend><div class="ch">${SH.map((x,i)=>pb(i==S.shop,`data-shop="${i}"`,x[L]+(x.h?'':` (${t.tbaS})`),!x.h)).join('')}</div></fieldset><fieldset><legend>${t.when}</legend><div class="ch">${D.map(x=>pb(x==d,`data-day="${x.i}"`,x.l)).join('')}</div></fieldset><fieldset style="margin:0"><legend>${t.time}</legend><div class="ch" id="sl" tabindex="0">${d.a.map(m=>pb(m==S.time,`data-time="${m}"`,hm(m))).join('')}</div></fieldset></div>
<div><ul id="ci">${ks.map(k=>`<li><span>${nameOf(k)}</span>${ctl(k)}<span class="num" dir="ltr">${eur(cart[k]*PRICE[k])}</span></li>`).join('')}</ul><p class="to"><span>${t.total}</span><span class="num" dir="ltr">${eur(ks.reduce((a,k)=>a+cart[k]*PRICE[k],0))}</span></p><button class="b" data-go>${t.go}</button><p id="er" role="alert"></p><p class="note">${t.mp}</p></div></div>`;if(st)$('#sl').scrollTop=st}
function done(){const s=SH[S.shop],n=dub();dl.innerHTML=`<div class="dh"><h2 id="dt" style="font-size:18px">${t.okH}</h2><button data-x>${t.close}</button></div><div class="ok"><ul>${Object.keys(cart).map(k=>`<li>${cart[k]} × ${nameOf(k)}</li>`).join('')}</ul><p style="font-weight:600">${t.okP(s[L],dn(S.day,n.d),hm(S.time))}</p><p class="mut">${t.okN}</p><button class="b" data-rs>${t.again}</button></div>`;dl.scrollTop=0}
const shut=()=>{dl.close();lenis?.start()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target==dl)return shut();if(!b)return;const d=b.dataset;
if(d.inc){const n=!cart[d.inc],r=b.getBoundingClientRect(),inD=dl.contains(b);cart[d.inc]=(cart[d.inc]||0)+1;$('#lv').textContent=t.added(nameOf(d.inc));if(!inD)rope(r.left+r.width/2,r.top+r.height/2);count();if(inD){order();$(`[data-inc="${d.inc}"]`,dl)?.focus()}else if(n)$(`[data-c="${d.inc}"] [data-inc]`)?.focus({preventScroll:true})}
else if(d.dec){const inD=dl.contains(b);if(!--cart[d.dec])delete cart[d.dec];count();if(inD){order();($(`[data-dec="${d.dec}"]`,dl)||$('[data-x]',dl)).focus()}else $(`[data-c="${d.dec}"] button`)?.focus({preventScroll:true})}
else if(d.from){S.shop=+d.from;S.day=null;order();dl.showModal();lenis?.stop()}else if(b.id=='bag'){order();dl.showModal();lenis?.stop()}
else if('x' in d){shut();if(d.x)$('#'+d.x).scrollIntoView()}
else if(d.shop){S.shop=+d.shop;order();$(`[data-shop="${d.shop}"]`,dl).focus()}else if(d.day){S.day=+d.day;order();$(`[data-day="${d.day}"]`,dl).focus()}else if(d.time){S.time=+d.time;order();$(`[data-time="${d.time}"]`,dl).focus({preventScroll:true})}
else if('go' in d){if(S.time==null){$('#er').textContent=t.er}else done()}
else if('rs' in d){cart={};S={shop:0,day:null,time:null};count();shut()}
else if(b.id=='lang'){const k=scrollY/(document.documentElement.scrollHeight-innerHeight);L=L=='en'?'ar':'en';draw();dirty=true;size();window.scrollTo(0,k*(document.documentElement.scrollHeight-innerHeight));tick(true)}});
dl.addEventListener('close',()=>lenis?.start());
/* cheese thread: from the button to the order button, thins and snaps */
const rc=$('#rope'),rx=rc.getContext('2d');let ro=[];
function rope(x,y){if(RM)return;const r=$('#bag').getBoundingClientRect();ro.push({x,y,X:r.left+r.width/2,Y:r.bottom-6,t:performance.now(),k:[...Array(5)].map(()=>[Math.random()*2-1,Math.random()])});if(ro.length==1)requestAnimationFrame(rdraw)}
function rdraw(now){const D=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;if(rc.width!=w*D|0){rc.width=w*D;rc.height=h*D}rx.setTransform(D,0,0,D,0,0);rx.clearRect(0,0,w,h);
ro=ro.filter(o=>now-o.t<1050);for(const o of ro){const a=(now-o.t)/1050,g=clamp(a/.45),e=1-(1-g)**3,ex=o.x+(o.X-o.x)*e,ey=o.y+(o.Y-o.y)*e,s=clamp((a-.5)/.5),len=Math.hypot(ex-o.x,ey-o.y);
rx.lineCap='round';for(const[k,z]of o.k){const sag=(18+k*26)*Math.min(1,len/200),W=(1-e*.72)*(5.5-z*3);const pt=u=>[o.x+k*9*(1-u)+(ex-o.x)*u,o.y+(ey-o.y)*u+Math.sin(Math.PI*u)*sag];
const seg=(u0,u1)=>{if(u1-u0<.01)return;for(const[c,q]of[['#28251230',1.8],['#fbf6e3',0]]){rx.strokeStyle=c;rx.beginPath();const N=26;for(let i=0;i<=N;i++){const u=u0+(u1-u0)*i/N,p=pt(u);i?rx.lineTo(p[0],p[1]+q):rx.moveTo(p[0],p[1]+q)}rx.lineWidth=Math.max(1,W);rx.stroke()}};
const cut=.45+k*.12;if(!s)seg(0,1);else{const q=s*s*(3-2*s);seg(0,cut*(1-q));seg(cut+(1-cut)*q,1)}}
if(g>=1&&!o.p){o.p=1;$('#bag').animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:380,easing:'ease-out'})}}
if(ro.length)requestAnimationFrame(rdraw);else rx.clearRect(0,0,w,h)}
/* hero frames */
const N=32,cv=$('#cv'),cx=cv.getContext('2d'),fr=[],dir=innerWidth<700?'m':'f';let cur=0,tgt=0,dirty=true,lastK='';
async function load(i){const im=new Image;im.src=`${dir}/${String(i).padStart(2,'0')}.webp`;try{await im.decode();fr[i]=im;dirty=true}catch(e){}}
const near=i=>{for(let d=0;d<N;d++){if(fr[i-d])return i-d;if(fr[i+d])return i+d}return-1};
function paint(){const f=cur*(N-1),a=Math.floor(f),b=Math.min(N-1,a+1),k=f-a,A=near(a),B=near(b);if(A<0)return;const mv=Math.abs(tgt-cur)>.0015,key=mv&&A!=B?f.toFixed(2):'s'+near(Math.round(f));if(key==lastK&&!dirty)return;lastK=key;dirty=false;
cx.globalAlpha=1;if(key[0]=='s')cx.drawImage(fr[near(Math.round(f))],0,0,cv.width,cv.height);else{cx.drawImage(fr[A],0,0,cv.width,cv.height);cx.globalAlpha=k;cx.drawImage(fr[B],0,0,cv.width,cv.height);cx.globalAlpha=1}}
/* tatreez: a star and a cypress, cross by cross */
const R='#941c22',O='#c9511b',G='#4d6420',CELL=new Map,PW=30,PH=23;(()=>{const p=(x,y,c)=>CELL.set(x+','+y,c);
for(let y=0;y<=4;y++)for(let k=1;k<=4;k++){const x=k+y,c=(k==1||k==4||y==4)?R:(k==2?O:R);for(const[a,b]of[[x,y],[y,x]])for(const i of[1,-1])for(const j of[1,-1])p(8+a*i,11+b*j,c)}
[1,3,5,3,5,7,5,7,9,1,1].forEach((w,r)=>{for(let i=0;i<w;i++){const o=i-(w-1)/2;p(23+o,6+r,r>8?R:(Math.abs(o)==(w-1)/2||r%3==1?G:'#6d8630'))}});
for(let x=0;x<PW;x++){const z=[0,1,2,1][x%4]>1?1:[0,1,0,1][x%4];p(x,z,R);p(x,PH-1-z,R)}})();
const tz=$$('.tz').map(c=>({c,x:c.getContext('2d'),n:-1}));
function tzs(z){const D=Math.min(2,devicePixelRatio||1),w=z.c.clientWidth,h=z.c.clientHeight;z.c.width=w*D;z.c.height=h*D;const s=h/PH*D;z.s=s;z.l=[];const nc=Math.ceil(w*D/s),off=Math.floor((nc%PW)/2)-PW;for(let gx=0;gx<nc;gx++)for(let y=0;y<PH;y++){const m=((gx-off)%PW+PW)%PW,c=CELL.get(m+','+y);if(c)z.l.push([gx,y,c,gx/nc+((gx*7+y*13)%11)/11*.05])}z.l.sort((a,b)=>a[3]-b[3]);z.n=-1}
function tzd(z,p){const n=Math.round(clamp(p)*z.l.length);if(n==z.n)return;const x=z.x,s=z.s,f=z.n>=0&&n>z.n?z.n:0;if(!f)x.clearRect(0,0,z.c.width,z.c.height);z.n=n;x.lineCap='round';x.lineWidth=s*.27;
for(let i=f;i<n;i++){const[g,y,c]=z.l[i],X=g*s,Y=y*s,a=s*.17,b=s*.83;x.strokeStyle='#28251226';x.beginPath();x.moveTo(X+a,Y+a+s*.09);x.lineTo(X+b,Y+b+s*.09);x.stroke();x.strokeStyle=c;x.beginPath();x.moveTo(X+a,Y+a);x.lineTo(X+b,Y+b);x.stroke();x.strokeStyle=c;x.globalAlpha=1;x.beginPath();x.moveTo(X+b,Y+a);x.lineTo(X+a,Y+b);x.stroke();x.strokeStyle='#ffffff2e';x.lineWidth=s*.08;x.beginPath();x.moveTo(X+b-s*.05,Y+a);x.lineTo(X+a,Y+b-s*.05);x.stroke();x.lineWidth=s*.27}}
function size(){const D=Math.min(2,devicePixelRatio||1),r=[cv.clientWidth,cv.clientHeight],k=Math.min(1440,r[0]*D);cv.width=k;cv.height=k*2/3;dirty=true;tz.forEach(tzs)}
/* loop */
let lenis=null;if(!RM&&matchMedia('(pointer:fine)').matches&&window.Lenis){lenis=new Lenis({lerp:.11,anchors:{offset:-70}})}
const hero=$('#hero'),st=$$('.st'),ph=$$('#cf .ph');let vh=innerHeight,ls=-1;
function tick(force){const y=scrollY;if(y!=ls||force){ls=y;const r=hero.getBoundingClientRect(),q=clamp(-r.top/(r.height-vh));tgt=RM?1:clamp((q-.05)/.8);
const i=RM?-1:q<.1?-1:q<.4?0:q<.7?1:q<=1?2:-1;st.forEach((e,k)=>e.classList.toggle('on',k==i));
for(const z of tz){const b=z.c.getBoundingClientRect();tzd(z,RM?1:(vh-b.top)/(vh*.72))}
if(!RM)for(const p of ph){const b=p.getBoundingClientRect(),k=clamp((vh-b.top)/(vh*.75)),e=1-(1-k)**2;p.style.clipPath=`inset(${12*(1-e)}% ${9*(1-e)}% round 14px)`;p.firstElementChild.style.transform=`translateY(${-10.5*clamp((vh-b.top)/(vh+b.height))}%)`}}
cur+=(tgt-cur)*.16;if(Math.abs(tgt-cur)<.0008)cur=tgt;paint()}
function loop(n){lenis?.raf(n);tick();requestAnimationFrame(loop)}
let W=innerWidth;addEventListener('resize',()=>{vh=innerHeight;if(innerWidth!=W){W=innerWidth;size()}tick(true)});
draw();size();requestAnimationFrame(loop);setInterval(()=>{if(!document.hidden&&!$('#wk').contains(document.activeElement)){const k=$$('.sp1').map(e=>e.classList.contains('in'));shops();$$('.sp1').forEach((e,i)=>k[i]&&e.classList.add('in'))}},60000);
let all=false;(async()=>{await load(0);if(RM){await load(N-1);all=true;return}for(const g of[[31,16],[8,24],[4,12,20,28]])await Promise.all(g.map(load));const r=[...Array(N).keys()].filter(i=>!fr[i]);while(r.length)await Promise.all(r.splice(0,6).map(load));all=true})();
window.__e={ready:()=>all,get cart(){return cart},S};
})()
