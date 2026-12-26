'use strict';(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* shades: level 1..10, page colour, then per channel [sheen, body, depth] fitted to full renders */
const S=[
{n:'Ink',l:1,g:'#c3cdd6',c:[[.95,.05,1.8],[.96,.035,1.6],[1,.045,1.1]]},
{n:'Espresso',l:2,g:'#cfd3c6',c:[[.80,.21,1.4],[.80,.10,1.5],[.80,.055,1.4]]},
{n:'Chestnut',l:4,g:'#c6d2c4',c:[[.60,.50,1.2],[.56,.235,1.35],[.52,.10,1.5]]},
{n:'Redwood',l:4,g:'#c9d6d6',c:[[.62,.56,1.15],[.44,.115,1.5],[.42,.075,1.5]]},
{n:'Copper',l:6,g:'#bfd0d2',c:[[.42,.95,1.05],[.38,.43,1.25],[.34,.13,1.5]]},
{n:'Hazel',l:6,g:'#d2cfda',c:[[.34,.70,1.1],[.40,.49,1.15],[.46,.27,1.3]]},
{n:'Honey',l:8,g:'#c4cfe0',c:[[.16,1.0,1.0],[.18,.80,1.1],[.24,.42,1.35]]},
{n:'Rose',l:9,g:'#c8d8d3',c:[[.10,1.06,.95],[.14,.72,1.1],[.16,.66,1.1]]},
{n:'Ash',l:9,g:'#d9d2cd',c:[[.08,.90,1.05],[.10,.88,1.05],[.12,.88,1.0]]},
{n:'Pearl',l:10,g:'#b9c8dc',c:[[.04,1.13,.82],[.04,1.08,.88],[.08,.97,.98]]}];
const st={now:1,next:4,where:'full',len:'long',fin:null};
/* ---------- hair ---------- */
const N=20,cv=$('#gl'),gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false}),dir=innerWidth<700?'m':'d',tx=[];let ready=0,all=false;
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,B;uniform float mx,sway,T,cut,fall,front,band,asp;uniform vec4 crop;uniform mat3 c0,c1,c2;uniform vec3 place;
float h(float x){return fract(sin(x*91.7)*4375.5);}
float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
float s(vec2 q,vec2 c){q=clamp(q,vec2(.002),vec2(.998));vec2 u=(q+c)*.5;return mix(texture(A,u).r,texture(B,u).r,mx);}
vec3 col(mat3 c,float D,float S){return c[0]*S+c[1]*pow(vec3(D),c[2]);}
void main(){vec2 q=crop.xy+v*crop.zw;q.y=1.-q.y;
 float y=q.y;q.x-=sway*y*y+(sin(T*.8+y*3.2)*.0045+sin(T*1.7+y*7.+q.x*5.)*.0018)*y;
 if(fall>0.){q.y-=fall*fall*1.25;q.x-=(q.y-.6)*fall*.16*sin(q.x*9.);if(q.y<0.)discard;}
 if(q.x<.006||q.x>.994||q.y>.997)discard;float D=s(q,vec2(0,0)),SS=s(q,vec2(1,0))/1.6,a=s(q,vec2(0,1)),I=s(q,vec2(1,1));
 if(a<.004)discard;D/=max(a,.03);SS/=max(a,.03);
 float j=ns(q.x*60.)*.6+ns(q.x*210.)*.4;
 float e=cut+(j-.5)*.05,lim=.39+(cut-.71)*1.45+(j-.5)*.08,k=smoothstep(e+.004,e-.012,I)*(1.-smoothstep(lim,lim+.012,q.y));a*=fall>0.?(1.-k)*(1.-fall):k;if(a<.004)discard;
 // colour runs from root to tip, each strand at its own pace
 float w=smoothstep(0.,.14,front*1.35-I-(j-.5)*.24-.02);
 float pl=mix(1.,smoothstep(place.x,place.y,I+(j-.5)*place.z),step(.001,place.y));
 vec3 base=col(c0,D,SS),old=col(c1,D,SS),neu=col(c2,D,SS);
 vec3 r=mix(old,mix(base,neu,pl),w);
 float bd=exp(-pow((y-band-(j-.5)*.05)/.11,2.));r+=r*SS*bd*1.5+SS*bd*.16;r*=.94+.1*smoothstep(.0,.25,y);
 r=clamp(r,0.,1.);o=vec4(r*a,a);}`;
let P,U={};
function initGL(){const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x};P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
for(const k of['A','B','mx','sway','T','cut','fall','front','band','crop','c0','c1','c2','place'])U[k]=gl.getUniformLocation(P,k);gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
const near=i=>{for(let d=0;d<N;d++){if(tx[i-d])return i-d;if(tx[i+d])return i+d}return-1};
async function load(i){const im=new Image;im.src=`${dir}/${String(i).padStart(2,'0')}.webp`;try{await im.decode()}catch(e){return}const t=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);tx[i]=t;ready++;dirty=true}
const M=s=>[0,1,2].flatMap(k=>s.c.map(x=>x[k]));
const hair={f:0,ft:0,cut:1.2,cutT:1.2,fall:0,front:1,prev:M(S[4]),base:M(S[4]),next:M(S[4]),place:[0,0,0],band:.3,bandT:.3,sway:0,sv:0};let dirty=true;
function draw(o){const F=o.f*(N-1),a=Math.floor(F),b=Math.min(N-1,a+1),A=near(o.snap?Math.round(F):a),B=near(o.snap?Math.round(F):b);if(A<0)return;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx[A]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tx[B]);
gl.uniform1f(U.mx,o.snap?0:F-a);gl.uniform1f(U.sway,o.sway||0);gl.uniform1f(U.T,o.T||0);gl.uniform1f(U.cut,o.cut);gl.uniform1f(U.fall,o.fall||0);gl.uniform1f(U.front,o.front);gl.uniform1f(U.band,o.band);gl.uniform4fv(U.crop,o.crop||[0,0,1,1]);gl.uniformMatrix3fv(U.c0,false,o.base);gl.uniformMatrix3fv(U.c1,false,o.prev);gl.uniformMatrix3fv(U.c2,false,o.next);gl.uniform3fv(U.place,o.place);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
function size(){const D=Math.min(2,devicePixelRatio||1),r=cv.getBoundingClientRect(),h=Math.min(dir=='m'?1100:1400,r.height*D);cv.height=h;cv.width=h*5/7;dirty=true}
/* swatches are cut from the same lock */
const chips=[];
function mkChips(){const w=cv.width,h=cv.height;S.forEach((s,i)=>{const m=M(s);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);draw({f:1,snap:1,cut:2,front:9,band:.3,crop:[.36,.40,.20,.24],base:m,prev:m,next:m,place:[0,0,0]});const c=document.createElement('canvas');c.width=150;c.height=252;c.getContext('2d').drawImage(cv,0,0,w,h,0,0,150,252);chips[i]=c});dirty=true;sw()}
function sw(){for(const[id,k]of[['s0','next'],['s1','now'],['s2','next']]){const e=$('#'+id);if(!e.children.length)e.innerHTML=S.map((s,i)=>`<button data-k="${k}" data-i="${i}" aria-label="${s.n}" title="${s.n}" style="background:rgb(${s.c.map(c=>Math.round(255*Math.min(1,c[0]*.05+c[1]*.6**c[2])))})"><canvas width="150" height="252"></canvas></button>`).join('');$$('button',e).forEach((b,i)=>{b.setAttribute('aria-pressed',st[k]==i);if(chips[i]&&!b.d){b.d=1;$('canvas',b).getContext('2d').drawImage(chips[i],0,0)}})}}
/* ---------- plan ---------- */
const hm=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):''),r5=v=>Math.round(v/5)*5,r15=v=>Math.ceil(v/15)*15;
function plan(){const a=S[st.now],b=S[st.next],up=b.l-a.l,W={full:[95,120,'all over'],bal:[145,180,'balayage'],tip:[80,105,'on the ends']}[st.where],L={long:1,mid:.9,bob:.8}[st.len],s=[];
if(st.now==st.next&&st.len=='long')return{v:[45],p:45,s:[['Gloss to bring your shade back',45,45]],t:'Gloss'};
if(st.now==st.next)return{v:[50],p:58,s:[['Cut and dry',50,58]],t:'Cut and dry'};
const visits=up<=5?1:up<=7?2:3,z=st.where=='tip'?.7:1;
if(up<-4)s.push(['Warm base, so the dark shade holds',30,30]);
if(up>0)s.push([visits>1?`Lift ${up} levels, over ${visits} visits`:`Lift ${up} level${up>1?'s':''}`,r15((up*17+(visits-1)*45)*z*L),r5(up*21*z*L)]);
s.push([`${b.n}, ${W[2]}`,r15(W[1]*L),r5(W[0]*L)]);
if([7,8,9].includes(st.next))s.push(['Toner for a clean, even shade',30,35]);
if(st.len!='long')s.push([st.len=='bob'?'Cut to a bob':'Cut to the shoulder',45,48]);
const T=s.reduce((x,y)=>x+y[1],0),p=s.reduce((x,y)=>x+y[2],0),v=visits==1?[T]:Array.from({length:visits},(_,i)=>r15(T/visits));return{v,p,s,t:`${a.n} to ${b.n}, ${W[2]}`}}
let PL,shown={p:0,t:0};
function rplan(){PL=plan();const T=PL.v.reduce((a,b)=>a+b,0);$('#pl').innerHTML=`<div class="t n"><span><b>${PL.v.length}</b>visit${PL.v.length>1?'s':''}</span><span><b id="q1"></b>in the chair</span><span><b id="q2"></b>in total</span></div><ol class="n">${PL.s.map(x=>`<li><span>${x[0]}</span><span>€${x[2]}</span></li>`).join('')}</ol><a class="b" href="#bk">Book ${PL.v.length>1?'the first visit':'this'}</a>`;
const f={...shown},t0=performance.now(),go=n=>{const k=RM?1:cl((n-t0)/600),e=1-(1-k)**3;shown={p:f.p+(PL.p-f.p)*e,t:f.t+(T-f.t)*e};const a=$('#q1'),b=$('#q2');if(!a)return;a.textContent=hm(k<1?r5(shown.t):T);b.textContent='€'+Math.round(shown.p);k<1&&requestAnimationFrame(go)};go(t0);book()}
/* ---------- booking ---------- */
const TM=[{n:'Maja',d:[2,3,4,5]},{n:'Ilse',d:[3,4,5,6]},{n:'Jonas',d:[2,4,5,6]}],B={who:0,day:0,at:null,done:false},OH={2:[9,18],3:[9,18],4:[11,20],5:[9,18],6:[9,15]},DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function days(){const o=[],d=new Date;d.setHours(12,0,0,0);while(o.length<6){d.setDate(d.getDate()+1);if(TM[B.who].d.includes(d.getDay()))o.push(new Date(d))}return o}
function busy(d){const h=OH[d.getDay()],k=d.getDate()*7+B.who*13+d.getMonth()*3,o=[];const a=h[0]*60+[0,60,90,240,300][k%5],l=[45,60,90,60][k%4];o.push([a,Math.min(h[1]*60,a+l)]);if(k%3==0)o.push([h[1]*60-75,h[1]*60]);return o}
function slots(d,len){const h=OH[d.getDay()],z=busy(d),o=[];for(let m=h[0]*60;m+len<=h[1]*60;m+=15)if(!z.some(([a,b])=>m<b&&m+len>a))o.push(m);return o}
const tm=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');let D;
function book(){D=days();const len=PL.v[0];B.day=Math.min(B.day,5);let ds=D.map(d=>slots(d,len));if(!ds[B.day].length){const i=ds.findIndex(x=>x.length);if(i>=0)B.day=i}const d=D[B.day],z=ds[B.day],h=OH[d.getDay()],X=m=>(m-h[0]*60)/((h[1]-h[0])*60)*100;if(!z.includes(B.at))B.at=z.length?z.reduce((a,b)=>Math.abs(b-(B.at??600))<Math.abs(a-(B.at??600))?b:a):null;
$('#who').innerHTML=TM.map((t,i)=>`<button data-who="${i}" aria-pressed="${i==B.who}">${t.n}</button>`).join('');
$('#dy').innerHTML=D.map((x,i)=>`<button data-day="${i}" aria-pressed="${i==B.day}" ${ds[i].length?'':'disabled style="opacity:.4"'}><small>${DN[x.getDay()]}</small><span class="n">${x.getDate()}</span></button>`).join('');
const tl=$('#tl');if(!$('b',tl)){tl.innerHTML='<b><canvas width="600" height="100"></canvas><span></span></b>'}$$('i',tl).forEach(e=>e.remove());busy(d).forEach(([a,b])=>{const i=document.createElement('i');i.style.cssText=`left:${X(a)}%;width:${X(b)-X(a)}%`;tl.append(i)});
const b=$('b',tl);b.style.display=B.at==null?'none':'';if(B.at!=null){b.style.left=X(B.at)+'%';b.style.width=len/((h[1]-h[0])*60)*100+'%';$('span',b).textContent=len>=90?TM[B.who].n:'';if(chips[st.next]){const c=$('canvas',b).getContext('2d');c.save();c.translate(0,100);c.rotate(-Math.PI/2);c.drawImage(chips[st.next],0,0,100,600);c.restore()}}
$('#hr').innerHTML=Array.from({length:Math.floor((h[1]-h[0])/3)+1},(_,i)=>`<span>${h[0]+i*3}:00</span>`).join('');$('#wn').textContent=B.at==null?'':`${tm(B.at)} to ${tm(B.at+len)}`;
const every=z.filter((m,i)=>m%30==0||z.length<6);$('#ti').innerHTML=(every.length?every:z).map(m=>`<button class="n" data-at="${m}" aria-pressed="${m==B.at}">${tm(m)}</button>`).join('');
const when=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
$('#sm').innerHTML=B.done?`<h3>See you ${DN[d.getDay()]=='Sat'?'on Saturday':'on '+when.split(' ')[0].replace(',','')}</h3><dl class="n"><div><dt>When</dt><dd>${when}, ${tm(B.at)}</dd></div><div><dt>With</dt><dd>${TM[B.who].n}</dd></div></dl><p class="note" style="margin:0 0 16px">This is a demonstration. Lokke is invented, so nothing was booked or sent.</p><button class="b" data-re>Change it</button>`:
`<h3>${PL.t}</h3><dl class="n"><div><dt>When</dt><dd>${when}, ${B.at==null?'':tm(B.at)}</dd></div><div><dt>With</dt><dd>${TM[B.who].n}</dd></div><div><dt>${PL.v.length>1?'First of '+PL.v.length+' visits':'Time'}</dt><dd>${hm(len)}</dd></div><div><dt>Total</dt><dd>€${PL.p}</dd></div></dl><button class="b" data-bk>Book this time</button><p class="note">Pay in the studio. Move or cancel up to a day before.</p>`}
let drag=null;const tl=$('#tl');const toT=e=>{const r=tl.getBoundingClientRect(),h=OH[D[B.day].getDay()],len=PL.v[0],m=h[0]*60+(e.clientX-r.left)/r.width*(h[1]-h[0])*60-(drag?.o??len/2),z=slots(D[B.day],len);if(!z.length)return;const n=z.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a);if(n!=B.at){B.at=n;B.done=false;book()}};
tl.addEventListener('pointerdown',e=>{const r=tl.getBoundingClientRect(),h=OH[D[B.day].getDay()],m=h[0]*60+(e.clientX-r.left)/r.width*(h[1]-h[0])*60;drag={o:m>=B.at&&m<=B.at+PL.v[0]?m-B.at:PL.v[0]/2};tl.setPointerCapture(e.pointerId);toT(e)});tl.addEventListener('pointermove',e=>drag&&toT(e));for(const k of['pointerup','pointercancel'])tl.addEventListener(k,()=>drag=null);
/* ---------- state to screen ---------- */
const CUT={long:1.2,mid:.84,bob:.71};
function apply(k){const a=S[st.now],b=S[st.next];$('#nm').textContent=b.n;$('#n1').textContent=a.n;$('#n2').textContent=b.n;document.documentElement.style.setProperty('--g',b.g);$('meta[name=theme-color]').content=b.g;
for(const[i,v,s]of[['wh','w','where'],['le','l','len']])$$('#'+i+' button').forEach(x=>x.setAttribute('aria-pressed',x.dataset[v]==st[s]));$$('#fi button').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.f==(st.fin??1)));sw();rplan();
if(k=='col'){hair.prev=hair.front>.6?hair.mix||hair.next:hair.prev;hair.base=M(a);hair.next=M(b);hair.front=RM?1.4:0;hair.place={full:[0,0,0],bal:[.30,.66,.45],tip:[.58,.80,.30]}[st.where];hair.mix=hair.next}
if(k=='len'){const c=CUT[st.len];if(c<hair.cutT&&!RM){hair.cut=c;hair.fall=.001}hair.cutT=c}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.k){st[d.k]=+d.i;B.done=false;apply('col')}else if(d.w){st.where=d.w;B.done=false;apply('col')}else if(d.l){st.len=d.l;B.done=false;apply('len')}else if(d.f){st.fin=+d.f;apply()}
else if(d.who){B.who=+d.who;B.done=false;book();$(`[data-who="${d.who}"]`).focus()}else if(d.day){B.day=+d.day;B.done=false;book();$(`[data-day="${d.day}"]`).focus()}else if(d.at){B.at=+d.at;B.done=false;book();$(`[data-at="${d.at}"]`)?.focus()}else if('bk'in d){B.done=true;book()}else if('re'in d){B.done=false;book()}});
/* hours */
(()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Copenhagen',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date).map(x=>[x.type,x.value])),d=DN.indexOf(p.weekday),m=+p.hour*60+ +p.minute,h=OH[d];let t;if(h&&m>=h[0]*60&&m<h[1]*60)t=`Open now, until ${h[1]}:00`;else for(let i=h&&m<h[0]*60?0:1;i<8;i++){const x=OH[(d+i)%7];if(x){t=`Closed now, opens ${i==0?'today':i==1?'tomorrow':'on '+['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][(d+i)%7]} at ${x[0]}:00`;break}}$('#op').textContent=t;$('#hs').innerHTML=[1,2,3,4,5,6,0].map(i=>`<tr class="${i==d?'now':''}"><td>${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][i]}</td><td>${OH[i]?OH[i][0]+':00 to '+OH[i][1]+':00':'closed'}</td></tr>`).join('')})();
/* ---------- loop ---------- */
let lenis=null;if(!RM&&matchMedia('(pointer:fine)').matches&&window.Lenis)lenis=new Lenis({lerp:.11,anchors:{offset:-34}});
const co=$('#co'),hi=$('#hi'),stg=$('#st'),fl=$('#fl');let ly=scrollY,mxp=0,last=0,T=0;
addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;const r=cv.getBoundingClientRect();if(r.bottom<0)return;hair.bandT=cl((e.clientY-r.top)/r.height,.05,.95);const dx=e.clientX-mxp;mxp=e.clientX;if(e.clientX>r.left&&e.clientX<r.right)hair.sv+=cl(dx,-40,40)*.0009},{passive:true});
function frame(n){requestAnimationFrame(frame);lenis?.raf(n);const dt=Math.min(.05,(n-last)/1000||.016);last=n;const y=scrollY,dy=y-ly;ly=y;$('header').classList.toggle('s',y>$('#top').offsetHeight-(innerWidth<900?innerHeight*.54+10:80));
if(!gl||!ready)return;const r=stg.getBoundingClientRect();if(!RM){const f=fl.getBoundingClientRect();if(f.top<innerHeight&&f.bottom>0)$$('li',fl).forEach(l=>l.style.setProperty('--x',cl(1-l.getBoundingClientRect().left/innerWidth)))}
if(r.bottom<=0)return;T+=dt;
const q=cl(y/Math.max(1,co.offsetTop-innerHeight*.25));hair.ft=st.fin??(RM?1:cl(q*1.05));hair.f+=(hair.ft-hair.f)*(1-Math.exp(-dt*(st.fin==null?9:4)));if(Math.abs(hair.ft-hair.f)<.002)hair.f=hair.ft;
hair.front=Math.min(1.4,hair.front+dt*.95);hair.band+=(hair.bandT+(q*.25)-hair.band)*(1-Math.exp(-dt*3));hair.sv+=cl(dy,-60,60)*.00003;hair.sv+=(-hair.sway*26-hair.sv*2.6)*dt;hair.sway=cl(hair.sway+hair.sv*dt*6,-.09,.09);if(RM)hair.sway=0;
if(hair.fall>0){hair.fall+=dt*.95;if(hair.fall>=1)hair.fall=0}else if(hair.cut<hair.cutT)hair.cut=Math.min(hair.cutT,hair.cut+dt*.7);
if(RM&&!dirty&&hair.front>=1.4&&hair.f==hair.ft&&hair.cut==hair.cutT)return;dirty=false;
gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);const o={...hair,T:RM?0:T,snap:Math.abs(hair.ft-hair.f)<.004,fall:0};draw(o);if(hair.fall>0)draw({...o,fall:hair.fall})}
let w0=innerWidth;addEventListener('resize',()=>{if(innerWidth!=w0||innerWidth>=900){w0=innerWidth;size()}});
sw();if(gl){try{initGL();size();apply('col');hair.front=1.4;hair.prev=hair.next;requestAnimationFrame(frame);(async()=>{await load(0);await load(19);mkChips();book();for(const g of[[10],[5,15],[2,7,12,17]])await Promise.all(g.map(load));const r=[...Array(N).keys()].filter(i=>!tx[i]);while(r.length)await Promise.all(r.splice(0,4).map(load));all=true})()}catch(e){console.error(e)}}else{stg.classList.add('f');apply();all=true}
window.__e={ready:()=>all,hair,st,B,plan};
})()
