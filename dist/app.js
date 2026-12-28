'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Project gallery: filters apply to the list, and the current project is shown by itself.
const projects=[...document.querySelectorAll('.project')];
const buttons=[...document.querySelectorAll('[data-filter]')];
const controls=document.querySelector('.filters');
const status=document.querySelector('#filter-status');
const projectPager=document.querySelector('.project-pager');
const projectPrev=document.querySelector('[data-project-prev]');
const projectNext=document.querySelector('[data-project-next]');
const projectPosition=document.querySelector('[data-project-position]');
let matching=projects.slice(),projectIndex=0;
function showProject(index){
  projectIndex=Math.max(0,Math.min(index,matching.length-1));
  projects.forEach(card=>{card.hidden=card!==matching[projectIndex];if(!card.hidden)card.classList.add('shown');});
  projectPosition.textContent=(projectIndex+1)+' / '+matching.length;
  projectPrev.disabled=projectIndex===0;
  projectNext.disabled=projectIndex===matching.length-1;
  const title=matching[projectIndex]?.querySelector('h3')?.textContent??'No projects';
  status.textContent='Project '+(projectIndex+1)+' of '+matching.length+': '+title;
}
controls.hidden=false;
projectPager.hidden=false;
for(const button of buttons)button.addEventListener('click',()=>{
  const filter=button.dataset.filter;
  buttons.forEach(candidate=>candidate.setAttribute('aria-pressed',String(candidate===button)));
  matching=projects.filter(card=>filter==='all'||card.dataset.group.split(' ').includes(filter));
  showProject(0);
});
projectPrev.addEventListener('click',()=>showProject(projectIndex-1));
projectNext.addEventListener('click',()=>showProject(projectIndex+1));
showProject(0);

// Keep exactly one section visible. Links still support direct URLs and browser history.
const sections=[...document.querySelectorAll('main > section')];
const ids=sections.map(section=>section.id||'top');
const sectionLabels={top:'Home',work:'Work',about:'About',education:'Education',experience:'Experience',resume:'Résumé',contact:'Contact'};
const sectionPager=document.querySelector('.section-pager');
const sectionPrev=document.querySelector('[data-section-prev]');
const sectionNext=document.querySelector('[data-section-next]');
const sectionPosition=document.querySelector('[data-section-position]');
let activeSection=-1;
let wheelSum=0,lastWheel=0,blockedUntilQuiet=false;
function fromHash(){
  const hash=location.hash.slice(1);
  if(ids.includes(hash))return ids.indexOf(hash);
  if(hash==='truthlens')return ids.indexOf('work');
  return 0;
}
function activateSection(index,historyMode='none',focus=false){
  if(index<0||index>=sections.length||index===activeSection)return false;
  activeSection=index;
  sections.forEach((section,i)=>{section.hidden=i!==index;if(i===index)section.querySelectorAll('.reveal:not(.project)').forEach(el=>el.classList.add('shown'));});
  const id=ids[index];
  if(historyMode==='push'&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
  document.querySelectorAll('.nav a[href^="#"]').forEach(link=>{
    if(link.hash==='#'+id)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  sectionPrev.disabled=index===0;
  sectionNext.disabled=index===sections.length-1;
  sectionPosition.textContent=sectionLabels[id]+' · '+(index+1)+' / '+sections.length;
  window.scrollTo({top:0,behavior:'instant'});
  if(focus){
    const heading=sections[index].querySelector('h1,h2');
    if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}
  }
  return true;
}
document.body.classList.add('panel-view');
sectionPager.hidden=false;
activateSection(fromHash());
document.addEventListener('click',event=>{
  const anchor=event.target.closest('a[href^="#"]');
  if(!anchor||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const id=anchor.hash.slice(1);
  if(!ids.includes(id))return;
  event.preventDefault();
  activateSection(ids.indexOf(id),'push',event.detail===0);
});
sectionPrev.addEventListener('click',()=>activateSection(activeSection-1,'push',true));
sectionNext.addEventListener('click',()=>activateSection(activeSection+1,'push',true));
const followHash=()=>{if(location.hash!=='#main')activateSection(fromHash());};
window.addEventListener('popstate',followHash);
window.addEventListener('hashchange',followHash);
// At the edge of a section, a deliberate desktop scroll moves to the adjacent section.
// Content that exceeds the viewport retains normal vertical scrolling.
window.addEventListener('wheel',event=>{
  if(event.ctrlKey||Math.abs(event.deltaX)>Math.abs(event.deltaY)||!event.deltaY)return;
  const now=performance.now();
  if(now-lastWheel>240){wheelSum=0;blockedUntilQuiet=false;}
  lastWheel=now;
  const doc=document.scrollingElement;
  const direction=event.deltaY>0?1:-1;
  if(blockedUntilQuiet){event.preventDefault();return;}
  const atEdge=direction>0?doc.scrollTop+doc.clientHeight>=doc.scrollHeight-3:doc.scrollTop<=2;
  if(!atEdge){wheelSum=0;return;}
  const next=activeSection+direction;
  if(next<0||next>=sections.length)return;
  const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?doc.clientHeight:1);
  wheelSum=Math.sign(wheelSum)===direction?wheelSum+delta:delta;
  event.preventDefault();
  if(Math.abs(wheelSum)>=100){
    blockedUntilQuiet=activateSection(next,'push');
    wheelSum=0;
  }
},{passive:false});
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
