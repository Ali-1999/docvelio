import * as THREE from 'three';
import {lerp,clamp,smooth,rng,U} from './kit.js';
import {World,roadX,roadDX,roadY,ground} from './world.js';
import {bike as mkBike,BIKES,truck,car,boulder,chai,orb} from './models.js';
import {Pipeline,MAPS,FX,ZERO,ONE} from './fx.js';
import * as snd from './sound.js';
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('kkh12.'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('kkh12.'+k,JSON.stringify(v))}catch(e){}}};

const cv=$('c'),R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',alpha:false});
R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.info.autoReset=true;
const phone=matchMedia('(pointer:coarse)').matches;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(66,1,.3,3200);
const sun=new THREE.DirectionalLight(0xffffff,3),hemi=new THREE.HemisphereLight(0xffffff,0x554433,1);
sun.castShadow=true;sun.shadow.mapSize.setScalar(phone?1536:2048);Object.assign(sun.shadow.camera,{left:-34,right:34,top:40,bottom:-34,near:1,far:280});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=2.2;
sun.layers.enable(1);hemi.layers.enable(1);scene.add(sun,sun.target,hemi);
const world=new World(scene),pipe=new Pipeline(R,scene,cam,world,sun,hemi);
const lamp=new THREE.SpotLight(0xffe3b0,420,75,.44,.55,1.7);lamp.visible=false;lamp.layers.enable(1);scene.add(lamp,lamp.target);pipe.lamp=lamp;
const built={};let bike,BK=BIKES[0];
function setBike(i){if(bike)bike.visible=false;BK=BIKES[i];if(!built[i]){built[i]=mkBike(BK);scene.add(built[i])}bike=built[i];bike.visible=true;G.bike=i}

/* particles: tyre dust + drifting motes */
const NP=420,pp=Array.from({length:NP},()=>({l:0,m:1,p:new THREE.Vector3(),v:new THREE.Vector3(),s:1,a:0}));
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NP*3),3));pg.setAttribute('k',new THREE.BufferAttribute(new Float32Array(NP*2),2));
const pts=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:800},uC:{value:new THREE.Vector3(1,.7,.4)}},
  vertexShader:'attribute vec2 k;varying float a;uniform float uH;void main(){vec4 m=modelViewMatrix*vec4(position,1.);a=k.y*smoothstep(1.6,4.5,-m.z);vec4 n=m;n.z+=min(k.x*.9,-m.z*.5);vec4 q=projectionMatrix*n;gl_Position=projectionMatrix*m;gl_Position.z=q.z/q.w*gl_Position.w;gl_PointSize=min(k.x*uH/max(-m.z,.5),uH*.16);}',
  fragmentShader:'varying float a;uniform vec3 uC;void main(){float r=length(gl_PointCoord-.5)*2.;float q=smoothstep(1.,0.,r);if(a<=0.)discard;gl_FragColor=vec4(uC,q*q*a);}'}));
pts.frustumCulled=false;scene.add(pts);pipe.pts=pts;pipe.ptC=pts.material.uniforms.uC;let pi=0;
function puff(x,y,z,vx,vy,vz,s,a,m){const q=pp[pi++%NP];q.p.set(x,y,z);q.v.set(vx,vy,vz);q.s=s;q.a=a;q.l=q.m=m}

/* pools */
const pool=(n,f)=>Array.from({length:n},(_,i)=>{const o=f(i);o.visible=false;scene.add(o);return o});
const P={truck:pool(6,i=>truck(i%3)),car:pool(6,i=>car(i%3)),rock:pool(8,boulder)},cups=pool(28,chai),word=orb();word.visible=false;scene.add(word);

