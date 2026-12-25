// AS Web Developments. The opening flies through the logo, then the shelf opens one website at a time.
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),part=(p,a,b)=>clamp((p-a)/(b-a)),ink=c=>{const n=parseInt(c.slice(1),16);return ((n>>16)*.299+(n>>8&255)*.587+(n&255)*.114)>140?'#000':'#fff'};
/* The logo comes from the page itself, so there is only one copy of it: the A, the S, and the name under them. */
const letters=$('.letters'),[A,Z,N]=$$('path',letters).map(p=>new Path2D(p.getAttribute('d')));
root.classList.add('js');if($('script[data-account-tier="free"]'))root.classList.add('badge');/* Netlify's free plan adds a badge in the corner: the page leaves room for it */try{history.scrollRestoration='manual'}catch(e){}
let lenis=null;try{if(!calm&&window.Lenis)lenis=new Lenis({lerp:.11,wheelMultiplier:1,anchors:false})}catch(e){}
const jump=(y,t)=>{if(lenis)lenis.scrollTo(y,{duration:t||1.3,easing:x=>1-Math.pow(1-x,4)});else scrollTo({top:y,behavior:'auto'})};
const at=el=>el.getBoundingClientRect().top+scrollY,mouse={x:0,y:0,tx:0,ty:0};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse.tx=e.clientX/innerWidth*2-1;mouse.ty=e.clientY/innerHeight*2-1}},{passive:true});

/* ---------- opening ---------- */
const open=$('.open'),stage=$('.stage'),sheet=$('.sheet'),ctx=sheet.getContext('2d'),line=$('.line'),front=$('.front');
let wall=null,geo=null,lit=0,drift=0,push=0,lastY=scrollY,sheetKey='',menuTurn=1;
let warmed=false,warming=false,wallUp=false,warmEnd=null,pressed=false;const arrive=()=>{wallUp=true;if(warmed)setTimeout(light,60)};
const light=()=>{if(lit)return;lit=performance.now();requestAnimationFrame(()=>requestAnimationFrame(()=>stage.classList.add('lit')));setTimeout(()=>stage.classList.add('done'),calm?60:1900)};
try{const small=Math.min(innerWidth,innerHeight)<700||touch;wall=new Wall($('.wall'),small?{still:'p/wall-t.webp',video:calm?'':'v/wall-t.mp4',cols:2,rows:4,onready:arrive}:{still:'p/wall.webp',video:calm?'':'v/wall.mp4',cols:4,rows:4,onready:arrive})}
catch(e){wall=null;stage.style.background='#000 url(p/wall.webp) center/cover';light()}
setTimeout(light,3500);
function measure(){
 const r=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),W=stage.clientWidth,H=stage.clientHeight,b=$$('.letters svg').map(s=>{const q=s.getBoundingClientRect();const v=s.viewBox.baseVal,k=q.width/v.width;return{x:q.left-r.left-v.x*k,y:q.top-r.top-v.y*k,k}}),name=b.pop();
 sheet.width=Math.round(W*d);sheet.height=Math.round(H*d);/* the camera flies through the roomiest part of the letters: one spot for wide screens, another for tall ones */const [i,fx,fy,fw,fh]=letters.dataset[W>H?'wide':'tall'].split(',').map(Number),f={x:b[i].x+fx*b[i].k,y:b[i].y+fy*b[i].k};geo={W,H,d,b,name,f,big:Math.max(W/(fw*b[i].k),H/(fh*b[i].k))*1.04,top:at(open),run:open.offsetHeight-H};
 if(wall){const q=Math.min(d,touch?2:1.5,2560/W);wall.size(Math.round(W*q),Math.round(H*q))}sheetKey='';findTurn();root.classList.add('sheeted');
}
// Where the camera is at moment e (0 to 1) of the flight, and where each letter lands on the sheet.
function pose(e){const {W,H,f,big}=geo,g=e*e*(1.6-.6*e),s=Math.pow(big,g),c=smooth(clamp(g*1.15));return{s,cx:mix(f.x,W/2,c),cy:mix(f.y,H/2,c)}}
function place(q,o){const {f,d}=geo,k=q.k*o.s*d;ctx.setTransform(k,0,0,k,(o.cx+(q.x-f.x)*o.s)*d,(o.cy+(q.y-f.y)*o.s)*d)}
// The menu turns black once, at the moment the websites fill the space behind it for good.
function findTurn(){const {W,d,b}=geo,half=Math.min(W*.42,230),dots=[-1,-.5,0,.5,1].map(q=>[(W/2+q*half)*d,42*d]);let e=1;for(;e>0;e-=.02){const o=pose(e),hit=dots.filter(p=>b.some((q,i)=>{place(q,o);return ctx.isPointInPath(i?Z:A,p[0],p[1],'evenodd')})).length;if(hit<4)break}menuTurn=Math.min(1,e+.02)*.62}
function drawSheet(p){
 const e=part(p,0,.62),key=e.toFixed(5)+geo.W+geo.H;if(key===sheetKey)return;sheetKey=key;
 if(e>=1){sheet.style.visibility='hidden';return}sheet.style.visibility='';
 const {b}=geo,o=pose(e),s=o.s;
 ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.fillRect(0,0,sheet.width,sheet.height);ctx.globalCompositeOperation='destination-out';
 b.forEach((q,i)=>{place(q,o);ctx.fill(i?Z:A,'evenodd');/* a thin white cut edge, so the letters read over dark websites too */ctx.save();ctx.globalCompositeOperation='source-over';ctx.clip(i?Z:A,'evenodd');ctx.strokeStyle='#fff';ctx.lineWidth=2.2/Math.pow(s,.75);ctx.stroke(i?Z:A);ctx.restore()});
 /* the name rides along with the letters and fades as you set off */const a=1-part(p,.02,.1);if(a>0){place(geo.name,o);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=a;ctx.fillStyle='#fff';ctx.fill(N,'evenodd');ctx.globalAlpha=1}
}
function opening(y,dt,t){
 const p=calm?0:clamp((y-geo.top)/geo.run),near=y<geo.top+open.offsetHeight&&!document.hidden;
 if(wall)wall.play(near);if(!near)return;
 drawSheet(p);const o=1-part(p,.03,.13);line.style.opacity=o;front.style.visibility=o>0?'':'hidden';
 if(!wall||!wall.ready)return;
 const fly=part(p,0,.62),flat=smooth(part(p,.6,.96)),tall=geo.W<geo.H,z0=tall?2.15:3.5;
 drift+=dt*(calm?0:.055)+push*dt;push*=Math.exp(-dt*3.2);
 const sway=calm?0:Math.sin(t*.22)*.035;
 wall.draw({rx:mix(tall?-.36:-.62,0,flat)+mouse.y*.05*(1-flat*.6),ry:mix(tall?.1:.2,0,flat)+mouse.x*.09*(1-flat*.6),rz:mix(tall?.2:.24,0,flat)+sway*(1-flat),z:z0*mix(1,.82,smooth(fly))*mix(1,tall?1.0:1.12,flat),px:tall?.5*0+.02:.5,py:0,o1:drift,o2:-drift,gap:.035,fog:mix(tall?.3:.75,0,flat),dim:1,paper:1});
}

