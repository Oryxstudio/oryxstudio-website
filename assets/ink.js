/* Schreibt ein arabisches Wort wie mit der Rohrfeder in Gold.
   Texturen kommen aus tools/make_ink.py: oben Kantenabstand, unten Schreibzeit.
   Benutzung: const ink = new Ink(canvas, {word:'maha'}); ink.progress = 0..1 */
(() => {
const SIZE = {maha:[1100,1144],huwiya:[1100,820],mawqi:[1100,952],tatbiq:[1100,680],taswir:[1100,538],mashhad:[1100,736],taswiq:[1100,578],ilan:[1100,540],tibaa:[1100,726],amal:[1100,736],dhaka:[1100,710]};
const BASE = new URL('ink/', document.currentScript.src).href;
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
varying vec2 v;uniform sampler2D tex;uniform vec2 res,off,tsize;uniform vec4 box;uniform float prog,fade,ghost,time,tone;uniform vec2 light;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float S(vec2 u){return texture2D(tex,vec2(u.x,clamp(u.y,.002,.998)*.5)).r;}
float T(vec2 u){return texture2D(tex,vec2(u.x,.5+clamp(u.y,.002,.998)*.5)).r;}
void main(){
  vec2 px=vec2(v.x,1.-v.y)*res;            /* Pixel, Ursprung oben links */
  vec2 u=(px-box.xy)/box.zw;               /* 0..1 im Wort */
  if(u.x<0.||u.x>1.||u.y<0.||u.y>1.){gl_FragColor=vec4(0.);return;}
  float s=S(u),t=T(u);
  float w=.5/40.*tsize.x/box.z;            /* ein Bildschirmpixel in Abstandswerten */
  float grain=n(px*.9)*.5+n(px*.33)*.5;
  float a=smoothstep(.5-w,.5+w,s);
  float edge=prog*1.06-.02;
  float rough=(n(u*vec2(90.,90.)*tsize/1100.)-.5)*.018;
  float on=1.-smoothstep(edge-.012,edge+.004,t+rough);
  /* Relief aus dem Kantenabstand */
  vec2 e=vec2(5.)/tsize;
  vec2 g=vec2(S(u+vec2(e.x,0.))-S(u-vec2(e.x,0.)),S(u+vec2(0.,e.y))-S(u-vec2(0.,e.y)));
  float ridge=1.-smoothstep(.5,.92,s);
  vec3 nrm=normalize(vec3(-g*3.2*(.12+ridge),1.));
  vec3 L=normalize(vec3((light-px)/res.y,.62));
  float dif=max(dot(nrm,L),0.);
  float spec=pow(max(dot(reflect(-L,nrm),vec3(0.,0.,1.)),0.),26.);
  /* Faserspuren der Feder laufen mit dem Strich */
  float fib=n(vec2(s*46.,t*34.))*.6+n(vec2(s*120.,t*22.+7.))*.4;
  vec3 deep=vec3(.545,.408,.243),gold=vec3(.812,.675,.498),pale=vec3(.965,.902,.776);
  float d=length((light-px)/res.y);
  float lum=.30+.52*dif+.34*(fib-.5)+.05*(grain-.5)-.10*smoothstep(.2,1.3,d);
  vec3 c=mix(deep,gold,smoothstep(.12,.72,lum));
  c=mix(c,pale,clamp(spec*.40*exp(-d*d*1.6)+smoothstep(.78,1.05,lum)*.5,0.,1.));
  /* nasse Tinte direkt hinter der Feder */
  float wet=smoothstep(edge-.10,edge,t)*step(prog,.999);
  c=mix(c,pale,wet*.55);
  c=mix(c,vec3(.29,.341,.20),tone);
  float al=max(a*on,a*ghost*(1.-on));
  if(on<.5)c=mix(vec3(.94,.875,.757),c,on);
  al*=fade;
  c+=(h(px+time)-.5)/255.;
  gl_FragColor=vec4(c*al,al);
}`;
const cache = {};
const load = k => cache[k] || (cache[k] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = BASE + k + '.webp'; }));

class Ink {
  constructor(canvas, o = {}) {
    Object.assign(this, {canvas, progress: 0, fade: 1, ghost: .05, tone: 0, align: [.5, .5], pad: 0, lit: null, word: null}, o);
    this.tex = {}; this.L = [0, 0]; this.vis = false; this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = this.gl = canvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false});
    if (!gl) { this.fallback(); return; }
    try { this.init(); } catch (e) { this.gl = null; this.fallback(); return; }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.dead = false; this.tex = {}; this.init(); this.set(this.word); });
    new ResizeObserver(() => this.size()).observe(canvas);
    new IntersectionObserver(es => { this.vis = es[es.length - 1].isIntersecting; if (this.vis) this.kick(); }).observe(canvas);
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const r = canvas.getBoundingClientRect(); this.lit = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; } }, {passive: true});
    this.size(); if (this.word) this.set(this.word);
  }
  fallback() { const c = this.canvas, i = this.img = new Image(); i.alt = ''; i.className = 'ink-fallback'; if (this.word) i.src = BASE + this.word + '.svg'; c.replaceWith(i); this.canvas = i; }
  init() {
    const gl = this.gl, sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
    this.u = {}; for (const k of ['tex','res','box','tsize','prog','fade','ghost','time','tone','light']) this.u[k] = gl.getUniformLocation(p, k);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  }
  async set(k) {
    if (!k) return; this.word = k; if (!this.gl) { if (!this.img.src.endsWith(k + '.svg')) this.img.src = BASE + k + '.svg'; return; }
    if (this.tex[k]) { this.kick(); return; }
    const im = await load(k), gl = this.gl; if (this.tex[k] || this.dead) return;
    const t = this.tex[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER, gl.LINEAR],[gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    this.kick();
  }
  size() { const c = this.canvas, d = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, 1900 / Math.max(c.clientWidth * d, c.clientHeight * d, 1)); this.dpr = d * k; c.width = Math.max(1, Math.round(c.clientWidth * this.dpr)); c.height = Math.max(1, Math.round(c.clientHeight * this.dpr)); this.draw(performance.now()); this.kick(); }
  kick() { if (!this.raf && this.gl) this.raf = requestAnimationFrame(t => this.loop(t)); }
  loop(t) { this.raf = 0; if (!this.vis || this.dead) return; this.draw(t); if (!this.reduce) this.kick(); }
  draw(ms) {
    const gl = this.gl, c = this.canvas; if (!gl || this.dead) return; const t = this.tex[this.word];
    gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (!t) return;
    const [tw, th] = SIZE[this.word], p = this.pad * Math.min(c.width, c.height), s = Math.min((c.width - 2 * p) / tw, (c.height - 2 * p) / th), w = tw * s, h = th * s;
    const dt = Math.min(.05, (ms - (this.last || ms)) / 1000); this.last = ms;
    const drift = [.62 + .28 * Math.sin(ms / 5200), .22 + .16 * Math.cos(ms / 6700)], aim = this.reduce ? [.7, .15] : this.lit || drift, q = this.reduce || !this.seen ? 1 : 1 - Math.exp(-dt * 4);
    this.seen = 1; this.L[0] += (aim[0] - this.L[0]) * q; this.L[1] += (aim[1] - this.L[1]) * q;
    const u = this.u; gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u.tex, 0); gl.uniform2f(u.res, c.width, c.height); gl.uniform2f(u.tsize, tw, th);
    gl.uniform4f(u.box, p + (c.width - 2 * p - w) * this.align[0], p + (c.height - 2 * p - h) * this.align[1], w, h);
    gl.uniform1f(u.prog, this.reduce ? 1 : this.progress); gl.uniform1f(u.fade, this.fade); gl.uniform1f(u.ghost, this.ghost); gl.uniform1f(u.tone, this.tone); gl.uniform1f(u.time, ms / 1000 % 61);
    gl.uniform2f(u.light, this.L[0] * c.width, this.L[1] * c.height); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
Ink.preload = ks => ks.forEach(k => load(k).catch(() => {}));
window.Ink = Ink;
})();
