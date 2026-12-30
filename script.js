{
const c=document.getElementById('stars'),x=c.getContext('2d'),root=document.documentElement;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let w,h,dots=[],mouse={x:-999,y:-999};
function size(){
  const r=devicePixelRatio||1;w=c.clientWidth;h=c.clientHeight;
  c.width=w*r;c.height=h*r;x.setTransform(r,0,0,r,0,0);
  const R=Math.hypot(w,h)*.55;
  dots=Array.from({length:Math.min(500,Math.floor(w*h/2100))},(_,i)=>{
    const d=Math.pow(Math.random(),.8),arm=(i%2)*Math.PI;
    // Every third star sits off the spiral arms, so constellations fill the whole sky.
    const loose=i%3===0,q=loose?Math.sqrt(Math.random())*1.6:d;
    return {d:q*R+12,a:loose?Math.random()*6.283:arm+d*4.5+(Math.random()-.5)*.55,speed:.00016/(.35+q),s:Math.random()*1.4+.5,p:Math.random()*7,x:0,y:0};
  });
  // Small constellations placed on a loose grid so every part of the screen has some.
  const cols=Math.max(3,Math.round(w/260)),rows=Math.max(4,Math.round(h/230));
  for(let n=0;n<cols*rows;n++){
    const cx=(n%cols+.2+Math.random()*.6)/cols,cy=(Math.floor(n/cols)+.2+Math.random()*.6)/rows,p=Math.random()*7;
    for(let k=0;k<7;k++)dots.push({cx,cy,p,q:Math.random()*7,ox:(Math.random()-.5)*100,oy:(Math.random()-.5)*90,s:Math.random()*1.3+.7,x:0,y:0});
  }
  move(0);
  draw();
}
function line(a,b,alpha){x.strokeStyle=`rgba(155,168,171,${alpha})`;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}
function move(ms){
  const tilt=-.3,ct=Math.cos(tilt),st=Math.sin(tilt),flat=w<h?1:.62;
  for(const d of dots){
    if(d.cx!==undefined){
      d.x=d.cx*w+Math.sin(ms*.00016+d.p)*40+d.ox+Math.sin(ms*.0007+d.q)*7;
      d.y=d.cy*h+Math.cos(ms*.00013+d.p)*32+d.oy+Math.cos(ms*.0009+d.q)*7;
      d.glow=.6+.4*Math.sin(ms*.0015+d.q);continue;
    }
    const a=d.a+ms*d.speed,px=Math.cos(a)*d.d+Math.sin(ms*.0007+d.p)*5,py=Math.sin(a)*d.d*flat+Math.cos(ms*.0009+d.p)*5;
    d.x=w/2+px*ct-py*st;d.y=h/2+px*st+py*ct;d.glow=.55+.45*Math.sin(ms*.0015+d.p);
  }
}
function draw(){
  x.clearRect(0,0,w,h);
  const core=x.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.min(w,h)*.45);
  core.addColorStop(0,'rgba(204,208,207,.16)');core.addColorStop(1,'rgba(204,208,207,0)');
  x.fillStyle=core;x.fillRect(0,0,w,h);
  dots.forEach((a,i)=>{
    x.fillStyle=`rgba(230,234,233,${a.glow})`;x.beginPath();x.arc(a.x,a.y,a.s,0,7);x.fill();
    for(let j=i+1;j<dots.length;j++){const b=dots[j],dx=a.x-b.x,dy=a.y-b.y,q=dx*dx+dy*dy;if(q<3600)line(a,b,(1-Math.sqrt(q)/60)*.32)}
    const m=Math.hypot(a.x-mouse.x,a.y-mouse.y);if(m<150)line(a,mouse,(1-m/150)*.7);
  });
}
function tick(ms){move(ms);draw();requestAnimationFrame(tick)}
addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();mouse={x:e.clientX-r.left,y:e.clientY-r.top};if(still)draw()});
root.addEventListener('pointerleave',()=>{mouse={x:-999,y:-999};if(still)draw()});
addEventListener('resize',()=>{if(c.clientWidth!==w||Math.abs(c.clientHeight-h)>120)size()});
size();if(!still)requestAnimationFrame(tick);

const btn=document.getElementById('copy'),mail=document.getElementById('email');
btn.addEventListener('click',()=>{
  const fallback=()=>{getSelection().selectAllChildren(mail);btn.textContent='Selected, now copy it'};
  if(!navigator.clipboard)return fallback();
  navigator.clipboard.writeText(mail.textContent).then(()=>btn.textContent='Copied',fallback);
});
}

