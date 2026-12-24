'use strict';
(() => {
  const slides = [
    { image:'plant', alt:'Nexuus cement silos and batching plant', title:'Concrete for<br>what comes <em>next.</em>', desc:'Ready-mix concrete for the spaces we build, the infrastructure we rely on, and the foundations that shape tomorrow.', label:'NEXUUS BATCHING PLANT' },
    { image:'silos', alt:'Close-up of Nexuus cement storage silos', title:'Strength starts<br>at the <em>source.</em>', desc:'Explore the cement storage and batching infrastructure at our plant.', label:'CEMENT SILO INFRASTRUCTURE' },
    { image:'materials', alt:'Nexuus material gala with aggregate bays', title:'Every material<br><em>matters.</em>', desc:'Dedicated material bays for sand and graded aggregates support the concrete production process.', label:'MATERIAL GALA' },
    { image:'weighbridge', alt:'Nexuus on-site weighbridge', title:'Built for<br><em>the process.</em>', desc:'On-site weighing infrastructure supports material handling and dispatch planning.', label:'WEIGHBRIDGE FACILITY' }
  ];
  const hero = document.querySelector('.hero');
  const image = document.getElementById('hero-img');
  const title = document.getElementById('hero-title');
  const desc = document.getElementById('hero-desc');
  const dots = document.getElementById('dots');
  const pause = document.getElementById('pause');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const assetMap = window.NEXUUS_ASSETS || {};
  const path = name => assetMap[name] || `assets/${name}.webp`;
  let current = 0, timer = null, paused = reduced.matches, hovered = false, focused = false;
  if (hero && image && title && desc && dots && pause) {
  const dotButtons = slides.map((slide,i) => { const b=document.createElement('button'); b.type='button'; b.setAttribute('aria-label',`Show ${slide.label.toLowerCase()}`); b.addEventListener('click',()=>{show(i);restart();}); dots.append(b); return b; });
  function show(index) { current=(index+slides.length)%slides.length; const s=slides[current]; image.src=path(s.image); image.alt=s.alt; title.innerHTML=s.title; desc.textContent=s.desc; document.getElementById('slide-num').textContent=String(current+1).padStart(2,'0'); document.getElementById('slide-label').textContent=s.label; dotButtons.forEach((b,i)=>b.setAttribute('aria-current',String(i===current))); }
  function restart() { if(timer)clearInterval(timer);timer=null; if(!paused&&!hovered&&!focused&&!document.hidden)timer=setInterval(()=>show(current+1),6500); }
  function syncPause(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');pause.title=paused?'Play slideshow':'Pause slideshow';restart();}
  document.querySelectorAll('[data-hero]').forEach(b=>b.addEventListener('click',()=>{show(current+(b.dataset.hero==='next'?1:-1));restart();}));
  pause.addEventListener('click',()=>{paused=!paused;syncPause();});hero.addEventListener('mouseenter',()=>{hovered=true;restart();});hero.addEventListener('mouseleave',()=>{hovered=false;restart();});hero.addEventListener('focusin',()=>{focused=true;restart();});hero.addEventListener('focusout',e=>{if(!hero.contains(e.relatedTarget)){focused=false;restart();}});document.addEventListener('visibilitychange',restart);reduced.addEventListener('change',e=>{paused=e.matches;syncPause();});show(0);syncPause();
  }
  const menu=document.getElementById('menu-toggle'),nav=document.getElementById('nav');
  function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='☰';}
  menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'×':'☰';});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
  const track=document.getElementById('sector-track');if(track)document.querySelectorAll('[data-sector]').forEach(b=>b.addEventListener('click',()=>{const dx=track.clientWidth*.75, end=track.scrollWidth-track.clientWidth;const target=b.dataset.sector==='next'?(track.scrollLeft>=end-5?0:Math.min(end,track.scrollLeft+dx)):(track.scrollLeft<=5?end:Math.max(0,track.scrollLeft-dx));track.scrollTo({left:target,behavior:reduced.matches?'instant':'smooth'});}));
  const form=document.getElementById('enquiry');
  if(form){
    const params=new URLSearchParams(location.search);
    const purpose=params.get('purpose');
    if(purpose && Array.from(form.elements.purpose.options).some(o=>o.value===purpose))form.elements.purpose.value=purpose;
    const quantity=Number(params.get('quantity'));
    if(Number.isFinite(quantity)&&quantity>=0.1&&quantity<=100000)form.elements.quantity.value=String(Math.round(quantity*10)/10);
    if(/\/contact(?:\.html)?\/?$/.test(location.pathname) && purpose)requestAnimationFrame(()=>form.scrollIntoView({block:'start'}));
    form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const values=new FormData(form);const get=k=>String(values.get(k)||'').trim();const phone=get('phone');if(phone.replace(/\D/g,'').length<10){document.getElementById('form-status').textContent='Please enter a valid contact number.';form.elements.phone.focus();return;}const lines=['Hello Nexuus, I would like to make an enquiry.',`Name: ${get('name')}`,`Phone: ${phone}`,`Purpose: ${get('purpose')}`];if(get('email'))lines.push(`Email: ${get('email')}`);if(get('quantity'))lines.push(`Quantity: ${get('quantity')} m³`);if(get('site'))lines.push(`Site: ${get('site')}`);lines.push(`Requirements: ${get('message')}`);const url=`https://wa.me/918669340309?text=${encodeURIComponent(lines.join('\n'))}`;document.getElementById('form-status').textContent='Your message is ready. Review it in WhatsApp before sending.';window.open(url,'_blank','noopener,noreferrer');});
  }
  const calc=document.getElementById('volume-calc');
  if(calc){
    const result=document.getElementById('volume-result'),quote=document.getElementById('volume-quote');
    calc.addEventListener('submit',e=>{
      e.preventDefault();if(!calc.reportValidity())return;
      const vals=['length','width','depth'].map(k=>Number(calc.elements[k].value));
      const volume=vals.reduce((a,b)=>a*b,1);
      if(!vals.every(v=>Number.isFinite(v)&&v>0)||!Number.isFinite(volume)){result.textContent='Check dimensions';return;}
      result.textContent=volume.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:3})+' m³';
      const qs=new URLSearchParams({purpose:'RMC quotation'});
      if(volume>=0.1&&volume<=100000)qs.set('quantity',String(Math.round(volume*10)/10));
      quote.href='contact.html?'+qs.toString();
    });
  }
})();