/* ---------- the shelf: pills that open into windows ---------- */
class Shelf{
 constructor(el,o){
  this.el=el;this.o=o;this.li=$$('li',el);this.n=this.li.length;this.a=this.li.map((_,i)=>i?0:1);this.i=0;this.moving=true;this.pics=this.li.map(l=>$(o.pic,l));
  this.li.forEach((l,i)=>l.addEventListener('click',e=>{if(i!==this.i){e.preventDefault();o.pick(i)}}));
  if(!touch)this.li.forEach(l=>{l.addEventListener('pointerenter',()=>l.classList.add('peek'));l.addEventListener('pointerleave',()=>l.classList.remove('peek'))});
  el.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const j=clamp(this.i+d,0,this.n-1);o.pick(j);const f=$('a,button',this.li[j]);f&&f.focus({preventScroll:true})}});
 }
 size(){
  const W=this.el.clientWidth,H=this.el.clientHeight,n=this.n,o=this.o;this.tall=o.tall();const L=this.tall?H:W,g=this.g=o.gap(L);let w,h;
  if(o.ratio){if(this.tall){w=W;h=Math.min(w*o.ratio,L-(n-1)*(g+7))}else{h=H;w=Math.min(h/o.ratio,L-(n-1)*(g+10));if(w*o.ratio<h-1)h=w*o.ratio}this.pill=((this.tall?L-h:W-w)-(n-1)*g)/(n-1);if(this.tall)this.pill=Math.min(this.pill,34);else this.pill=Math.min(this.pill,90)}
  else{this.pill=o.pill(L);if(this.tall){w=W;h=L-(n-1)*(g+this.pill)}else{h=H;w=L-(n-1)*(g+this.pill)}}
  this.w=w;this.h=h;this.wide=(this.tall?h:w);this.across=this.tall?w:h;this.r=Math.min(26,Math.max(14,this.across*.035));
  const f=o.ratio?clamp(W*.004,3,9):0;this.pics.forEach(p=>{p.style.width=w-2*f+'px';p.style.height=h-2*f+'px';p.style.marginLeft=f-w/2+'px';if(o.ratio){p.style.marginTop=f-h/2+'px';p.style.borderRadius=this.r-f+'px'}});this.li.forEach(l=>{l.style.width=l.style.height=''});this.moving=true;this.lay();
 }
 go(i,now){if(i!==this.i){this.li[this.i].classList.remove('open');this.i=i;this.moving=true}this.li[i].classList.add('open');if(now){this.a=this.a.map((_,j)=>j===i?1:0);this.lay()}}
 step(dt){if(!this.moving)return;const k=1-Math.exp(-dt*9.5);let rest=true;this.a=this.a.map((v,j)=>{const t=j===this.i?1:0,q=v+(t-v)*k;if(Math.abs(q-t)>.0006)rest=false;return Math.abs(q-t)>.0006?q:t});this.lay();if(rest)this.moving=false}
 lay(){
  let x=0;const up=this.up||null;for(let j=0;j<this.n;j++){const a=this.a[j],s=this.pill+(this.wide-this.pill)*a,l=this.li[j].style,r=Math.min(s,this.across)/2;l.borderRadius=Math.min(r,mix(this.pill/2,this.r,Math.min(1,a*3)))+'px';
   if(this.tall){l.width=this.across+'px';l.height=s+'px';l.transform=`translate3d(${up?up[j]*-110:0}%,${x}px,0)`}else{l.height=this.across+'px';l.width=s+'px';l.transform=`translate3d(${x}px,${up?up[j]*(this.across+40):0}px,0)`}
   const q=this.pics[j].style,v=smooth(part(a,.12,.55));if(q.opacity!==''+v){q.opacity=v;q.visibility=v?'visible':'hidden'}x+=s+this.g}
 }
}