{
(()=>{
const cv=document.getElementById('waves'),gl=cv.getContext('webgl'),src=window.BG_IMAGE;
document.documentElement.style.setProperty('--wave','url("'+src+'")');
const fallback=()=>{cv.style.background='#06141B url('+src+') center/cover'};
if(!gl)return fallback();
const vs='attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const fs=`precision mediump float;varying vec2 p;uniform sampler2D img;uniform vec2 res;uniform float t,ia,sc,sv;uniform vec2 tl;
void main(){
  float sa=res.x/res.y;bool wide=sa>1.;float a=wide?1./ia:ia;
  vec2 q=p-.5;if(sa>a)q.y*=a/sa;else q.x*=sa/a;float an=.07*sin(sc*.9),cs=cos(an),sn=sin(an);
  q.x*=sa;q=mat2(cs,sn,-sn,cs)*q;q.x/=sa;
  q=q/(1.36+.08*sin(sc*1.3))+.5+vec2(.035*sin(sc*.8),.07*sin(sc*1.1))+tl*.07;
  vec2 u=wide?vec2(1.-q.y,q.x):q;
  u.x+=(.022+.03*sv)*sin(u.y*7.+t*.7+sc*3.)+.012*sin(u.y*15.-t*1.1-sc*4.);
  u.y+=(.012+.02*sv)*sin(u.x*6.+t*.5+sc*2.5);
  float l=dot(texture2D(img,u).rgb,vec3(.299,.587,.114));
  gl_FragColor=vec4(mix(vec3(.024,.078,.106),vec3(.86,.88,.875),l),1.);
}`;
const pr=gl.createProgram();
for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);gl.attachShader(pr,s)}
gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return fallback();
gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(pr,n),im=new Image(),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// Scroll drives the waves: sc eases toward the scroll position, sv rises with scroll speed.
let sc=scrollY/innerHeight,sv=0,last=0,tx=0,ty=0;
function draw(ms){
  const dt=Math.min((ms-last)/1000,.05);last=ms;
  if(!calm){const step=(scrollY/innerHeight-sc)*(1-Math.exp(-dt*5));sc+=step;
    sv+=(Math.min(Math.abs(step)/(dt||1)*.8,1)-sv)*(1-Math.exp(-dt*4));}
  const r=Math.min(devicePixelRatio||1,1.5),W=Math.round(cv.clientWidth*r),H=Math.round(cv.clientHeight*r);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}
  gl.uniform2f(U('res'),W,H);gl.uniform1f(U('t'),ms/1000);gl.uniform1f(U('sc'),calm?0:sc);gl.uniform1f(U('sv'),sv);const tt=window.phoneTilt||{x:0,y:0};tx+=(tt.x-tx)*.08;ty+=(tt.y-ty)*.08;gl.uniform2f(U('tl'),tx,ty);gl.drawArrays(gl.TRIANGLES,0,3);
  if(!calm)requestAnimationFrame(draw);
}
im.onload=()=>{
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
  gl.uniform1f(U('ia'),im.width/im.height);
  draw(0);
  if(calm)addEventListener('resize',()=>draw(0));
};
im.src=src;
})();
}

{
(()=>{
if(!matchMedia('(hover: hover) and (pointer: fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const items=[...document.querySelectorAll('.btn')].map(el=>({el,x:0,y:0}));
const reset=b=>{b.x=b.y=0;b.el.style.translate=''};
addEventListener('pointermove',e=>{
  for(const b of items){
    const r=b.el.getBoundingClientRect();
    const now=(getComputedStyle(b.el).translate||'').split(' ').map(parseFloat);
    const cx=r.left+r.width/2-(now[0]||0),cy=r.top+r.height/2-(now[1]||0);
    const dx=e.clientX-cx,dy=e.clientY-cy;
    if(Math.abs(dx)<r.width/2+50&&Math.abs(dy)<r.height/2+50){b.x=dx*.3;b.y=dy*.4;b.el.style.translate=`${b.x}px ${b.y}px`}
    else if(b.x||b.y)reset(b);
  }
});
document.documentElement.addEventListener('pointerleave',()=>items.forEach(reset));
})();
}

{
(()=>{
if(!matchMedia('(hover: hover) and (pointer: fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
for(const card of document.querySelectorAll('.card')){
  card.addEventListener('pointermove',e=>{
    // measure the untilted card: its parent offset does not move with the transform
    const p=card.offsetParent.getBoundingClientRect();
    const x=(e.clientX-p.left-card.offsetLeft)/card.offsetWidth-.5,y=(e.clientY-p.top-card.offsetTop)/card.offsetHeight-.5;
    card.style.transform=`perspective(800px) rotateX(${-y*14}deg) rotateY(${x*14}deg) scale(1.03)`;
    card.style.boxShadow=`${-x*30}px ${20-y*20}px 40px rgba(0,0,0,.45)`;
  });
  card.addEventListener('pointerleave',()=>{card.style.transform='';card.style.boxShadow=''});
}
})();
}

{
(()=>{
if(!matchMedia('(hover: hover) and (pointer: fine)').matches)return;
const g=document.getElementById('glow');
// GSAP eases the glow toward the pointer; without it the glow still follows directly
const soft=window.gsap&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
const gx=soft&&gsap.quickTo(g,'x',{duration:.5,ease:'power3'}),gy=soft&&gsap.quickTo(g,'y',{duration:.5,ease:'power3'});
addEventListener('pointermove',e=>{
  if(soft){gx(e.clientX);gy(e.clientY)}else g.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;
  g.style.opacity=1;
});
document.documentElement.addEventListener('pointerleave',()=>g.style.opacity=0);
})();
}

{
(()=>{
if(!window.gsap||!window.ScrollTrigger||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
gsap.registerPlugin(ScrollTrigger);
const done='transform,translate,rotate,scale,opacity,visibility';
// opening sequence
gsap.from('nav, .intro h1, .intro p, .actions',{y:30,autoAlpha:0,duration:.9,stagger:.15,ease:'power3.out',clearProps:done});
// each block rises into place as it scrolls into view
for(const el of document.querySelectorAll('main section .wrap > :not(.btn)')){
  gsap.from(el,{y:50,autoAlpha:0,duration:.8,ease:'power3.out',clearProps:done,scrollTrigger:{trigger:el,start:'top 90%',once:true}});
}
})();
}

{
(()=>{
if(!window.Lenis||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const lenis=new Lenis({lerp:.09,anchors:true});
if(window.gsap&&window.ScrollTrigger){
  // one shared clock keeps smooth scrolling and scroll animations in step
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(t=>lenis.raf(t*1000));
  gsap.ticker.lagSmoothing(0);
}else{
  const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);
}
})();
}

{
(()=>{
const bar=document.getElementById('progress');
const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${max>0?scrollY/max:0})`};
addEventListener('scroll',update,{passive:true});update();
if(!window.gsap||!window.ScrollTrigger||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const done='transform,translate,rotate,scale,opacity,visibility';
const each=(box,item,from)=>document.querySelectorAll(box).forEach(el=>
  gsap.from(el.querySelectorAll(item),{...from,autoAlpha:0,scrollTrigger:{trigger:el,start:'top 85%',once:true}}));
// skill tags pop in one by one, bullet points slide in, project cards appear in turn
each('.pills','li',{scale:.5,duration:.5,stagger:.06,delay:.2,ease:'back.out(2)',clearProps:done});
each('.job','li',{x:40,duration:.6,stagger:.12,delay:.2,ease:'power2.out',clearProps:done});

})();
}

