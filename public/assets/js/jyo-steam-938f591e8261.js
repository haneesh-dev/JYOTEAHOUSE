
(function(){
  "use strict";
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const canvases=[...document.querySelectorAll('canvas.steam-vapor')];
  if(!canvases.length)return;
  const make=(w,h)=>{const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas};
  /* Gentle distributed evaporation. Each soft, irregular patch disperses independently,
   rather than translating a single stem-shaped graphic. */
function createJyoSteamEngine(makeCanvas) {
  const W=160,H=112; let seed=1549;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const smooth=x=>x*x*(3-2*x);
  const gauss=()=> (rand()+rand()+rand()-1.5)/1.5;
  const textures=[];
  for(let j=0;j<5;j++){
    const c=makeCanvas(80,64),ctx=c.getContext('2d');
    const grids=[5,9,17].map(n=>({n,v:Array.from({length:n*n},rand)}));
    const noise=(g,x,y)=>{
      const n=g.n,xx=Math.max(0,Math.min(n-1.001,x*(n-1))),yy=Math.max(0,Math.min(n-1.001,y*(n-1)));
      const ix=Math.floor(xx),iy=Math.floor(yy),u=smooth(xx-ix),v=smooth(yy-iy),a=iy*n+ix;
      return (g.v[a]*(1-u)+g.v[a+1]*u)*(1-v)+(g.v[a+n]*(1-u)+g.v[a+n+1]*u)*v;
    };
    const data=ctx.createImageData(c.width,c.height);
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
      const u=x/(c.width-1),v=y/(c.height-1),dx=(u-.5)*2,dy=(v-.5)*2;
      const r=dx*dx+dy*dy,edge=Math.max(0,1-r);
      const n=.54*noise(grids[0],u,v)+.32*noise(grids[1],u,v)+.14*noise(grids[2],u,v);
      const texture=Math.max(0,Math.min(1,(n-.23)*2.15));
      const a=Math.pow(edge,1.55)*texture;
      const i=(y*c.width+x)*4;
      data.data[i]=205+Math.round(n*23);data.data[i+1]=200+Math.round(n*24);data.data[i+2]=194+Math.round(n*27);
      data.data[i+3]=Math.round(a*155);
    }
    ctx.putImageData(data,0,0);textures.push(c);
  }
  function fresh(index,initial=false){
    const life=7.5+rand()*5;
    return {age:initial?rand()*life:0,life,x:W*(.24+rand()*.52),startY:H-7-rand()*7,
      rise:4.1+rand()*3.4,drift:gauss()*1.9,w:30+rand()*22,h:20+rand()*15,
      phase:rand()*Math.PI*2,spin:gauss()*.018,tilt:gauss()*.18,tex:index%textures.length,opacity:.48+rand()*.28};
  }
  function create(ctx){
    const particles=Array.from({length:20},(_,i)=>fresh(i,true));
    return {ctx,particles};
  }
  function draw(state,dt){
    const ctx=state.ctx;ctx.clearRect(0,0,W,H);
    for(let i=0;i<state.particles.length;i++){
      let p=state.particles[i];p.age+=dt;
      if(p.age>=p.life){p=state.particles[i]=fresh(i);}
      const t=p.age/p.life,fade=smooth(Math.min(1,t/.18))*smooth(Math.min(1,(1-t)/.43));
      const x=p.x+p.drift*p.age+Math.sin(p.phase+p.age*.56)*5.5;
      const y=p.startY-p.rise*p.age+Math.sin(p.phase+p.age*.42)*1.3;
      const sw=p.w*(.78+t*.63),sh=p.h*(.92+t*.56);
      ctx.save();ctx.translate(x,y);ctx.rotate(p.tilt+p.spin*p.age);
      ctx.globalAlpha=p.opacity*fade;
      ctx.drawImage(textures[p.tex],-sw/2,-sh/2,sw,sh);ctx.restore();
    }
  }
  return {W,H,create,draw};
}

  const engine=createJyoSteamEngine(make);
  const active=new Set(),states=new Map();
  canvases.forEach(canvas=>{const ctx=canvas.getContext('2d');if(ctx){const state=engine.create(ctx);states.set(canvas,state);engine.draw(state,0)}});
  let raf=0,last=0;
  const allowed=()=>active.size&&!reduced.matches&&!document.hidden;
  function tick(now){
    raf=0;if(!allowed()){last=0;return}
    if(!last)last=now;
    const elapsed=(now-last)/1000;
    if(elapsed>=1/24){
      last=now;const dt=Math.min(elapsed,.10);
      active.forEach(canvas=>{const state=states.get(canvas);if(state)engine.draw(state,dt)});
    }
    raf=requestAnimationFrame(tick);
  }
  function sync(){if(allowed()){if(!raf){last=0;raf=requestAnimationFrame(tick)}}else if(raf){cancelAnimationFrame(raf);raf=0;last=0}}
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting&&states.has(entry.target))active.add(entry.target);else active.delete(entry.target)}sync()},{threshold:.01});
    canvases.forEach(c=>observer.observe(c));
  }else{states.forEach((_,c)=>active.add(c));sync()}
  document.addEventListener('visibilitychange',sync);
  if(reduced.addEventListener)reduced.addEventListener('change',sync);else if(reduced.addListener)reduced.addListener(sync);
})();
