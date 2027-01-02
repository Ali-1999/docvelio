// The ride itself: road traffic, physics, cameras, modes. Screens live in ui.js.
import * as THREE from 'three';
import {lerp,clamp,smooth,rng,U} from './kit.js';
import {World,roadX,roadDX,roadY} from './world.js';
import {bike as mkBike,BIKES,truck,car,boulder,chai,ramp,powers,bubble} from './models.js';
import {Pipeline,MAPS,ONE} from './fx.js';
import {save,keep,store,STAGES,t as tr,upOf,stageOpen} from './data.js';
import * as snd from './sound.js';
import {ui,hudFrame,toast,hint} from './ui.js';
export const $=i=>document.getElementById(i);
export const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(pointer:coarse)').matches;

const cv=$('c');export const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',alpha:false});
R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(66,1,.3,3200);
const sun=new THREE.DirectionalLight(0xffffff,3),hemi=new THREE.HemisphereLight(0xffffff,0x554433,1);
sun.castShadow=true;sun.shadow.mapSize.setScalar(phone?1536:2048);Object.assign(sun.shadow.camera,{left:-34,right:34,top:40,bottom:-34,near:1,far:280});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=2.2;
sun.layers.enable(1);hemi.layers.enable(1);scene.add(sun,sun.target,hemi);
const world=new World(scene),pipe=new Pipeline(R,scene,cam,world,sun,hemi);pipe.pts=null;
const lamp=new THREE.SpotLight(0xffe3b0,420,75,.44,.55,1.7);lamp.visible=false;lamp.layers.enable(1);scene.add(lamp,lamp.target);pipe.lamp=lamp;
const built={};let bike,rival=null;
const getBike=(i,k='')=>{const q=i+k;if(!built[q]){built[q]=mkBike(BIKES[i]);scene.add(built[q])}return built[q]};
const shield=bubble();scene.add(shield);shield.visible=false;

/* particles */
const NP=phone?300:440,pp=Array.from({length:NP},()=>({l:0,m:1,p:new THREE.Vector3(),v:new THREE.Vector3(),s:1,a:0,g:0}));
const pg=new THREE.BufferGeometry();for(const[k,n]of[['position',3],['k',2],['c',3]])pg.setAttribute(k,new THREE.BufferAttribute(new Float32Array(NP*n),n));
const pts=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:800}},
  vertexShader:'attribute vec2 k;attribute vec3 c;varying vec3 q;varying float a;uniform float uH;void main(){vec4 m=modelViewMatrix*vec4(position,1.);q=c;a=k.y*smoothstep(1.2,4.,-m.z);vec4 n=m;n.z+=min(k.x*.9,-m.z*.5);vec4 w=projectionMatrix*n;gl_Position=projectionMatrix*m;gl_Position.z=w.z/w.w*gl_Position.w;gl_PointSize=min(k.x*uH/max(-m.z,.5),uH*.16);}',
  fragmentShader:'varying vec3 q;varying float a;void main(){if(a<=0.)discard;float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(q,(a>.95?step(r,.95):pow(smoothstep(1.,0.,r),2.))*a);}'}));
pts.frustumCulled=false;scene.add(pts);let pi=0,dust=[1,.7,.4];
function puff(x,y,z,vx,vy,vz,s,a,m,c=dust,g=0){const q=pp[pi++%NP];q.p.set(x,y,z);q.v.set(vx,vy,vz);q.s=s;q.a=a;q.l=q.m=m;q.g=g;const i=(pi-1)%NP;pg.attributes.c.array.set(c,i*3);pg.attributes.c.needsUpdate=true}
/* rain and snow: drops wrap inside a box that follows the camera, all on the GPU */
const wu={uT:U.uTime,uCam:{value:new THREE.Vector3()},uV:{value:new THREE.Vector3()},uH:pts.material.uniforms.uH};
const WRAP='uniform float uT,uH;uniform vec3 uCam,uV;attribute vec2 e;const vec3 B=vec3(26.,15.,38.);vec3 at(vec3 p,vec3 v){vec3 o=uCam+vec3(0.,1.,-13.);return mod(p*B+v*uT*(.85+.3*e.x)-o,B)-B*.5+o;}';
function weather(n,line){const g=new THREE.BufferGeometry(),p=[],e=[];for(let i=0;i<n;i++){const a=[Math.random(),Math.random(),Math.random()],r=Math.random();for(let k=0;k<(line?2:1);k++){p.push(...a);e.push(r,k)}}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('e',new THREE.Float32BufferAttribute(e,2));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:wu,vertexShader:WRAP+(line?'varying float a;void main(){vec3 v=vec3(1.5,-24.,0.),w=at(position,v);w-=(v-uV)*e.y*.030;vec4 m=viewMatrix*vec4(w,1.);a=(1.-e.y)*smoothstep(.8,3.,-m.z);gl_Position=projectionMatrix*m;}'
    :'varying float a;void main(){vec3 w=at(position,vec3(.7,-2.3,.4));w.x+=sin(uT*1.7+e.x*40.)*.3;vec4 m=viewMatrix*vec4(w,1.);a=smoothstep(1.,3.5,-m.z);gl_PointSize=min((.05+.06*e.x)*uH/max(-m.z,.5),26.);gl_Position=projectionMatrix*m;}'),
    fragmentShader:line?'varying float a;void main(){gl_FragColor=vec4(.62,.70,.78,a*.36);}':'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.),smoothstep(1.,.35,r)*a*.9);}'});
  const o=line?new THREE.LineSegments(g,m):new THREE.Points(g,m);o.frustumCulled=false;o.visible=false;scene.add(o);return o}
