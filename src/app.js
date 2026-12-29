'use strict';
(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement,header=document.querySelector('.site-header');
  // Mobile navigation remains accessible and links work without JavaScript.
  const menu=document.querySelector('.nav-toggle'),nav=document.querySelector('#site-nav');
  root.classList.add('js-menu');
  const toggleMenu=open=>{menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');nav.dataset.open=String(open)};
  toggleMenu(false);menu.addEventListener('click',()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true'));
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>toggleMenu(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggleMenu(false);menu.focus();}});
  document.addEventListener('click',e=>{if(!header.contains(e.target)&&menu.getAttribute('aria-expanded')==='true')toggleMenu(false);});
  matchMedia('(min-width:1101px)').addEventListener('change',()=>toggleMenu(false));

  // No scroll interception, no viewport replacement. Only the active indicator changes.
  const sections=[...document.querySelectorAll('main > section')],links=[...nav.querySelectorAll('a')];
  let pending=false;
  function updateActive(){
    pending=false;
    const line=header.getBoundingClientRect().height+Math.min(180,innerHeight*.24);
    let active=sections[0];
    for(const s of sections)if(s.getBoundingClientRect().top<=line)active=s;
    if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4)active=sections.at(-1);
    links.forEach(a=>{if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
  const requestActive=()=>{if(!pending){pending=true;requestAnimationFrame(updateActive);}};
  addEventListener('scroll',requestActive,{passive:true});addEventListener('resize',requestActive,{passive:true});addEventListener('hashchange',requestActive);if(location.hash)requestActive();
  // Preserve deep links from the previous site.
  if(location.hash==='#top')location.replace('#home');
  if(location.hash==='#work')location.replace('#projects');
  if(location.hash==='#resume'&&!document.getElementById('resume'))location.replace('#contact');

  // Section and card reveals never hide content when JavaScript or motion is unavailable.
  const revealEls=[...document.querySelectorAll('.reveal')];
  if(!reduced.matches&&'IntersectionObserver' in window){
    root.classList.add('js-motion');
    const obs=new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting){x.target.classList.add('shown');obs.unobserve(x.target);}}),{rootMargin:'0px 0px -24px',threshold:.035});
    revealEls.forEach(el=>obs.observe(el));
  }
  reduced.addEventListener('change',()=>{if(reduced.matches){root.classList.remove('js-motion');revealEls.forEach(el=>el.classList.add('shown'));}});
  const counters=[...document.querySelectorAll('[data-count]')];
  if(!reduced.matches&&'IntersectionObserver' in window){
    const counterObs=new IntersectionObserver(entries=>entries.forEach(x=>{
      if(!x.isIntersecting)return;counterObs.unobserve(x.target);const el=x.target,target=Number(el.dataset.count),suffix=el.dataset.suffix||'',start=performance.now();
      const tick=now=>{const f=Math.min(1,(now-start)/850);el.textContent=Math.round(target*(1-(1-f)**3))+suffix;if(f<1&&!reduced.matches)requestAnimationFrame(tick);else el.textContent=target+suffix;};requestAnimationFrame(tick);
    }),{threshold:.5});
    counters.forEach(el=>counterObs.observe(el));
  }
  // Project filters never substitute other sections; every card owns an accessible details disclosure.
  const filterGroup=document.querySelector('.filters'),filters=[...document.querySelectorAll('[data-filter]')],cards=[...document.querySelectorAll('.project-card')],status=document.querySelector('#project-status');
  filterGroup.hidden=false;
  filters.forEach(btn=>btn.addEventListener('click',()=>{const filter=btn.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));let n=0;cards.forEach(card=>{card.hidden=filter!=='all'&&!card.dataset.categories.split(' ').includes(filter);if(!card.hidden){card.classList.add('shown');if(!reduced.matches){card.classList.remove('filter-in');requestAnimationFrame(()=>card.classList.add('filter-in'));}n++;}});status.textContent=n+' project'+(n===1?'':'s')+' shown.';}));

  // Type the headline and the full introduction once, natural pacing. No loop or clearing.
  const headline=document.querySelector('.headline-stream'),intro=document.querySelector('.intro-stream'),pause=document.querySelector('[data-pause]');
  const rows=[headline,intro].map(e=>({root:e,text:e.querySelector('.typing-measure').textContent,live:e.querySelector('.typing-live')}));
  let row=0,index=0,timer=null,paused=false,done=false,onscreen=true;
  const staticText=()=>{rows.forEach(r=>{r.root.classList.remove('typing-enabled');r.live.classList.remove('cursor');});pause.hidden=true;};
  const canRun=()=>!reduced.matches&&!paused&&!done&&onscreen&&!document.hidden;
  const schedule=(delay=100)=>{clearTimeout(timer);timer=null;if(canRun())timer=setTimeout(step,delay);};
  function step(){
    timer=null;if(!canRun())return;
    const r=rows[row];r.live.classList.add('cursor');
    index=Math.min(r.text.length,index+2);r.live.textContent=r.text.slice(0,index);
    if(index>=r.text.length){r.live.classList.remove('cursor');row++;index=0;if(row>=rows.length){done=true;pause.hidden=true;return;}schedule(300);}
    else schedule(row===0?25+(index%6)*3:19+(index%5)*4+(/[,.|]/.test(r.text[index-1])?90:0));
  }
  if(!reduced.matches){rows.forEach(r=>{r.root.classList.add('typing-enabled');r.live.textContent='';});pause.hidden=false;schedule(300);}else staticText();
  pause.addEventListener('click',()=>{paused=!paused;pause.textContent=paused?'Resume typing':'Pause typing';rows.forEach(r=>r.live.classList.remove('cursor'));schedule();});
  document.addEventListener('visibilitychange',()=>schedule());
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;if(!onscreen&&!done){done=true;clearTimeout(timer);staticText();}else schedule();},{threshold:.02}).observe(document.querySelector('#home'));
  reduced.addEventListener('change',()=>{if(reduced.matches){clearTimeout(timer);done=true;staticText();}});

  // A low-density, demand-driven orbital point field. No render loop offscreen.
  const canvas=document.querySelector('#hero-canvas'),host=canvas?.parentElement,ctx=canvas?.getContext('2d');
  if(ctx&&host){
    const points=Array.from({length:112},(_,i)=>{const z=1-2*(i+.5)/112,a=i*2.399963,rad=Math.sqrt(1-z*z);return [Math.cos(a)*rad,Math.sin(a)*rad,z]});
    const edges=[];for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){const a=points[i],b=points[j];if((a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2<.19)edges.push([i,j]);}
    let px=0,py=0,angle=0,visible=true,frame=0,last=0;
    const draw=()=>{const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);const cx=w*.5,cy=h*.48,r=Math.min(w,h)*.37,co=Math.cos(angle),si=Math.sin(angle),projected=points.map(([x,y,z])=>{const a=x*co-z*si,b=x*si+z*co,d=1.3+b*.28;return [cx+a*r*d+px*b*8,cy+y*r*d+py*b*8,b]});ctx.strokeStyle='#a6d3ad';ctx.lineWidth=.65;
      edges.forEach(([i,j])=>{const a=projected[i],b=projected[j];ctx.globalAlpha=.11+.09*(a[2]+1);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();});
      projected.forEach(([x,y,z],i)=>{ctx.globalAlpha=.35+(z+1)*.28;ctx.beginPath();ctx.fillStyle=i%9===0?'#e5f5cf':'#9ecdaf';ctx.arc(x,y,1.1+(z+1)*.65,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
    };
    const loop=t=>{if(!visible||document.hidden||reduced.matches){frame=0;draw();return;}if(t-last>55){last=t;angle+=.008;draw();}frame=requestAnimationFrame(loop)};
    const sync=()=>{if(frame)cancelAnimationFrame(frame);frame=0;draw();if(visible&&!reduced.matches&&!document.hidden&&matchMedia('(min-width:701px)').matches)frame=requestAnimationFrame(loop);};
    host.addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType==='touch')return;const b=host.getBoundingClientRect();px=(e.clientX-b.left)/b.width-.5;py=(e.clientY-b.top)/b.height-.5;host.style.setProperty('--px',px*13+'px');host.style.setProperty('--py',py*13+'px');});
    host.addEventListener('pointerleave',()=>{px=py=0;host.style.setProperty('--px','0px');host.style.setProperty('--py','0px');});
    if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(host);
    else draw();document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);sync();
  }
  // Scroll progress through the experience timeline, without intercepting scrolling.
  const timeline=document.querySelector('.timeline');
  let timelinePending=false;
  const progress=()=>{timelinePending=false;if(!timeline)return;const r=timeline.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.68-r.top)/r.height));timeline.style.setProperty('--progress', Math.round(p*100)+'%');};
  addEventListener('scroll',()=>{if(!timelinePending){timelinePending=true;requestAnimationFrame(progress)}},{passive:true});progress();
  const stack=document.querySelector('.stack-switch');
  if(stack){stack.hidden=false;const buttons=[...stack.querySelectorAll('button')],items=[...document.querySelectorAll('[data-stack]')];buttons.forEach(b=>b.addEventListener('click',()=>{buttons.forEach(a=>a.setAttribute('aria-pressed',String(a===b)));items.forEach(item=>{item.hidden=b.dataset.stackFilter!=='all'&&!b.dataset.stackFilter.split(',').includes(item.dataset.stack);if(!item.hidden&&!reduced.matches){item.classList.remove('filter-in');requestAnimationFrame(()=>item.classList.add('filter-in'));}});}));}
  // Contact controls validate natively; FormSubmit handles the actual POST and response.
  const copy=document.querySelector('[data-copy-email]'),copyStatus=document.querySelector('#copy-status');
  copy.addEventListener('click',async()=>{
    const address=document.querySelector('.email-row>a').textContent.trim();
    try {await navigator.clipboard.writeText(address);copy.textContent='Copied';copyStatus.textContent='Email address copied.';setTimeout(()=>copy.textContent='Copy email',2000);}
    catch{copyStatus.textContent='Clipboard unavailable; select and copy the email address.';copy.textContent='Copy email manually';}
  });
  const form=document.querySelector('.contact-form');
  form.addEventListener('submit',e=>{
    const name=form.querySelector('[name=name]'),message=form.querySelector('[name=message]');
    name.setCustomValidity(name.value.trim()?'':'Please enter your name.');
    message.setCustomValidity(message.value.trim().length>=10?'':'Please enter at least 10 characters.');
    if(!form.checkValidity()){e.preventDefault();form.reportValidity();}
  });
  form.querySelectorAll('input,textarea').forEach(el=>el.addEventListener('input',()=>el.setCustomValidity('')));
})();

