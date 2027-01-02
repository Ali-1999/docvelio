// Everything modelled by hand from primitives: bike + rider, painted trucks, cars, rocks, trees, bunting, pickups.
import * as THREE from 'three';
import {mat,build,merge,limb,canvasTex,rock,rng,noise} from './kit.js';
const FC0=[0xe3173e,0xffb300,0x0aa39a,0xf7f3e6,0xf0418a];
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
const poplar=merge([{g:cyl(.1,.17,2,7),c:0x5a4532,p:[0,1,0]},...[[0,3.1,.95,1.7],[.12,4.9,.8,1.8],[-.05,6.7,.5,1.7]].map(([x,y,r,h],i)=>({g:lump(LOD,i*9+1,.34),p:[x,y,0],s:[r,h,r]}))]);
const pine=merge([{g:cyl(.14,.24,1.6,7),c:0x4a382a,p:[0,.8,0]},...[[1.9,2.3,1.75],[3.4,2.1,1.4],[4.8,1.9,1.0],[6.1,1.6,.62]].map(([y,h,r],i)=>({g:new THREE.ConeGeometry(r,h,LOD>1?14:9,2),p:[0,y+.2,0],r:[0,i,0]}))]);
const palm=merge([...[0,1,2,3,4].map(i=>({g:cyl(.15-.012*i,.2-.014*i,1.25,8),c:i%2?0x7a5a3a:0x8a6844,p:[.05*i*i*.5,.6+i*1.15,0],r:[0,0,-.05*i]})),...Array.from({length:9},(_,i)=>{const a=i*.698,g=new THREE.ConeGeometry(.42,2.9,4,3);g.scale(1,1,.16);g.translate(0,1.45,0);const p=g.attributes.position;for(let k=0;k<p.count;k++){const t=p.getY(k)/2.9;p.setZ(k,p.getZ(k)-t*t*1.5)}g.computeVertexNormals();
  return{g,p:[.42,5.85,0],q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,a,0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.15,Math.PI,0)))}})]);
export const treeGeos=[poplar,pine,palm];
export const houseGeo=merge([{g:box(5,2.9,4.2),c:0xb08a62,p:[0,1.45,0]},{g:box(5.4,.24,4.6),c:0x6e5138,p:[0,3,0]},{g:box(3.1,2,3.2),c:0xc39b70,p:[-.7,4,.2]},{g:box(3.5,.2,3.6),c:0x6e5138,p:[-.7,5.05,.2]},
  {g:box(1,1.9,.12),c:0x0e6a72,p:[.9,.98,2.1]},{g:box(1.25,2.15,.06),c:0xf2e6cc,p:[.9,1.07,2.09]},...[[-1.3,1.6,2.1,1.1],[-.7,4,1.8,1]].map(([x,y,z,w])=>({g:box(w+.28,1.2,.08),c:0xf2e6cc,p:[x,y,z]})),
  {g:box(2.6,.1,1.7),c:0xb3122f,p:[1.2,2.5,2.9],r:[.16,0,0]},...[.05,2.35].map(x=>({g:cyl(.05,.05,2.3,6),c:0x5a4532,p:[x,1.15,3.6]})),...[0,1,2,3,4].map(i=>({g:box(.3,.24,.3),c:FC0[i%5],p:[-2.2+i*.95,3.25,2.05]}))]);