const rain=weather(phone?700:1100,1),snow=weather(phone?700:1100,0);

/* pools */
const pool=(n,f)=>Array.from({length:n},(_,i)=>{const o=f(i);o.visible=false;scene.add(o);return o});
const P={truck:pool(6,i=>truck(i%3)),car:pool(6,i=>car(i%3)),rock:pool(12,boulder),ramp:pool(3,ramp)},cups=pool(34,chai),PW={shield:pool(1,powers.shield),magnet:pool(1,powers.magnet),nitro:pool(1,powers.nitro)};

/* state. mode: home, intro, count, play, dying, finish, result, pause */
export const G={mode:'home',sheet:null,s:40,x:0,y:0,vy:0,vx:0,tx:0,v:20,t:0,lv:null,dist:0,secs:0,score:0,lives:3,hits:0,chai:0,near:0,jumps:0,combo:0,comboT:0,boost:0,bOn:false,inv:0,pw:{shield:0,magnet:0},obs:[],cup:[],pow:[],row:0,pwS:0,map:0,bi:0,shake:0,time:0,fall:0,slow:1,rv:null,bk:{sp:1,st:1,bo:1}};
let Rn=rng(1);const LN=[-3.4,0,3.4];
export function setBike(i){if(bike)bike.visible=false;bike=getBike(i);bike.visible=true;G.bi=i;const b=BIKES[i],u=upOf(i);G.bk={sp:b.sp*(1+u[0]*.018),st:b.st*(1+u[1]*.08),bo:b.bo*(1+u[2]*.12)}}
export function setMap(i){if(G.map===i&&G.themed)return;G.map=i;G.themed=1;const m=MAPS[i];pipe.theme(i);rain.visible=!!m.rain;snow.visible=!!m.snow;dust=m.dust;snd.S.key=[0,5,-2,3,-4][i]||0;G.bolt=4;fullWorld()}
function fullWorld(){for(const c of world.chunks)c.id=null;world.update(G.s,roadX(G.s),99)}
function clearRoad(){for(const l of[G.obs,G.cup,G.pow])for(const o of l)o.m.visible=false;G.obs=[];G.cup=[];G.pow=[]}
function place(m,s,x,y=0,flip=false){m.position.set(roadX(s)+x,roadY(s)+y,-s);m.rotation.y=-Math.atan(roadDX(s))+(flip?Math.PI:0)}
function addOb(t,s,x,v){const m=P[t].find(o=>!o.visible);if(!m)return;m.visible=true;place(m,s,x,0,v<0);if(t==='ramp')m.rotation.x=Math.atan((roadY(s+2)-roadY(s-2))/4);G.obs.push({m,t,s,x,v,tv:v,hw:m.userData.hw,hl:m.userData.hl})}
function addCups(s,x,n,arc){for(let i=0;i<n;i++){const m=cups.find(o=>!o.visible);if(!m)return;m.visible=true;G.cup.push({m,s:s+i*4.5,x,y:arc?Math.sin((i+.7)/n*Math.PI)*2:0})}}
function spawn(){
  const L=G.lv,home=G.mode==='home',end=L&&!L.endless?G.s0+L.len-45:1e9,hard=home?0:L.endless?smooth(0,3200,G.dist):L.dens;
  while(G.row<G.s+330&&G.row<end){const s=G.row,q=Rn();let gap=lerp(60,33,hard)+Rn()*15;
    if(home){if(q<.5)addOb(Rn()<.6?'truck':'car',s,-3.4,11);else addOb(Rn()<.5?'truck':'car',s,3.4,-10);gap+=34}
    else{const jr=L.type==='jump'?.34:L.endless||L.s>0||L.i>3?.11:0;
      if(q<jr){const k=Rn()*3|0,x=LN[k];addOb('ramp',s,x,0);addOb('rock',s+9,x,0);if(hard>.25)addOb('rock',s+10,LN[(k+1)%3],0);addCups(s+4,x,5,1);gap+=16}
      else if(q<jr+.18){addOb('rock',s,LN[Rn()*3|0],0)}
      else if(q<jr+.30&&hard>.2){const f=Rn()*3|0;for(let i=0;i<3;i++)if(i!==f)addOb('rock',s+Rn()*3,LN[i],0)}
      else if(q<.66)addOb(Rn()<.55?'truck':'car',s,LN[Rn()*2|0],9+Rn()*4);
      else{addOb(Rn()<.5?'truck':'car',s,3.4,-(8+Rn()*6));if(Rn()<.25+hard*.55)addOb(Rn()<.5?'truck':'car',s+8,LN[Rn()*2|0],10)}
      if(q>=jr&&Rn()<(L.type==='chai'||L.type==='reach'?.85:.6))addCups(s+15,LN[Rn()*3|0],3+(Rn()*3|0))}
    G.row+=gap}
  if(!home&&G.pwS<G.s+260&&G.pwS<end){const k=['nitro','shield','magnet'][Rn()*3|0],m=PW[k].find(o=>!o.visible);if(m){m.visible=true;G.pow.push({m,k,s:G.pwS,x:LN[Rn()*3|0]})}G.pwS+=300+Rn()*160}}