{
(()=>{
const nav=document.querySelector('nav'),links=nav.querySelector('.links'),btn=document.createElement('button');
btn.type='button';btn.className='menu';btn.textContent='Menu';btn.setAttribute('aria-expanded','false');
nav.insertBefore(btn,links);nav.classList.add('collapsible');
const set=open=>{nav.classList.toggle('open',open);btn.textContent=open?'Close':'Menu';btn.setAttribute('aria-expanded',open)};
btn.addEventListener('click',()=>set(!nav.classList.contains('open')));
links.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
})();
}

{
(()=>{
for(const card of document.querySelectorAll('.card'))card.addEventListener('pointermove',e=>{
  const r=card.getBoundingClientRect();card.style.setProperty('--mx',e.clientX-r.left+'px');card.style.setProperty('--my',e.clientY-r.top+'px');
});
for(const id of ['experience','education']){
  const wrap=document.querySelector(`#${id} .wrap`),jobs=wrap.querySelectorAll('.job'),box=document.createElement('div'),rail=document.createElement('span');
  box.className='timeline';rail.className='rail';jobs[0].before(box);box.append(rail,...jobs);
  const place=()=>{const last=jobs[jobs.length-1];rail.style.top='42px';rail.style.height=Math.max(0,last.offsetTop-jobs[0].offsetTop)+'px'};
  place();addEventListener('resize',place);document.fonts&&document.fonts.ready.then(place);
  if(window.gsap&&window.ScrollTrigger&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    gsap.fromTo(rail,{scaleY:0},{scaleY:1,ease:'none',scrollTrigger:{trigger:box,start:'top 75%',end:'bottom 60%',scrub:true}});
}
})();
}

{
// recalculate scroll positions after the scripts above have added content, and again once everything has loaded
if(window.ScrollTrigger){ScrollTrigger.refresh();addEventListener('load',()=>ScrollTrigger.refresh())}
}

{
(()=>{
const d=document.getElementById('viewer'),big=d.querySelector('img');
for(const b of document.querySelectorAll('.cert button'))b.addEventListener('click',()=>{
  const small=b.querySelector('img');big.src=small.src;big.alt=small.alt;d.showModal();document.documentElement.style.overflow='hidden';
});
d.querySelector('button').addEventListener('click',()=>d.close());
d.addEventListener('click',e=>{if(e.target===d)d.close()});
d.addEventListener('close',()=>document.documentElement.style.overflow='');
d.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation()},{passive:false});
})();
}