/* ---------- our work ---------- */
const work=$('.work'),run=$('.run'),pin=$('.pin'),cap=$('#cap'),shelfEl=$('#shelf');let shelf=null,runTop=0,stepPx=1,capT=0,wantClip=0;
const data=$$('li',shelfEl).map(l=>({id:l.dataset.id,name:$('b',l).textContent,town:$('i',l).textContent,text:$('span',l).textContent,url:$('a',l).href,c:l.style.getPropertyValue('--c').trim()}));
function setupWork(){
 $$('li',shelfEl).forEach((l,i)=>{const a=$('a',l),p=document.createElement('div');p.className='pic';p.innerHTML='<img alt="" decoding="async">';a.setAttribute('aria-label',data[i].name+', '+data[i].town+'. Open the website');l.appendChild(p)});
 run.classList.add('live');cap.hidden=false;
 shelf=new Shelf(shelfEl,{pic:'.pic',ratio:890/1424,tall:()=>innerWidth<innerHeight,gap:L=>shelf&&shelf.tall?(L<430?4:6):clamp(L*.006,5,14),pick:i=>calm?show(i):jump(runTop+i*stepPx,.9)});
}
const small=()=>innerWidth*Math.min(devicePixelRatio||1,2)<1000;
const poster=i=>{const d=data[i];if(!d||d.im)return;d.im=$('.pic img',shelf.li[i]);d.im.src='p/'+d.id+(small()?'-t':'')+'.webp'};
function clip(i,play){
 const d=data[i];if(!d||calm)return;poster(i);
 if(!d.v){const v=d.v=document.createElement('video');v.muted=v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.tabIndex=-1;v.setAttribute('aria-hidden','true');v.preload='auto';v.addEventListener('playing',()=>v.classList.add('on'));v.src='v/'+d.id+(small()?'-t':'')+'.mp4';shelf.pics[i].appendChild(v)}
 if(play){const r=d.v.play();r&&r.catch(()=>{})}
}
function tidy(i){data.forEach((d,j)=>{if(d.v&&j!==i){d.v.pause();if(Math.abs(j-i)>2){d.v.removeAttribute('src');d.v.load();d.v.remove();d.v=null}}})}
function show(i,first){
 if(!first&&i===shelf.i)return;shelf.go(i,first||calm);[i,i+1,i-1,i+2].forEach(poster);clearTimeout(wantClip);wantClip=setTimeout(()=>{tidy(i);if(seenWork)clip(i,true);wantClip=setTimeout(()=>clip(i+1),700)},first?2600:170);
 const d=data[i],put=()=>{$('h3',cap).textContent=d.name;$('p',cap).textContent=d.town+'. '+d.text;const g=$('.go',cap);g.href=d.url;g.style.setProperty('--c',d.c);g.style.setProperty('--t',ink(d.c));g.setAttribute('aria-label','Open the website for '+d.name);cap.classList.remove('swap');fitCap()};
 clearTimeout(capT);if(first)put();else{cap.classList.add('swap');capT=setTimeout(put,130)}
}
function fitCap(){const h=$('h3',cap);h.style.fontSize='';if(innerWidth<innerHeight||innerHeight<=480)return;const room=cap.clientWidth-$('.what',cap).offsetWidth-40;if(h.scrollWidth>room)h.style.fontSize=Math.max(20,parseFloat(getComputedStyle(h).fontSize)*room/h.scrollWidth)+'px'}
let seenWork=false;
function sizeWork(){stepPx=innerHeight*(touch?.34:.3);run.style.height=calm?'':innerHeight+stepPx*(data.length-1)+innerHeight*.25+'px';shelf.size();shelf.size();runTop=at(run);fitCap()}
function working(y,dt){
 const H=innerHeight,on=y>runTop-H*1.2&&y<runTop+run.offsetHeight;
 if(on!==seenWork){seenWork=on;if(on)clip(shelf.i,true);else data.forEach(d=>d.v&&d.v.pause())}
 if(!on)return;if(!calm){const q=clamp((runTop-H*.3-y)/(H*.7));/* the pills arrive one after another */
  if(q>0||shelf.up){shelf.up=q>0?shelf.li.map((_,j)=>{const v=clamp(q*1.9-j*.045);return v*v}):null;shelf.moving=true}
  show(clamp(Math.round((y-runTop)/stepPx),0,data.length-1))}
 shelf.step(dt);
}

