// Shared helpers: seeded noise, procedural textures, materials whose realism can be dialled live.
import * as THREE from 'three';
// signs and trucks are painted on canvases, so the lettering must be ready first
if(document.fonts?.load)await Promise.race([Promise.all(['800 40px "Baloo 2"','400 40px Shrikhand'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,1800))]).catch(()=>{});
export const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const H=new Float32Array(65536);{const r=rng(77);for(let i=0;i<65536;i++)H[i]=r()}
const md=(a,n)=>((a%n)+n)%n;
export function noise(x,y,per=256){
  const ix=Math.floor(x),iy=Math.floor(y);let fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  const a=md(ix,per),b=md(ix+1,per),c=md(iy,per)<<8,d=md(iy+1,per)<<8;
  const p=H[a|c],q=H[b|c],r=H[a|d],s=H[b|d];
  return p+(q-p)*fx+(r-p)*fy+(p-q-r+s)*fx*fy}
export function fbm(x,y,o=4,per=256){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*noise(x,y,per);n+=a;a*=.5;x*=2;y*=2;per=Math.min(256,per*2)}return s/n}
export function ridged(x,y,o=4,per=256){let s=0,a=.5,n=0;for(let i=0;i<o;i++){const v=1-Math.abs(noise(x,y,per)*2-1);s+=a*v*v;n+=a;a*=.5;x*=2;y*=2;per=Math.min(256,per*2)}return s/n}

function texPair(N,height,color,k){
  const h=new Float32Array(N*N),c=new Uint8Array(N*N*4),n=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)h[y*N+x]=height(x/N,y/N,x,y);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const i=y*N+x,j=i*4,v=color(h[i],x/N,y/N);
    c[j]=v[0]*255;c[j+1]=v[1]*255;c[j+2]=v[2]*255;c[j+3]=255;
    const dx=(h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N])*k,dy=(h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x])*k,l=Math.hypot(dx,dy,1);
    n[j]=(-dx/l*.5+.5)*255;n[j+1]=(-dy/l*.5+.5)*255;n[j+2]=(1/l*.5+.5)*255;n[j+3]=255}
  return[c,n].map(d=>{const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;
    t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})}
const ar=rng(5);
export const asphalt=texPair(512,(u,v)=>{
  const crack=Math.abs(fbm(u*6,v*6,4,6)-.5);
  return ar()*.35+noise(u*90,v*90,90)*.35+fbm(u*8,v*8,3,8)*.3-(crack<.006?(.006-crack)*70:0)},
 (h,u,v)=>{const p=.55+.5*fbm(u*4+9,v*4,3,4),g=clamp((.1+h*.34)*p+(h>.78?.16:0),.02,.8);return[g*1.02,g,g*.97]},2.2);
export const rock=texPair(512,(u,v)=>ridged(u*5,v*5,5,5)*.7+fbm(u*20,v*20,3,20)*.3,
 (h,u,v)=>{const b=clamp(.26+h*.62,0,1),t=noise(u*6,v*24,6)*.1;return[clamp(b+t*.5),b,clamp(b-t*.5)]},5);
export const ripple=texPair(256,(u,v)=>fbm(u*8,v*8,4,8),h=>[h,h,h],7)[1];