{
(()=>{
const track=document.querySelector('.certs'),slides=[...track.children],nav=document.createElement('div');
nav.className='cert-nav';
nav.innerHTML='<button type="button" aria-label="Previous certificate">←</button><output aria-live="polite"></output><button type="button" aria-label="Next certificate">→</button>';
track.after(nav);track.tabIndex=0;track.setAttribute('aria-label','Certificates');
const [prev,next]=nav.querySelectorAll('button'),count=nav.querySelector('output');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let now=0,queued=false,anim=0;
const offset=s=>s.offsetLeft-slides[0].offsetLeft;
const clamp=i=>Math.max(0,Math.min(slides.length-1,i));
function paint(){
  queued=false;
  const step=offset(slides[1])||1,pos=track.scrollLeft/step;
  now=clamp(Math.round(pos));
  slides.forEach((s,i)=>{
    const d=Math.max(-1,Math.min(1,i-pos)),a=Math.abs(d);
    s.style.transform=calm?'none':`scale(${1-a*.14}) rotateY(${-d*18}deg)`;
    s.style.opacity=1-a*.55;
    s.classList.toggle('on',i===now);
  });
  const label=`${now+1} of ${slides.length}`;if(count.textContent!==label)count.textContent=label;
  prev.disabled=now===0;next.disabled=now===slides.length-1;
}
const update=()=>{if(!queued){queued=true;requestAnimationFrame(paint)}};
const stop=()=>{cancelAnimationFrame(anim);anim=0};
function go(i){
  stop();
  const from=track.scrollLeft,to=offset(slides[clamp(i)]),dist=to-from;
  if(calm||Math.abs(dist)<1){track.scrollLeft=to;track.classList.remove('free');return}
  track.classList.add('free');
  const time=Math.min(900,450+Math.abs(dist)*.35),start=performance.now();
  const frame=t=>{
    const k=Math.min(1,(t-start)/time);
    track.scrollLeft=from+dist*(1-Math.pow(1-k,4));
    if(k<1)anim=requestAnimationFrame(frame);else{anim=0;track.classList.remove('free')}
  };
  anim=requestAnimationFrame(frame);
}
prev.addEventListener('click',()=>go(now-1));next.addEventListener('click',()=>go(now+1));
track.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();go(now-1)}if(e.key==='ArrowRight'){e.preventDefault();go(now+1)}});
// drag with the mouse, then glide on to a certificate (touch screens already swipe natively)
let down=false,moved=false,startX=0,startScroll=0,lastX=0,lastT=0,speed=0;
track.addEventListener('pointerdown',e=>{
  stop();
  if(e.pointerType!=='mouse'||e.button!==0){track.classList.remove('free');return}
  down=true;moved=false;startX=lastX=e.clientX;startScroll=track.scrollLeft;lastT=e.timeStamp;speed=0;
});
addEventListener('pointermove',e=>{
  if(!down)return;
  if(!moved&&Math.abs(e.clientX-startX)<6)return;
  moved=true;track.classList.add('free','dragging');
  track.scrollLeft=startScroll-(e.clientX-startX);
  speed=(lastX-e.clientX)/Math.max(1,e.timeStamp-lastT);lastX=e.clientX;lastT=e.timeStamp;
});
const release=e=>{
  if(!down)return;down=false;track.classList.remove('dragging');
  if(!moved){track.classList.remove('free');return}
  const fling=e.timeStamp-lastT<80?speed*220:0;
  go(Math.round((track.scrollLeft+fling)/(offset(slides[1])||1)));
};
addEventListener('pointerup',release);addEventListener('pointercancel',release);
track.addEventListener('wheel',stop,{passive:true});
// a drag is not a click; a tap on a side certificate brings it to the middle first
track.addEventListener('click',e=>{
  if(moved){e.stopPropagation();e.preventDefault();moved=false;return}
  const i=slides.indexOf(e.target.closest('.cert'));
  if(i>-1&&i!==now){e.stopPropagation();go(i)}
},true);
track.addEventListener('scroll',update,{passive:true});addEventListener('resize',update);paint();
})();
}

