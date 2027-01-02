// The valley: road, terrain chunks, lake with planar reflection, peaks, sky.
import * as THREE from 'three';
import {lerp,clamp,smooth,noise,fbm,ridged,rng,mat,asphalt,rock,ripple,U} from './kit.js';
import {rockGeo,rockMat,treeGeos,treeMat,blockGeo,blockMat,bunting,houseGeo,houseMat,glowGeo,glowMat,lampGeo,bulbGeo,poleMat,arch} from './models.js';
export const WL=0,L=96,N=8;
export const roadX=s=>70*Math.sin(s*.0028)+24*Math.sin(s*.0094+1);
export const roadDX=s=>.196*Math.cos(s*.0028)+.2256*Math.cos(s*.0094+1);
export const roadY=s=>9+4.5*Math.sin(s*.0041)+1.6*Math.sin(s*.0117+2);
const shore=s=>13+78*smooth(.45,.8,noise(s*.0045+7,3.3));
export function ground(u,s){
  const ry=roadY(s),a=Math.abs(u);
  if(a<6)return ry-.06-(a<5.4?.25:0);
  if(u<0){const d=a-6,k=smooth(2,75,d);
    return ry-.08+d*.07+k*(46+34*noise(s*.011,u*.01+9))+(ridged(s*.021+u*.008,u*.035,4)-.25)*Math.min(d*.5,30)+(noise(s*.25,u*.25)-.5)*Math.min(d*.2,1.6)}
  const d=a-6,S=shore(s);
  return lerp(ry-.08,-5,smooth(S*.25,S+8,d))+(fbm(s*.06,u*.06,3)-.5)*Math.min(d*.35,5)*(1-smooth(S,S+20,d)*.7)}

const rows=33,us=[-185,-150,-122,-100,-84,-71,-60,-51,-43,-36,-30,-25,-20.5,-17,-14,-11.5,-9.5,-8,-6.8,-5.9,-5.3,5.3,5.9,6.8,8,9.5,11.5,14,17,21,26,32,39,48,60,75,95,120],cols=us.length;
function grid(r,c){const ix=[];for(let j=0;j<r-1;j++)for(let i=0;i<c-1;i++){const a=j*c+i;ix.push(a,a+1,a+c,a+1,a+c+1,a+c)}return ix}
function blank(r,c){const g=new THREE.BufferGeometry();for(const[k,n]of[['position',3],['normal',3],['uv',2],['color',3]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(r*c*n).fill(1),n));g.setIndex(grid(r,c));return g}
export const groundMat=mat({map:rock[0],nmap:rock[1],rough:.95,kind:'ground',sink:true,ns:1.25,snow:1});
export const roadMat=mat({map:asphalt[0],nmap:asphalt[1],rough:.7,kind:'road',sink:true,ns:.28});

