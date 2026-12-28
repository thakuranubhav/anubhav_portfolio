'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const projects=[...document.querySelectorAll('.project')];
const buttons=[...document.querySelectorAll('[data-filter]')];
const controls=document.querySelector('.filters');
const status=document.querySelector('#filter-status');
controls.hidden=false;
for(const button of buttons) button.addEventListener('click',()=>{
  const filter=button.dataset.filter;
  for(const candidate of buttons) candidate.setAttribute('aria-pressed',String(candidate===button));
  let shown=0;
  for(const card of projects){
    card.hidden=filter!=='all'&&!card.dataset.group.split(' ').includes(filter);
    if(!card.hidden){shown++;card.classList.add('shown');}
  }
  status.textContent=shown+' '+(shown===1?'project':'projects')+' shown.';
});
if('IntersectionObserver' in window&&!reduced.matches){
  document.documentElement.classList.add('motion');
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){entry.target.classList.add('shown');observer.unobserve(entry.target);}
  },{threshold:0.06});
  for(const el of document.querySelectorAll('.reveal')) observer.observe(el);
}
const canvas=document.querySelector('#orbit');
const ctx=canvas.getContext('2d');
if(ctx){
  let width=1,height=1,frame=0,active=true,px=0,py=0,pointerX=0,pointerY=0;
  const dots=Array.from({length:950},(_,i)=>{
    const z=1-2*(i+.5)/950,a=i*2.39996323,r=Math.sqrt(1-z*z);
    return [Math.cos(a)*r,Math.sin(a)*r,z,i];
  });
  const el=canvas.parentElement;
  const resize=()=>{
    const bounds=el.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
    width=Math.max(1,bounds.width);height=Math.max(1,bounds.height);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(reduced.matches||!active) draw(0);
  };
  function draw(ms){
    const t=reduced.matches?0:ms*.00022, cx=width*.51,cy=height*.50, scale=Math.min(width,height)*.30;
    px+=(pointerX-px)*.055;py+=(pointerY-py)*.055;
    ctx.clearRect(0,0,width,height);
    for(let i=0;i<3;i++){
      ctx.save();ctx.translate(cx,cy);ctx.rotate(-.42+i*.73+Math.sin(t*.7)*.13);
      ctx.strokeStyle=['#bba8ff59','#bba8ff35','#d8fa8a37'][i];ctx.lineWidth=1;
      ctx.beginPath();ctx.ellipse(0,0,scale*(1.38+i*.12),scale*(.43+i*.095),0,0,Math.PI*2);ctx.stroke();
      const orbit=t*(i%2?-1.4:1.2)+i*2.25;
      ctx.fillStyle=i===2?'#d8fa8a':'#e1d2ff';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=10;
      ctx.beginPath();ctx.arc(Math.cos(orbit)*scale*(1.38+i*.12),Math.sin(orbit)*scale*(.43+i*.095),i===2?3.5:2.6,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    const ay=t*.9+px*.42,ax=.34+py*.35,ca=Math.cos(ay),sa=Math.sin(ay),cb=Math.cos(ax),sb=Math.sin(ax);
    for(const [x,y,z,i] of dots){
      let yy=y*cb-z*sb,zz=y*sb+z*cb,xx=x*ca+zz*sa;zz=-x*sa+zz*ca;
      const pulse=1+.10*Math.sin(6*y+3*x+t*2.9), perspective=1+zz*.17, a=.17+.53*(zz+1)/2;
      const sx=cx+xx*scale*pulse*perspective,sy=cy+yy*scale*pulse*perspective;
      ctx.fillStyle=i%11===0?'rgba(216,250,138,'+Math.min(1,a+.16)+')':'rgba(190,162,255,'+a+')';
      const size=zz>.25?1.75:1.1;ctx.fillRect(sx,sy,size,size);
    }
  }
  function step(ms){if(!active||reduced.matches||document.hidden){frame=0;return;}draw(ms);frame=requestAnimationFrame(step);}
  function start(){if(!frame&&active&&!reduced.matches&&!document.hidden) frame=requestAnimationFrame(step);}
  if(window.ResizeObserver)new ResizeObserver(resize).observe(el);else addEventListener('resize',resize);
  el.addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType==='touch')return;const b=el.getBoundingClientRect();pointerX=(e.clientX-b.left)/b.width-.5;pointerY=(e.clientY-b.top)/b.height-.5;});
  el.addEventListener('pointerleave',()=>{pointerX=0;pointerY=0;});
  if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{active=entry.isIntersecting;start();}).observe(el);
  document.addEventListener('visibilitychange',start);
  reduced.addEventListener('change',()=>{pointerX=pointerY=px=py=0;draw(0);start();});
  resize();draw(0);start();
}


// A single caret follows the short line and full intro through the same loop.
(() => {
  const component=document.querySelector('[data-hero-stream]');
  const intro=document.querySelector('.intro-copy');
  if(!component||!intro)return;
  const output=component.querySelector('[data-stream-text]');
  const copy= intro.querySelector('[data-stream-intro]');
  const button=component.querySelector('.hero-stream-control');
  const phrases=[output.textContent,'I design retrieval systems.','I ship full-stack apps.'];
  const sentence=intro.querySelector('.intro-stream-measure').textContent;
  let phrase=0,shortIndex=0,longIndex=0,phase='tagline',paused=false,onscreen=true,timer=null;
  const enabled=()=>!reduced.matches&&!document.hidden&&onscreen&&!paused;
  function render(){
    output.textContent=phrases[phrase].slice(0,shortIndex);
    copy.textContent=sentence.slice(0,longIndex);
    component.dataset.target=(phase==='intro'||phase==='erase-intro')?'intro':'tagline';
  }
  function next(){
    timer=null;
    if(!enabled())return;
    let delay=0;
    if(phase==='tagline'){
      shortIndex++;
      if(shortIndex===phrases[phrase].length){phase='intro';delay=225;}
      else delay=41+(shortIndex%5)*7;
    }else if(phase==='intro'){
      longIndex++;
      if(longIndex===sentence.length){phase='erase-intro';delay=4800;}
      else delay=21+(longIndex%6)*4+(/[,.]/.test(sentence[longIndex-1])?105:0);
    }else if(phase==='erase-intro'){
      longIndex=Math.max(0,longIndex-3);
      if(!longIndex){phase='erase-tagline';delay=150;}
      else delay=21;
    }else{
      shortIndex=Math.max(0,shortIndex-1);
      if(!shortIndex){phrase=(phrase+1)%phrases.length;phase='tagline';delay=330;}
      else delay=22;
    }
    render();
    timer=setTimeout(next,delay);
  }
  function refresh(delay=170){
    clearTimeout(timer);
    timer=null;
    button.hidden=reduced.matches;
    component.dataset.paused=String(paused);
    component.dataset.playing=String(enabled());
    intro.toggleAttribute('data-stream-enhanced',!reduced.matches);
    const label=paused?'Resume typing animation':'Pause typing animation';
    button.setAttribute('aria-label',label);
    button.title=label;
    if(reduced.matches){output.textContent=phrases[0];return;}
    if(enabled())timer=setTimeout(next,delay);
  }
  button.addEventListener('click',()=>{paused=!paused;refresh();});
  document.addEventListener('visibilitychange',()=>refresh());
  reduced.addEventListener('change',()=>{
    phase='tagline';phrase=shortIndex=longIndex=0;
    if(!reduced.matches)render();
    refresh();
  });
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    if(onscreen!==entry.isIntersecting){onscreen=entry.isIntersecting;refresh();}
  }).observe(intro);
  if(!reduced.matches)render();
  refresh(380);
})();