{
(()=>{
// live clock, always shown in Philippine time whatever the visitor's own zone is
const time=document.querySelector('.time'),date=document.querySelector('.date'),zone={timeZone:'Asia/Manila'};
const tick=()=>{const d=new Date();
  time.textContent=d.toLocaleTimeString('en-US',zone);
  date.textContent=d.toLocaleDateString('en-US',{...zone,weekday:'long',month:'long',day:'numeric'})+', UTC+8';
};
tick();setInterval(tick,1000);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const out=document.querySelector('.term pre');
const text='$ whoami\nFrancis James C. Torres\n$ cat roles.txt\nIT student, graphic designer,\nfront-end developer, video editor\n$ ';
const type=()=>{let i=0;const step=()=>{out.textContent=text.slice(0,++i);if(i<text.length)setTimeout(step,35)};step()};
if(calm||!window.IntersectionObserver){out.textContent=text}else{
  const seen=new IntersectionObserver(en=>{if(en[0].isIntersecting){seen.disconnect();type()}},{threshold:.4});seen.observe(out.parentElement);
}
if(window.gsap&&window.ScrollTrigger&&!calm){
  for(const b of document.querySelectorAll('.stats b'))gsap.from(b,{textContent:0,duration:1.4,snap:{textContent:1},ease:'power1.out',scrollTrigger:{trigger:'.stats',start:'top 85%',once:true}});
  ScrollTrigger.refresh();
}
})();
}

{
(()=>{
const d=document.getElementById('viewer'),big=d.querySelector('img'),b=document.querySelector('.photo');
b.addEventListener('click',()=>{const i=b.querySelector('img');big.src=i.src;big.alt=i.alt;d.setAttribute('aria-label','Project photo');d.showModal();document.documentElement.style.overflow='hidden'});
})();
}

{
(()=>{
// project cards flip up one after another as they come into view
if(!window.gsap||!window.ScrollTrigger||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const cards=gsap.utils.toArray('.cards .card');
gsap.set(cards,{autoAlpha:0,y:50,rotationY:-55,scale:.85,transformPerspective:800,transition:'none'});
ScrollTrigger.batch(cards,{start:'top 90%',once:true,onEnter:batch=>gsap.to(batch,{autoAlpha:1,y:0,rotationY:0,scale:1,duration:.9,stagger:.12,ease:'back.out(1.4)',overwrite:true,clearProps:'transform,translate,rotate,scale,opacity,visibility,transition'})});
ScrollTrigger.refresh();
})();
}

{
(()=>{
const nav=document.querySelector('nav'),btn=nav.querySelector('.menu');
// stop the page scrolling behind the open menu; Escape closes it
addEventListener('pointerdown',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target))btn.click()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))btn.click()});
})();
}

{
(()=>{
const d=document.getElementById('viewer'),big=d.querySelector('img');
for(const b of document.querySelectorAll('.sheet'))b.addEventListener('click',()=>{
  const i=b.querySelector('img');big.src=i.src;big.alt=i.alt;d.setAttribute('aria-label',i.alt);d.showModal();document.documentElement.style.overflow='hidden';
});
// On a normal web host the link downloads by itself. The Claude preview needs its own save call.
if(!window.claude||!window.claude.use)return;
const link=document.getElementById('dl'),note=document.querySelector('.dlnote');
const saver=window.claude.use('downloads');
let ready=null;saver.then(x=>ready=x);
link.addEventListener('click',async e=>{
  e.preventDefault();
  const downloads=ready||await saver;
  if(!downloads){note.textContent='Downloading is not available in this preview.';return}
  const raw=atob(link.getAttribute('href').split(',')[1]),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
  try{await downloads.save({filename:link.download,data:new Blob([bytes],{type:'application/pdf'})});note.textContent='Resume saved.'}
  catch(err){note.textContent=err.code==='declined'?'Download cancelled.':'The download did not work. Please try again.'}
});
})();
}