/* state */
const G={mode:'menu',s:40,x:0,vx:0,tx:0,v:20,score:0,dist:0,lives:3,got:0,best:store.get('best',0),chai:0,boost:0,bOn:false,inv:0,combo:0,comboT:0,obs:[],cup:[],row:0,wordS:0,split:.5,f:ZERO.slice(),on:ZERO.slice(),shake:0,slow:1,time:0,cine:false,near:0,bike:0,map:0,bank:store.get('bank',0)};
setBike(0);
let Rn=rng(1);const LN=[-3.4,0,3.4];
const day=()=>{const d=new Date();return d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate()+G.map*7};
function clearRoad(){for(const o of G.obs)o.m.visible=false;for(const o of G.cup)o.m.visible=false;G.obs=[];G.cup=[];word.visible=false}
function place(m,s,x,y=0,flip=false){m.position.set(roadX(s)+x,roadY(s)+y,-s);m.rotation.y=-Math.atan(roadDX(s))+(flip?Math.PI:0)}
function addOb(t,s,x,v){const m=P[t].find(o=>!o.visible);if(!m)return;m.visible=true;place(m,s,x,0,v<0);G.obs.push({m,t,s,x,v,tv:v,hw:m.userData.hw,hl:m.userData.hl,done:false})}
function addCups(s,x,n){for(let i=0;i<n;i++){const m=cups.find(o=>!o.visible);if(!m)return;m.visible=true;G.cup.push({m,s:s+i*5,x})}}
function spawn(){const lim=G.s+330,hard=smooth(0,2600,G.dist);
  while(G.row<lim){const s=G.row,q=Rn(),busy=G.mode!=='play';
    if(busy){if(q<.5)addOb(Rn()<.6?'truck':'car',s,-3.4,11);else addOb(Rn()<.5?'truck':'car',s,3.4,-10)}
    else if(q<.24)addOb('rock',s,LN[Rn()*3|0],0);
    else if(q<.36&&hard>.2){const f=Rn()*3|0;for(let i=0;i<3;i++)if(i!==f)addOb('rock',s+Rn()*3,LN[i],0)}
    else if(q<.62)addOb(Rn()<.55?'truck':'car',s,LN[Rn()*2|0],9+Rn()*4);
    else{addOb(Rn()<.5?'truck':'car',s,3.4,-(8+Rn()*6));if(Rn()<.3+hard*.5)addOb(Rn()<.5?'truck':'car',s+8,LN[Rn()*2|0],10)}
    if(!busy&&Rn()<.62)addCups(s+14,LN[Rn()*3|0],3+(Rn()*3|0));
    G.row+=lerp(58,33,hard)+Rn()*16+(busy?30:0)}
  if(G.mode==='play'&&!word.visible&&G.s+190>G.wordS){G.wordS=Math.max(G.wordS,G.s+150);G.wordX=LN[Rn()*3|0];word.visible=true;
    if(G.got<12)word.userData.label(String(G.got+1).padStart(2,'0'),FX[G.got][0]);else word.userData.label('+500','Cinema Reel');place(word,G.wordS,G.wordX)}}
function setGot(n){G.got=n;for(let i=0;i<12;i++)G.on[i]=i<n?1:0;G.cine=n>=12;document.body.classList.toggle('cine',G.cine&&G.mode==='play');snd.S.layers=n;ticks()}
function reset(mode){clearRoad();Rn=rng(mode==='play'?day():Math.random()*1e9|0);G.mode=mode;G.s=40+(mode==='menu'?600:0);G.x=G.tx=G.vx=0;G.v=mode==='play'?15:22;G.score=G.dist=G.combo=G.secs=0;G.lives=3;G.boost=.3;G.inv=0;G.row=G.s+(mode==='play'?170:60);G.wordS=G.s+85;G.slow=1;G.near=0;G.max=0;G.words=0;G.t0=performance.now();G.bank0=G.bank;G.f=ZERO.slice();setGot(0);
  for(const c of world.chunks)c.id=null;world.update(G.s,roadX(G.s),99);camInit=true;ui()}
let camInit=true;

/* input */
const keys={};let drag=null;
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(['ArrowLeft','ArrowRight',' ','ArrowUp'].includes(e.key)&&!/BUTTON|INPUT/.test(document.activeElement?.tagName)||(G.mode==='play'&&/^Arrow| $/.test(e.key)))e.preventDefault();
  keys[e.key.toLowerCase()]=1;if(e.key==='Escape'||e.key==='p'){if(G.mode==='play')pause();else if(G.mode==='pause')resume()}if(e.key==='Enter'&&G.mode==='menu'&&document.activeElement===document.body)go('play')});
addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);
cv.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,tx:G.tx};try{cv.setPointerCapture(e.pointerId)}catch(_){}if(splitOn())G.split=clamp(e.clientX/innerWidth,.04,.96)});
cv.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(splitOn())G.split=clamp(e.clientX/innerWidth,.04,.96);else G.tx=clamp(drag.tx+(e.clientX-drag.x)/Math.min(innerWidth,520)*13,-5,5)});
for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>drag=null);
const bb=$('boost');bb.addEventListener('pointerdown',e=>{e.preventDefault();keys.b=1});for(const k of['pointerup','pointercancel','pointerleave'])bb.addEventListener(k,()=>delete keys.b);bb.addEventListener('contextmenu',e=>e.preventDefault());
const overlay=()=>G.mode==='menu'&&G.sheet;
const splitOn=()=>!overlay()&&(G.mode==='menu'||(G.cmp&&(G.mode==='pause'||G.mode==='studio'||G.mode==='over')));

