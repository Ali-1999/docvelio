// Screens: home, levels, garage, awards, leaderboard, settings, HUD, results.
import {G,$,phone,home,play,retry,pause,resume,setBike,setMap,setQ,gfx,QN,snapshot,buzz} from './game.js';
import {BIKES} from './models.js';
import {MAPS} from './fx.js';
import {save,keep,store,today,STAGES,PER,level,passed,starSum,stageOpen,levelOpen,nextLevel,UPC,DAILY,upOf,ACH,t,L} from './data.js';
import * as snd from './sound.js';
const num=n=>Math.round(n).toLocaleString('en'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const I={star:'<path d="M12 2l3 6.600 7.200.800-5.400 4.900 1.500 7.200L12 17.900 5.700 21.500l1.500-7.200L1.800 9.400 9 8.600z"/>',chai:'<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 10h2a3 3 0 0 1 0 6h-2.300v-2H19a1 1 0 0 0 0-2h-2zM7 7q-1.500-2 0-4M11 7q-1.500-2 0-4" stroke="currentColor" stroke-width="1.300" stroke-linecap="round"/>',
 lock:'<path d="M6 10V8a6 6 0 0 1 12 0v2h1v11H5V10zm3 0h6V8a3 3 0 0 0-6 0z"/>',heart:'<path d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.600A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/>'};
const svg=(k,c='')=>`<svg viewBox="0 0 24 24" class="i ${c}" aria-hidden="true">${I[k]}</svg>`;
const inf=lv=>({n:lv.n,b:STAGES[lv.s]?.boss});
let pick=null,gi=0,per='day',cardT,hintT,toastT;

export function toast(x,c=''){const e=$('toast');e.textContent=x;e.className=c;void e.offsetWidth;e.classList.add('in');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('in'),1100)}
export function hint(x,b){const e=$('hint');e.textContent=x;e.classList.add('in');$('boost').classList.toggle('call',!!b);clearTimeout(hintT);hintT=setTimeout(()=>{e.classList.remove('in');$('boost').classList.remove('call')},3600)}
const hud={};function put(id,v){if(hud[id]!==v){hud[id]=v;$(id).textContent=v}}
export function hudFrame(){const l=G.lv,e=l.endless;put('score',num(G.score));put('kmh',Math.round(G.v*3.6));put('hchai',G.chai);
  const a=Math.round(Math.min(1,G.v/66)*75);if(hud.a!==a){hud.a=a;$('arc').style.strokeDasharray=`${a} 100`}
  const b=Math.round(G.boost*100);if(hud.b!==b){hud.b=b;$('boost').style.setProperty('--b',b+'%');$('boost').classList.toggle('rdy',b>12)}
  if(!e){const p=Math.round(Math.min(1,(G.s-G.s0)/l.len)*1000)/10;if(hud.p!==p){hud.p=p;$('me').style.left=$('fill').style.width=p+'%'}if(G.rv){const r=Math.round(Math.min(1,(G.rv.s-G.s0)/l.len)*1000)/10;if(hud.r!==r){hud.r=r;$('rv').style.left=r+'%'}}
    let o;if(l.type==='time')o=Math.max(0,l.n-G.secs).toFixed(1)+' s';else if(G.rv)o=t(G.s>=G.rv.s?'first':'second');else o=Math.min(l.n,{reach:G.chai,chai:G.chai,near:G.near,jump:G.jumps}[l.type])+' / '+l.n;put('obj',o);$('obj').classList.toggle('ok',l.type==='time'?G.secs<l.n:G.rv?G.s>=G.rv.s:G.goalDone);$('obj').classList.toggle('late',l.type==='time'&&G.secs>=l.n)}
  else put('obj',(G.dist/1000).toFixed(1)+' km');
  for(const k of['shield','magnet']){const v=G.pw[k]>0?Math.ceil(G.pw[k]):0;if(hud[k]!==v){hud[k]=v;$('p'+k).hidden=!v;$('p'+k).lastChild.textContent=v}}}
const stars=n=>[0,1,2].map(i=>svg('star',i<n?'on':'')).join('');

