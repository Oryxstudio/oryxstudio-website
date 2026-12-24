/* Bewegtes Seidentuch mit goldenem Wort. Zeichnet eine ganze Fläche.
   new Cloth(canvas,{word:'maha',place:()=>[mitteX,mitteY,breite,hoehe]}) alles 0..1 der Fläche */
(() => {
const BASE = new URL('ink/', document.currentScript.src).href;
const SIZE = {maha:[1100,1144],huwiya:[1100,820],mawqi:[1100,952],tatbiq:[1100,680],taswir:[1100,538],mashhad:[1100,736],taswiq:[1100,578],ilan:[1100,540],tibaa:[1100,726],amal:[1100,736],dhaka:[1100,710]};
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform sampler2D tex;uniform vec2 res,tsize;uniform vec4 box;uniform float t,prog,sink,hem,gust;uniform vec2 ptr;uniform float ready;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fold(float x){float s=.5+.5*sin(x);return s*s*(1.6-.6*s);}
float H(vec2 p){
  vec2 w=vec2(n(p*1.25+vec2(t*.09,-t*.05)),n(p*1.25+vec2(7.3-t*.07,t*.06)));
  vec2 q=p+(w-.5)*.62;
  float a=mix(.62,1.12,clamp(p.y,0.,1.));
  float h=.60*fold(q.x*6.1+q.y*2.3-t*.62)+.34*fold(q.x*11.7-q.y*3.4-t*.95+w.y*5.)+.15*fold(q.x*23.+q.y*8.5-t*1.5+w.x*9.);
  h+=.32*(n(p*vec2(1.1,.8)+vec2(-t*.13,0.))-.5);
  vec2 v=p-ptr;h+=gust*exp(-dot(v,v)*5.)*.42*sin(v.x*11.+v.y*4.-t*6.);
  return h*a;
}
float S(vec2 u){return texture2D(tex,vec2(u.x,clamp(u.y,.002,.998)*.5)).r;}
float T(vec2 u){return texture2D(tex,vec2(u.x,.5+clamp(u.y,.002,.998)*.5)).r;}
void main(){
  vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),p=px/res.y;
  float e=.0045,c0=H(p);vec2 g=vec2(H(p+vec2(e,0.))-c0,H(p+vec2(0.,e))-c0)/e;
  vec2 u=p-g*.0062;                                  /* Stoff rutscht über die Falten */
  float hy=p.y-g.y*.0024,bottom=hem+.022*(c0-.5);
  float alpha=smoothstep(0.,1.5/res.y,bottom-hy);
  float sh=.42*(1.-smoothstep(0.,.05,hy-bottom));
  if(alpha<=0.){gl_FragColor=vec4(0.,0.,0.,sh);return;}
  vec3 N=normalize(vec3(-g*.15,1.)),L=normalize(vec3(.52,-.62,.60)),V=vec3(0.,0.,1.),Hv=normalize(L+V);
  float dif=clamp(dot(N,L),0.,1.),nh=clamp(dot(N,Hv),0.,1.);
  float occ=smoothstep(-.05,.62,c0);
  vec3 dark=vec3(.071,.090,.050),mid=vec3(.208,.251,.141),lit=vec3(.335,.380,.236);
  float l=dif*.86+.16*occ;
  vec3 c=mix(dark,mid,smoothstep(.12,.60,l));c=mix(c,lit,smoothstep(.60,1.02,l));
  c*=.74+.26*occ;
  vec2 bc=(box.xy+box.zw*.5)/res.y;float pool=1.-smoothstep(.45,1.35,length((p-bc)*vec2(.9,1.)));   /* Licht liegt beim Wort, der Text daneben bleibt ruhig */
  c*=.66+.36*pool;c+=(.3+.7*pool)*pow(nh,18.)*vec3(.128,.124,.080);
  /* goldenes Wort, mit dem Tuch bewegt */
  vec2 r=((p-g*.0027)*res.y-box.xy)/box.zw;
  if(ready>.5&&r.x>0.&&r.x<1.&&r.y>0.&&r.y<1.){
    float s=S(r),tm=T(r),w=.5/40.*tsize.x/box.z*1.1,edge=prog*1.06-.02;
    float rough=(n(r*vec2(70.))-.5)*.016,on=1.-smoothstep(edge-.012,edge+.004,tm+rough);
    vec2 ee=vec2(3.)/tsize;vec2 sg=vec2(S(r+vec2(ee.x,0.))-S(r-vec2(ee.x,0.)),S(r+vec2(0.,ee.y))-S(r-vec2(0.,ee.y)));
    float a=smoothstep(.5-w,.5+w,s)*on*(1.-sink);
    vec3 M=normalize(N+vec3(-sg*1.5*(1.-smoothstep(.55,.95,s)),0.));
    float md=clamp(dot(M,L),0.,1.),mh=clamp(dot(M,Hv),0.,1.);
    float th=.5+.5*sin((r.x*tsize.x*.75+r.y*tsize.y*1.0)*.62);      /* Stickfäden */
    vec3 deep=vec3(.40,.285,.155),gold=vec3(.812,.675,.498),pale=vec3(.975,.915,.79);
    vec3 k=mix(deep,gold,smoothstep(.10,.66,md+.10*occ+.07*(th-.5)));
    k=mix(k,pale,clamp(pow(mh,22.)*.75+.12*smoothstep(.75,1.,md),0.,1.));
    k*=.80+.20*occ;
    k=mix(k,pale,.55*smoothstep(edge-.09,edge,tm)*step(prog,.999));
    float shd=smoothstep(.40,.52,S(r-vec2(.006,-.006)*tsize.x/tsize))*on*(1.-sink);
    c=mix(c*(1.-.42*shd),k,a);
  }
  c+=(h1(px+fract(t)*61.)-.5)/200.;
  gl_FragColor=vec4(c*alpha,alpha+sh*(1.-alpha));
}`;
class Cloth {
  constructor(canvas, o) {
    this.t = 14; Object.assign(this, {canvas, progress: 0, sink: 0, hem: 1.2, word: 'maha', place: () => [.7, .46, .5, .8], wind: 1}, o); this.size = SIZE[this.word];
    this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; this.p = [.5, .4]; this.aim = [.5, .4]; this.g = 0; this.q = 1.5; this.slow = 0;
    const gl = this.gl = canvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance'});
    try { if (!gl) throw 0; this.init(); } catch (e) { this.gl = null; canvas.hidden = true; canvas.parentElement.classList.add('no-gl'); return; }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.dead = false; this.init(); this.fit(); });
    new ResizeObserver(() => this.fit()).observe(canvas);
    new IntersectionObserver(es => { this.vis = es[es.length - 1].isIntersecting; }).observe(canvas);
    addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.height, y = (e.clientY - r.top) / r.height, v = Math.hypot(x - this.aim[0], y - this.aim[1]); this.aim = [x, y]; this.g = Math.min(1, this.g + v * 2.2); }, {passive: true});
    this.fit();
  }
  init() {
    const gl = this.gl, sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
    this.u = {}; for (const k of ['tex','res','tsize','box','t','prog','sink','hem','gust','ptr','ready']) this.u[k] = gl.getUniformLocation(p, k);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    this.ready = 0; const im = new Image(); im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const [x, y] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER, gl.LINEAR],[gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, x, y); this.ready = 1; this.draw(); if (this.onready) this.onready(); }; im.src = BASE + this.word + '.webp';
  }
  fit() { const c = this.canvas, d = Math.min(devicePixelRatio || 1, this.q), k = Math.min(1, 2200 / Math.max(1, c.clientWidth * d)); c.width = Math.max(1, Math.round(c.clientWidth * d * k)); c.height = Math.max(1, Math.round(c.clientHeight * d * k)); this.draw(); }
  tick(dt, now) {
    if (!this.gl || !this.vis || this.dead) return; if (this.reduce) { if (this.dirty) this.draw(); return; }
    /* langsame Geräte: Auflösung senken */
    const raw = now - (this.pn || now); this.pn = now; if (raw > 27 && raw < 200) this.slow++; else this.slow = Math.max(0, this.slow - .5); if (this.slow > 40 && this.q > .6) { this.q = Math.min(this.q, devicePixelRatio || 1) * .75; this.slow = 0; this.fit(); }
    this.t += dt * this.wind * (1 + this.g * .8); this.g *= Math.exp(-dt * 1.5); const k = 1 - Math.exp(-dt * 6); this.p[0] += (this.aim[0] - this.p[0]) * k; this.p[1] += (this.aim[1] - this.p[1]) * k; this.draw();
  }
  draw() {
    const gl = this.gl, c = this.canvas; if (!gl || this.dead) return; const u = this.u, [cx, cy, bw, bh] = this.place(), [tw, th] = this.size, s = Math.min(c.width * bw / tw, c.height * bh / th), w = tw * s, h = th * s;
    gl.viewport(0, 0, c.width, c.height); gl.uniform1i(u.tex, 0); gl.uniform2f(u.res, c.width, c.height); gl.uniform2f(u.tsize, tw, th); gl.uniform4f(u.box, cx * c.width - w / 2, cy * c.height - h / 2, w, h);
    gl.uniform1f(u.t, this.t % 4000); gl.uniform1f(u.prog, this.reduce ? 1 : this.progress); gl.uniform1f(u.sink, this.sink); gl.uniform1f(u.hem, this.hem); gl.uniform1f(u.gust, this.g); gl.uniform2f(u.ptr, this.p[0], this.p[1]); gl.uniform1f(u.ready, this.ready); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
window.Cloth = Cloth;
})();
