/* Marketing site behaviour: theme, menu, hero example, budget planner, scroll effects, quote message. */
'use strict';
const $=id=>document.getElementById(id),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('theme').onclick=()=>{const t=root.dataset.theme==='dark'?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('aliPortfolioTheme2',t)}catch{}};
$('menu').onclick=()=>{const o=$('nav').classList.toggle('open');$('menu').setAttribute('aria-expanded',o)};

const art={van:'<path d="M4 58V18h62v40M66 30h22l14 16v12H66M4 58h10M34 58h42M96 58h6"/><circle cx="24" cy="60" r="9"/><circle cx="86" cy="60" r="9"/>',drop:'<path d="M54 6c14 18 24 30 24 43a24 24 0 0 1-48 0C30 36 40 24 54 6zM40 50a14 14 0 0 0 13 14"/>',plate:'<circle cx="54" cy="40" r="28"/><circle cx="54" cy="40" r="17"/><path d="M8 12v16a6 6 0 0 0 12 0V12M14 12v56M98 68V12c-9 4-11 16-10 28h10"/>',car:'<path d="M8 54V38l14-4 12-18h36l16 18 16 4v16H92M72 54H36M16 54H8M34 34h52M56 16v18"/><circle cx="26" cy="56" r="9"/><circle cx="82" cy="56" r="9"/>',home:'<path d="M10 40 54 8l44 32M20 34v34h68V34M44 68V46h20v22"/>'};
const cases={
 Movers:['house movers in riyadh','House Movers in Riyadh | Fixed price before we start','Packing, lifting and transport. Send a photo and get a price today.','Moving house this week?','Send a few photos and get a fixed price.','Get my moving price','#FFE2A3','van','2-bedroom flat, Al Malqa to Al Yasmin, this Friday. How much?'],
 'Water delivery':['water tanker near me','Water Tanker Delivery | Order on WhatsApp','Choose your tank size and get an arrival time.','Tank empty? Order water now.','Pick a size and share your location.','Order a tanker','#BFE3FF','drop','I need a 12 ton tanker in Al Narjis before 5 pm.'],
 Restaurant:['family dinner booking dubai','Book a Family Table Tonight | Dubai','See the menu, choose a time and book without calling.','A table for the whole family','See the menu and book for tonight.','Book a table','#FFD3C2','plate','Table for eight at 9 pm tonight, two children.'],
 Garage:['car ac repair ras al khaimah','Car AC Repair in Ras Al Khaimah','Tell us the car and the problem. Get a time to visit.','Car AC not cooling?','Tell us the car and pick a time.','Book a check','#D6DEEC','car','2021 Patrol, AC blowing warm air. Can I come today?'],
 'Home insulation':['loft insulation survey uk','Loft Insulation | Book a Home Survey','Choose a day and an advisor will visit your home.','A warmer home starts here','Choose a day for your home survey.','Request a survey','#C9EBD5','home','3-bed semi in Leeds. Is a survey possible on Tuesday?']};
if($('stage')){
 const put=k=>{const c=cases[k],m=['q','at','ad2','ph','pp','pb'];m.forEach((id,i)=>$(id).textContent=c[i]);$('pg').style.setProperty('--tint',c[6]);$('art').innerHTML=art[c[7]];$('mt').textContent=c[8]};
 const chips=$('chips');chips.innerHTML=Object.keys(cases).map((k,i)=>`<button type="button" aria-pressed="${!i}">${k}</button>`).join('');
 let t;chips.onclick=e=>{if(e.target.tagName!=='BUTTON')return;[...chips.children].forEach(b=>b.setAttribute('aria-pressed',b===e.target));clearTimeout(t);$('stage').classList.add('swap');t=setTimeout(()=>{put(e.target.textContent);$('stage').classList.remove('swap')},calm?0:230)};
 if(!calm&&matchMedia('(hover:hover) and (min-width:901px)').matches)$('hero').onpointermove=e=>{const r=$('hero').getBoundingClientRect();$('stage').style.transform=`rotateX(${7-(e.clientY-r.top)/r.height*6+3}deg) rotateY(${-15+(e.clientX-r.left)/r.width*8-4}deg) rotateZ(1.5deg)`};
}
let planned='';
if($('budget')){
 const f=n=>Math.round(n).toLocaleString('en-US'),ids=['budget','cpc','rate','close'];
 const calc=()=>{const [b,c,r,w]=ids.map(i=>+$(i).value),u=$('cur').value,k=b/c,e=k*r/100,n=e*w/100;
  $('budgetO').value=u+' '+f(b);$('cpcO').value=u+' '+c;$('rateO').value=r+' in 100';$('closeO').value=w+' in 100';
  $('clicks').textContent=f(k);$('leads').textContent=f(e);$('sales').textContent=f(n);
  $('f2').style.setProperty('--w',Math.max(58,58+r*1.1)+'%');$('f3').style.setProperty('--w',Math.max(44,44+w*.32)+'%');
  $('cpl').textContent=u+' '+f(b/e);planned=`${u} ${f(b)} a month on ads`};
 let used=false;ids.concat('cur').forEach(i=>$(i).addEventListener('input',()=>{used=true;calc()}));calc();const base=planned;planned='';
 $('usePlan').onclick=()=>{used=true;calc()};
 window.getPlan=()=>used?planned||base:'';
}
/* scroll */
root.classList.add('js');
if('IntersectionObserver'in window){const o=new IntersectionObserver(s=>s.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}}),{rootMargin:'0px 0px -7% 0px'});document.querySelectorAll('.rise').forEach(e=>o.observe(e))}else root.classList.remove('js');
const shots=[...document.querySelectorAll('.frame div')];let q=false;
const paint=()=>{q=false;const h=innerHeight,m=root.scrollHeight-h;$('line').style.transform=`scaleX(${m>0?Math.min(1,scrollY/m):0})`;if(!calm)for(const s of shots){const r=s.getBoundingClientRect();if(r.bottom>0&&r.top<h)s.firstElementChild.style.transform=`translate3d(0,${-(h-r.top)/(h+r.height)*7}%,0)`}};
addEventListener('scroll',()=>{if(!q){q=true;requestAnimationFrame(paint)}},{passive:true});paint();
/* quote: builds the message, the visitor sends it in WhatsApp */
$('quoteForm').onsubmit=e=>{e.preventDefault();const v=i=>$(i).value.trim(),need=[...document.querySelectorAll('[name=need]:checked')].map(x=>x.value);
 const bad=!v('biz')?['biz','Tell me what kind of business you have.']:!need.length?['n0','Choose at least one thing you need.']:!v('city')?['city','Add your city.']:!v('name')?['name','Add your name.']:null;
 $('err').textContent=bad?bad[1]:'';if(bad){$(bad[0]).focus();return}
 const m=['Hello Ali, I would like a price.','Business: '+v('biz'),'I need: '+need.join(', '),'City: '+v('city')];if(v('site'))m.push('Website: '+v('site'));const p=window.getPlan?.();if(p)m.push('Planned budget: '+p);m.push('Name: '+v('name'));
 const u='https://wa.me/966570826521?text='+encodeURIComponent(m.join('\n'));if(!window.open(u,'_blank'))location.href=u};
