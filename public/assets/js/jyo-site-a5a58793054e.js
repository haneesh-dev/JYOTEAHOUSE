
'use strict';
document.body.classList.remove('no-js');
const $=q=>document.querySelector(q);
const hero=$('.hero'),product=$('.product'),dialog=$('#panel'),company=$('.company'),companyArt=$('.company-art'),menu=$('.menu-section'),store=$('.store-section');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:900px)'),fine=matchMedia('(pointer:fine)');
const sections=[hero,company,menu,store], visible=new Set(sections);
let paused=reduce.matches,scrollPending=false,pointerPending=false,pointer=null;
function syncMotion(){
  document.body.classList.toggle('paused',paused);
  sections.forEach(section=>{
    const idle=paused||document.hidden||!visible.has(section);
    section.classList.toggle('motion-idle',idle);
    section.querySelectorAll('svg').forEach(svg=>{
      if(typeof svg.pauseAnimations!=='function')return;
      idle?svg.pauseAnimations():svg.unpauseAnimations();
    });
  });
  if(paused||document.hidden||!visible.has(hero)){resetHeroDepth()}
  if(paused||document.hidden||!visible.has(menu))resetMenuDepth();
  requestScroll();
}
function setPaused(v){paused=v;syncMotion()}
function mediaOn(m,fn){if(m.addEventListener)m.addEventListener('change',fn);else if(m.addListener)m.addListener(fn)}
mediaOn(reduce,e=>setPaused(e.matches));mediaOn(mobile,syncMotion);document.addEventListener('visibilitychange',syncMotion);
const mobileToggle=$('.jyo-mobile-toggle'), mobileLinks=$('#mobile-links');
function toggleMobileNav(open,restore=false){
  mobileToggle.setAttribute('aria-expanded',String(open));
  mobileToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  if(restore && mobile.matches)mobileToggle.focus({preventScroll:true});
}
mobileToggle.addEventListener('click',()=>toggleMobileNav(mobileToggle.getAttribute('aria-expanded')!=='true'));
mobileLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>toggleMobileNav(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobileToggle.getAttribute('aria-expanded')==='true')toggleMobileNav(false,true)});
document.addEventListener('pointerdown',e=>{if(mobileToggle.getAttribute('aria-expanded')==='true'&&!mobileLinks.contains(e.target)&&!mobileToggle.contains(e.target))toggleMobileNav(false)});
mediaOn(mobile,()=>toggleMobileNav(false));
let storyTrigger=null;
document.querySelectorAll('[data-story]').forEach(a=>a.addEventListener('click',e=>{
  if(!dialog.showModal)return;
  e.preventDefault();storyTrigger=a;dialog.showModal();dialog.querySelector('.close').focus();
}));
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.querySelector('.story-menu-link').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{if(storyTrigger){(mobile.matches&&mobileLinks.contains(storyTrigger)?mobileToggle:storyTrigger).focus({preventScroll:true});storyTrigger=null}});
function resetHeroDepth(){pointer=null;for(const [name,value] of Object.entries({'--px':'0px','--py':'0px','--hero-rx':'0deg','--hero-ry':'0deg'}))product.style.setProperty(name,value)}
const depthFigures=[...menu.querySelectorAll('[data-foot]')];
let activeDepth=null,depthFrame=0,depthPointer=null;
function resetMenuDepth(){if(activeDepth){activeDepth.style.setProperty('--depth-rx','0deg');activeDepth.style.setProperty('--depth-ry','0deg')}activeDepth=null;depthPointer=null;}
function fitFloor(figure){
  const img=figure.querySelector('img');if(!img||!figure.clientWidth||!figure.clientHeight)return;
  const iw=Number(img.getAttribute('width')),ih=Number(img.getAttribute('height'));
  if(!iw||!ih||!img.clientWidth||!img.clientHeight)return;
  const scale=Math.min(img.clientWidth/iw,img.clientHeight/ih);
  const w=iw*scale,h=ih*scale;
  // object-position is bottom center; dimensions are pre-transform layout values.
  const cx=img.offsetLeft+(img.clientWidth-w)/2+w*Number(figure.dataset.footCenter);
  const floor=figure.clientHeight-img.offsetTop-img.clientHeight+h*Number(figure.dataset.footBottom);
  figure.style.setProperty('--floor-width',Math.max(12,w*Number(figure.dataset.foot)).toFixed(2)+'px');
  figure.style.setProperty('--floor-center',cx.toFixed(2)+'px');
  figure.style.setProperty('--floor-bottom',Math.max(0,floor).toFixed(2)+'px');
  const vapor=figure.querySelector('.steam-vapor');
  if(vapor){
    const ceramic=/ceramic/i.test(img.alt);
    const steamX=img.offsetLeft+(img.clientWidth-w)/2+w*(ceramic ? .47 : .50);
    const steamY=img.offsetTop+img.clientHeight-h+h*(ceramic ? .17 : .11);
    figure.style.setProperty('--vapor-x',steamX.toFixed(2)+'px');
    figure.style.setProperty('--vapor-y',steamY.toFixed(2)+'px');
    figure.style.setProperty('--vapor-w',Math.min(165,w*(ceramic ? .62 : .88)).toFixed(2)+'px');
    figure.style.setProperty('--vapor-h',Math.min(105,h*.36).toFixed(2)+'px');
  }

}
function updateFloors(){depthFigures.forEach(fitFloor)}
if('ResizeObserver' in window){const floorRO=new ResizeObserver(entries=>entries.forEach(e=>fitFloor(e.target)));depthFigures.forEach(f=>floorRO.observe(f))}
else window.addEventListener('resize',updateFloors,{passive:true});
depthFigures.forEach(f=>{
  f.addEventListener('pointermove',e=>{
    if(paused||document.hidden||!fine.matches||e.pointerType==='touch')return;
    if(activeDepth!==f){resetMenuDepth();activeDepth=f;}
    depthPointer={x:e.clientX,y:e.clientY};
    if(depthFrame)return;
    depthFrame=requestAnimationFrame(()=>{
      depthFrame=0;if(!activeDepth||!depthPointer||paused||document.hidden)return;
      const r=activeDepth.getBoundingClientRect();if(!r.width||!r.height)return;
      const x=Math.max(-.5,Math.min(.5,(depthPointer.x-r.left)/r.width-.5));
      const y=Math.max(-.5,Math.min(.5,(depthPointer.y-r.top)/r.height-.5));
      activeDepth.style.setProperty('--depth-rx',(-y*9).toFixed(2)+'deg');
      activeDepth.style.setProperty('--depth-ry',(x*11).toFixed(2)+'deg');
    });
  },{passive:true});
  f.addEventListener('pointerleave',()=>{if(activeDepth===f)resetMenuDepth()});
  f.addEventListener('pointercancel',()=>{if(activeDepth===f)resetMenuDepth()});
});
updateFloors();
hero.addEventListener('pointermove',e=>{
  if(paused||document.hidden||!fine.matches||e.pointerType==='touch')return;
  pointer={x:e.clientX,y:e.clientY};
  if(pointerPending)return;
  pointerPending=true;requestAnimationFrame(()=>{
    pointerPending=false;if(!pointer||paused||document.hidden)return;
    const r=hero.getBoundingClientRect();if(!r.width||!r.height)return;
    const x=(pointer.x-r.left-r.width/2)/r.width,y=(pointer.y-r.top-r.height/2)/r.height;
    product.style.setProperty('--px',(x*21).toFixed(1)+'px');
    product.style.setProperty('--py',(y*14).toFixed(1)+'px');
    product.style.setProperty('--hero-rx',(-y*7).toFixed(2)+'deg');
    product.style.setProperty('--hero-ry',(x*9).toFixed(2)+'deg');
  });
},{passive:true});
hero.addEventListener('pointerleave',resetHeroDepth);
hero.addEventListener('pointercancel',resetHeroDepth);
mediaOn(fine,()=>{resetHeroDepth();resetMenuDepth()});
function requestScroll(){if(!scrollPending){scrollPending=true;requestAnimationFrame(updateScroll)}}
function updateScroll(){scrollPending=false;const active=!paused&&!document.hidden;const progress=el=>{const r=el.getBoundingClientRect();return Math.max(-1,Math.min(1,(innerHeight/2-r.top-r.height/2)/innerHeight))};companyArt.style.setProperty('--hand-scroll',active&&visible.has(company)?(progress(company)*-31).toFixed(1)+'px':'0px');store.style.setProperty('--store-shift',active&&visible.has(store)?(progress(store)*12).toFixed(1)+'px':'0px')}
window.addEventListener('scroll',requestScroll,{passive:true});window.addEventListener('resize',requestScroll,{passive:true});
if('IntersectionObserver'in window){
  const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)}syncMotion()},{rootMargin:'150px 0px'});
  sections.forEach(s=>io.observe(s));
  const productIO=new IntersectionObserver(entries=>{for(const e of entries)e.target.classList.toggle('depth-idle',!e.isIntersecting)},{rootMargin:'120px 0px'});
  depthFigures.forEach(f=>productIO.observe(f));
  const reveal=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('in-view');reveal.unobserve(e.target)}},{threshold:0,rootMargin:'0px 0px -12px 0px'});
  [company,menu,store].forEach(el=>{if(!reduce.matches){el.classList.add('js-ready');reveal.observe(el)}else el.classList.add('in-view')});
}else [company,menu,store].forEach(el=>el.classList.add('in-view'));
syncMotion();