/* UI */
function ticks(){$('ticks').innerHTML=FX.map((_,i)=>`<i class="${i<G.got?'on':i===G.got?'nx':''}"></i>`).join('')}
function ui(){document.body.dataset.mode=G.sheet&&G.mode==='menu'?G.sheet:G.mode;$('split').hidden=!splitOn();$('lives').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<G.lives?'':'off'}"><path d="M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.600A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/></svg>`).join('');$('lives').setAttribute('aria-label',G.lives+' zindagi baqi');
  $('mbest').textContent=G.best?`Best: ${G.best.toLocaleString('en')}`:'Pehli ride, pehla record';$('cmp').setAttribute('aria-pressed',!!G.cmp);$('cmp2').setAttribute('aria-pressed',!!G.cmp);if(G.mode==='studio')chips()}
function chips(){$('chips').innerHTML=FX.map((x,i)=>`<button id="fx${i}" aria-pressed="${!!G.on[i]}"><b>${i+1}</b>${x[0]}</button>`).join('')}
$('chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.id.slice(2);G.on[i]=G.on[i]?0:1;b.setAttribute('aria-pressed',!!G.on[i]);info(i)});
function info(i){$('say').innerHTML=`<b>${FX[i][0]}</b> ${FX[i][2]}<code>prompt: ${FX[i][1]}</code>`}
let ct;function card(a,b,c,d){$('card').innerHTML=`<h2><span>${a}</span>${b}</h2><code>${c}</code><p>${d}</p>`;$('card').classList.add('in');clearTimeout(ct);ct=setTimeout(()=>$('card').classList.remove('in'),2900)}
let tt;function toast(t,c=''){const e=$('toast');e.textContent=t;e.className=c;void e.offsetWidth;e.classList.add('in');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('in'),900)}
function go(m){pipe.theme(G.map);G.sheet=null;G.sent=false;bar=good=acc=cnt=0;snd.start();snd.S.playing=true;G.cmp=false;reset(m);if(m==='studio'){for(let i=0;i<12;i++)G.on[i]=1;G.f=ONE.slice();snd.S.layers=12;ui();$('say').innerHTML='<b>Studio</b> Kisi bhi shabd ko on/off karo, farq foran dekho.'}
  else{setTimeout(()=>G.mode==='play'&&toast(phone?'Ungli se bike chalao':'← → se bike chalao, Space se boost'),500)}}
function pause(){G.mode='pause';G.cmp=false;snd.S.playing=false;ui();$('resume').focus()}
function resume(){G.mode='play';G.cmp=false;snd.S.playing=true;G.inv=Math.max(G.inv,1);ui()}
$('play').onclick=()=>go('play');$('studio').onclick=()=>go('studio');$('again').onclick=()=>go('play');$('resume').onclick=resume;$('pause').onclick=pause;
for(const b of document.querySelectorAll('.home'))b.onclick=()=>{G.cmp=false;snd.S.playing=false;G.sheet=null;reset('menu')};
for(const b of['cmp','cmp2'])$(b).onclick=()=>{G.cmp=!G.cmp;G.split=.5;ui()};
$('mute').onclick=()=>{const m=snd.S.on;snd.mute(m);$('mute').setAttribute('aria-pressed',m);$('mute').setAttribute('aria-label',m?'Sound on karo':'Sound band karo')};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='play')pause();if(document.hidden)snd.engine(0,0,0)});

function over(){G.mode='over';G.cmp=false;pipe.hurt=0;pipe.wave=-1;bike.visible=true;snd.S.playing=false;const sc=Math.round(G.score),nb=sc>G.best;if(nb){G.best=sc;store.set('best',sc)}
  $('oh').textContent=G.max>=12?'Cinema complete!':nb?'Naya record!':'Ride khatam';$('os').textContent=sc.toLocaleString('en');
  store.set('bank',G.bank);const nu=BIKES.findIndex(b=>b.need>G.bank0&&b.need<=G.bank);$('ou').hidden=nu<0;if(nu>0)$('ou').textContent='Nayi bike khul gayi: '+BIKES[nu].n;
  $('send').hidden=!net.ok||G.secs<5;$('rank').textContent='';$('ol').textContent=`${G.max}/12 shabd, ${(G.dist/1000).toFixed(1)} km, ${G.near} baal baal bache`;
  poster();ui();$('again').focus()}
function shareText(){return`The Last Ride: maine ${G.max}/12 shabd jama kiye, score ${Math.round(G.score).toLocaleString('en')}. Aaj ki sarak sab ke liye same hai. Tum kar ke dikhao! https://docvelio.com/games/the-last-ride/`}
$('copy').onclick=async()=>{if(window.App12){App12.share(shareText());return}if(phone&&navigator.share&&!window.claude){try{await navigator.share({text:shareText()})}catch(e){}return}try{await navigator.clipboard.writeText(shareText());$('copy').textContent='Copy ho gaya'}catch(e){$('copy').textContent='Copy nahi hua'}setTimeout(()=>$('copy').textContent='Challenge bhejo',1600)};
let dl=null;
if(window.App12)$('save').hidden=!App12.canSave();else if(window.claude?.use)window.claude.use('downloads').then(d=>{dl=d;$('save').hidden=!d}).catch(()=>{});else $('save').hidden=false;
$('save').onclick=()=>window.App12?App12.save($('pc').toDataURL('image/jpeg',.9).split(',')[1]):$('pc').toBlob(async b=>{try{if(dl)await dl.save({filename:'the-last-ride.jpg',data:b});else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='the-last-ride.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}}catch(e){toast('Save nahi hua')}},'image/jpeg',.9);
const logo=new Image();logo.src='logo.svg';
function poster(){ // left cartoon / right cinema frame of the moment the ride ended
  R.setRenderTarget(null);pipe.draw(ZERO,0,.5);pipe.draw(ONE,.5,1);
  const p=$('pc'),g=p.getContext('2d'),W=p.width,Hh=p.height,k=Math.max(W/cv.width,Hh/cv.height),w=cv.width*k,h=cv.height*k;
  g.drawImage(cv,(W-w)/2,(Hh-h)*.62,w,h);g.fillStyle='#ffc21a';g.fillRect(W/2-3,0,6,Hh);
  const a=g.createLinearGradient(0,Hh*.66,0,Hh);a.addColorStop(0,'#2a061200');a.addColorStop(.6,'#2a0612ee');g.fillStyle=a;g.fillRect(0,Hh*.6,W,Hh*.4);
  const f=(s)=>`800 ${s}px "Baloo 2",sans-serif`;g.textBaseline='alphabetic';g.font=f(40);g.textAlign='left';
  const tag=(t,x,c)=>{g.fillStyle=c;const q=g.measureText(t).width+44;g.beginPath();g.roundRect(x-q/2,34,q,64,32);g.fill();g.fillStyle='#fff';g.textAlign='center';g.fillText(t,x,80)};tag('PEHLE',W*.25,'#0e5a63');tag('BAAD MEIN',W*.75,'#d3143a');
  g.textAlign='left';g.fillStyle='#ffc21a';g.font=f(128);g.fillText(Math.round(G.score).toLocaleString('en'),46,Hh-104);g.fillStyle='#fff';g.font=f(46);g.fillText(`${G.max}/12 shabd unlock`,50,Hh-44);if(logo.complete&&logo.naturalWidth)g.drawImage(logo,W-350,Hh-282,320,251)}

/* maps + garage */
const SHOW=[1,1,1,1,1,0,1,.4,0,0,0,1];
function setMap(i,quiet){G.map=MAPS[i]?i:0;pipe.theme(G.map);store.set('map',G.map);document.querySelectorAll('#maps button').forEach((b,k)=>b.setAttribute('aria-pressed',k===G.map));if(!quiet)camInit=true}
$('maps').innerHTML=MAPS.map((m,i)=>`<button id="map${i}"><i style="background:linear-gradient(rgb(${m.c[5].map(x=>x*420|0)}),rgb(${m.c[3].map(x=>Math.min(255,x*330)|0)}))"></i>${m.n}</button>`).join('');
$('maps').onclick=e=>{const b=e.target.closest('button');if(b)setMap(+b.id.slice(3))};
let gi=0;const open1=s=>{G.sheet=s;pipe.theme(s==='garage'?0:G.map);ui()};
function garage(){const b=BIKES[gi],ok=b.need<=G.bank;setBike(gi);$('gn').textContent=b.n;$('gd').textContent=b.d;
  $('gs').innerHTML=[['Speed',b.sp,.9,1.15],['Handling',b.st,.6,1.4],['Boost',b.bo,.5,1.6]].map(([n,v,a,z])=>`<div><span>${n}</span><i><u style="width:${Math.round((v-a)/(z-a)*100)}%"></u></i></div>`).join('');
  $('pick').disabled=!ok;$('pick').textContent=ok?'Is bike se ride karo':`${b.need-G.bank} chai aur chahiye`;$('gc').textContent=`Ab tak ${G.bank} chai. Ride mein chai uthao, bikes khulengi.`}
$('garage').onclick=()=>{gi=G.bike;open1('garage');garage()};
const turn=d=>{gi=(gi+d+BIKES.length)%BIKES.length;garage()};$('gp').onclick=()=>turn(-1);$('gx').onclick=()=>turn(1);
$('pick').onclick=()=>{store.set('bike',gi);go('play')};
$('gb').onclick=()=>{const k=store.get('bike',0);setBike(BIKES[k]?.need<=G.bank?k:0);camInit=true;open1(null)};$('bb2').onclick=()=>open1(null);

/* online leaderboard (docvelio.com and the Android app) */
const net={ok:/(^|\.)docvelio\.com$/.test(location.hostname)||!!window.App12||!!window.__ride,base:window.__ride||(/(^|\.)docvelio\.com$/.test(location.hostname)?'':'https://docvelio.com')};
$('top').hidden=!net.ok;let per='day';
async function board(p){per=p;$('b1').setAttribute('aria-pressed',p==='day');$('b2').setAttribute('aria-pressed',p==='all');const L=$('list');L.textContent='Aa raha hai…';
  try{const r=await fetch(`${net.base}/api/ride/top?board=${p}`);if(!r.ok)throw 0;const d=await r.json();if(per!==p)return;L.textContent='';
    if(!d.top.length){L.textContent=p==='day'?'Aaj abhi koi score nahi. Pehla naam tumhara ho sakta hai.':'Abhi koi score nahi.';return}
    d.top.forEach((x,i)=>{const e=document.createElement('li');for(const[t,v]of[['b',i+1],['span',x.name],['small',`${x.words}/12`],['strong',Number(x.score).toLocaleString('en')]]){const q=document.createElement(t);q.textContent=v;e.append(q)}L.append(e)})}
  catch(e){L.textContent='Leaderboard nahi khula. Internet check kar ke dobara try karo.'}}
$('top').onclick=()=>{open1('board');board('day')};$('b1').onclick=()=>board('day');$('b2').onclick=()=>board('all');
$('nm').value=store.get('name','');
$('send').onsubmit=async e=>{e.preventDefault();if(G.sent)return;const name=$('nm').value.trim();if(name.length<2){$('rank').textContent='Kam az kam 2 harf ka naam likho.';return}
  G.sent=true;store.set('name',name);$('rank').textContent='Bhej raha hai…';
  try{const r=await fetch(net.base+'/api/ride/score',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,score:Math.round(G.score),words:G.max,dist:Math.round(G.dist),secs:Math.round(G.secs),map:G.map,bike:G.bike})}),d=await r.json();
    if(!r.ok)throw Error(d.error);$('send').hidden=true;$('rank').textContent=d.rank?`Aaj tumhara number: ${d.rank}`:'Score save ho gaya.'}
  catch(x){G.sent=false;$('rank').textContent=x.message==='name'?'Ye naam nahi chalega, doosra likho.':'Score nahi gaya. Dobara try karo.'}};