function common(seed,s0){clearRoad();Rn=rng(seed);Object.assign(G,{s:s0,s0,x:0,tx:0,vx:0,y:0,vy:0,dist:0,secs:0,score:0,lives:3,hits:0,chai:0,near:0,jumps:0,combo:0,comboT:0,boost:.3,bOn:false,inv:0,shake:0,fall:0,slow:1,t:0,rv:null,goalDone:false,best0:save.st.best,tip:0,cam:0});G.pw={shield:0,magnet:0};pipe.hurt=0;pipe.flash=0;
  if(rival)rival.visible=false;rival=null;for(const p of pp)p.l=0;camInit=true;shield.visible=false}
export function home(){G.lv=null;G.sheet=null;setBike(save.owned.includes(save.bike)?save.bike:0);common(Math.random()*1e9|0,700);G.v=22;G.mode='home';G.row=G.s+50;world.gate(world.start,null);world.gate(world.finish,null);
  let st=STAGES[0];STAGES.forEach((q,i)=>{if(stageOpen(i))st=q});G.themed=0;setMap(st.map);snd.S.layers=4;snd.S.playing=!!G.heard;ui.show()}
export function play(lv){ // lv from data.level(), or {endless:1,map,seed}
  snd.start();G.heard=1;G.sheet=null;setBike(save.bike);common(lv.seed,lv.endless?60+(lv.seed%7)*900:60+lv.s*1700+lv.i*900);G.lv=lv;G.v=0;G.row=G.s+(lv.i===0&&lv.s===0?190:110);G.pwS=G.s+230;
  G.themed=0;setMap(lv.endless?lv.map:STAGES[lv.s].map);world.gate(world.start,G.s+5);world.gate(world.finish,lv.endless?null:G.s0+lv.len);
  if(lv.type==='race'){let b=STAGES[lv.s].bike;if(b===G.bi)b=(b+1)%BIKES.length;rival=getBike(b,'r');rival.visible=true;G.rv={s:G.s+1,x:2.6,tx:2.6,v:0,ln:0}}
  snd.S.playing=true;snd.S.layers=3;G.mode='intro';ui.show();fullWorld()}
export const retry=()=>play(G.lv);
export function pause(){if(G.mode!=='play'&&G.mode!=='count')return;G.mode='pause';snd.S.playing=false;ui.show()}
export function resume(){G.mode='count';G.t=1.2;G.cn=0;snd.S.playing=true;ui.show()}
let camInit=true;

/* input */
const keys={};let drag=null;
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const inPlay=/play|count|intro/.test(G.mode);if(inPlay&&/^Arrow| $/.test(e.key))e.preventDefault();if(!e.repeat){keys[e.key.toLowerCase()]=1;
  if(G.mode==='intro'&&/Enter| /.test(e.key))G.t=9;if(e.key==='Escape'||e.key==='p'){if(G.mode==='pause')resume();else if(G.mode==='play')pause();else window.appBack()}}});
addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);
cv.addEventListener('pointerdown',e=>{if(G.mode==='intro'){G.t=9;return}if(G.mode!=='play'&&G.mode!=='count')return;try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(save.set.ctl==='tap'){drag={id:e.pointerId,side:e.clientX<innerWidth/2?-1:1};return}drag={id:e.pointerId,x:e.clientX,tx:G.tx}});
cv.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(drag.side){drag.side=e.clientX<innerWidth/2?-1:1;return}G.tx=clamp(drag.tx+(e.clientX-drag.x)/Math.min(innerWidth,520)*13,-5,5)});
for(const k of['pointerup','pointercancel'])cv.addEventListener(k,e=>{if(drag?.id===e.pointerId)drag=null});
const bb=$('boost');bb.addEventListener('pointerdown',e=>{e.preventDefault();keys.b=1});for(const k of['pointerup','pointercancel','pointerleave'])bb.addEventListener(k,()=>delete keys.b);bb.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();snd.engine(0,0,0)}});
export const buzz=n=>{if(save.set.vib&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};

/* quality: [share of full resolution, anti-alias samples]; never below about 1.25x so the picture stays sharp */
const Q=[[1,4],[.86,4],[.86,2],[.74,2],[.74,0],[.6,0]];export const QN=['Auto','HD','Smooth'];
let W=0,Hh=0,maxPr=1,lv=phone?1:0,bar=0,good=0,skip=0,acc=0,cnt=0;export const gfx={m:clamp(store.get('gfx',0)|0,0,2)};
export function setQ(i){gfx.m=i;store.set('gfx',i);lv=i===1?0:i===2?4:phone?1:0;bar=good=acc=cnt=0;if(W)setRes()}
function setRes(){const p=Math.min(maxPr,Math.max(maxPr*Q[lv][0],1.25));skip=8;R.setPixelRatio(p);R.setSize(W,Hh,false);pipe.size(W,Hh,p,Q[lv][1]);pts.material.uniforms.uH.value=Hh*p*1.1}
function size(){W=innerWidth;Hh=innerHeight;maxPr=Math.min(devicePixelRatio||1,phone?2.25:2);setRes();cam.aspect=W/Hh;cam.updateProjectionMatrix()}
addEventListener('resize',size);

function crash(o){
  if(G.inv>0)return;
  if(G.pw.shield>0){G.pw.shield=0;G.inv=1.6;G.shake=.6;snd.sfx.power();toast(tr('shieldoff'),'gold');if(o.t==='rock'){o.m.visible=false;o.dead=true}for(let i=0;i<24;i++)puff(bike.position.x,bike.position.y+1,-G.s,(Math.random()-.5)*9,Math.random()*5,(Math.random()-.5)*9-G.v*.5,.3,.8,.6,[.3,.7,1.5]);return}
  G.lives--;G.hits++;save.st.crash++;G.inv=2.8;G.shake=1;pipe.hurt=1;G.v=Math.min(G.v,8);G.combo=0;G.bOn=false;snd.sfx.crash();buzz(140);
  for(let i=0;i<26;i++)puff(bike.position.x,bike.position.y+.5,-G.s-1,(Math.random()-.5)*10,Math.random()*6,(Math.random()-.5)*8,.10,.9,.5+Math.random()*.4,[3,1.5,.4],-9);
  if(o.t==='rock'){o.m.visible=false;o.dead=true}else o.v=o.tv=o.v<0?0:26;
  if(G.lives<=0){G.mode='dying';G.t=0;G.v=13;G.fallD=G.x>o.x?1:-1;snd.S.playing=false;ui.show();return}
  toast(tr(G.lives===1?'lastlife':'careful'),'bad');if(G.lives===1)snd.say('last',1);ui.lives()}
function goal(){if(G.goalDone||!G.lv||G.lv.endless)return;const L=G.lv,v={reach:G.chai,chai:G.chai,near:G.near,jump:G.jumps}[L.type];if(v>=L.n){G.goalDone=true;toast(tr('goal'),'gold');snd.sfx.power();snd.say('goal')}}
function finish(win){G.mode='finish';G.t=0;G.win=win;G.bOn=false;if(win){snd.sfx.win();buzz(60)}else snd.sfx.lose();ui.show()}

function step(dt){
  const m=G.mode,play=m==='play',L=G.lv;G.time+=dt;G.t+=dt;
  if(m==='intro'){if(G.t>(calm?.6:3.4)){G.mode='count';G.t=0;G.cn=3;ui.show()}return}
  if(m==='count'){const n=3-Math.floor(G.t/.72);if(n!==G.cn&&n>0||G.t<dt*1.5&&G.cn===3){G.cn=n;if(n>0&&n<4){ui.count(n);snd.sfx.beep(0);snd.say(n,1)}}if(G.t>2.16){G.mode='play';G.t=0;if(G.v<14)G.v=14;ui.count('go');snd.sfx.beep(1);snd.say(L.type==='race'&&G.dist<1?'race':'go',1);ui.show()}return}
  if(play){const k=(keys.arrowright||keys.d||drag?.side===1?1:0)-(keys.arrowleft||keys.a||drag?.side===-1?1:0);if(k)G.tx=clamp(G.x+k*2.6,-5,5);else if(G.wasK)G.tx=clamp(G.x+G.vx*.08,-5,5);G.wasK=!!k;
    const want=keys.b||keys[' ']||keys.shift||keys.arrowup,was=G.bOn;G.bOn=!!(want&&G.boost>.03&&(G.bOn||G.boost>.12));if(G.bOn&&!was){snd.sfx.boost();buzz(25)}if(G.bOn)G.boost=Math.max(0,G.boost-dt*.3/G.bk.bo)}
  else if(m==='home'){G.tx=Math.sin(G.time*.35)*.8}
  const base=L?(L.endless?22+Math.min(20,G.dist/130):L.base+5*clamp(G.dist/L.len)):22;
  const top=play?base*G.bk.sp+(G.bOn?17:0):m==='dying'?0:m==='finish'?15:21;G.v=lerp(G.v,top,1-Math.exp(-dt*(G.bOn?2.3:m==='dying'?1.5:.95)));
  const ds=G.v*dt,ox=G.x;G.s+=ds;const grip=(MAPS[G.map].snow||MAPS[G.map].wet?6.5:9)*G.bk.st*(G.y>.05?.35:1);if(m!=='dying')G.x=lerp(G.x,G.tx,1-Math.exp(-dt*grip));G.vx=(G.x-ox)/Math.max(dt,1e-4);
  // air
  if(G.y>0||G.vy>0){G.vy-=15*dt;G.y+=G.vy*dt;if(G.y<=0){G.y=G.vy=0;G.shake=Math.max(G.shake,.35);snd.sfx.land();for(let i=0;i<14;i++)puff(bike.position.x,bike.position.y+.1,-G.s,(Math.random()-.5)*6,Math.random()*1.5,-G.v*.6+(Math.random()-.5)*3,.5,.4,.7)}}
  if(play){G.dist+=ds;G.secs+=dt;G.score+=ds*.6*(G.bOn?2:1)*(G.x>1.8?1.5:1)}
  G.inv=Math.max(0,G.inv-dt);G.comboT-=dt;if(G.comboT<0)G.combo=0;G.pw.shield=Math.max(0,G.pw.shield-dt);G.pw.magnet=Math.max(0,G.pw.magnet-dt);
  spawn();
  for(const o of G.obs){if(o.v||o.tv){let tv=o.tv;for(const q of G.obs)if(q!==o&&Math.abs(q.x-o.x)<1.5){const d=(q.s-o.s)*Math.sign(o.tv||1);if(d>0&&d<22&&Math.abs(q.v)<Math.abs(o.v)+.1)tv=d<11?0:Math.min(Math.abs(tv),Math.abs(q.v))*Math.sign(o.tv||1)}
      o.v=lerp(o.v,tv,1-Math.exp(-dt*3));o.s+=o.v*dt;place(o.m,o.s,o.x,0,o.tv<0)}
    const d=o.s-G.s,ax=Math.abs(o.x-G.x);
    if(o.t==='ramp'){if(play&&ax<1.35&&d<1.6&&d>-2.4&&G.vy<=0&&G.y<1.2){const u=clamp((1.6-d)/3.9);G.y=Math.max(G.y,1.1*u*u);if(d<-1.9&&!o.done){o.done=true;G.vy=5.4+G.v*.055;G.jumps++;save.st.jump++;G.score+=100;G.boost=Math.min(1,G.boost+.1);snd.sfx.jump();snd.say('jump');toast(tr('nicejump')+' +100');goal()}}
      if(play&&ax<1.35&&d>-2.4&&d<1.6)G.onR=1}
    else{const over=G.y>(o.t==='truck'?3.3:.95);
      if(play&&Math.abs(d)<o.hl+.8&&ax<o.hw+.3&&!o.dead&&!over)crash(o);
      if(play&&o.tv<0&&!o.hn&&d<60&&d>0&&ax<2&&o.t==='truck'){o.hn=1;snd.sfx.horn()}
      if(d<-o.hl-.6&&!o.done){o.done=true;if(play&&ax<o.hw+1.15&&G.inv<=0&&!over){G.combo++;G.comboT=5;G.near++;save.st.near++;const q=50*G.combo;G.score+=q;G.boost=Math.min(1,G.boost+.08);snd.sfx.near();toast(G.combo>1?`${tr('nearmiss')} x${G.combo}`:tr('nearmiss'));snd.say(G.combo>3?'fire':'near');goal()}}}
    if(d<-24||d>420){o.m.visible=false;o.dead=true}}
  G.obs=G.obs.filter(o=>!o.dead||o.m.visible);
  const mag=G.pw.magnet>0;
  for(const o of G.cup){const d=o.s-G.s;if(mag&&play&&d<16&&d>-1){o.x=lerp(o.x,G.x,1-Math.exp(-dt*9));o.y=lerp(o.y,G.y,1-Math.exp(-dt*9))}
    place(o.m,o.s,o.x,.55+o.y+Math.sin(G.time*3+o.s)*.1);o.m.rotation.y=G.time*2+o.s;
    if(play&&Math.abs(d)<1.2+ds&&Math.abs(o.x-G.x)<1.15&&Math.abs(o.y-G.y)<1.5){o.m.visible=false;o.dead=true;G.chai++;save.st.chai++;G.score+=10;G.boost=Math.min(1,G.boost+.06);snd.sfx.chai(G.chai);goal()}else if(d<-10){o.m.visible=false;o.dead=true}}
  G.cup=G.cup.filter(o=>!o.dead);
  for(const o of G.pow){place(o.m,o.s,o.x,Math.sin(G.time*3)*.08);const d=o.s-G.s;if(play&&Math.abs(d)<1.3+ds&&Math.abs(o.x-G.x)<1.35&&G.y<1.6){o.m.visible=false;o.dead=true;if(o.k==='nitro')G.boost=1;else G.pw[o.k]=o.k==='shield'?14:10;snd.sfx.power();snd.say(o.k,1);toast(tr(o.k),'gold');buzz(30)}else if(d<-8){o.m.visible=false;o.dead=true}}
  G.pow=G.pow.filter(o=>!o.dead);
  if(G.rv&&(play||m==='finish'))race(dt,L,base);
  if(play&&!L.endless){const left=L.len-(G.s-G.s0);if(left<=0)finish(!G.rv||G.s>=G.rv.s-.01&&!G.rv.won);else if(G.rv&&!G.rv.won&&G.rv.s>=G.s0+L.len){G.rv.won=true;toast(tr('loserace',{b:STAGES[L.s].boss}),'bad')}}
  if(play&&L.s===0&&L.i===0&&!save.stars['0-0']){const H=[[4,phone?save.set.ctl==='tap'?'h_tap':'h_steer':'h_keys'],[95,'h_chai'],[210,'h_near'],[330,'h_boost']];if(G.tip<4&&G.dist>H[G.tip][0]){hint(tr(H[G.tip][1]),G.tip===3);G.tip++}}
  if(play)snd.S.layers=G.bOn||G.combo>2?6:G.dist>250?5:4;
  // dust, rain spray, sparks
  const wet=MAPS[G.map].wet,off=Math.abs(G.x)>4.3,n=(off?70:wet?44:24)*dt*G.v/25,bx=bike.position.x;
  if(G.y<.05&&m!=='intro')for(let i=0;i<n||Math.random()<n-i;i++){if(i>6)break;puff(bx+(Math.random()-.5)*.3,bike.position.y+.12,-G.s+.9,(Math.random()-.5)*(wet?2.4:1.6),.5+Math.random()*(wet?1.6:.9),-G.v*.72,(wet?.35:.55)+Math.random()*.5,off?.5:wet?.3:.2,.6+Math.random()*.5)}
  if(!snow.visible&&!rain.visible&&Math.random()<dt*24)puff(cam.position.x+(Math.random()-.5)*16,cam.position.y-1+Math.random()*4,-G.s-14-Math.random()*16,.4,.1,0,.05,.8,1.6);
  if(G.bOn)for(const q of[0,1])puff(bx+.27,bike.position.y+.42,-G.s+1.05,(Math.random()-.5)*.6,.2,-G.v*.55,.2,.9,.16,q?[3.2,1.3,.25]:[.7,1.2,3.2]);
  if(m==='dying'){if(G.v>2)for(let i=0;i<2;i++)puff(bx,bike.position.y+.1,-G.s,(Math.random()-.5)*5,Math.random()*3,-G.v*.5,.08,.9,.5,[3,1.5,.4],-9);if(G.t>1.7){G.mode='result';G.win=false;ui.show()}}
  if(m==='finish'){if(G.win&&Math.random()<dt*60){const c=[[1.6,.1,.3],[1.5,.9,.1],[.1,1,.9],[1.4,1.3,1.1],[1.4,.3,.9]][Math.random()*5|0];puff(bx+(Math.random()-.5)*9,bike.position.y+4.5+Math.random()*2,-G.s-2-Math.random()*7,(Math.random()-.5)*2,-1,-G.v*.9,.13,1,2.2,c,-1.6)}if(G.t>2.9){G.mode='result';ui.show()}}
  if(MAPS[G.map].rain){G.bolt-=dt;if(G.bolt<0){G.bolt=6+Math.random()*9;if(!calm)G.fl=1;setTimeout(()=>snd.sfx.thunder(),500+Math.random()*900)}}
  G.fl=Math.max(0,(G.fl||0)-dt*2.6);pipe.flash=G.fl>0?G.fl*(Math.sin(G.fl*38)>-.2?1:.25)*.8:0;
}
function race(dt,L,base){const r=G.rv,gap=r.s-G.s;let want=base+4+L.s*.75+(gap>30?-3.2:gap<-22?3.2:0);if(r.won||r.s>G.s0+L.len)want=16;
  let best=1e9,to=r.tx;for(let x=-4.4;x<=4.4;x+=.8){let c=Math.abs(x-r.x)*.25+Math.abs(x-1.5)*.05;for(const o of G.obs){const d=o.s-r.s;if(o.t==='ramp'||d<-4||d>34)continue;if(Math.abs(o.x-x)<o.hw+.7)c+=60/(Math.max(d,0)+4)}if(Math.abs(gap)<3.5&&Math.abs(x-G.x)<1.2)c+=6;if(c<best){best=c;to=x}}
  for(const o of G.obs)if(o.t!=='ramp'&&Math.abs(o.s-r.s)<o.hl+.7&&Math.abs(o.x-r.x)<o.hw+.2)want=Math.min(want,9);
  r.tx=to;r.v=lerp(r.v,want,1-Math.exp(-dt*1.1));r.s+=r.v*dt;const ox=r.x;r.x=lerp(r.x,r.tx,1-Math.exp(-dt*3.4));const vx=(r.x-ox)/dt;r.ln=lerp(r.ln,clamp(-vx*.07-(roadDX(r.s+8)-roadDX(r.s-8))*.7,-.5,.5),1-Math.exp(-dt*8));
  rival.position.set(roadX(r.s)+r.x,roadY(r.s)+.02,-r.s);rival.rotation.set(Math.atan((roadY(r.s+1)-roadY(r.s-1))/2),-Math.atan(roadDX(r.s)),r.ln,'YXZ');rival.visible=Math.abs(gap)<320}

const look=new THREE.Vector3(),cp=new THREE.Vector3();
function pose(dt){
  const s=G.s,h=Math.atan(roadDX(s)),x=roadX(s)+G.x,m=G.mode;
  const sl=Math.atan((roadY(s+1)-roadY(s-1))/2),ln=clamp(-G.vx*.062-(roadDX(s+8)-roadDX(s-8))*.7*clamp(G.v/14),-.6,.6);G.ln=lerp(G.ln||0,ln,1-Math.exp(-dt*9));
  if(m==='dying')G.fall=Math.min(1,G.fall+dt*2.6);else G.fall=0;
  G.wh=lerp(G.wh||0,G.bOn&&G.y<.05?.2:G.y>.05?clamp(G.vy*.05,-.22,.3):m==='finish'&&G.win&&G.t<1.6?.42:0,1-Math.exp(-dt*6)); // wheelie, flight, victory
  const bob=G.v>4&&G.y<.05?Math.sin(G.s*1.9)*.006+Math.sin(G.s*.63)*.012:0,y=roadY(s)+.02+G.y+bob+Math.sin(G.wh)*.72*(G.wh>0?1:0)-G.fall*.05;
  bike.position.set(x,y+G.fall*.12,-s);bike.rotation.set(sl+G.wh,-h-clamp(G.vx*.02,-.2,.2)+G.fall*(G.fallD||1)*1.1,G.ln+G.fall*(G.fallD||1)*-1.38,'YXZ');
  bike.visible=!(G.inv>0&&m==='play'&&Math.sin(G.time*26)>.25);
  shield.visible=G.pw.shield>0&&m!=='dying';if(shield.visible){shield.position.set(x,y+1,-s);shield.material.uniforms.uA.value=G.pw.shield<3?.5+.5*Math.sin(G.time*14):1}
  if(rival&&(m==='intro'||m==='count')&&G.rv){const r=G.rv;rival.position.set(roadX(r.s)+r.x,roadY(r.s)+.02,-r.s);rival.rotation.set(sl,-h,0,'YXZ')}
  const port=cam.aspect<.9,back=port?6.4:5.6,q=s-back,ch=port?2.75:2.35;
  cp.set(roadX(q)+G.x*.82,roadY(q)+ch+G.y*.55,-q);const lk=s+15;look.set(roadX(lk)+G.x*.6,roadY(lk)+(port?1.7:1.5)+G.y*.3,-lk);
  let cut=camInit,fv=(port?66:52)+clamp((G.v-20)*.34,0,8)+(G.bOn?9:0),free=false;const by=roadY(s);
  const orbit=(a,r,hh,lh,f)=>{cam.position.set(x+Math.sin(a+h)*r,by+hh+G.y*.5,-s+Math.cos(a+h)*r);look.set(x,by+lh+G.y*.6,-s);fv=f;free=true};
  if(m==='home'&&G.sheet==='garage')orbit(G.time*.45+2.6,port?5.4:4.4,1.5,port?.2:.85,port?50:42);
  else if(m==='home'){const k=Math.floor(G.time/7)%4,u=(G.time%7)/7;if(k!==G.cam){G.cam=k;cut=true}
    if(k===0)orbit(.35+u*.3,port?7.5:6.5,2.1,port?1.6:1.2,port?60:50);else if(k===1)orbit(2.5-u*.35,port?6:5,.75+u*.4,port?1.3:1,port?52:44);else if(k===2){orbit(-.9+u*.5,port?17:14,8-u*2.5,2.5,port?56:46)}else orbit(-1.75-u*.35,port?6:5.2,1.2,port?1.4:1.05,port?54:44)}
  else if(m==='finish'||m==='result'&&G.win){const u=G.t;orbit(.15+Math.min(u,9)*.62,port?6.4:5.4,2.3-Math.min(u,2)*.45,port?.9:1,port?58:48);cut=cut||G.fc!==1;G.fc=1}
  else if(m==='intro'&&!calm){const e=smooth(0,3.3,G.t),a=(1-e)*2.9;orbit(a,lerp(3.6,back,e),lerp(.9,ch,e),1.1,lerp(46,fv,e));const l2=look.clone();look.set(roadX(lk)+G.x*.6,roadY(lk)+(port?1.7:1.5),-lk).lerp(l2,1-smooth(.55,1,e))}
  if(!/finish|result/.test(m))G.fc=0;
  if(!free){if(cut)cam.position.copy(cp);cam.position.x=lerp(cam.position.x,cp.x,1-Math.exp(-dt*14));cam.position.y=lerp(cam.position.y,cp.y,1-Math.exp(-dt*12));cam.position.z=cp.z}
  if(G.shake>0&&!calm){const k=G.shake*.28;look.x+=Math.sin(G.time*71)*k*4;cam.position.y+=Math.sin(G.time*93)*k*.5}
  cam.up.set(free?0:Math.sin(-G.ln*.18),1,0);cam.lookAt(look);cam.fov=cut||free?fv:lerp(cam.fov,fv,1-Math.exp(-dt*4));cam.updateProjectionMatrix();G.cut=cut;
  lamp.position.set(x,y+1.15,-s-.9);lamp.target.position.set(roadX(s+16)+G.x,roadY(s+16)+.2,-s-16);lamp.target.updateMatrixWorld();
  sun.target.position.set(x,by,-s-16);sun.target.updateMatrixWorld();camInit=false;wu.uCam.value.copy(cam.position);wu.uV.value.set(0,0,-G.v);
  const a=pg.attributes.position.array,k=pg.attributes.k.array;for(let i=0;i<NP;i++){const p=pp[i];if(p.l>0){p.l-=dt;p.v.y+=p.g*dt;p.p.addScaledVector(p.v,dt);if(!p.g)p.v.multiplyScalar(1-dt*1.2)}const t=1-p.l/p.m;p.p.toArray(a,i*3);k[i*2]=p.g||p.s<.1?p.s:p.s*(1+t*2.6);k[i*2+1]=p.l>0?p.g?p.a:p.a*Math.sin(Math.min(1,t*1.05)*Math.PI)**.7:0}
  pg.attributes.position.needsUpdate=pg.attributes.k.needsUpdate=true}

const F=ONE.slice();let last=0;
function frame(t){
  requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;let dt=clamp(raw,.001,.05);const still=G.mode==='pause';
  if(G.mode==='finish'&&G.t<1.1)dt*=.45; // slow motion over the line
  if(!still){U.uTime.value+=dt;step(dt);world.update(G.s,roadX(G.s));pose(dt)}
  G.shake=Math.max(0,G.shake-dt*2);pipe.hurt=Math.max(0,pipe.hurt-dt*1.2);
  const fast=clamp((G.v-34)/26);pipe.speed=calm||!/play|finish/.test(G.mode)?0:lerp(pipe.speed||0,G.bOn?1:fast*.35,1-Math.exp(-dt*6));
  pipe.blur=G.cut?0:clamp(.019/dt,.35,1.5)*(calm?.2:G.mode==='home'?.3:G.bOn?.9:.5);
  const m=MAPS[G.map],lite=lv>=4;F[3]=lite?0:1;F[9]=lite?0:1;F[10]=lite?0:1;F[6]=m.dry?0:1;
  pipe.draw(F);if(!still)pipe.commit();
  const on=/play|count|finish|intro/.test(G.mode);snd.engine(G.v,G.bOn,on,G.y>.05,rain.visible&&(on||G.heard&&G.mode==='home'));snd.music();
  if(/play|dying/.test(G.mode))hudFrame();
  // trade resolution for frame rate, and take it back when the phone copes again
  if(skip>0)skip--;else if(gfx.m===0&&raw<.25&&!still){acc+=raw;cnt++;if(cnt>=60){const a=acc/cnt;acc=cnt=0;
    if(a>.0255&&lv<Q.length-1){bar=lv+1;good=0;lv++;setRes()}else if(a<.0188&&lv>bar&&++good>=3){good=0;lv--;setRes()}else if(a>=.0188)good=0}}}
export function snapshot(){pipe.draw(F);return cv} // must be read in the same task
function boot(){size();home();last=performance.now();pose(.016);pipe.draw(F);pipe.commit();document.body.classList.add('ready');requestAnimationFrame(frame)}
const ff=document.fonts?.load?Promise.race([Promise.all([document.fonts.load('800 40px "Baloo 2"'),document.fonts.load('400 40px Shrikhand')]),new Promise(r=>setTimeout(r,1800))]):Promise.resolve();
window.appPause=()=>{pause();snd.engine(0,0,0)};
ff.catch(()=>{}).then(()=>{try{ui.init();boot()}catch(e){console.error(e);$('load').textContent='Is phone ya browser mein 3D (WebGL2) nahi chal raha. / 3D (WebGL2) is not available here.'}});
export const sim={step,pose,world,pipe,cam};
