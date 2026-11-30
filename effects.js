
(() => {'use strict';
 document.addEventListener('DOMContentLoaded',()=>{
  const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce){for(let i=0;i<18;i++){const d=document.createElement('i');d.className='ambient-particle';d.style.left=(Math.random()*100)+'%';d.style.bottom=(Math.random()*-100)+'%';d.style.setProperty('--duration',(10+Math.random()*16)+'s');d.style.setProperty('--drift',Math.round(Math.random()*100-50)+'px');d.style.animationDelay=(Math.random()*-24)+'s';document.body.appendChild(d)}}
  document.addEventListener('click',e=>{const b=e.target.closest('button,.btn');if(!b||reduce)return;const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*.35,x=document.createElement('span');x.className='fx-ripple';x.style.cssText=`position:absolute;border-radius:50%;pointer-events:none;width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px;background:#fff8;transform:scale(0);animation:rippleOut .65s ease-out forwards`;if(getComputedStyle(b).position==='static')b.style.position='relative';b.style.overflow='hidden';b.appendChild(x);x.addEventListener('animationend',()=>x.remove(),{once:true})});
 });
})();
