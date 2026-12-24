/* Moving cloth with one Arabic word woven into it. Plain WebGL, no library.
   oryxCloth(canvas, {word, x, y, size}) : x, y = centre of the word (0..1), size = word width as a share of the canvas.
   Returns false when WebGL is missing, so the page can keep its flat fallback. */
function oryxCloth(cv,opt){
 const gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!gl)return false;
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 const FS=`precision highp float;uniform vec2 r;uniform float t;uniform sampler2D w;uniform vec3 m;
 float fold(vec2 p){
  float a=p.x*2.6-p.y*.9;
  float warp=sin(p.y*2.1+t*.35)*.55+sin(p.x*1.3-p.y*1.7+t*.22)*.4;
  float h=sin(a*1.9+warp*1.6-t*.75)*.52+sin(a*3.7-p.y*1.4+warp*2.2-t*1.05)*.2+sin(p.x*1.1+p.y*3.2+t*.5)*.16+sin(a*8.-warp*3.-t*1.5)*.045;
  vec2 d=p-m.xy;h+=m.z*.55*exp(-dot(d,d)*7.)*sin(length(d)*13.-t*5.);
  return h;}
 void main(){
  vec2 uv=gl_FragCoord.xy/r;vec2 p=vec2(uv.x*r.x/r.y,uv.y);
  float e=.006,h=fold(p);vec2 g=vec2(fold(p+vec2(e,0.))-h,fold(p+vec2(0.,e))-h)/e;
  vec3 n=normalize(vec3(-g*.13,1.));
  float d=dot(n,normalize(vec3(-.55,.6,.75)));
  float s=pow(max(dot(n,normalize(vec3(-.3,.45,1.))),0.),22.);
  vec2 q=uv+g*vec2(.0075*r.y/r.x,.0075);
  float ink=texture2D(w,vec2(q.x,1.-q.y)).r;
  vec3 c=mix(vec3(.125,.155,.08),vec3(.25,.302,.168),smoothstep(.3,.98,d));
  c+=vec3(.05,.055,.03)*s;
  float thread=.5+.5*sin((gl_FragCoord.x+gl_FragCoord.y)*1.6);
  vec3 gold=vec3(.812,.675,.498)*(.45+.6*smoothstep(.3,1.,d))*(.93+.07*thread);
  c=mix(c,gold,ink*.78);
  gl_FragColor=vec4(c,1.);}`;
 const sh=(k,src)=>{const s=gl.createShader(k);gl.shaderSource(s,src);gl.compileShader(s);return s};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return false;
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(pr,n),ur=U('r'),ut=U('t'),um=U('m');
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 function weave(){const o=typeof opt==='function'?opt():opt,c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');
  x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.textAlign='center';x.direction='rtl';x.font='700 200px "Aref Ruqaa",serif';
  const mm=x.measureText(o.word),px=200*o.size*c.width/mm.width;x.font=`700 ${px}px "Aref Ruqaa",serif`;const b=x.measureText(o.word);
  x.fillText(o.word,o.x*c.width,o.y*c.height+(b.actualBoundingBoxAscent-b.actualBoundingBoxDescent)/2);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,gl.LUMINANCE,gl.UNSIGNED_BYTE,c)}
 let raf=0,seen=true,force=0,aim=0,mx=0,my=0;
 const frame=now=>{raf=0;force+=(aim-force)*.05;aim*=.985;gl.uniform1f(ut,still?2.4:now/1000);gl.uniform3f(um,mx,my,force);gl.drawArrays(gl.TRIANGLES,0,3);if(!still&&seen&&!document.hidden)raf=requestAnimationFrame(frame)};
 const run=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 const size=()=>{const k=Math.min(devicePixelRatio||1,1.5)*(innerWidth>1000?.8:1),W=Math.round(cv.clientWidth*k),H=Math.round(cv.clientHeight*k);if(!W||!H||(W===cv.width&&H===cv.height))return;cv.width=W;cv.height=H;gl.viewport(0,0,W,H);gl.uniform2f(ur,W,H);weave();run()};
 new ResizeObserver(size).observe(cv);
 new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)run()}).observe(cv);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)run()});
 cv.parentElement.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();mx=(e.clientX-b.left)/b.height;my=1-(e.clientY-b.top)/b.height;aim=1},{passive:true});
 document.fonts.load('700 200px "Aref Ruqaa"',opt.word||'صورة').then(()=>{if(cv.width){weave();run()}});
 size();return ()=>{weave();run()};
}