/* ---------- the rest ---------- */
if(touch)$('#txt').hidden=false;
const nav=$('#nav'),keys=$$('.keys i'),keyBox=$('.keys'),lift=keys.map(()=>0),tones=$$('[data-tone]');
$$('.dots button').forEach(b=>b.addEventListener('click',()=>{const w=$('.w2');w.style.setProperty('--c',b.style.getPropertyValue('--c'));w.style.setProperty('--t',b.style.getPropertyValue('--t'))}));
const spot=el=>el.id==='top'?0:el.id==='work'?at(el):at(el)+parseFloat(getComputedStyle(el).paddingTop)-105;
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const h=a.getAttribute('href');if(h.length<2)return;const el=$(h);if(!el)return;e.preventDefault();/* the page has its real heights only once the rehearsal is over */pressed=true;if(warming&&warmEnd)warmEnd();jump(spot(el),1.6);if(e.detail===0){el.tabIndex=-1;el.focus({preventScroll:true})}}));
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{threshold:.45});$$('.steps li').forEach(l=>io.observe(l))}else $$('.steps li').forEach(l=>l.classList.add('seen'));
function fitLines(){const box=$('.lines');$$('a',box).forEach(a=>{a.style.fontSize='100px';const w=a.getBoundingClientRect().width;a.style.fontSize=Math.floor(box.clientWidth/w*1000)/10+'px'})}
function playKeys(dt){const r=keyBox.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;const vis=clamp((innerHeight-r.top)/r.height),mx=(mouse.x+1)/2*(keys.length-1);keys.forEach((k,j)=>{const near=touch?0:Math.exp(-Math.pow((j-mx)/1.6,2)),want=calm?.6:smooth(clamp(vis*1.7-Math.abs(j-(keys.length-1)/2)*.05))*(.45+.2*Math.sin(j*1.7+performance.now()*.0011))+near*.35;lift[j]+=(want-lift[j])*(1-Math.exp(-dt*8));k.style.transform=`translate3d(0,${(66-lift[j]*62).toFixed(2)}%,0)`})}