{
(()=>{
// A light that travels the outline of "Contact me" at one steady speed.
const b=document.querySelector('.hero .btn.ghost'),ns='http://www.w3.org/2000/svg';
const svg=document.createElementNS(ns,'svg'),r=document.createElementNS(ns,'rect');
svg.setAttribute('aria-hidden','true');r.setAttribute('pathLength','100');r.setAttribute('x','1');r.setAttribute('y','1');
svg.appendChild(r);b.appendChild(svg);
new ResizeObserver(()=>{
  const w=b.offsetWidth,h=b.offsetHeight;
  svg.setAttribute('width',w);svg.setAttribute('height',h);
  r.setAttribute('width',Math.max(0,w-2));r.setAttribute('height',Math.max(0,h-2));r.setAttribute('rx',Math.max(0,h/2-1));
}).observe(b);
})();
}

{
(()=>{
// Tilting the phone shifts the waves and the constellations.
if(!matchMedia('(pointer: coarse)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches||!window.DeviceOrientationEvent)return;
const stars=document.getElementById('stars'),clamp=v=>Math.max(-1,Math.min(1,v));
let base=null,seen=false,on=false;
function move(e){
  if(e.gamma===null||e.beta===null)return;
  seen=true;btn.hidden=true;
  const a=(screen.orientation&&screen.orientation.angle)||0;
  let x=e.gamma,y=e.beta;
  if(a===90){x=e.beta;y=-e.gamma}else if(a===270){x=-e.beta;y=e.gamma}
  if(!base||Math.abs(x-base.x)>90||Math.abs(y-base.y)>90)base={x,y};
  // The resting position slowly follows how the phone is being held.
  base.x+=(x-base.x)*.01;base.y+=(y-base.y)*.01;
  const t={x:clamp((x-base.x)/20),y:clamp((y-base.y)/20)};
  window.phoneTilt=t;stars.style.translate=(-t.x*28)+'px '+(-t.y*28)+'px';
}
const listen=()=>{if(!on){on=true;addEventListener('deviceorientation',move)}};
const btn=document.createElement('button');
btn.type='button';btn.className='tiltbtn';btn.textContent='Turn on tilt effect';btn.hidden=true;document.body.appendChild(btn);
const perms=window.claude&&window.claude.use?window.claude.use('permissions'):Promise.resolve(null);
let p=null,state='';
(async()=>{
  p=await perms;
  if(p){state=await p.state('motion');if(state==='unavailable'||state==='denied')return}
  listen();
  setTimeout(()=>{if(!seen)btn.hidden=false},1200);
})();
btn.addEventListener('click',async()=>{
  // iPhones only allow motion access straight from a tap, so ask there first.
  const D=window.DeviceMotionEvent;
  try{
    if(p&&state!=='granted'){await p.request(['motion']);state=await p.state('motion')}
    else if(D&&D.requestPermission)await D.requestPermission();
  }catch(err){}
  listen();
  setTimeout(()=>{if(!seen){btn.textContent='Tilt is not available here';setTimeout(()=>btn.hidden=true,2000)}},1500);
});
})();
}

{
(()=>{
// The menu card leans with the phone, or toward the finger or mouse on it.
const nav=document.querySelector('nav'),card=nav.querySelector('.links');
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
let touch=null,x=0,y=0,running=false;
const clamp=v=>Math.max(-1,Math.min(1,v));
function step(ms){
  if(!nav.classList.contains('open')){running=false;touch=null;return}
  // With no tilt or touch yet, sway gently so the effect still shows.
  const t=touch||window.phoneTilt||{x:Math.sin(ms*.0011)*.35,y:Math.cos(ms*.0009)*.25};
  x+=(t.x-x)*.1;y+=(t.y-y)*.1;
  card.style.setProperty('--tx',x.toFixed(3));card.style.setProperty('--ty',y.toFixed(3));
  requestAnimationFrame(step);
}
new MutationObserver(()=>{if(!running&&nav.classList.contains('open')){running=true;requestAnimationFrame(step)}}).observe(nav,{attributes:true,attributeFilter:['class']});
card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();touch={x:clamp((e.clientX-r.left)/r.width*2-1),y:clamp((e.clientY-r.top)/r.height*2-1)}});
for(const n of ['pointerleave','pointerup','pointercancel'])card.addEventListener(n,()=>touch=null);
})();
}
