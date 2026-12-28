const root = document.documentElement;
const nav = document.querySelector('#navigation');
const menu = document.querySelector('.menu-toggle');
function setLanguage(lang) {
  if (!['en','zh'].includes(lang)) return;
  root.dataset.language = lang;
  root.lang = lang === 'zh' ? 'zh-Hans' : 'en';
  document.querySelectorAll('[data-set-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.setLanguage===lang)));
  menu.setAttribute('aria-label',lang==='zh'?'打开导航':'Open navigation');
  try { localStorage.setItem('pl-language',lang); } catch(e){}
}
document.querySelectorAll('[data-set-language]').forEach(b=>b.addEventListener('click',()=>setLanguage(b.dataset.setLanguage)));
setLanguage(root.dataset.language || 'en');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open);});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}});
const copyButton=document.querySelector('.copy-email');
copyButton.addEventListener('click',async()=>{
  const email='lupucheng@g.ecc.u-tokyo.ac.jp';const status=document.querySelector('.copy-status');const zh=root.dataset.language==='zh';
  try{await navigator.clipboard.writeText(email);status.textContent=zh?'已复制':'Copied';}
  catch(e){status.textContent=zh?'请选择上方邮箱复制':'Select the email above to copy';}
});
document.querySelector('#year').textContent=String(new Date().getFullYear());
if('IntersectionObserver' in window){
  let observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){nav.querySelectorAll('a').forEach(a=>{let active=a.hash==='#'+e.target.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}});},{rootMargin:'-15% 0px -65% 0px'});
  document.querySelectorAll('main section[id]').forEach(section=>observer.observe(section));
}

// Silent NASA background footage, with a reliable poster fallback.
(function(){
 const videos=[...document.querySelectorAll('.hero-video')], toggle=document.querySelector('#motion-toggle');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 if(!videos.length||!toggle||reduced.matches) return;
 let active=-1, next=0, timer=null, paused=false, busy=false, generation=0;
 const dwell=11000, failed=new Set();
 const credit=document.querySelector('.image-credit'), planet=document.querySelector('#hero-planet');
 function updateToggle(){
   toggle.setAttribute('aria-pressed',String(paused));
   toggle.setAttribute('aria-label',paused?'Play background video':'Pause background video');
   toggle.innerHTML=paused?'<span lang="en">Play motion</span><span lang="zh-Hans">播放动画</span>':'<span lang="en">Pause motion</span><span lang="zh-Hans">暂停动画</span>';
 }
 function schedule(ms=dwell){clearTimeout(timer);if(!paused)timer=setTimeout(advance,ms);}
 function ready(v){
   if(v.readyState>=2)return Promise.resolve();
   return new Promise((resolve,reject)=>{
     const timeout=setTimeout(()=>finish(false),18000);
     const finish=ok=>{clearTimeout(timeout);v.removeEventListener('canplay',can);v.removeEventListener('error',err);ok?resolve():reject(new Error('video unavailable'))};
     const can=()=>finish(true), err=()=>finish(false);
     v.addEventListener('canplay',can,{once:true}); v.addEventListener('error',err,{once:true});
   });
 }
 async function advance(){
   if(paused||busy||failed.size>=videos.length)return;
   const ticket=++generation;
   busy=true;
   let i=next;for(let j=0;j<videos.length&&failed.has(i);j++)i=(i+1)%videos.length;
   next=(i+1)%videos.length;
   const v=videos[i];
   try {
     if(!v.getAttribute('src')){v.src=v.dataset.src;v.load();}
     await ready(v);
     if(paused||ticket!==generation||document.hidden)return;
     const start=Number(v.dataset.start||0),end=Number(v.dataset.end||0);
     if(active!==i||v.currentTime<start||(end>0&&v.currentTime>=end)||v.ended)v.currentTime=start;
     v.muted=true;v.loop=!end;await v.play();
     if(paused||ticket!==generation||document.hidden){v.pause();return;}
     const previous=active;
     v.classList.add('visible');active=i;
     planet.textContent=v.dataset.planet;credit.href=v.dataset.source;
     if(previous>=0&&previous!==i){videos[previous].classList.remove('visible');const old=videos[previous];setTimeout(()=>{if(active!==previous)old.pause()},1500)}
     schedule(Number(v.dataset.dwell)||dwell);
   }catch(e){failed.add(i);schedule(failed.size<videos.length?500:30000)}
   finally{busy=false}
 }
 videos.forEach(v=>v.addEventListener('timeupdate',()=>{let end=Number(v.dataset.end||0);if(end&&v.currentTime>=end)v.currentTime=Number(v.dataset.start||0)}));
 toggle.addEventListener('click',()=>{paused=!paused;generation++;updateToggle();clearTimeout(timer);if(paused){videos.forEach(v=>v.pause())}else if(active>=0){videos[active].play().catch(()=>{});schedule()}else schedule(0);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);videos.forEach(v=>v.pause())}else if(!paused){if(active>=0)videos[active].play().catch(()=>{});schedule(active<0?0:dwell)}});
 if(!document.hidden)advance();
})();