let W0=0,H0=0;
function resize(force){if(warming)return;const w=innerWidth,h=innerHeight;if(!force&&w===W0&&(h===H0||touch&&Math.abs(h-H0)<140))return;W0=w;H0=h;measure();sizeWork();fitLines();if(lenis)lenis.resize()}
let last=performance.now();
function frame(now){
 requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(lenis)lenis.raf(now);const y=scrollY,t=now/1000,v=Math.abs(y-lastY)/innerHeight;push=Math.min(1.1,push+v*1.1);lastY=y;
 mouse.x+=(mouse.tx-mouse.x)*(1-Math.exp(-dt*5));mouse.y+=(mouse.ty-mouse.y)*(1-Math.exp(-dt*5));
 opening(y,dt,t);if(warming&&warmEnd&&y>innerHeight*1.8)warmEnd();/* a very fast scroller is about to reach the shelf */if(!warming)working(y,dt);playKeys(dt);
 let tone='';for(const s of tones){const r=s.getBoundingClientRect();if(r.top<44&&r.bottom>44)tone=s.dataset.tone}if(!tone&&geo&&!calm&&y>geo.top+geo.run*menuTurn)tone='light';nav.classList.toggle('on-light',tone==='light');
}
// Draw the later parts once, invisibly, while the letters are still plain white, so nothing has to be prepared mid-scroll.
function warm(){
 const main=$('main'),end=()=>{if(warmed)return;warmed=true;warming=false;run.classList.remove('warm');main.style.minHeight='';cap.classList.remove('swap');shelf.up=null;shelf.go(0,true);resize(true);shelf.moving=true;data[0].v&&!seenWork&&data[0].v.pause();if(wallUp||!wall)setTimeout(light,60)};
 warmEnd=end;if(calm||pressed||scrollY>innerHeight*.5){end();return}
 setTimeout(end,1600);warming=true;main.style.minHeight=main.offsetHeight+'px';run.classList.add('warm');let n=0,shown=0;
 const go=()=>{if(warmed)return;n++;if(n>27){shelf.go(0);shelf.moving=true;shelf.step(.03);if(n>70)cap.classList.toggle('swap',n%16<8)}const k=n%6;if(n<=27){shelf.up=n<6?shelf.li.map((_,j)=>clamp(.9-j*.045-n*.12)):null;if(k===1)shelf.go(Math.floor(n/6)+1);if(n===9)cap.classList.add('swap');if(n===13)cap.classList.remove('swap');shelf.moving=true;shelf.step(.03)}if(n>27&&(n>110||data[0].v&&data[0].v.classList.contains('on')&&++shown>40))end();else requestAnimationFrame(go)};
 const im=[0,1,2].map(i=>{poster(i);return data[i].im.decode?data[i].im.decode().catch(()=>{}):0});Promise.race([Promise.all(im),new Promise(r=>setTimeout(r,700))]).then(()=>{clip(0,true);requestAnimationFrame(go)});
}
setupWork();resize(true);show(0,true);
// The page keeps its own place: the browser's guess is made before the opening and the shelf have their real height.
const keep=()=>{try{sessionStorage.setItem('as-y',scrollY+','+innerWidth)}catch(e){}};addEventListener('pagehide',keep);
(()=>{let y=0;try{const nt=performance.getEntriesByType('navigation')[0],s=(sessionStorage.getItem('as-y')||'').split(',');if(nt&&nt.type!=='navigate'){if(+s[1]===innerWidth)y=+s[0]||0}else if(location.hash.length>1){const el=document.getElementById(location.hash.slice(1));if(el&&el.tagName==='SECTION')y=spot(el)}}catch(e){}
 if(y||scrollY)scrollTo({top:y,behavior:'instant'});if(lenis)lenis.scrollTo(y,{immediate:true,force:true})})();
addEventListener('resize',()=>resize());if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>resize(true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&seenWork)clip(shelf.i,true)});
root.classList.add('ready');requestAnimationFrame(frame);(document.fonts?Promise.race([document.fonts.load('800 40px Mona').catch(()=>{}),new Promise(r=>setTimeout(r,900))]):Promise.resolve()).then(()=>setTimeout(warm,30));window.Site={lenis,shelf,jump,get wall(){return wall},get runTop(){return runTop},get stepPx(){return stepPx}};
})();