window.appBack=()=>{if(G.mode==='play'){pause();return 1}if(G.sheet){$(G.sheet==='garage'?'gb':'bb2').click();return 1}if(G.mode!=='menu'){document.querySelector('.home').click();return 1}return 0};
window.appPause=()=>{if(G.mode==='play')pause();snd.engine(0,0,0)};

/* frame */
// quality steps: [share of full resolution, anti-alias samples]. Never below about 1.25x CSS pixels, so the picture stays sharp.
const Q=[[1,4],[.86,4],[.86,2],[.74,2],[.74,0],[.6,0]],QN=['Auto','HD','Smooth'];
let W=0,Hh=0,maxPr=1,lv=phone?1:0,bar=0,good=0,skip=0,acc=0,cnt=0,qm=clamp(store.get('gfx',0)|0,0,2);
function setQ(i){qm=i;store.set('gfx',i);lv=i===1?0:i===2?4:phone?1:0;bar=good=acc=cnt=0;document.querySelectorAll('.gfx').forEach(b=>b.textContent='Graphics: '+QN[i]);if(W)setRes()}
document.querySelectorAll('.gfx').forEach(b=>b.onclick=()=>setQ((qm+1)%3));
function size(){W=innerWidth;Hh=innerHeight;maxPr=Math.min(devicePixelRatio||1,phone?2.25:2);setRes();cam.aspect=W/Hh;cam.updateProjectionMatrix()}
function setRes(){const p=Math.min(maxPr,Math.max(maxPr*Q[lv][0],1.25));skip=8;R.setPixelRatio(p);R.setSize(W,Hh,false);pipe.size(W,Hh,p,Q[lv][1]);pts.material.uniforms.uH.value=Hh*p*1.1}
addEventListener('resize',size);