export const U={uTex:{value:0},uTrans:{value:0},uTime:{value:0},uPz:{value:0},uSnow:{value:0},uWet:{value:0},uTint:{value:new THREE.Vector3(1,1,1)},uSunV:{value:new THREE.Vector3(0,0,-1)}};
export const mats=[];
// o.kind: '' | 'road' | 'ground' (texture multiplies colour) ; flags: cloth, bike, sink
export function mat(o){
  const m=new THREE.MeshStandardMaterial({color:o.color??0xffffff,roughness:.92,metalness:0,vertexColors:o.vc??true,map:o.map||null,normalMap:o.nmap||null,
    emissive:o.glow??0,emissiveIntensity:o.gi??1,side:o.double?THREE.DoubleSide:THREE.FrontSide});
  m.userData={r:o.rough??.8,me:o.metal??0,ns:o.ns??1};
  const key=[o.kind,o.cloth,o.bike,o.sink,o.wave,o.snow].join();
  m.customProgramCacheKey=()=>key;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U);
    let f='varying float vSn;uniform vec3 uTint;uniform float uWet,uSnow,uTex,uTrans,uTime;uniform vec3 uSunV;\n'+s.fragmentShader,v='varying float vSn;uniform float uTime,uPz;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n vSn=objectNormal.y;');
    if(o.kind==='ground')f=f.replace('#include <map_fragment>',`
      vec3 tx=texture2D(map,vMapUv).rgb*.6+texture2D(map,vMapUv*.23).rgb*.55;
      diffuseColor.rgb*=mix(vec3(1.),tx*1.55,uTex);`);
    if(o.kind==='road')f=f.replace('#include <map_fragment>',`
      vec2 mt=vMapUv*6.;vec3 tx=texture2D(map,vMapUv).rgb;
      float wear=smoothstep(.9,.1,abs(abs(mod(mt.x+1.7,3.4)-1.7)-.75));
      vec3 rc=mix(vec3(.075,.08,.092),tx*(.62-.2*wear),uTex);
      float aa=fwidth(mt.x)*.8+.005;
      float dash=smoothstep(.075+aa,.075,abs(abs(mt.x)-1.7))*step(mod(mt.y,8.),3.4);
      float edge=smoothstep(.07+aa,.07,abs(abs(mt.x)-4.95));
      float w=mix(1.,clamp(tx.r*5.5,.25,1.),uTex);
      rc=mix(rc,vec3(.86),dash*w);rc=mix(rc,vec3(.9,.58,.06),edge*w);
      rc=mix(rc,vec3(.33,.25,.17),uTex*(1.-uSnow)*smoothstep(4.9,5.9,abs(mt.x)+tx.r*.8)*.8);
      rc=mix(rc,vec3(.74,.80,.88),uSnow*smoothstep(3.6,5.3,abs(mt.x)+mix(.3,tx.r*2.6,uTex))*.92);
      diffuseColor.rgb*=rc*(1.-.5*uWet);`);
    if(o.kind==='road')f=f.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,mix(.10,.42,smoothstep(.10,.22,texture2D(map,vMapUv*.21).r)),uWet);`);
    if(o.snow)f=f.replace('#include <color_fragment>',`#include <color_fragment>
      ${o.kind==='ground'?'diffuseColor.rgb*=uTint;':''}
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.86,.94),uSnow*${(+o.snow).toFixed(2)}*smoothstep(.38,.72,vSn+(diffuseColor.r-.3)*.35));`);
    if(o.cloth)f=f.replace('#include <emissivemap_fragment>',`
      float bk=pow(max(dot(normalize(-vViewPosition),uSunV),0.),3.);
      totalEmissiveRadiance+=diffuseColor.rgb*uTrans*${(+o.cloth).toFixed(2)}*(.28+1.5*bk);`);
    if(o.bike)f=f.replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.a=0.;');
    if(o.wave)v=v.replace('#include <begin_vertex>',`#include <begin_vertex>
      ${o.wave===1?'float wv=uv.y;transformed.z+=sin(uTime*5.+position.x*2.3)*.16*wv;transformed.y+=abs(sin(uTime*5.+position.x*2.3))*.05*wv;'
      :'float wv=uv.y;transformed.x+=sin(uTime*13.-position.z*7.)*.09*wv;transformed.y+=sin(uTime*10.-position.z*6.)*.08*wv;'}`);
    if(o.sink)v=v.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      mvPosition=instanceMatrix*mvPosition;
      #endif
      mvPosition=modelMatrix*mvPosition;mvPosition.y-=smoothstep(480.,670.,uPz-mvPosition.z)*170.;
      mvPosition=viewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader=f;s.vertexShader=v};
  mats.push(m);return m}

// Merge coloured primitives into one geometry. part: {g,c,p,r,s}
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3();
export function merge(parts){
  const P=[],N=[],UV=[],C=[],col=new THREE.Color();
  for(const a of parts){
    let g=a.g.index?a.g.toNonIndexed():a.g.clone();
    const s=a.s??1;S.set(...(Array.isArray(s)?s:[s,s,s]));
    if(a.q)Q.copy(a.q);else Q.setFromEuler(E.set(...(a.r||[0,0,0])));
    g.applyMatrix4(M4.compose(V.set(...(a.p||[0,0,0])),Q,S));
    P.push(g.attributes.position.array);N.push(g.attributes.normal.array);UV.push(g.attributes.uv.array);
    const n=g.attributes.position.count,c=new Float32Array(n*3);
    if(g.attributes.color)c.set(g.attributes.color.array);else{col.set(a.c??0xffffff);for(let i=0;i<n;i++)col.toArray(c,i*3)}
    C.push(c)}
  const cat=l=>{const o=new Float32Array(l.reduce((t,x)=>t+x.length,0));let i=0;for(const x of l){o.set(x,i);i+=x.length}return o};
  const g=new THREE.BufferGeometry();
  for(const[k,l,n]of[['position',P,3],['normal',N,3],['uv',UV,2],['color',C,3]])g.setAttribute(k,new THREE.BufferAttribute(cat(l),n));
  return g}
export function build(parts,set,shadow=true){
  const by={};for(const p of parts)(by[p.m]??=[]).push(p);
  const G=new THREE.Group();
  for(const k in by){const m=new THREE.Mesh(merge(by[k]),set[k]);m.castShadow=shadow&&k!=='glow';m.receiveShadow=shadow;G.add(m)}
  return G}
const up=new THREE.Vector3(0,1,0);
export function limb(a,b,r,c,m){
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),l=d.length();
  return{g:new THREE.CapsuleGeometry(r,l,5,12),c,m,p:A.add(B).multiplyScalar(.5).toArray(),q:new THREE.Quaternion().setFromUnitVectors(up,d.normalize())}}
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