/* leaderboard (docvelio.com and the Android app) */
const own=/(^|\.)docvelio\.com$/.test(location.hostname),net={ok:own||!!window.App12||!!window.__ride,base:window.__ride||(own?'':'https://docvelio.com')};
const me=()=>{let o=store.get('owner',null);if(!o){o=crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');store.set('owner',o)}return o};
const call=async(p,b)=>{const r=await fetch(net.base+p,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{});const d=await r.json();if(!r.ok)throw Error(d.error);return d};
async function board(p){per=p;$('b1').setAttribute('aria-pressed',p==='day');$('b2').setAttribute('aria-pressed',p==='all');const E=$('list');E.textContent=t('loading');
  try{const d=await call('/api/ride/top?board='+p);if(per!==p)return;E.textContent='';if(!d.top.length){E.textContent=t('none');return}
    d.top.forEach((x,i)=>{const e=document.createElement('li');for(const[g,v]of[['b',i+1],['span',x.name],['strong',num(Number(x.score))]]){const q=document.createElement(g);q.textContent=v;e.append(q)}E.append(e)})}catch(e){E.textContent=t('netfail')}}

const dailyLv=()=>{const d=new Date(),n=Math.floor(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())/864e5);return{endless:1,s:-1,i:-1,type:'endless',map:STAGES[n%5].map,stage:n%5,seed:n}};

/* rewards after a ride; runs once */
let res=null;
function award(r){for(const[id,n,,f]of ACH)if(!save.ach.includes(id)&&f(save)){save.ach.push(id);save.chai+=50;r.extra.push(t('award',{n:L(n)})+' (+50)')}}
function settle(){const l=G.lv,r={extra:[],chai:G.chai,win:!!G.win},s=save.st;s.rides++;s.dist+=G.dist;
  if(l.endless){const q=Math.round(G.score);r.rec=q>s.best;if(r.rec){s.best=q;if(q>0)snd.say('rec',1)}else snd.say('lose',1);r.score=q}
  else{const openB=STAGES.map((_,i)=>stageOpen(i)),ok=l.type==='time'?G.secs<=l.n:l.type==='race'?G.win:G.goalDone;r.st=[G.win,G.win&&ok,G.win&&!G.hits];const c=r.st.filter(Boolean).length,old=save.stars[l.id]||0;
    if(G.win){s.wins++;r.bonus=Math.max(0,c-old)*20;r.chai+=r.bonus;if(c>old)save.stars[l.id]=c;snd.say('win',1);STAGES.forEach((S,i)=>{if(!openB[i]&&stageOpen(i)){r.extra.push(t('stageopen',{n:L(S.n)}));setTimeout(()=>snd.say('stage',1),2600)}})}else snd.say('lose',1)}
  save.chai+=r.chai;award(r);keep();return r}
function result(){const l=G.lv,r=res,w=r.win;$('rt').textContent=l.endless?(r.rec?t('newrec'):t('lose')):w?l.type==='race'?t('winrace',inf(l)):t('win'):G.rv?.won&&G.lives>0?t('loserace',inf(l)):t('lose');
  $('rs').innerHTML=l.endless?`<strong class="big">${num(r.score)}</strong><p>${t('best')}: ${num(save.st.best)} · ${(G.dist/1000).toFixed(1)} km</p>`:`<div class="stars">${[0,1,2].map(i=>svg('star','s'+i)).join('')}</div>`;
  $('rl').innerHTML=l.endless?'':w?['s1','g_'+l.type,'s3'].map((k,i)=>`<li class="${r.st[i]?'ok':''}">${svg('star',r.st[i]?'on':'')}${esc(t(k,inf(l)))}</li>`).join(''):`<li class="tip">${t(G.rv&&G.lives>0?'losetip':'crashtip')}</li>`;
  $('re').innerHTML=`${svg('chai')}+${r.chai}`+r.extra.map(x=>`<span>${esc(x)}</span>`).join('');
  if(!l.endless)[0,1,2].forEach(i=>{if(r.st[i])setTimeout(()=>{$('rs').querySelector('.s'+i)?.classList.add('on','pop');snd.sfx.star(i);buzz(20)},350+i*330)});
  const nx=!l.endless&&w&&nextLevel();$('rnext').hidden=!(w&&!l.endless);$('rretry').classList.toggle('go',!w||!!l.endless);$('send').hidden=!(l.endless&&net.ok&&G.secs>=5);$('rank').textContent='';$('rshare').hidden=$('rphoto').hidden=!l.endless;if(window.App12&&!App12.canSave())$('rphoto').hidden=true;
  if(l.endless)photo()}
function photo(){const c=snapshot(),p=$('pc'),g=p.getContext('2d'),W=p.width,H=p.height,k=Math.max(W/c.width,H/c.height);g.drawImage(c,(W-c.width*k)/2,(H-c.height*k)*.6,c.width*k,c.height*k);
  const a=g.createLinearGradient(0,H*.6,0,H);a.addColorStop(0,'#2a061200');a.addColorStop(.7,'#2a0612ee');g.fillStyle=a;g.fillRect(0,H*.55,W,H*.45);if(logo.naturalWidth)g.drawImage(logo,W-372,30,342,268);
  g.fillStyle='#ffc21a';g.font='800 150px "Baloo 2"';g.fillText(num(G.score),48,H-96);g.fillStyle='#fff';g.font='700 44px "Baloo 2"';g.fillText(`${(G.dist/1000).toFixed(1)} km   docvelio.com/games`,52,H-38)}
const logo=new Image();logo.src='logo.svg';

/* screens */
function words(){document.documentElement.lang=save.set.lang==='en'?'en':'ur-Latn';document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));document.querySelectorAll('[data-l]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.l)));$('nm').placeholder=t('nick');$('nm').setAttribute('aria-label',t('nick'))}
function wallet(){document.querySelectorAll('.wc').forEach(e=>e.textContent=num(save.chai));document.querySelectorAll('.ws').forEach(e=>e.textContent=starSum()+'/90')}
function css(m){const c=MAPS[m].c,f=(a,k)=>`rgb(${a.map(x=>Math.min(255,Math.pow(x,.45)*255*k)|0)})`;return`linear-gradient(${f(c[5],.95)},${f(c[3],.95)})`}
function levels(){$('stages').innerHTML=STAGES.map((S,s)=>{const o=stageOpen(s);return`<article class="stg${o?'':' shut'}" style="background:${css(S.map)}"><svg class="hill" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V60L50 28 86 52 140 8 196 58 246 34 292 62 346 16 400 56V90z"/></svg>
  <header><small>${t('stage')} ${s+1}</small><h3>${L(S.n)}</h3><span>${svg('star','on')}${starSum(s)}/18</span></header>${o?`<div class="nodes">${Array.from({length:PER},(_,i)=>{const n=save.stars[s+'-'+i]||0,a=levelOpen(s,i);return`<button id="lv${s}-${i}" data-s="${s}" data-i="${i}" ${a?'':'disabled'} class="${i===PER-1?'boss ':''}${a&&!n?'now':''}" aria-label="${t('level')} ${i+1}">${a?`<b>${i===PER-1?'VS':i+1}</b>`:svg('lock')}<em>${stars(n)}</em></button>`}).join('')}</div>`:`<p class="need">${svg('lock')}${t('locked',{n:S.need})}</p>`}</article>`}).join('')}
function sheet(lv){pick=lv;const e=lv.endless;$('lt').textContent=e?t('daily'):L(STAGES[lv.s].n);$('ln').textContent=e?t('dailyinfo',{m:L(STAGES[lv.stage].n)}):`${t('level')} ${lv.i+1} · ${t(lv.type,inf(lv))}`;
  $('lg').innerHTML=e?'':['s1','g_'+lv.type,'s3'].map((k,i)=>`<li>${svg('star',(save.stars[lv.id]||0)>i?'on':'')}${esc(t(k,inf(lv)))}</li>`).join('');$('lpic').style.background=css(e?lv.map:STAGES[lv.s].map);$('ltop').hidden=!(e&&net.ok);$('lev').showModal()}
function garage(){const b=BIKES[gi],own1=save.owned.includes(gi),u=upOf(gi);setBike(gi);$('gn').textContent=b.n;
  $('gs').innerHTML=[['speed',b.sp,.92,1.3,.018],['handling',b.st,.5,1.9,.08],['boost',b.bo,.4,2.2,.12]].map(([k,v,a,z,q],i)=>{const c=UPC[u[i]];return`<div><span>${t(k)}</span><i><u style="width:${Math.min(100,Math.round((v*(1+u[i]*q)-a)/(z-a)*100))}%"></u></i><button id="up${i}" data-u="${i}" ${own1&&c!=null&&save.chai>=c?'':'disabled'}>${c==null?t('max'):`+ ${svg('chai')}${c}`}</button></div>`}).join('');
  const p=$('pick'),sel=own1&&save.bike===gi;p.disabled=sel||!own1&&save.chai<b.cost;p.innerHTML=sel?t('using'):own1?t('use'):save.chai>=b.cost?`${t('buy')} ${svg('chai')}${num(b.cost)}`:t('short_chai',{n:num(b.cost-save.chai)});wallet()}
function awards(){$('alist').innerHTML=ACH.map(([id,n,d])=>{const o=save.ach.includes(id);return`<li class="${o?'ok':''}">${svg(o?'star':'lock',o?'on':'')}<div><b>${esc(L(n))}</b><span>${esc(L(d))}</span></div></li>`}).join('');
  const s=save.st;$('stat').textContent=`${(s.dist/1000).toFixed(1)} km · ${s.near} ${t('nearmiss').replace('!','').toLowerCase()} · ${s.jump} jumps · ${t('best')} ${num(s.best)}`}
const sets=[['lang',()=>save.set.lang==='en'?'English':'Roman Urdu',()=>save.set.lang=save.set.lang==='en'?'ur':'en'],['gfx',()=>QN[gfx.m],()=>setQ((gfx.m+1)%3)],['ctl',()=>t(save.set.ctl),()=>save.set.ctl=save.set.ctl==='drag'?'tap':'drag'],...['voice','music','sfx','vib'].map(k=>[k,()=>t(save.set[k]?'on':'off'),()=>save.set[k]=save.set[k]?0:1])];
function settings(){$('sets').innerHTML=sets.map(([k,v],i)=>`<button id="set${i}" data-i="${i}"><span>${t(k)}</span><b>${v()}</b></button>`).join('');$('wipe').hidden=!net.ok;$('wmsg').textContent='';$('reset').textContent=t('reset');$('reset').dataset.ask=''}
function open1(k){G.sheet=k;G.cam=-1;({levels,garage(){gi=G.bi;garage()},awards,board(){board('day')},settings}[k]||(()=>{}))();ui.show();document.querySelector('.scr:not([hidden]) .back')?.focus({preventScroll:true})}
function toHome(){if(G.sheet==='garage')setBike(save.owned.includes(save.bike)?save.bike:0);G.sheet=null;ui.show()}
function daily(){const d=today();if(save.day===d||!save.set.lang)return;const y=new Date();y.setDate(y.getDate()-1);const ys=`${y.getFullYear()}-${y.getMonth()+1}-${y.getDate()}`,st=save.day===ys?save.streak%7:0;
  $('dd').innerHTML=DAILY.map((c,i)=>`<li class="${i<st?'done':i===st?'now':''}"><small>${t('dayn',{n:i+1})}</small>${svg('chai')}<b>${c}</b></li>`).join('');$('dclaim').onclick=()=>{save.day=d;save.streak=st+1;save.chai+=DAILY[st];keep();snd.start();snd.sfx.buy();$('dai').close();wallet()};$('dai').showModal()}

export const ui={
 lives(){$('lives').innerHTML=[0,1,2].map(i=>svg('heart',i<G.lives?'':'off')).join('');$('lives').setAttribute('aria-label',G.lives+'/3')},
 count(n){const e=$('count');e.textContent=n==='go'?t('go'):n;e.classList.remove('in');void e.offsetWidth;e.classList.add('in')},
 show(){const m=G.mode,l=G.lv,scr=m==='home'?G.sheet||'home':m==='result'?'result':m==='pause'?'pause':m==='intro'?'intro':'hud';document.body.dataset.mode=m;
  for(const e of document.querySelectorAll('.scr'))e.hidden=e.id!=='p-'+scr;document.body.classList.toggle('bars',m==='intro'||m==='finish');wallet();
  if(scr==='home'){const[s,i]=nextLevel();$('psub').textContent=`${L(STAGES[s].n)} · ${t('level')} ${i+1}`;res=null}
  if(m==='intro'){res=null;const e=l.endless;$('ik').textContent=e?t('daily'):`${t('stage')} ${l.s+1} · ${t('level')} ${l.i+1}`;$('it').textContent=L(STAGES[e?l.stage:l.s].n);$('io').textContent=e?t('best')+': '+num(save.st.best):t('g_'+l.type,inf(l));for(const k in hud)delete hud[k]}
  if(scr==='hud'){ui.lives();$('track').hidden=!!l.endless;$('rv').hidden=!G.rv;$('score').hidden=!l.endless;$('hudin').hidden=m==='finish'||m==='dying'}
  if(m==='result'){if(!res){res=settle();result()}}},
 init(){
  words();$('sendb').onclick=null;
  document.addEventListener('click',e=>{if(e.target.closest('button')){snd.start();if(!G.heard){G.heard=1;if(G.mode==='home')snd.S.playing=true}snd.sfx.tap()}},true);
  $('play').onclick=()=>{const[s,i]=nextLevel();sheet(level(s,i))};$('lgo').onclick=()=>{$('lev').close();play(pick)};$('lx').onclick=()=>$('lev').close();$('ltop').onclick=()=>{$('lev').close();open1('board')};
  for(const[b,k]of[['nlev','levels'],['ngar','garage'],['nawa','awards'],['nset','settings']])$(b).onclick=()=>open1(k);$('nday').onclick=()=>sheet(dailyLv());
  document.querySelectorAll('.back').forEach(b=>b.onclick=toHome);
  $('stages').onclick=e=>{const b=e.target.closest('button');if(b)sheet(level(+b.dataset.s,+b.dataset.i))};
  const turn=d=>{gi=(gi+d+BIKES.length)%BIKES.length;garage()};$('gp').onclick=()=>turn(-1);$('gx').onclick=()=>turn(1);
  $('pick').onclick=()=>{if(!save.owned.includes(gi)){const c=BIKES[gi].cost;if(save.chai<c)return;save.chai-=c;save.owned.push(gi);snd.sfx.buy();buzz(50)}save.bike=gi;const r={extra:[]};award(r);if(r.extra[0])toast(r.extra[0],'gold');keep();garage()};
  $('gs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.u,u=[...upOf(gi)],c=UPC[u[i]];if(c==null||save.chai<c)return;save.chai-=c;u[i]++;save.up[gi]=u;keep();snd.sfx.buy();garage();$('up'+i).focus()};
  $('sets').onclick=e=>{const b=e.target.closest('button');if(!b)return;sets[+b.dataset.i][2]();keep();snd.levels();words();settings();wallet();$(b.id).focus();if(+b.dataset.i===3&&save.set.voice)snd.say('go',1)};
  $('reset').onclick=()=>{const b=$('reset');if(!b.dataset.ask){b.dataset.ask=1;b.textContent=t('resetq');return}const o=store.get('owner',null);store.wipe();if(o)store.set('owner',o);location.reload()};
  $('wipe').onclick=async()=>{$('wmsg').textContent=t('sending');try{await call('/api/ride/forget',{owner:me()});$('wmsg').textContent=t('wiped')}catch(e){$('wmsg').textContent=t('wipefail')}};
  $('b1').onclick=()=>board('day');$('b2').onclick=()=>board('all');
  $('pause').onclick=pause;$('resume').onclick=resume;$('pretry').onclick=retry;$('phome').onclick=home;$('rhome').onclick=home;$('rretry').onclick=retry;$('rmap').onclick=()=>{home();open1('levels')};$('rnext').onclick=()=>{const l=G.lv,[s,i]=l.i<PER-1?[l.s,l.i+1]:nextLevel();home();open1('levels');if(levelOpen(s,i))sheet(level(s,i))};
  $('pgfx').onclick=()=>{setQ((gfx.m+1)%3);$('pgfx').textContent=t('gfx')+': '+QN[gfx.m]};$('pgfx').textContent=t('gfx')+': '+QN[gfx.m];
  $('nm').value=store.get('name','');let sent=false;
  $('send').onsubmit=async e=>{e.preventDefault();const name=$('nm').value.trim();if(name.length<2){$('rank').textContent=t('short');return}if(sent)return;sent=true;store.set('name',name);$('rank').textContent=t('sending');
   try{const d=await call('/api/ride/score',{name,score:Math.round(G.score),words:0,dist:Math.round(G.dist),secs:Math.round(G.secs),map:G.map,bike:G.bi,owner:me()});$('send').hidden=true;$('rank').textContent=t('rank',{n:d.rank})}catch(x){$('rank').textContent=t({name:'badname',taken:'taken'}[x.message]||'sendfail')}sent=false};
  const msg=()=>t('sharemsg',{s:num(G.score)})+' https://docvelio.com/games/the-last-ride/';
  $('rshare').onclick=async()=>{if(window.App12){App12.share(msg());return}if(phone&&navigator.share&&!window.claude){try{await navigator.share({text:msg()})}catch(e){}return}try{await navigator.clipboard.writeText(msg());toast(t('copied'))}catch(e){}};
  let dl=null;if(window.claude?.use)window.claude.use('downloads').then(d=>dl=d).catch(()=>{});
  $('rphoto').onclick=()=>window.App12?App12.save($('pc').toDataURL('image/jpeg',.9).split(',')[1]):$('pc').toBlob(async b=>{try{if(dl)await dl.save({filename:'the-last-ride.jpg',data:b});else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='the-last-ride.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}}catch(e){toast(t('saved'))}},'image/jpeg',.9);
  for(const b of document.querySelectorAll('#lan button'))b.onclick=()=>{save.set.lang=b.dataset.v;keep();words();$('lan').close();ui.show();daily()};
  $('lan').addEventListener('cancel',e=>e.preventDefault());
  if(!save.set.lang)$('lan').showModal();else daily();
  window.appBack=()=>{const d=document.querySelector('dialog[open]');if(d){if(d.id==='lan')return 0;d.close();return 1}if(G.mode==='play'){pause();return 1}if(G.mode==='pause'||G.mode==='result'){home();return 1}if(G.mode==='home'&&G.sheet){toHome();return 1}return G.mode==='home'?0:1}}};
