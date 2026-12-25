// The moving wall behind the letters: one video holding many sites, laid out by the graphics card as an endless tilted wall.
(function(){
'use strict';
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS=`#version 300 es
precision highp float;uniform vec2 R,G,pan,off;uniform float Z,D,gap,rad,fog,dim,paper;uniform mat3 M;uniform sampler2D tx;out vec4 o;
void main(){
 vec2 p=(gl_FragCoord.xy-.5*R)/R.x*Z;vec3 E=vec3(0.,0.,D),d=vec3(p,-D);
 float t=-dot(E,M[2])/dot(d,M[2]);vec3 h=E+t*d;vec2 w=vec2(dot(h,M[0]),dot(h,M[1]))+pan;
 vec2 dx=dFdx(w),dy=dFdy(w);float px=max(length(dx),length(dy));
 float iw=1.-gap,ih=iw*.625,ch=ih+gap,col=floor(w.x);
 float v=w.y+(mod(col,2.)<.5?off.x:off.y)+col*.23,row=floor(v/ch);
 vec2 l=vec2(w.x-col-gap*.5,v-row*ch-gap*.5),q=abs(l-.5*vec2(iw,ih))-.5*vec2(iw,ih)+rad;
 float s=length(max(q,0.))+min(max(q.x,q.y),0.)-rad,m=clamp(.5-s/px,0.,1.);
 vec2 f=clamp(l/vec2(iw,ih),0.,1.);f.y=1.-f.y;f=mix(vec2(.006,.009),vec2(.994,.991),f);
 vec2 c=vec2(mod(col,G.x),mod(row+floor(col/G.x)*2.+1.,G.y)),k=1./(vec2(iw,ih)*G);
 vec3 g=textureGrad(tx,(c+f)/G,dx*k*.8,dy*k*.8).rgb;
 float a=clamp(1.-(t-1.)*fog,0.,1.);o=vec4(mix(vec3(paper),g*dim,m)*mix(a,1.,paper),1.);
 if(t<0.)o=vec4(vec3(paper),1.);
}`;
class Wall{
 constructor(canvas,o){
  this.c=canvas;this.o=o;this.ready=false;this.dead=false;this.fresh=false;
  const gl=this.gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
  if(!gl)throw new Error('no webgl2');
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.ready=false});
  canvas.addEventListener('webglcontextrestored',()=>{this.build();this.put(this.still);});
  this.build();this.still=new Image();this.still.decoding='async';
  this.still.onload=()=>{(this.still.decode?this.still.decode():Promise.resolve()).catch(()=>{}).then(()=>{this.put(this.still);this.ready=true;o.onready&&o.onready()})};
  this.still.src=o.still;
  if(o.video){const v=this.v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.tabIndex=-1;v.setAttribute('aria-hidden','true');v.className='wall-src';v.src=o.video;canvas.parentNode.insertBefore(v,canvas);
   if(v.requestVideoFrameCallback){const f=()=>{this.fresh=true;v.requestVideoFrameCallback(f)};v.requestVideoFrameCallback(f)}else{let last=-1;this.poll=()=>{if(v.currentTime!==last){last=v.currentTime;this.fresh=true}}}}
 }
 build(){
  const gl=this.gl,sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},p=gl.createProgram();
  gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error('wall '+gl.getProgramInfoLog(p));
  gl.useProgram(p);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  this.u={};for(const n of ['R','G','pan','off','Z','D','gap','rad','fog','dim','paper','M'])this.u[n]=gl.getUniformLocation(p,n);
  this.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 }
 put(src){const gl=this.gl;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D)}
 size(w,h){if(this.c.width!==w||this.c.height!==h){this.c.width=w;this.c.height=h;this.gl.viewport(0,0,w,h)}}
 play(on){const v=this.v;if(!v)return;if(on){if(v.paused){const r=v.play();r&&r.catch(()=>{})}}else if(!v.paused)v.pause()}
 draw(s){
  if(!this.ready)return;const gl=this.gl,u=this.u,v=this.v;
  if(v){this.poll&&this.poll();if(this.fresh&&v.readyState>=2&&!v.paused){try{this.put(v)}catch(e){this.v=null}this.fresh=false}}
  const {rx,ry,rz}=s,a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
  // columns of Rx*Ry*Rz
  gl.uniformMatrix3fv(u.M,false,[c*e,a*f+b*d*e,b*f-a*d*e, -c*f,a*e-b*d*f,b*e+a*d*f, d,-b*c,a*c]);
  gl.uniform2f(u.R,this.c.width,this.c.height);gl.uniform2f(u.G,this.o.cols,this.o.rows);gl.uniform2f(u.pan,s.px,s.py);gl.uniform2f(u.off,s.o1,s.o2);
  gl.uniform1f(u.Z,s.z);gl.uniform1f(u.D,s.z*1.15);gl.uniform1f(u.gap,s.gap);gl.uniform1f(u.rad,.035);gl.uniform1f(u.fog,s.fog);gl.uniform1f(u.dim,s.dim);gl.uniform1f(u.paper,s.paper||0);gl.drawArrays(gl.TRIANGLES,0,3);
 }
}
window.Wall=Wall;
})();