export const houseMat=mat({rough:.9,sink:true,snow:.85});
export const glowGeo=merge([[-1.3,1.6,2.15],[-.7,4,1.85]].map(([x,y,z])=>({g:box(1,.9,.06),p:[x,y,z]})));
export const glowMat=mat({color:0x6b5236,glow:0xffb45a,gi:.25,sink:true});
export const poleMat=mat({rough:.5,metal:.5,sink:true});
export const lampGeo=merge([{g:cyl(.05,.08,5.2,8),c:0x2f3438,p:[0,2.6,0]},{g:cyl(.035,.035,1.5,6),c:0x2f3438,p:[.7,5.15,0],r:[0,0,1.45]},{g:cyl(.1,.24,.2,12),c:0x2f3438,p:[1.4,5.14,0]}]);
export const bulbGeo=merge([{g:sph(.14,10,8),c:0xffffff,p:[1.4,5.0,0]}]);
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
// bags: side boxes, rolls: bedding, high: raised front mudguard, fair: sport fairing
export const BIKES=[
 {n:'Lal Toofan',cost:0,c:0xb3122f,c2:0xf2a81d,j:0x0e5a63,y:0xf2a81d,r2:0xa51d45,h:0xf5f1e6,h1:0xd3143a,sc:0xe8245a,bags:1,rolls:1,sp:1,st:1,bo:1},
 {n:'Neeli Cafe Racer',cost:250,c:0x124a9c,c2:0xf3efe4,j:0x3a2418,y:0xd9cdb4,r2:0x3a2418,h:0xe9e2d0,h1:0x124a9c,sc:0xf3efe4,bags:0,rolls:0,sp:1.05,st:1.3,bo:1},
 {n:'Khaki Scrambler',cost:600,c:0x56653a,c2:0xe8722a,j:0x8a5a2c,y:0x6b6f4a,r2:0xe8722a,h:0x2b2f28,h1:0xe8722a,sc:0xe8722a,bags:0,rolls:1,high:1,sp:1.06,st:1.1,bo:1.5},
 {n:'Sunehri Dulhan',cost:1200,c:0xd99a1c,c2:0xd3143a,j:0x7d0d3a,y:0xd3143a,r2:0x0aa39a,h:0xf2b632,h1:0xd3143a,sc:0x0aa39a,bags:1,rolls:1,art:1,sp:1.1,st:1.15,bo:1.25},
 {n:'Kaala Shaheen',cost:2200,c:0x15171c,c2:0xd3143a,j:0x1c1f26,y:0xd3143a,r2:0x1c1f26,h:0x15171c,h1:0xd3143a,sc:0xd3143a,bags:0,rolls:0,fair:1,sp:1.18,st:1.35,bo:1.35}];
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
  if(o.fair){a('paint',sph(.27),o.c,[0,1.08,-.62],[.25,0,0],[1,1.05,1.35]);a('paint',sph(.272),o.c2,[0,1.08,-.62],[.25,0,0],[.25,1.06,1.37]);a('helmet',sph(.2),0x10202a,[0,1.3,-.6],[.5,0,0],[1,.9,1.1]);a('paint',sph(.3),o.c,[0,.66,-.35],[0,0,0],[.85,.9,1.35]);a('paint',sph(.15),o.c2,[0,1.1,.95],[.5,0,0],[.9,.4,1.6])}
  if(o.art)for(const x of[-1,1]){a('art',new THREE.PlaneGeometry(.3,.2),0,[x*.2,1.0,-.2],[0,x*H,0]);for(let i=0;i<7;i++)a('cloth',sph(.03,8,6),FC[i%7],[x*(.14+i*.035),1.2+Math.sin(i*.9)*.02,-.52])}
  a('cloth',new THREE.CapsuleGeometry(.2,.34,8,20),J,[0,1.32,.13],[-.2,0,0],[1.12,1,.84]);a('cloth',sph(.2),J,[0,1.56,.06],[0,0,0],[1.5,.66,.85]);
  a('cloth',box(.34,.05,.02),o.c2,[0,1.47,.265],[-.2,0,0]);a('cloth',cyl(.085,.1,.14),0xd3143a,[0,1.67,.0]);
  a('helmet',sph(.168,32,24),o.h,[0,1.85,-.03],[0,0,0],[1,1.07,1.12]);for(const[r,w,c]of[[.1715,.95,o.h1],[.1735,.4,o.c2]])a('helmet',new THREE.SphereGeometry(r,12,28,H-w/2,w,0,2.3),c,[0,1.85,-.03],[0,0,0],[1,1.07,1.12]);
  a('helmet',sph(.15),0x101318,[0,1.85,-.085],[0,0,0],[1.02,.6,1.05]);
  const G=build(P,S),sc=new THREE.PlaneGeometry(.17,.85,1,10);sc.rotateX(-H);sc.translate(0,0,.42);
  {const p=sc.attributes.position,u=sc.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*2+.5,p.getZ(i)/.85)}
  const s=new THREE.Mesh(sc,mat({color:o.sc,vc:false,rough:.9,double:true,cloth:true,bike:true,wave:2}));s.position.set(.05,1.68,.06);s.rotation.x=.12;s.castShadow=true;G.add(s);
  return G}

