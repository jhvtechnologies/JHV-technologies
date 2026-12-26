document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded',()=>{
  const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.navlinks');
  if(toggle&&nav){toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});}
  document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
  // scroll reveal
  const items=document.querySelectorAll('.card,.step,.check,.section-head,.cta-panel,.contact-form,.list li,.stat');
  items.forEach((el,i)=>{el.classList.add('reveal');el.style.setProperty('--d',((i%4)*.08)+'s');});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
  items.forEach(el=>io.observe(el));
  // counters
  const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);
    const el=e.target,end=+el.dataset.count,suf=el.dataset.suffix||'',t0=performance.now();
    const tick=t=>{const p=Math.min((t-t0)/1600,1);el.textContent=Math.round(end*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);}),{threshold:.6});
  document.querySelectorAll('[data-count]').forEach(el=>co.observe(el));
  // scroll progress bar
  const bar=document.createElement('div');bar.className='progress';document.body.appendChild(bar);
  addEventListener('scroll',()=>{const h=document.documentElement;bar.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%';},{passive:true});
});
