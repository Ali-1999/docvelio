'use strict';
const one = (selector, parent=document) => parent.querySelector(selector);
const each = (selector, parent=document) => [...parent.querySelectorAll(selector)];
const root = document.documentElement;
const theme = one('.theme');
const header = one('header');
const menu = one('.menu');
const tabs = each('nav a');
const hero = one('.hero');
const sky = one('.sky');
const quiet = matchMedia('(prefers-reduced-motion:reduce)');
const clock = one('time');
const formatter = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Riyadh',hour:'numeric',minute:'2-digit'});
function localTime(){clock.textContent=formatter.format(new Date())}
localTime();
setInterval(localTime,15000);
function setNight(night) {
  root.toggleAttribute('data-night',night);
  theme.title = night ? 'Switch to sunset' : 'Switch to night';
  theme.setAttribute('aria-label',theme.title);
  one('meta[name=theme-color]').content=night?'#031224':'#f7d3a1';
}
setNight(root.hasAttribute('data-night'));
theme.addEventListener('click',()=>{
  const night=!root.hasAttribute('data-night');
  setNight(night);
  try{localStorage.setItem('ali-night',night?'yes':'no')}catch{}
});
function navigation(open){
  header.classList.toggle('expanded',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
menu.addEventListener('click',e=>{
  const open=!header.classList.contains('expanded');
  navigation(open);
  if(open && !e.detail)tabs[0].focus();
});
document.addEventListener('click',e=>{
  if(!e.target.closest('.menu') && header.classList.contains('expanded')) navigation(false)
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&header.classList.contains('expanded')){navigation(false);menu.focus()}
});
document.addEventListener('focusin',e=>{if(!header.contains(e.target))navigation(false)});
const landmarks = tabs.map(a=>one(a.hash));
let current=-1, pending=false;
function update(){
  pending=false;
  header.classList.toggle('scrolled',window.scrollY>40);
  const line=Math.min(innerHeight*.35,220);
  let active=landmarks.reduce((last,el,i)=>el.getBoundingClientRect().top <= line?i:last,0);
  if(one('#contact').getBoundingClientRect().top<=line)active=-1;
  if(current!==active){
    current=active;
    tabs.forEach((a,i)=>i===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  }
  if(!quiet.matches && window.scrollY<=hero.offsetHeight) {
    sky.style.transform='translate3d(0,'+Math.max(0,Math.round(window.scrollY*.15))+'px,0)';
  }else{sky.style.transform='none'}
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>870)navigation(false);schedule()});
window.addEventListener('pageshow',schedule);
quiet.addEventListener('change',schedule);
update();
if('IntersectionObserver' in window && !quiet.matches){
  const reveal=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)if(isIntersecting){
      target.classList.remove('waiting');reveal.unobserve(target)
    }
  },{rootMargin:'0px 0px -4% 0px'});
  each('.projects article,.story,.jobs').forEach((el,index)=>{
    if(el.getBoundingClientRect().top<innerHeight)return;
    if(index<3&&innerWidth>700)el.style.setProperty('--delay',index*.085+'s');
    el.classList.add('reveal','waiting');reveal.observe(el)
  });
}
if(location.hash==='#projects')location.replace('#work');
const contact=one('#conversation');
const study=one('#study');
for(const dialog of [contact,study]){
  one('.dismiss',dialog).addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
}
each('[data-talk]').forEach(trigger=>trigger.addEventListener('click',e=>{
  if(!contact.showModal)return;
  e.preventDefault();
  if(study.open)study.close();
  one('.feedback',contact).textContent='';
  contact.showModal();
  contact.scrollTop=0;
}));
for(const button of each('[data-study]')){
  button.addEventListener('click',()=>{
    const article=button.closest('article');
    one('.cover',study).className=one('.cover',article).className;
    one('.type',study).textContent=one('p',article).textContent;
    one('#case-title').textContent=one('h3',article).textContent;
    one('.description',study).replaceChildren(one('template',article).content.cloneNode(true));
    study.showModal();study.scrollTop=0;
  })
}
for(const button of each('[data-copy]')){
  button.addEventListener('click',async()=>{
    const val=button.dataset.copy;
    const parent=button.closest('.panel, .reach');
    const feedback=one('.feedback',parent);
    let ok=false;
    try{await navigator.clipboard.writeText(val);ok=true}
    catch{
      const field=document.createElement('textarea');
      field.value=val;field.style.cssText='position:fixed;left:0;top:0;opacity:0';
      parent.append(field);field.select();
      try{ok=document.execCommand('copy')}catch{}
      field.remove();button.focus();
    }
    feedback.textContent=ok?(val.includes('@')?'Email address copied':'Phone number copied'):'Select and copy '+val;
    if(ok)one('use',button).setAttribute('href','#check');
    clearTimeout(button.reset);
    button.reset=setTimeout(()=>one('use',button).setAttribute('href','#copy'),2000);
    clearTimeout(feedback.reset);
    feedback.reset=setTimeout(()=>feedback.textContent='',4000);
  });
}