/* ---------- gates, ramps, power-ups ---------- */
export function arch(fin){
  const tex=canvasTex(1024,192,(g,w,h)=>{g.fillStyle=fin?'#111318':'#b3122f';g.fillRect(0,0,w,h);if(fin){for(let y=0;y<2;y++)for(let i=0;i<32;i++)for(const o of[0,h-48])if((i+y)%2){g.fillStyle='#f5f1e6';g.fillRect(i*32,o+y*24,32,24)}}else{g.fillStyle='#ffc21a';g.fillRect(0,0,w,14);g.fillRect(0,h-14,w,14);for(let i=0;i<20;i++){g.fillStyle=['#ffc21a','#17a398','#f4f1de'][i%3];g.beginPath();g.moveTo(i*51.2,14);g.lineTo(i*51.2+51.2,14);g.lineTo(i*51.2+25.6,38);g.fill()}}
    g.fillStyle=fin?'#ffc21a':'#fff3d6';g.font='400 86px Shrikhand,"Baloo 2",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(fin?'FINISH':'THE LAST RIDE',w/2,h/2+6)});
  const P=[];for(const x of[-6.6,6.6]){P.push({m:'p',g:box(.7,7,.7),c:fin?0x17181c:0xb3122f,p:[x,3.5,0]},{m:'p',g:box(1.1,.5,1.1),c:0xffc21a,p:[x,.25,0]},{m:'p',g:box(.9,.3,.9),c:0xffc21a,p:[x,7.1,0]});for(let i=0;i<5;i++)P.push({m:'p',g:box(.74,.32,.74),c:i%2?0xf5f1e6:fin?0xf5f1e6:0x0aa39a,p:[x,1.5+i*1.1,0]})}
  P.push({m:'t',g:new THREE.PlaneGeometry(13.2,2.3),p:[0,6.2,.3]},{m:'p',g:box(13.2,2.3,.4),c:0x222226,p:[0,6.2,.05]});
  const sign=mat({map:tex,vc:false,rough:.5,glow:0xffffff,gi:.55});sign.emissiveMap=tex;return build(P,{p:mat({rough:.45,metal:.1}),t:sign})}
const rampM=mat({rough:.6});
export function ramp(){const s=new THREE.Shape();s.moveTo(-2.3,0);s.lineTo(2.3,0);s.lineTo(2.3,1.15);s.quadraticCurveTo(.6,.25,-2.3,0);
  const g=new THREE.ExtrudeGeometry(s,{depth:2.5,bevelEnabled:false});g.translate(0,0,-1.25);const P=[{m:'r',g,c:0xe8a11c,r:[0,H,0]}];
  for(let i=0;i<4;i++){const z=1.2-i*.95,y=[.17,.34,.58,.93][i];for(const q of[-1,1])P.push({m:'r',g:box(1.0,.05,.3),c:0xb3122f,p:[q*.36,y+.05,z],r:[.16+i*.09,q*.5,0]})}
  const o=build(P,{r:rampM});o.userData={hw:1.25,hl:2.3};return o}
function icon(c,draw){const t=canvasTex(160,160,(g)=>{g.fillStyle='#fff3d6';g.beginPath();g.arc(80,80,76,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(80,80,64,0,7);g.fill();g.fillStyle=g.strokeStyle='#fff';g.lineJoin=g.lineCap='round';draw(g)});
  const o=new THREE.Group(),s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));s.scale.setScalar(1.5);s.position.y=1.25;const r=build([{m:'g',g:tor(.75,.05,8,32),c:0xffd060}],{g:cupSet0});r.rotation.x=H;r.position.y=.12;o.add(s,r);o.userData.s=s;return o}
const cupSet0=mat({rough:.3,metal:.6,glow:0xffa41c,gi:.8});
export const powers={shield:()=>icon('#1f6fd6',g=>{g.beginPath();g.moveTo(80,32);g.quadraticCurveTo(100,46,118,46);g.quadraticCurveTo(118,104,80,128);g.quadraticCurveTo(42,104,42,46);g.quadraticCurveTo(60,46,80,32);g.fill()}),
 magnet:()=>icon('#d3143a',g=>{g.lineWidth=22;g.lineCap='butt';g.beginPath();g.moveTo(54,44);g.lineTo(54,82);g.arc(80,82,26,Math.PI,0,true);g.lineTo(106,44);g.stroke();g.fillStyle='#17181b';g.fillRect(42,40,24,15);g.fillRect(94,40,24,15)}),
 nitro:()=>icon('#ff7a1a',g=>{g.beginPath();g.moveTo(92,28);g.lineTo(50,90);g.lineTo(76,90);g.lineTo(66,132);g.lineTo(112,68);g.lineTo(84,68);g.fill()})};
export function bubble(){const m=new THREE.Mesh(new THREE.SphereGeometry(1.35,28,18),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uA:{value:1}},vertexShader:'varying float r;void main(){vec4 p=modelViewMatrix*vec4(position,1.);r=1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying float r;uniform float uA;void main(){gl_FragColor=vec4(vec3(.25,.65,1.4)*(pow(r,2.5)*1.1+.05)*uA,1.);}'}));m.scale.set(.8,1,1.15);return m}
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
