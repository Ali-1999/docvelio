// Everything modelled by hand from primitives: bike + rider, painted trucks, cars, rocks, trees, bunting, pickups.
import * as THREE from 'three';
import {mat,build,merge,limb,canvasTex,rock,rng,noise} from './kit.js';
const box=(x,y,z)=>new THREE.BoxGeometry(x,y,z),cyl=(a,b,h,n=18)=>new THREE.CylinderGeometry(a,b,h,n),sph=(r,a=24,b=16)=>new THREE.SphereGeometry(r,a,b),tor=(R,r,a=10,b=28,c)=>new THREE.TorusGeometry(R,r,a,b,c);
const H=Math.PI/2,LOD=matchMedia('(pointer:coarse)').matches?1:2;

/* ---------- truck art ---------- */
function flower(g,x,y,r,a,b){for(const[k,c,n]of[[1,a,12],[.68,b,8],[.4,'#fff3d0',6]]){g.fillStyle=c;for(let i=0;i<n;i++){const t=i/n*6.283;g.beginPath();g.ellipse(x+Math.cos(t)*r*k*.55,y+Math.sin(t)*r*k*.55,r*k*.45,r*k*.2,t,0,7);g.fill()}}g.fillStyle='#d3143a';g.beginPath();g.arc(x,y,r*.16,0,7);g.fill()}
function teeth(g,x,y,w,h,n,c,d){for(let i=0;i<n;i++){g.fillStyle=c[i%c.length];g.beginPath();g.moveTo(x+i*w/n,y);g.lineTo(x+(i+1)*w/n,y);g.lineTo(x+(i+.5)*w/n,y+h*d);g.fill()}}
export function truckArt(g,w,h,base,text){
  const C=['#ffc21a','#17a398','#f4f1de','#e63973','#ff7a1a'];
  g.fillStyle=base;g.fillRect(0,0,w,h);
  g.fillStyle='#ffc21a';g.fillRect(0,0,w,h*.035);g.fillRect(0,h*.965,w,h*.035);
  teeth(g,0,h*.035,w,h*.06,14,C,1);teeth(g,0,h*.84,w,h*.05,14,C,-1);
  const px=w*.16,py=h*.27,pw=w*.68,ph=h*.42;
  for(let i=0;i<3;i++){g.fillStyle=['#ffc21a','#0c6e73','#f4f1de'][i];const k=(3-i)*w*.014;g.fillRect(px-k,py-k,pw+2*k,ph+2*k)}
  const s=g.createLinearGradient(0,py,0,py+ph);s.addColorStop(0,'#1b5e9e');s.addColorStop(.5,'#ff9d5c');s.addColorStop(.62,'#ffe29a');g.fillStyle=s;g.fillRect(px,py,pw,ph);
  g.save();g.beginPath();g.rect(px,py,pw,ph);g.clip();
  g.fillStyle='#fff6d8';g.beginPath();g.arc(px+pw*.5,py+ph*.52,w*.06,0,7);g.fill();
  for(const[x,t,c]of[[.1,.3,'#5b3d7a'],[.38,.2,'#7b4a86'],[.68,.26,'#5b3d7a'],[.93,.34,'#47306b']]){g.fillStyle=c;g.beginPath();g.moveTo(px+pw*(x-.24),py+ph*.66);g.lineTo(px+pw*x,py+ph*t);g.lineTo(px+pw*(x+.24),py+ph*.66);g.fill();
    g.fillStyle='#fff';g.beginPath();g.moveTo(px+pw*(x-.05),py+ph*(t+.1));g.lineTo(px+pw*x,py+ph*t);g.lineTo(px+pw*(x+.05),py+ph*(t+.1));g.fill()}
  g.fillStyle='#14a5ad';g.fillRect(px,py+ph*.66,pw,ph);g.fillStyle='#ffd98a';for(let i=0;i<6;i++)g.fillRect(px+pw*(.5-.02*(i+1)),py+ph*(.7+i*.05),pw*.04*(i+1),ph*.014);
  g.restore();
  for(const[x,y,r]of[[.08,.17,.075],[.92,.17,.075],[.5,.17,.085],[.29,.17,.05],[.71,.17,.05],[.08,.76,.07],[.92,.76,.07],[.07,.48,.05],[.93,.48,.05]])flower(g,w*x,h*y,w*r,'#ff7a1a','#e63973');
  g.fillStyle='#12121c';g.fillRect(w*.14,h*.73,w*.72,h*.075);g.fillStyle='#ffd23f';g.font=`800 ${h*.055}px "Baloo 2",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h*.772,w*.68);
  for(let i=0;i<9;i++){g.fillStyle=C[i%5];g.beginPath();g.arc(w*(.1+i*.1),h*.925,w*.026,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(w*(.1+i*.1),h*.925,w*.011,0,7);g.fill()}}
const artB=[['#b3122f','PHIR MILENGE'],['#0c5f78','DEKH MAGAR PYAR SE'],['#1c7a3e','PAHARON KA SHEHZADA']].map(([c,t])=>canvasTex(512,512,(g,w,h)=>truckArt(g,w,h,c,t)));
const artS=canvasTex(1024,512,(g,w,h)=>{for(let i=0;i<2;i++){g.save();g.translate(i*w/2,0);truckArt(g,w/2,h,i?'#0c5f78':'#b3122f',i?'KARAKORAM':'EXPRESS');g.restore()}});

const truckSet=i=>({paint:mat({rough:.35,metal:.1}),dark:mat({rough:.85}),chrome:mat({rough:.22,metal:.95}),glow:mat({glow:0xff2a14,gi:1.6,color:0x551111}),lamp:mat({glow:0xfff0c8,gi:2.4}),
  back:mat({map:artB[i],rough:.4,metal:.15,vc:false}),side:mat({map:artS,rough:.45,metal:.1,vc:false})});
const sets=[0,1,2].map(truckSet);
export function truck(i){
  const red=[0xb3122f,0x0c5f78,0x1c7a3e][i],P=[];
  const a=(m,g,c,p,r,s)=>P.push({m,g,c,p,r,s});
  a('dark',box(2.2,.35,7.6),0x1d1a1a,[0,.75,0]);
  a('paint',box(2.44,2.5,5.2),red,[0,2.2,1.1]);
  a('back',new THREE.PlaneGeometry(2.44,2.5),0,[0,2.2,3.71]);
  a('side',new THREE.PlaneGeometry(5.2,2.5),0,[1.23,2.2,1.1],[0,H,0]);a('side',new THREE.PlaneGeometry(5.2,2.5),0,[-1.23,2.2,1.1],[0,-H,0]);
  for(const x of[-1.2,1.2])for(const z of[-1.48,3.68])a('chrome',cyl(.05,.05,2.6,8),0xffffff,[x,2.2,z]);
  a('chrome',box(2.56,.08,5.3),0xffe9b0,[0,3.48,1.1]);
  a('paint',box(2.3,1.5,1.7),0xffb81c,[0,1.75,-2.6]);a('dark',box(2.02,.62,.06),0x10202a,[0,2.05,-3.47]);
  // crown over the cabin
  a('paint',box(2.5,1.0,.9),red,[0,3.05,-2.5],[.18,0,0]);a('back',new THREE.PlaneGeometry(2.4,1.5),0,[0,2.95,-3.06],[-.12,Math.PI,0]);
  for(let k=-3;k<=3;k++)a('paint',new THREE.ConeGeometry(.16,.42,6),k%2?0xffc21a:0x17a398,[k*.36,3.72+(3-Math.abs(k))*.09,-2.55]);
  a('chrome',box(2.4,.28,.22),0xffffff,[0,.95,-3.5]);a('chrome',box(2.3,.16,.14),0xffffff,[0,.72,3.8]);
  a('dark',box(1.5,.55,.05),0x25211f,[0,1.35,-3.48]);
  for(const x of[-.85,.85]){a('lamp',cyl(.16,.16,.08),0xffffff,[x,1.3,-3.5],[H,0,0]);a('glow',cyl(.13,.13,.06),0xff2a14,[x*1.15,1,3.76],[H,0,0])}
  for(const x of[-.98,.98])for(const z of[-2.5,1.5,2.6]){a('dark',cyl(.5,.5,.34,20),0x17181a,[x,.5,z],[0,0,H]);a('chrome',cyl(.24,.24,.36,10),0xf0c060,[x,.5,z],[0,0,H])}
  for(let k=-9;k<=9;k++)a('chrome',box(.035,.3,.03),0xffe09a,[k*.125,.5,3.82]);
  const g=build(P,sets[i]);g.userData={hw:1.24,hl:3.7};return g}
const carSets=[0xf3efe4,0x0f6f86,0xd8442b].map(c=>({paint:mat({color:c,rough:.18,metal:.35}),glass:mat({color:0x0d1a22,rough:.06,metal:.5,vc:false}),dark:sets[0].dark,chrome:sets[0].chrome,glow:sets[0].glow,lamp:sets[0].lamp}));
export function car(i){
  const sh=new THREE.Shape();[[-2.05,.42],[2.0,.42],[2.08,.86],[1.72,1.0],[1.05,1.5],[-.55,1.52],[-1.1,1.02],[-1.95,.9]].forEach((p,k)=>k?sh.lineTo(...p):sh.moveTo(...p));
  const bd=new THREE.ExtrudeGeometry(sh,{depth:1.5,bevelEnabled:true,bevelSize:.07,bevelThickness:.1,bevelSegments:3});bd.translate(0,0,-.75);
  const P=[{m:'paint',g:bd,r:[0,-H,0]}];const a=(m,g,c,p,r)=>P.push({m,g,c,p,r});
  a('glass',box(1.28,.5,.03),0,[0,1.28,1.47],[-.93,0,0]);a('glass',box(1.3,.52,.03),0,[0,1.28,-.86],[.84,0,0]);
  for(const x of[-.86,.86]){a('glass',box(.02,.32,1.5),0,[x,1.27,.25]);a('glow',box(.34,.13,.05),0xff2a14,[x*.72,.83,2.14]);a('lamp',box(.3,.13,.06),0xffffff,[x*.72,.76,-2.05]);
    for(const z of[-1.3,1.3]){a('dark',cyl(.33,.33,.24,20),0x141416,[x*.96,.33,z],[0,0,H]);a('chrome',cyl(.19,.19,.26,8),0xffffff,[x*.96,.33,z],[0,0,H])}}
  a('dark',box(1.5,.16,.1),0x222222,[0,.5,2.1]);a('chrome',box(.44,.13,.03),0xf5f5f0,[0,.62,2.17]);
  const g=build(P,carSets[i]);g.userData={hw:.9,hl:2.1};return g}

/* ---------- nature ---------- */
function lump(d,seed,amp){const g=new THREE.IcosahedronGeometry(1,d);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1-amp+2*amp*(noise(x*1.7+seed,y*1.7+z*2.3+seed)*.7+noise(x*4+seed,z*4+y*3)*.3);p.setXYZ(i,x*k,y*k,z*k)}
  g.computeVertexNormals();return g}
export const rockGeo=merge([{g:lump(2,3,.38)}]);
export const rockMat=mat({color:0x9a7d62,map:rock[0],nmap:rock[1],rough:.88,kind:'ground',sink:true,ns:1.3,snow:.95});
export const treeGeo=merge([{g:cyl(.1,.17,2,7),c:0x5a4532,p:[0,1,0]},...[[0,3.1,.95,1.7],[.12,4.9,.8,1.8],[-.05,6.7,.5,1.7]].map(([x,y,r,h],i)=>({g:lump(LOD,i*9+1,.34),p:[x,y,0],s:[r,h,r]}))]);
export const treeMat=mat({rough:.8,cloth:.45,sink:true,snow:.7});
export const blockGeo=merge([{g:box(.5,.34,1.7),c:0x1c1c1e,p:[0,.17,0]},{g:box(.5,.34,1.7),c:0xf2eee2,p:[0,.51,0]}]);
export const blockMat=mat({rough:.75,sink:true,snow:.9});
export function boulder(){const m=new THREE.Mesh(rockGeo,rockMat);const g=new THREE.Group();const q=new THREE.Mesh(rockGeo,rockMat);m.scale.set(1.05,.95,1);m.position.y=.5;q.scale.setScalar(.45);q.position.set(.85,.2,.9);for(const k of[m,q]){k.castShadow=k.receiveShadow=true;g.add(k)}g.userData={hw:.95,hl:.9};return g}

const FC=[0xe3173e,0xffb300,0x0aa39a,0xf7f3e6,0xf0418a,0x1f6fd6,0xff6a13];
const clothM=mat({rough:.85,double:true,cloth:true,wave:1}),poleM=mat({rough:.6,metal:.3});
export function bunting(){
  const P=[],n=30,W=7.4,y=t=>6.6-1.5*(1-(2*t-1)**2);
  for(let i=0;i<n;i++){const t=(i+.5)/n,g=new THREE.BufferGeometry(),x=(t*2-1)*W,w=.21,h=i%2?.62:.48,Y=y(t);
    const v=i%2?[-w,0,w,0,0,-h]:[-w,0,w,0,w,-h,-w,0,w,-h,-w,-h],pos=[],uv=[],nn=[];
    for(let k=0;k<v.length;k+=2){pos.push(v[k],v[k+1],0);uv.push(0,v[k+1]?1:0);nn.push(0,0,1)}
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));
    P.push({m:'c',g,c:FC[i%7],p:[x,Y,0]});
    if(i<n-1){const t2=(i+1.5)/n;P.push(limb([x,Y,0],[(t2*2-1)*W,y(t2),0],.014,0x2b2320,'p'))}}
  for(const s of[-1,1])P.push({m:'p',g:cyl(.06,.09,8,8),c:0x6b5140,p:[s*W,2.7,0]},{m:'p',g:sph(.13,10,8),c:0xffc21a,p:[s*W,6.75,0]});
  return build(P,{c:clothM,p:poleM})}

/* ---------- bike + rider (nose toward -z) ---------- */
// bags: side boxes, rolls: bedding, high: raised front mudguard, bars: handlebar height
export const BIKES=[
 {n:'Lal Toofan',d:'Safar ki purani saathi. Har cheez barabar.',need:0,c:0xb3122f,c2:0xf2a81d,j:0x0e5a63,y:0xf2a81d,r2:0xa51d45,h:0xf5f1e6,h1:0xd3143a,sc:0xe8245a,bags:1,rolls:1,sp:1,st:1,bo:1},
 {n:'Neeli Cafe Racer',d:'Halki aur tez. Mor kaatna asaan.',need:80,c:0x124a9c,c2:0xf3efe4,j:0x3a2418,y:0xd9cdb4,r2:0x3a2418,h:0xe9e2d0,h1:0x124a9c,sc:0xf3efe4,bags:0,rolls:0,sp:1.05,st:1.35,bo:1},
 {n:'Khaki Scrambler',d:'Pathar aur mitti ki ustaad. Boost lamba chalta hai.',need:200,c:0x56653a,c2:0xe8722a,j:0x8a5a2c,y:0x6b6f4a,r2:0xe8722a,h:0x2b2f28,h1:0xe8722a,sc:0xe8722a,bags:0,rolls:1,high:1,sp:1,st:1.1,bo:1.5},
 {n:'Sunehri Dulhan',d:'Poori truck art. Sab se tez, sab se shandaar.',need:400,c:0xd99a1c,c2:0xd3143a,j:0x7d0d3a,y:0xd3143a,r2:0x0aa39a,h:0xf2b632,h1:0xd3143a,sc:0x0aa39a,bags:1,rolls:1,art:1,sp:1.12,st:1.15,bo:1.25}];
export function bike(o=BIKES[0]){
  const B={bike:true},S={paint:mat({...B,rough:.16,metal:.25}),metal:mat({...B,rough:.24,metal:.95}),rubber:mat({...B,rough:.82}),
    cloth:mat({...B,rough:.9,map:rock[0],nmap:rock[1],kind:'ground',ns:.35}),leather:mat({...B,rough:.5,nmap:rock[1],ns:.3}),
    helmet:mat({...B,rough:.1,metal:.05}),glow:mat({...B,color:0x771111,glow:0xff2413,gi:2.2}),amber:mat({...B,glow:0xff8a10,gi:1.2,color:0x663300}),
    art:mat({...B,map:artB[o.art?1:0],rough:.35,metal:.2,vc:false}),
    plate:mat({...B,vc:false,rough:.5,map:canvasTex(256,128,(g,w,h)=>{g.fillStyle='#ffce2e';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=8;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#111';g.textAlign='center';g.textBaseline='middle';g.font='800 40px "Baloo 2",sans-serif';g.fillText('KKH',w/2,40);g.font='800 62px "Baloo 2",sans-serif';g.fillText('12 X 12',w/2,88)})})};
  const P=[],a=(m,g,c,p,r,s)=>P.push({m,g,c,p,r,s}),J=o.j,Y=o.y,K=0x17181b;
  for(const z of[.72,-.78]){a('rubber',tor(.3,.1,12,32),0x131315,[0,.4,z],[0,H,0]);a('metal',cyl(.11,.11,.2),0xbbbbbb,[0,.4,z],[0,0,H]);a('metal',tor(.22,.018,6,24),0xdddddd,[0,.4,z],[0,H,0]);
    for(let i=0;i<6;i++)a('metal',cyl(.008,.008,.42,5),0xdddddd,[0,.4,z],[i*.524,0,0])}
  a('paint',tor(.44,.065,8,16,1.5).rotateZ(.95),o.c,[0,.4,.72],[0,-H,0],[1,1,1.5]);
  a('metal',box(.34,.34,.42),0x8c8f94,[0,.52,-.02]);for(let i=0;i<5;i++)a('metal',box(.4,.025,.34),0xc9ccd0,[0,.6+i*.055,-.1]);
  a('paint',sph(.2),o.c,[0,.99,-.2],[.12,0,0],[1,.86,1.7]);a('paint',sph(.202),o.c2,[0,.99,-.2],[.12,0,0],[.22,.88,1.72]);
  a('leather',box(.3,.1,.74),0x2a1a12,[0,.9,.36]);a('paint',box(.24,.13,.44),o.c,[0,.86,.84]);
  a('glow',cyl(.075,.075,.06,20),0xffffff,[0,.87,1.07],[H,0,0]);a('metal',tor(.08,.013),0xffffff,[0,.87,1.09]);
  for(const x of[-1,1]){
    a('amber',sph(.045,10,8),0xffffff,[x*.21,.87,1.0]);
    a('metal',limb([0,0,0],[0,.5,0],.028).g,0xe5b94a,[x*.13,.63,.7],[-.25,0,0]);
    if(o.bags){a('metal',box(.3,.4,.5),0x6d7278,[x*.45,.68,.55]);a('metal',box(.32,.03,.52),0xd9dde0,[x*.45,.885,.55]);a('art',new THREE.PlaneGeometry(.27,.36),0,[x*.45,.68,.803]);a('art',new THREE.PlaneGeometry(.46,.36),0,[x*.603,.68,.55],[0,x*H,0])}
    a('metal',cyl(.014,.014,.26,6),0x999999,[x*.44,1.27,-.47],[0,0,-x*.3]);a('metal',sph(.085,16,10),0xffffff,[x*.49,1.4,-.47],[0,0,0],[1.15,.8,.35]);
    a('rubber',cyl(.03,.03,.16,10),K,[x*.4,1.15,-.48],[0,0,H]);a('metal',cyl(.03,.03,.75,8),0xbfc3c8,[x*.09,.78,-.68],[.28,0,0]);
    // rider limbs
    P.push(limb([x*.25,1.58,.0],[x*.46,1.33,-.14],.082,J,'cloth'),limb([x*.46,1.33,-.14],[x*.4,1.17,-.44],.066,J,'cloth'));a('leather',sph(.066,12,10),K,[x*.4,1.16,-.48],[0,0,0],[1.2,.8,1]);
    P.push(limb([x*.13,1.0,.22],[x*.3,.87,-.22],.11,0x3a3f4a,'cloth'),limb([x*.3,.87,-.22],[x*.27,.5,.1],.082,0x3a3f4a,'cloth'),limb([x*.27,.42,.16],[x*.27,.39,-.08],.07,0x2b1a10,'leather'));
    a('cloth',new THREE.CapsuleGeometry(.05,.05,4,8),o.c2,[x*.34,1.475,-.065],[0,0,x*.75],[1.75,.4,1.75])}
  a('metal',cyl(.018,.018,.86,8),0xbfc3c8,[0,1.14,-.5],[0,0,H]);a('metal',sph(.13),0xd0d3d6,[0,.98,-.78]);
  a('metal',cyl(.055,.045,.8,16),0xe0e2e5,[.27,.4,.62],[1.45,0,0]);a('rubber',cyl(.04,.04,.02,14),0x050505,[.27,.449,1.02],[1.45,0,0]);
  a('plate',new THREE.PlaneGeometry(.34,.17),0,[0,.69,1.155],[-.1,0,0]);a('rubber',box(.3,.2,.02),K,[0,.7,1.14],[-.1,0,0]);
  if(o.rolls){a('cloth',new THREE.CapsuleGeometry(.125,.62,6,18),Y,[0,1.08,.7],[0,0,H]);a('cloth',new THREE.CapsuleGeometry(.1,.5,6,18),o.r2,[0,1.28,.66],[0,0,H]);
  for(const x of[-.2,.2]){a('leather',tor(.132,.014,6,20),0x2b1a10,[x,1.08,.7],[0,H,0]);a('leather',tor(.107,.014,6,20),0x2b1a10,[x,1.28,.66],[0,H,0])}}
  else a('paint',sph(.17),o.c,[0,.99,.72],[.1,0,0],[1,.62,1.7]);
  a('paint',tor(o.high?.52:.43,.05,8,14,1.5).rotateZ(.75),o.high?o.c2:o.c,[0,.4,-.78],[0,-H,0],[1,1,1.5]);
  if(o.art)for(const x of[-1,1]){a('art',new THREE.PlaneGeometry(.3,.2),0,[x*.2,1.0,-.2],[0,x*H,0]);for(let i=0;i<7;i++)a('cloth',sph(.03,8,6),FC[i%7],[x*(.14+i*.035),1.2+Math.sin(i*.9)*.02,-.52])}
  a('cloth',new THREE.CapsuleGeometry(.2,.34,8,20),J,[0,1.32,.13],[-.2,0,0],[1.12,1,.84]);a('cloth',sph(.2),J,[0,1.56,.06],[0,0,0],[1.5,.66,.85]);
  a('cloth',box(.34,.05,.02),o.c2,[0,1.47,.265],[-.2,0,0]);a('cloth',cyl(.085,.1,.14),0xd3143a,[0,1.67,.0]);
  a('helmet',sph(.168,32,24),o.h,[0,1.85,-.03],[0,0,0],[1,1.07,1.12]);for(const[r,w,c]of[[.1715,.95,o.h1],[.1735,.4,o.c2]])a('helmet',new THREE.SphereGeometry(r,12,28,H-w/2,w,0,2.3),c,[0,1.85,-.03],[0,0,0],[1,1.07,1.12]);
  a('helmet',sph(.15),0x101318,[0,1.85,-.085],[0,0,0],[1.02,.6,1.05]);
  const G=build(P,S),sc=new THREE.PlaneGeometry(.17,.85,1,10);sc.rotateX(-H);sc.translate(0,0,.42);
  {const p=sc.attributes.position,u=sc.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*2+.5,p.getZ(i)/.85)}
  const s=new THREE.Mesh(sc,mat({color:o.sc,vc:false,rough:.9,double:true,cloth:true,bike:true,wave:2}));s.position.set(.05,1.68,.06);s.rotation.x=.12;s.castShadow=true;G.add(s);
  return G}

/* ---------- pickups ---------- */
const cupSet={cup:mat({rough:.12,metal:.1,glow:0xffffff,gi:.12}),tea:mat({rough:.1,glow:0xc8661a,gi:.5}),art:mat({rough:.3,metal:.6})};
export function chai(){
  const L=[[0,0],[.15,0],[.17,.03],[.27,.34],[.29,.46],[.265,.46],[.24,.34]].map(p=>new THREE.Vector2(...p));
  return build([{m:'cup',g:new THREE.LatheGeometry(L,22),c:0xfdf8ec},{m:'cup',g:tor(.11,.03,8,16),c:0xfdf8ec,p:[.33,.25,0]},{m:'cup',g:cyl(.4,.26,.05,26),c:0xfdf8ec,p:[0,-.03,0]},
    {m:'art',g:tor(.268,.018,6,24),c:0xe3173e,p:[0,.33,0],r:[H,0,0]},{m:'art',g:tor(.38,.014,6,26),c:0x0aa39a,p:[0,0,0],r:[H,0,0]},{m:'tea',g:cyl(.255,.255,.01,22),c:0xb8651f,p:[0,.41,0]}],cupSet)}
export function orb(){
  const G=new THREE.Group(),ring=build([{m:'g',g:tor(1.05,.07,12,48),c:0xffd060},...Array.from({length:12},(_,i)=>({m:'g',g:new THREE.OctahedronGeometry(.13),c:FC[i%7],p:[Math.cos(i*.5236)*1.05,Math.sin(i*.5236)*1.05,0]}))],{g:mat({rough:.15,metal:.7,glow:0xffa41c,gi:.9})});
  ring.position.y=1.5;G.add(ring);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.15,26,24,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(vec3(1.,.66,.2)*pow(1.-v.y,2.)*.32,1.);}'}));
  beam.position.y=12.5;G.add(beam);
  const cv=document.createElement('canvas');cv.width=640;cv.height=160;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));sp.scale.set(4.4,1.1,1);sp.position.y=3.35;G.add(sp);
  G.userData={ring,label(n,t){const g=cv.getContext('2d');g.clearRect(0,0,640,160);g.fillStyle='#d3143a';g.beginPath();g.roundRect(8,16,624,128,64);g.fill();g.lineWidth=8;g.strokeStyle='#ffc21a';g.stroke();
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font='800 66px "Baloo 2",sans-serif';g.fillText(n+'  '+t,320,86,560);tx.needsUpdate=true}};
  return G}
