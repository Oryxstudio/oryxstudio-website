// Kleine Werkzeuge, die jede Seite dieser Reihe benutzt
export const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
export const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},damp=(a,b,k,d)=>lerp(b,a,Math.exp(-k*d));
export const rng=(s=7)=>()=>(s=s*16807%2147483647)/2147483647;
export const lenis=calm||!window.Lenis?null:new window.Lenis({anchors:true,lerp:.1});
// Bis 4K scharf: volle Pixeldichte, höchstens rund 8,3 Millionen Bildpunkte, bei langsamen Geräten stufenweise weniger
let quality=1;const subs=[];
export const ratio=(w,h,max=3)=>Math.min(devicePixelRatio||1,max,Math.sqrt(8.3e6/(w*h)))*quality;
export const onSize=(el,f)=>{const g=()=>{const w=el.clientWidth,h=el.clientHeight;if(w&&h)f(w,h,ratio(w,h))};subs.push(g);new ResizeObserver(g).observe(el);g()};
export const near=(el,m=60)=>{const b=el.getBoundingClientRect();return b.bottom>-m&&b.top<innerHeight+m};
// Fortschritt eines hohen Abschnitts mit klebendem Inhalt
export const pin=el=>{const b=el.getBoundingClientRect(),r=b.height-innerHeight;return r>0?cl(-b.top/r):0};
export const loop=f=>{let last=0,slow=0,n=0;const t=now=>{requestAnimationFrame(t);if(document.hidden){last=now;return}const raw=now-last,dt=Math.min(.05,raw/1000||.016);last=now;lenis?.raf(now);f(now/1000,dt);if(raw>23&&raw<250)slow++;if(++n>=80){if(slow>48&&quality>.45){quality*=.8;subs.forEach(g=>g())}n=slow=0}};requestAnimationFrame(t)};
// Vollflächiger Shader
export function shader(cv,fs,names){const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
 const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,'#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;out vec4 O;\n'+fs));gl.linkProgram(p);gl.useProgram(p);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 const u={};names.split(' ').forEach(n=>u[n]=gl.getUniformLocation(p,n));
 return{gl,u,tex(i,src,mip){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return t},
  size(w,h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)},draw(){gl.drawArrays(gl.TRIANGLES,0,3)}}}
// Studio-Licht für three.js: Liste aus [Breite, Höhe, x, y, z, Stärke, Farbe]
export function studio(T,R,bg,lights){const s=new T.Scene();s.background=new T.Color(bg);for(const[w,h,x,y,z,i,c=0xffffff]of lights){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}return new T.PMREMGenerator(R).fromScene(s,.02).texture}
export const canvasTex=(T,w,h,draw,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