function crash(o){if(G.inv>0)return;G.lives--;G.inv=2.8;G.shake=1;pipe.hurt=1;G.v=7;G.combo=0;G.bOn=false;snd.sfx.crash();if(navigator.vibrate)try{navigator.vibrate(120)}catch(e){}
  if(o.t==='rock'){o.m.visible=false;o.dead=true}else if(o.t==='car'||o.t==='truck')o.v=o.tv=o.v<0?0:G.v+22;
  if(G.lives<=0){setTimeout(()=>over(),650);G.mode='dying';ui();return}
  const n=Math.max(0,G.got-2);if(G.got){toast(`${FX[G.got-1][0]} gaya!`,'bad')}else toast('Dhyan se!','bad');setGot(n);word.visible=false;G.wordS=G.s+150;ui()}
function step(dt){
  const play=G.mode==='play',dying=G.mode==='dying';G.time+=dt;
  if(play){const k=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0);if(k)G.tx=clamp(G.x+k*2.6,-5,5);else if(!drag&&(G.wasK))G.tx=G.x+G.vx*.08;G.wasK=!!k;
    const want=keys.b||keys[' ']||keys.shift||keys.arrowup;if(want&&G.boost>.04&&(G.bOn||G.boost>.2))G.bOn=true;else G.bOn=false;
    if(G.bOn)G.boost=Math.max(0,G.boost-dt*.3/BK.bo)}
  else if(!dying){G.tx=Math.sin(G.time*.35)*.8;G.bOn=false}
  const top=play?(21+Math.min(21,G.dist/110))*BK.sp+(G.bOn?16:0):dying?0:23;G.v=lerp(G.v,top,1-Math.exp(-dt*(G.bOn?2.4:dying?2.5:.9)));
  const ds=G.v*dt;G.s+=ds;const ox=G.x;G.x=lerp(G.x,G.tx,1-Math.exp(-dt*(MAPS[G.map].snow?6:9)*BK.st));G.vx=(G.x-ox)/Math.max(dt,1e-4);
  if(play){G.secs+=dt;G.dist+=ds;const mul=(G.cine?2:1)*(G.bOn?2:1)*(G.x>1.8?1.5:1);G.score+=ds*mul*.6}
  G.inv=Math.max(0,G.inv-dt);G.comboT-=dt;if(G.comboT<0)G.combo=0;
  spawn();
  for(const o of G.obs){if(o.t!=='rock'){let tv=o.tv;for(const q of G.obs)if(q!==o&&Math.abs(q.x-o.x)<1.5){const d=(q.s-o.s)*Math.sign(o.tv||1);if(d>0&&d<22&&Math.abs(q.v)<Math.abs(o.v)+.1)tv=d<11?0:Math.min(Math.abs(tv),Math.abs(q.v))*Math.sign(o.tv||1)}
      o.v=lerp(o.v,tv,1-Math.exp(-dt*3));o.s+=o.v*dt;place(o.m,o.s,o.x,0,o.tv<0)}
    const d=o.s-G.s,ax=Math.abs(o.x-G.x);
    if(play&&Math.abs(d)<o.hl+.8&&ax<o.hw+.3&&!o.dead)crash(o);
    if(play&&o.tv<0&&!o.hn&&d<60&&d>0&&ax<2&&o.t==='truck'){o.hn=1;snd.sfx.horn()}
    if(d<-o.hl-.6&&!o.done){o.done=true;if(play&&ax<o.hw+1.15&&G.inv<=0){G.combo++;G.comboT=5;G.near++;const q=50*G.combo;G.score+=q;G.boost=Math.min(1,G.boost+.08);snd.sfx.near();toast(G.combo>1?`Baal baal bache! x${G.combo}  +${q}`:'Baal baal bache! +50')}}
    if(d<-24||d>420){o.m.visible=false;o.dead=true}}
  G.obs=G.obs.filter(o=>!o.dead||o.m.visible);
  for(const o of G.cup){place(o.m,o.s,o.x,.55+Math.sin(G.time*3+o.s)*.1);o.m.rotation.y=G.time*2+o.s;const d=o.s-G.s;
    if(play&&Math.abs(d)<1.2+ds&&Math.abs(o.x-G.x)<1.15){o.m.visible=false;o.dead=true;G.chai++;G.bank++;G.score+=10;G.boost=Math.min(1,G.boost+.07);snd.sfx.chai(G.chai)}else if(d<-10){o.m.visible=false;o.dead=true}}
  G.cup=G.cup.filter(o=>!o.dead);
  if(word.visible){word.userData.ring.rotation.z=G.time*1.2;word.userData.ring.rotation.y=Math.sin(G.time*2)*.5;const d=G.wordS-G.s;
    if(Math.abs(d)<1.3+ds&&Math.abs(G.wordX-G.x)<1.55&&play){word.visible=false;pipe.wave=0;G.words++;snd.sfx.word(G.got);
      if(G.got<12){const i=G.got;setGot(i+1);G.max=Math.max(G.max,G.got);G.score+=200;card(String(i+1).padStart(2,'0'),FX[i][0],'prompt: '+FX[i][1],FX[i][2]);if(G.got===12)setTimeout(()=>toast('CINEMA MODE: score x2','gold'),2400)}else{G.score+=500;toast('Reel mil gayi +500','gold')}
      G.wordS=G.s+(G.got<12?165:320)}
    else if(d<-6){word.visible=false;G.wordS=G.s+170;if(play)toast('Shabd chhoot gaya, agla aa raha hai')}}
  // dust
  if(G.f[8]>.02){const off=Math.abs(G.x)>4.3,n=(off?70:26)*dt*G.v/25,bz=-G.s+.9,bx=bike.position.x;
    for(let i=0;i<n||Math.random()<n-i;i++){if(i>6)break;puff(bx+(Math.random()-.5)*.3,bike.position.y+.12,bz,(Math.random()-.5)*1.6,.5+Math.random()*.9,-G.v*.72,.55+Math.random()*.5,off?.5:.22,.7+Math.random()*.6)}
    if(MAPS[G.map].snow)for(let i=0;i<3;i++){if(Math.random()<dt*75)puff(cam.position.x+(Math.random()-.5)*20,cam.position.y+1+Math.random()*6,-G.s-4-Math.random()*26,(Math.random()-.5)*1.5,-2.2,0,.07,1,1.9)}
    else if(Math.random()<dt*26)puff(cam.position.x+(Math.random()-.5)*16,cam.position.y-1+Math.random()*4,-G.s-14-Math.random()*16,.4,.1,0,.05,.8,1.6)}
}
const look=new THREE.Vector3(),cp=new THREE.Vector3();
function pose(dt){
  const s=G.s,h=Math.atan(roadDX(s)),y=roadY(s),x=roadX(s)+G.x;
  bike.position.set(x,y+.02,-s);const sl=Math.atan((roadY(s+1)-roadY(s-1))/2),ln=clamp(-G.vx*.062-(roadDX(s+8)-roadDX(s-8))*.7,-.55,.55);G.ln=lerp(G.ln||0,ln,1-Math.exp(-dt*9));
  bike.rotation.set(sl,-h-clamp(G.vx*.02,-.2,.2),G.ln,'YXZ');bike.visible=!(G.inv>0&&G.mode==='play'&&Math.sin(G.time*26)>.25);
  const port=cam.aspect<.9,back=port?6.4:5.6,q=s-back,ch=port?2.75:2.35,cx=roadX(q)+G.x*.82;
  cp.set(cx,roadY(q)+ch,-q);if(camInit)cam.position.copy(cp);cam.position.x=lerp(cam.position.x,cp.x,1-Math.exp(-dt*14));cam.position.y=lerp(cam.position.y,cp.y,1-Math.exp(-dt*12));cam.position.z=cp.z;
  const lk=s+15;look.set(roadX(lk)+G.x*.6,roadY(lk)+(port?1.7:1.5),-lk);
  if(G.shake>0&&!calm){const k=G.shake*.28;look.x+=Math.sin(G.time*71)*k*4;cam.position.y+=Math.sin(G.time*93)*k*.5}
  cam.up.set(Math.sin(-G.ln*.16),1,0);cam.lookAt(look);
  const fv=(port?66:52)+clamp((G.v-20)*.34,0,7)+(G.bOn?7:0);cam.fov=lerp(cam.fov,fv,camInit?1:1-Math.exp(-dt*4));cam.updateProjectionMatrix();
  if(G.mode==='menu'&&G.sheet==='garage'){const a=G.time*.45+2.6,r=port?5.3:4.3;cam.position.set(x+Math.sin(a)*r,y+1.5,-s+Math.cos(a)*r);cam.up.set(0,1,0);cam.fov=port?50:42;cam.updateProjectionMatrix();cam.lookAt(x+(port?0:Math.cos(a)*-.9),y+(port?.35:.9),-s+(port?0:Math.sin(a)*.9));camInit=true}
  lamp.position.set(x,y+1.15,-s-.9);lamp.target.position.set(roadX(s+16)+G.x,roadY(s+16)+.2,-s-16);lamp.target.updateMatrixWorld();
  sun.target.position.set(x,y,-s-16);sun.target.updateMatrixWorld();if(!(G.mode==='menu'&&G.sheet==='garage'))camInit=false;
  const a=pg.attributes.position.array,k=pg.attributes.k.array;for(let i=0;i<NP;i++){const p=pp[i];if(p.l>0){p.l-=dt;p.p.addScaledVector(p.v,dt);p.v.multiplyScalar(1-dt*1.2)}const t=1-p.l/p.m;p.p.toArray(a,i*3);k[i*2]=p.s<.1?p.s:p.s*(1+t*2.6);k[i*2+1]=p.l>0?p.a*Math.sin(Math.min(1,t*1.05)*Math.PI)**.7:0}
  pg.attributes.position.needsUpdate=pg.attributes.k.needsUpdate=true}