document.querySelectorAll('.plant-photos, #commercial-brands').forEach(rail => {
  const brands = rail.id === 'commercial-brands';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const bar = document.createElement('div');
  bar.className = 'gallery-tools';
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label', brands ? 'Brand carousel' : 'Plant carousel');
  bar.innerHTML = '<button type="button" aria-label="Previous slide">←</button><button type="button"></button><button type="button" aria-label="Next slide">→</button>';
  rail.after(bar);
  rail.classList.add('gallery-rail');
  const [prev, toggle, next] = bar.children;
  let paused = motion.matches, hovering = false, visible = true, timer;
  function move(direction) {
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    if (!step) return;
    const last = Math.round((rail.scrollWidth - rail.clientWidth) / step);
    const current = Math.round(rail.scrollLeft / step);
    const target = (current + direction + last + 1) % (last + 1);
    rail.scrollTo({left: target * step, behavior: motion.matches || Math.abs(target-current)>1 ? 'instant' : 'smooth'});
  }
  function schedule() {
    clearInterval(timer);
    const label = paused ? 'Play' : 'Pause';
    if (toggle.textContent !== label) toggle.textContent = label;
    if (!paused && !hovering && visible && !document.hidden)
      timer = setInterval(() => move(1), brands ? 3200 : 4800);
  }
  prev.onclick = () => { move(-1); schedule(); };
  next.onclick = () => { move(1); schedule(); };
  toggle.onclick = () => { paused = !paused; schedule(); };
  rail.addEventListener('pointerenter', e => { hovering = e.pointerType === 'mouse'; schedule(); });
  rail.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  rail.addEventListener('focusin', () => { paused = true; schedule(); });
  rail.addEventListener('scroll', schedule, {passive:true});
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => { paused = motion.matches; schedule(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(rail);
  }
  schedule();
});