export class World{
  constructor(scene){
    this.scene=scene;this.chunks=[];
    const im=(g,m,n)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;scene.add(o);return o};
    this.nr=30;this.nt=20;this.nb=24;this.nh=3;this.nl=3;
    this.rocks=im(rockGeo,rockMat,N*this.nr);this.trees=im(treeGeos[0],treeMat,N*this.nt);this.blocks=im(blockGeo,blockMat,N*this.nb);
    this.trees.setColorAt(0,new THREE.Color());
    this.houses=im(houseGeo,houseMat,N*this.nh);this.glows=im(glowGeo,glowMat,N*this.nh);this.lamps=im(lampGeo,poleMat,N*this.nl);this.bulbs=im(bulbGeo,glowMat,N*this.nl);this.glows.castShadow=this.bulbs.castShadow=false;
    this.th={tree:0,hue:[.045,.125],sat:.9,house:.5};this.start=arch(0);this.finish=arch(1);scene.add(this.start,this.finish);this.start.visible=this.finish.visible=false;
    for(let i=0;i<N;i++){
      const t=new THREE.Mesh(blank(rows,cols),groundMat),r=new THREE.Mesh(blank(rows,15),roadMat);
      for(const m of[t,r]){m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}
      this.chunks.push({i,t,r,id:null})}
    this.gates=Array.from({length:6},()=>{const g=bunting();scene.add(g);return g});
    this.peaks();this.sky();this.lake()}
  fill(c,id){
    c.id=id;const s0=id*L;c.t.position.z=c.r.position.z=-s0;
    let p=c.t.geometry.attributes.position.array,n=c.t.geometry.attributes.normal.array,uv=c.t.geometry.attributes.uv.array,co=c.t.geometry.attributes.color.array,k=0;
    for(let j=0;j<rows;j++){const ds=j*L/(rows-1),s=s0+ds,x=roadX(s),dx=roadDX(s);
      for(let i=0;i<cols;i++,k++){const u=us[i],y=ground(u,s),e=Math.max(.5,Math.abs(u)*.03);
        const hu=(ground(u+e,s)-ground(u-e,s))/(2*e),hs=(ground(u,s+1)-ground(u,s-1))/2-hu*dx;
        p.set([x+u,y,-ds],k*3);const l=Math.hypot(hu,1,hs);n.set([-hu/l,1/l,hs/l],k*3);
        uv.set([(u+(u<0?-1:1)*y*.75)/8,ds/8],k*2);
        const st=smooth(.25,.9,1/l),v=.82+.36*noise(s*.05,u*.05),gr=u>0?smooth(1.2,4,y)*smooth(.35,.65,noise(s*.03+4,u*.04)):0;
        let r=lerp(.40,.56,st)*v,g=lerp(.285,.415,st)*v,b=lerp(.20,.265,st)*v;
        r=lerp(r,.36*v,gr*.8);g=lerp(g,.36*v,gr*.8);b=lerp(b,.11*v,gr*.8);co.set([r,g,b],k*3)}}
    const W=[-5.5,-5.1,-4.9,-4,-3,-2,-1,0,1,2,3,4,4.9,5.1,5.5];
    p=c.r.geometry.attributes.position.array;n=c.r.geometry.attributes.normal.array;uv=c.r.geometry.attributes.uv.array;k=0;
    for(let j=0;j<rows;j++){const ds=j*L/(rows-1),s=s0+ds,x=roadX(s),y=roadY(s),h=(roadY(s+1)-roadY(s-1))/2;
      for(const u of W){p.set([x+u,y+.05*(1-(u/5.5)**2)-(Math.abs(u)>5.2?.12:0),-ds],k*3);const l=Math.hypot(h,1);n.set([-u*.003,1/l,h/l],k*3);uv.set([u/6,ds/6],k*2);k++}}
    for(const m of[c.t,c.r])for(const a of Object.values(m.geometry.attributes))a.needsUpdate=true;
    // scatter
    const R=rng(id*7919+13),D=this.d??=new THREE.Object3D(),hide=()=>{D.position.set(0,-500,0);D.scale.setScalar(.001)};
    for(let q=0;q<this.nr;q++){const s=s0+R()*L,left=R()<.6,far=R(),u=left?-(7.4+far*far*60):8+far*far*50,y=ground(u,s);
      if(y<-.6||(!left&&u<9))hide();else{D.position.set(roadX(s)+u,y,-s);const z=.22+R()**3*(Math.abs(u)>14?3.4:1.1);D.scale.set(z*(.8+R()*.6),z*(.6+R()*.5),z);D.rotation.set(R()*6,R()*6,R()*.6)}
      D.updateMatrix();this.rocks.setMatrixAt(c.i*this.nr+q,D.matrix)}
    const col=new THREE.Color();
    for(let q=0;q<this.nt;q++){const s=s0+R()*L,left=R()<.25,u=left?-(8.5+R()*7):10+R()*60,y=ground(u,s);
      if(y<1.4||(!left&&shore(s)<30)||(left&&noise(s*.01,9)<.5))hide();else{D.position.set(roadX(s)+u,y-.15,-s);const z=(this.th.tree===2?.9:.75)+R()*.75;D.scale.set(z,z*(.9+R()*.4),z);D.rotation.set(0,R()*6,0)}
      D.updateMatrix();this.trees.setMatrixAt(c.i*this.nt+q,D.matrix);this.trees.setColorAt(c.i*this.nt+q,col.setHSL(lerp(...this.th.hue,R()),this.th.sat,lerp(.30,.46,R())))}
    D.rotation.set(0,0,0);
    for(let q=0;q<this.nb;q++){const s=s0+q*4;if(shore(s)>40)hide();else{D.position.set(roadX(s)+6.35,roadY(s)-.12,-s);D.scale.setScalar(1);D.rotation.y=-Math.atan(roadDX(s))}
      D.updateMatrix();this.blocks.setMatrixAt(c.i*this.nb+q,D.matrix)}
    for(let q=0;q<this.nh;q++){const s=s0+R()*L,left=R()<.35,u=left?-(12+R()*3):13+R()*16,y=ground(u,s);
      if(R()>this.th.house||y<2.5||(!left&&shore(s)<34)||Math.abs(ground(u+3,s)-ground(u-3,s))>2.2)hide();else{D.position.set(roadX(s)+u,y-.25,-s);const z=.85+R()*.35;D.scale.set(z,z,z);D.rotation.set(0,-Math.atan(roadDX(s))+(left?Math.PI/2:-Math.PI/2)+(R()-.5)*.3,0)}
      D.updateMatrix();this.houses.setMatrixAt(c.i*this.nh+q,D.matrix);this.glows.setMatrixAt(c.i*this.nh+q,D.matrix)}
    for(let q=0;q<this.nl;q++){const s=s0+q*32+8;D.scale.setScalar(1);D.position.set(roadX(s)-6.5,roadY(s)-.2,-s);D.rotation.set(0,-Math.atan(roadDX(s)),0);D.updateMatrix();this.lamps.setMatrixAt(c.i*this.nl+q,D.matrix);this.bulbs.setMatrixAt(c.i*this.nl+q,D.matrix)}
    D.rotation.set(0,0,0);
    for(const o of[this.rocks,this.trees,this.blocks,this.houses,this.glows,this.lamps,this.bulbs])o.instanceMatrix.needsUpdate=true;this.trees.instanceColor.needsUpdate=true}
  theme(t){this.th={tree:t.tree||0,hue:t.hue||[.045,.125],sat:t.sat??.9,house:t.house??.5};this.trees.geometry=treeGeos[this.th.tree];this.water.visible=!t.dry;this.sand.visible=!!t.dry;for(const c of this.chunks)c.id=null}
  gate(g,s){g.visible=s!=null;if(s!=null){g.position.set(roadX(s),roadY(s)-.1,-s);g.rotation.y=-Math.atan(roadDX(s))}}
  update(s,x,budget=1){
    const a=Math.floor((s-24)/L);
    for(let id=a;id<a+N&&budget>0;id++){const c=this.chunks[((id%N)+N)%N];if(c.id!==id){this.fill(c,id);budget--}}
    const g0=Math.ceil((s-4)/92);this.gates.forEach((g,i)=>{const k=g0+(((i-g0)%6)+6)%6,q=k*92;if(g.k!==k){g.k=k;g.position.set(roadX(q),roadY(q)-.2,-q);g.rotation.y=-Math.atan(roadDX(q))}});
    this.back.position.set(x*.9,0,-s);this.dome.position.set(x,0,-s);this.water.position.set(x+700,WL,-s-500);this.sand.position.set(x+700,-4.3,-s-500);U.uPz.value=-s}
  peaks(){
    const R=rng(21),pk=[];for(let i=0;i<46;i++){const t=lerp(-2.1,2.1,(i+R()*.9)/46),r=lerp(600,830,R());pk.push([Math.sin(t)*r,-Math.cos(t)*r,lerp(70,205,R()**1.3),lerp(75,150,R())])}
    const A=300,B=34,g=blank(B,A+1),p=g.attributes.position.array,c=g.attributes.color.array,uv=g.attributes.uv.array;let k=0;
    for(let j=0;j<B;j++)for(let i=0;i<=A;i++,k++){const t=lerp(-2.15,2.15,i/A),r=lerp(440,980,j/(B-1)),x=Math.sin(t)*r,z=-Math.cos(t)*r;
      const rd=ridged(x*.011,z*.011,5);let y=-6+smooth(440,560,r)*34*(.5+rd);
      for(const[a,b,h,w]of pk){const d=Math.hypot(x-a,z-b)/w;if(d<1)y=Math.max(y,h*Math.pow(1-d,1.12)*(.72+.5*rd)+16)}
      p.set([x,y,z],k*3);uv.set([t*26,(r+y*2.2)/44],k*2);
      const sn=smooth(74,108,y+(noise(x*.05,z*.05)-.5)*46+rd*14),q=.8+.35*noise(x*.02,z*.02);
      c.set([lerp(.36*q,.93,sn),lerp(.27*q,.95,sn),lerp(.21*q,1,sn)],k*3)}
    g.computeVertexNormals();
    this.back=new THREE.Mesh(g,mat({map:rock[0],nmap:rock[1],rough:.9,kind:'ground',ns:1.6,snow:.9}));this.back.frustumCulled=false;this.back.layers.enable(1);this.scene.add(this.back)}
  sky(){
    this.su={uG:{value:0},uTex:U.uTex,uSun:{value:new THREE.Vector3(0,1,0)},uT:U.uTime,uStar:{value:0},uCl:{value:0},uC:{value:Array.from({length:8},()=>new THREE.Vector3())}};
    this.dome=new THREE.Mesh(new THREE.SphereGeometry(2400,40,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:this.su,
      vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 d;uniform vec3 uC[8];uniform float uG,uTex,uT,uStar,uCl;uniform vec3 uSun;
      float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.07+3.1;a*=.5;}return s;}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.),m=max(dot(v,uSun),0.);
        vec3 day=mix(uC[0],uC[1],smoothstep(0.,.55,y));
        vec3 hz=mix(uC[2],uC[3],pow(m,3.));
        vec3 g=mix(hz,mix(uC[4],uC[5],pow(m,2.)),smoothstep(.02,.52,y));
        g+=uC[6]*(pow(m,14.)*.3+pow(m,120.)*1.5)+uC[7]*smoothstep(.9986,.9997,m);
        day+=uC[7]*.16*uStar*smoothstep(.9986,.9992,m);
        if(uStar>0.){vec2 sg=v.xz/(v.y+.35)*70.,si=floor(sg);float sh=h(si+7.);float st=step(.962,sh)*smoothstep(.34,.0,length(fract(sg)-.5-(vec2(h(si+3.),h(si+9.))-.5)*.5))*smoothstep(.02,.2,v.y);g+=vec3(.9,.95,1.1)*st*(.5+.5*sin(uT*2.+sh*900.))*uStar*1.3;day+=vec3(.9)*st*uStar;}
        vec2 q=v.xz/(v.y+.22)*1.5+uT*.006;float c=smoothstep(.48-.34*uCl,.86-.18*uCl,fb(q*vec2(1.,2.2)))*smoothstep(.03,.2,v.y)*uTex;
        day=mix(day,uC[0]*1.1+.12*(1.-uStar),c*.75);g=mix(g,mix(uC[2]*.95,uC[3]*1.4,pow(m,4.))*(1.-uCl*.55*fb(q*2.3+4.)),c*(.7+.25*uCl));
        gl_FragColor=vec4(mix(day,g,uG),1.);}`}));
    this.dome.renderOrder=-10;this.dome.frustumCulled=false;this.dome.layers.enable(1);this.scene.add(this.dome)}
  lake(){
    this.rt=new THREE.WebGLRenderTarget(512,512,{type:THREE.HalfFloatType});this.vc=new THREE.PerspectiveCamera();this.vc.layers.set(1);
    this.wu={tR:{value:this.rt.texture},tN:{value:ripple},uM:{value:new THREE.Matrix4()},uT:U.uTime,uSun:this.su.uSun,uG:this.su.uG,uR:{value:0},uTex:U.uTex,uC6:{value:this.su.uC.value[6]},uDp:{value:new THREE.Vector3(1,1,1)}};
    this.water=new THREE.Mesh(new THREE.PlaneGeometry(2600,3200).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:this.wu,
      vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:`varying vec3 w;uniform sampler2D tR,tN;uniform mat4 uM;uniform float uT,uG,uR,uTex;uniform vec3 uSun,uC6,uDp;
      void main(){vec3 V=normalize(cameraPosition-w);float dist=length(cameraPosition-w);
        vec2 a=texture2D(tN,w.xz*.045+uT*vec2(.012,.02)).xy+texture2D(tN,w.xz*.013-uT*vec2(.008,.005)).xy-1.;
        vec3 N=normalize(vec3(a.x*.22,1.,a.y*.22));
        vec3 flatC=vec3(.02,.44,.60)*uDp;
        vec3 deep=mix(vec3(.015,.34,.40),vec3(.03,.20,.22),uG)*uDp;
        vec4 q=uM*vec4(w,1.);vec3 r=texture2D(tR,q.xy/q.w+N.xz*vec2(.10,.22)).rgb;
        float f=clamp(.12+.88*pow(1.-max(dot(V,N),0.),3.),0.,.92);
        vec3 c=mix(mix(flatC,deep,uTex*.6),mix(deep,min(r,vec3(6.)),f),uR);
        float s=pow(max(dot(reflect(-V,normalize(vec3(a.x*.5,1.,a.y*.5))),uSun),0.),260.);
        c+=uC6*s*9.*uG*uR;
        gl_FragColor=vec4(c,1.);}`}));
    this.water.frustumCulled=false;this.scene.add(this.water);
    this.sand=new THREE.Mesh(new THREE.PlaneGeometry(2600,3200).rotateX(-Math.PI/2),mat({color:0xb5834e,vc:false,rough:.95}));this.sand.frustumCulled=false;this.sand.visible=false;this.scene.add(this.sand)}
  reflect(r,cam){
    const v=this.vc,f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion),u=new THREE.Vector3(0,1,0).applyQuaternion(cam.quaternion);
    v.position.set(cam.position.x,2*WL-cam.position.y,cam.position.z);v.up.set(u.x,-u.y,u.z);
    v.lookAt(v.position.x+f.x,v.position.y-f.y,v.position.z+f.z);v.updateMatrixWorld();v.projectionMatrix.copy(cam.projectionMatrix);v.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    this.wu.uM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    r.setRenderTarget(this.rt);r.clear();r.render(this.scene,v)}
}