const hud={};function put(id,v){if(hud[id]!==v){hud[id]=v;$(id).textContent=v}}
function drawHud(){put('score',Math.round(G.score).toLocaleString('en'));put('kmh',Math.round(G.v*3.6));const a=Math.round(clamp(G.v/58)*100);if(hud.a!==a){hud.a=a;$('arc').style.strokeDasharray=`${a*.75} 100`}
  const b=Math.round(G.boost*100);if(hud.b!==b){hud.b=b;bb.style.setProperty('--b',b+'%');bb.classList.toggle('rdy',b>20)}$('x').hidden=!(G.mode==='play'&&(G.cine||G.bOn||G.x>1.8));put('x','x'+((G.cine?2:1)*(G.bOn?2:1)*(G.x>1.8?1.5:1)))}
let last=0;
function frame(t){
  requestAnimationFrame(frame);let raw=(t-last)/1000;last=t;const dt=clamp(raw,.001,.05);
  const still=G.mode==='pause'||G.mode==='over';
  if(!still){U.uTime.value+=dt;step(dt);if(G.mode!=='over'){world.update(G.s,roadX(G.s));pose(dt)}}
  for(let i=0;i<12;i++){const d=G.on[i]-G.f[i];G.f[i]=Math.abs(d)<.004?G.on[i]:G.f[i]+d*(1-Math.exp(-dt*(d>0?3.4:6)))}
  G.shake=Math.max(0,G.shake-dt*2);pipe.hurt=Math.max(0,pipe.hurt-dt*1.2);if(pipe.wave>=0){pipe.wave+=dt*1.25;if(pipe.wave>1||calm)pipe.wave=-1}
  if(!still)pipe.blur=clamp(.019/dt,.35,1.5)*(calm?.25:G.sheet==='garage'&&G.mode==='menu'?.12:G.bOn?.85:.5);
  if(splitOn()){if(G.mode==='menu'&&!drag&&!calm)G.split=.5+Math.sin(G.time*.55)*.2;const x=G.split;pipe.draw(ZERO,0,x);pipe.draw(ONE,x,1);$('split').style.left=x*100+'%'}else pipe.draw(G.mode==='menu'&&G.sheet==='garage'?SHOW:overlay()?ONE:G.f);
  if(!still)pipe.commit();
  snd.engine(G.v,G.bOn,G.mode==='play'||G.mode==='studio');snd.music();
  if(G.mode==='play'||G.mode==='dying')drawHud();
  // keep it smooth: trade resolution for frame rate
  // (the split view draws everything twice, so it is never used to judge the phone)
  if(skip>0)skip--;else if(qm===0&&raw<.25&&!still&&!splitOn()){acc+=raw;cnt++;if(cnt>=60){const a=acc/cnt;acc=cnt=0;
    if(a>.0255&&lv<Q.length-1){bar=lv+1;good=0;lv++;setRes()}else if(a<.0188&&lv>bar&&++good>=3){good=0;lv--;setRes()}else if(a>=.0188)good=0}}}
function boot(){setQ(qm);setMap(store.get('map',0),1);setBike(BIKES[store.get('bike',0)]?.need<=G.bank?store.get('bike',0):0);size();reset('menu');last=performance.now();
  G.time=1;pose(.016);pipe.draw(ZERO);pipe.commit();pipe.draw(ONE);document.body.classList.add('ready');requestAnimationFrame(frame)}
(document.fonts?.load?Promise.race([document.fonts.load('800 40px "Baloo 2"'),new Promise(r=>setTimeout(r,1800))]):Promise.resolve()).catch(()=>{}).then(()=>{try{boot()}catch(e){console.error(e);$('load').textContent='Is browser mein WebGL nahi chal raha. Chrome ya Safari ka naya version try karo.'}});
