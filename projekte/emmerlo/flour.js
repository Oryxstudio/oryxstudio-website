// Flour on a bench: a height field the finger pushes aside. Raw WebGL2.
export function flour(canvas,opt){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
  if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
  const VS=`#version 300 es
  out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p;gl_Position=vec4(p*2.-1.,0,1);}`;
  const N=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.)*.27+ns(p*4.1+3.)*.15+ns(p*8.3)*.08;}`;
  // r = height, 1 is an even layer. The brush takes flour from the middle and leaves it at the rim.
  const SIM=`#version 300 es
  precision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform vec4 seg;uniform vec4 b;uniform vec2 sz;uniform vec3 w;${N}
  void main(){float h=texture(s,u).r;vec2 p=u*sz;
   if(w.x>.5){ // seed or sift: add flour back in soft clouds
     float n=.62+.75*fb(p/150.+vec2(p.y/600.,0.))+.10*fb(p/24.);h=mix(h,n,w.y*smoothstep(.0,.6,w.y+fb(p/90.)-.5));}
   if(b.x>0.){vec2 a=seg.xy,c=seg.zw,d=c-a;float t=clamp(dot(p-a,d)/max(dot(d,d),1e-4),0.,1.);
     float r=b.x*(1.+(ns(p/b.x*2.2)-.5)*.16);float q=distance(p,a+d*t)/r;
     float cut=1.-smoothstep(.55,1.04,q);float keep=.02+.10*smoothstep(.45,.75,ns(p/3.1));
     float rim=smoothstep(.72,1.08,q)*(1.-smoothstep(1.02,1.75,q));
     float nh=mix(h,min(h,keep),cut*b.y);
     nh+=rim*b.z*(.45+.9*ns(p/7.))*smoothstep(.12,.5,h);h=min(nh,2.1);}
   o=vec4(h,0,0,1);}`;
  const DRAW=`#version 300 es
  precision highp float;in vec2 u;out vec4 o;uniform sampler2D s,f,g;uniform vec2 sz,px,fs,go,gs;uniform float dpr,lit,edge,fade;${N}
  float E;float H(vec2 q){float h=texture(s,q).r;if(edge<=0.)return h;float y=q.y*px.y/dpr-E;return mix(h,.03,smoothstep(-5.,3.,y))+exp(-(y+15.)*(y+15.)/150.)*.85*smoothstep(0.,.05,edge);}
  void main(){vec2 p=u*px/dpr;E=px.y/dpr*(1.-edge)+(fb(vec2(p.x/60.,edge*5.))-.5)*16.;vec2 fu=vec2(p.x,px.y/dpr-p.y)/fs;vec3 fl=texture(f,fu).rgb;float t=fl.g;
   vec2 j=(vec2(ns(p/1.6),ns(p/1.6+9.))-.5)*1.5+(vec2(ns(p/7.),ns(p/7.+4.))-.5)*2.6;vec2 q=u+j*dpr/px;
   float h=H(q);vec2 L=normalize(vec2(-.62,.78));float sh=0.;
   float ds=h1(gl_FragCoord.xy+.7);for(int i=0;i<9;i++){vec2 e=L*(float(i)+ds)*2.4*dpr/px;sh+=(H(q-e)-H(q+e))*.135;}
   // the slope that faces the window is bright, the far side falls into cool shade
   sh=-sh;float gn=h1(floor(p*2.4)),gm=ns(p/1.7);
   float thin=h*(1.+(t-.86)*5.)*(.55+.9*gm);
   float cov=1.-exp(-pow(max(thin,0.)*3.1,2.2));cov=mix(cov,step(gn,cov),.55*(1.-cov));
   vec3 lo=vec3(.63,.62,.625),mi=vec3(.915,.905,.89),hi=vec3(.985,.978,.965);
   float v=(t-.86)*1.35-sh*.55;vec3 c=v<0.?mix(mi,lo,clamp(-v*2.1,0.,1.)):mix(mi,hi,clamp(v*2.6,0.,1.));
   vec2 gu=(u-go)*gs+.5;vec3 b=texture(g,vec2(gu.x,1.-gu.y)).rgb;b=mix(mix(vec3(.075,.068,.066),b,.34),b,lit);
   float oc=max(H(u+L*7.*dpr/px),H(u+L*3.*dpr/px))-h;b*=1.-.62*smoothstep(.1,.95,oc)*(1.-lit*.4);
   c=mix(b,c,cov*fade);o=vec4(c+(h1(gl_FragCoord.xy)-.5)/255.,1);}`;
  const mk=(fs)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
  const sim=mk(SIM),drw=mk(DRAW);gl.bindVertexArray(gl.createVertexArray());
  let A,B,W=0,HH=0,sw=0,shh=0,dpr=1,scale=1;
  const tgt=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,sw,shh,0,gl.RGBA,gl.HALF_FLOAT,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f}};
  const img=(src,rep)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const w=rep?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);ok({t,w:i.naturalWidth,h:i.naturalHeight})};i.onerror=no;i.src=src});
  let F,G;const S={lit:0,fade:1,edge:0,focus:opt.focus||[.5,.5]};
  const step=(set)=>{gl.useProgram(sim.p);gl.bindFramebuffer(gl.FRAMEBUFFER,B.f);gl.viewport(0,0,sw,shh);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,A.t);gl.uniform1i(sim.u.s,0);gl.uniform2f(sim.u.sz,W/scale,HH/scale);gl.uniform4f(sim.u.seg,...(set.seg||[0,0,0,0]));gl.uniform4f(sim.u.b,...(set.b||[0,0,0,0]));gl.uniform3f(sim.u.w,...(set.w||[0,0,0]));gl.drawArrays(gl.TRIANGLES,0,3);[A,B]=[B,A]};
  return Object.assign(S,{
    async load(){[F,G]=await Promise.all([img(opt.flour,true),img(opt.bench)])},
    size(w,h,d){dpr=d;W=w;HH=h;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);const k=Math.min(1,1100/Math.max(w,h));sw=Math.round(w*k);shh=Math.round(h*k);
      for(const x of[A,B])if(x){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f)}A=tgt();B=tgt();scale=1;step({w:[1,1,0]});step({w:[1,1,0]})},
    sift(k){step({w:[1,k,0]})},
    // css pixels, y down
    rub(x0,y0,x1,y1,r,rim=.16){step({seg:[x0,HH-y0,x1,HH-y1],b:[r,1,rim,0]})},
    draw(){gl.useProgram(drw.p);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);[[A.t,'s'],[F.t,'f'],[G.t,'g']].forEach(([t,n],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(drw.u[n],i)});
      gl.uniform2f(drw.u.px,canvas.width,canvas.height);gl.uniform1f(drw.u.dpr,dpr);const fw=Math.max(W,900);gl.uniform2f(drw.u.fs,fw,fw*F.h/F.w);
      const ca=W/HH,ia=G.w/G.h;let sx=1,sy=1;if(ca>ia)sy=ia/ca;else sx=ca/ia;gl.uniform2f(drw.u.gs,sx,sy);
      const ox=(S.focus[0]-.5)*(1-sx),oy=(S.focus[1]-.5)*(1-sy);gl.uniform2f(drw.u.go,.5-ox/sx,.5+oy/sy);
      gl.uniform1f(drw.u.edge,S.edge);gl.uniform1f(drw.u.lit,S.lit);gl.uniform1f(drw.u.fade,S.fade);gl.drawArrays(gl.TRIANGLES,0,3)}
  });
}

// "emmerlo" as a finger writes it: strokes in x-height units, y up
const E=[[0,.38],[.34,.52],[.6,.76],[.5,.99],[.24,.93],[.08,.5],[.24,.06],[.55,.04],[.84,.3]];
const M=[[0,.55],[.12,.93],[.17,.55],[.17,.02],[.22,.5],[.46,.95],[.65,.78],[.66,.03],[.71,.5],[.95,.95],[1.14,.78],[1.14,.22],[1.28,.02],[1.5,.24]];
const L=[[.02,.3],[.34,1.15],[.44,1.95],[.27,2.02],[.14,1.3],[.13,.4],[.3,.02],[.56,.14]];
const O=[[.56,.9],[.26,.94],[.03,.52],[.2,.06],[.58,.07],[.78,.5],[.56,.92],[.46,.78],[.72,.72],[1.02,.9]];
const R=[[0,.55],[.1,.94],[.15,.5],[.15,.02],[.2,.5],[.42,.92],[.7,.86]];
const cr=(p,n=14)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}o.push(p.at(-1));return o};
export function word(){let x=0;const S=[];const put=(l,adv,join)=>{const q=l.map(([a,b])=>[a+x,b]);if(join)S.at(-1).push(...q.slice(1));else S.push(q);x+=adv};
  put(E,.86);put(M,1.52,1);put(M,1.5,1);put(E,.9,0);put(R,.86,1);put(L,.62,0);put(O,1.05,0);
  return{w:x,strokes:S.map(s=>cr(s).map(([a,b])=>[a+b*.16,b]))}}
