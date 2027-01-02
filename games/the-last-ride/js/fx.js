// The 12 effects. Each has a 0..1 dial in an array f[]; 0 = cartoon, 1 = cinema.
import * as THREE from 'three';
import {lerp,mats,U} from './kit.js';
import {WL} from './world.js';
import {glowMat} from './models.js';
export const FX=[
 ['Textures','asphalt + rock textures','Sarak pe asli bajri nazar aa gayi'],
 ['Normal Maps','normal maps on road and rocks','Pathar ab haath se mehsoos honge'],
 ['Roughness','PBR roughness per material','Helmet chamke, kapra matt rahe'],
 ['Ambient Occlusion','ambient occlusion in the corners','Konon mein halka andhera'],
 ['Soft Shadows','soft shadows from the sun','Har cheez ka narm saaya'],
 ['Golden Light','low golden sun, sky lighting','Shaam ki sunehri dhoop'],
 ['Reflection','planar reflection on the lake','Jheel mein ulta pahaar'],
 ['Translucency','translucent cloth, backlit','Jhandiyon ke aar paar roshni'],
 ['Particles','dust particles from the tyres','Tyre ne dhool ura di'],
 ['Volumetric Light','volumetric fog + god rays','Hawa mein suraj ki kirnein'],
 ['Motion Blur','per-pixel motion blur','Raftaar ab dikhti hai'],
 ['Color Grade','ACES tone map + warm grade','Ab ye game nahi, film hai']];
// c: sky colours [cartoon horizon, cartoon zenith, horizon away, horizon at sun, zenith away, zenith at sun, glow, disc]
export const MAPS=[
 {id:'sham',n:'Sunehri Shaam',c:[[.50,.71,.86],[.13,.36,.68],[.46,.31,.32],[1.05,.52,.20],[.06,.12,.27],[.20,.23,.33],[1,.62,.28],[14,10,5.3]],
  s0:[1,.97,.9,2.5],s1:[1,.66,.36,4.6],h0:[.85,.93,1,1.7],h1:[.62,.6,.78,1],fog:1,th:.42,hi:[1.07,1,.9],dust:[1.05,.66,.36],water:[1,1,1]},
 {id:'raat',n:'Chaandni Raat',c:[[.13,.20,.42],[.035,.06,.20],[.035,.055,.12],[.13,.18,.31],[.006,.011,.035],[.03,.05,.11],[.20,.31,.56],[5,5.5,6.4]],
  s0:[.62,.72,1,1.5],s1:[.55,.69,1,2.1],h0:[.5,.62,1,1.15],h1:[.35,.46,.85,.62],fog:.8,th:.3,hi:[1.03,1,.97],dust:[.30,.34,.45],water:[.35,.5,.75],star:1,lamp:1,tint:[.8,.85,1.],lit:1},
 {id:'barf',n:'Barfani Darra',c:[[.72,.82,.90],[.36,.57,.80],[.44,.51,.62],[.78,.64,.58],[.13,.21,.37],[.30,.36,.48],[.62,.47,.36],[10,8,6.3]],
  s0:[1,.98,.95,1.9],s1:[1,.82,.64,2.7],h0:[.9,.95,1,1.5],h1:[.62,.72,.95,.95],fog:1.15,th:.85,hi:[1.03,1,.97],dust:[.95,.97,1.02],water:[.8,.85,1],snow:1,tree:1,hue:[.33,.40],sat:.35,house:.45},
 {id:'registan',n:'Registan',c:[[.80,.72,.58],[.30,.50,.72],[.66,.43,.30],[1.12,.62,.30],[.13,.22,.40],[.32,.36,.46],[1,.64,.32],[14,11,7]],
  s0:[1,.95,.85,2.6],s1:[1,.74,.47,5.0],h0:[1,.9,.8,1.5],h1:[.80,.66,.60,1.0],fog:.9,th:.5,hi:[1.07,1,.88],dust:[1.15,.80,.48],water:[1,1,1],dry:1,tint:[1.45,1.02,.62],tree:2,hue:[.20,.27],sat:.55,house:.6},
 {id:'toofan',n:'Toofani Ghaati',c:[[.45,.50,.55],[.28,.33,.38],[.15,.19,.225],[.34,.39,.42],[.045,.06,.085],[.11,.14,.17],[.20,.24,.27],[0,0,0]],
  s0:[.8,.86,.92,1.2],s1:[.66,.78,.92,1.5],h0:[.7,.78,.86,1.4],h1:[.55,.66,.80,1.25],fog:2.1,th:.35,hi:[1,1.01,1],dust:[.42,.47,.52],water:[.42,.55,.62],wet:1,rain:1,cloud:1,tint:[.62,.72,.60],tree:1,hue:[.27,.36],sat:.5,house:.5,lit:1}];
const DAY=new THREE.Vector3(-.45,1,.55).normalize(),GOLD=new THREE.Vector3(.2,.355,-.95).normalize();
const quad=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const common=`varying vec2 v;uniform sampler2D tC,tD,tF;uniform mat4 uIP,uPP,uP;uniform vec2 uRes;
vec3 rel(vec2 u,float d){vec4 p=uIP*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
export class Pipeline{
  constructor(r,scene,cam,world,sun,hemi){
    Object.assign(this,{r,scene,cam,world,sun,hemi});
    this.cur=new Array(12).fill(0);this.prevRot=new THREE.Matrix4();this.prevPos=new THREE.Vector3();this.hurt=0;this.wave=-1;this.blur=1;
    const sh={tC:{},tD:{},tF:{},uIP:{value:new THREE.Matrix4()},uP:{value:new THREE.Matrix4()},uPP:{value:new THREE.Matrix4()},uRes:{value:new THREE.Vector2()},uDel:{value:new THREE.Vector3()},uSunD:{value:world.su.uSun.value},
      uSunP:{value:new THREE.Vector3()},uF:{value:new Array(12).fill(0)},uMB:{value:0},uT:U.uTime,uCy:{value:0},uHurt:{value:0},uFl:{value:0},uSp:{value:0},uC:{value:world.su.uC.value},uTh:{value:.4},uFog:{value:1},uHi:{value:new THREE.Vector3(1,1,1)},uWave:{value:-1}};this.u=sh;
    const mk=f=>new THREE.ShaderMaterial({uniforms:sh,vertexShader:quad,fragmentShader:common+f,depthTest:false,depthWrite:false});
    this.half=mk(`uniform float uF[12],uTh;uniform vec3 uSunP;
      vec3 vp(vec2 u){vec2 t=(floor(u*uRes+.25)+.5)/uRes;return rel(t,texture2D(tD,t).x);} // read at a pixel centre: half-size pixels fall between two
      void main(){float d=texture2D(tD,v).x,ao=1.,g=0.,j=ign(gl_FragCoord.xy);
        if(uF[3]>.01&&d<.99999){vec3 P=vp(v);float z=length(P);
          if(z<90.){vec3 n=normalize(cross(dFdx(P),dFdy(P)));float R=clamp(.75*uP[1][1]*.5/z,.004,.13),o=0.;
            for(int i=0;i<10;i++){float a=(float(i)+j)*2.39996,k=sqrt((float(i)+.5)/10.);vec2 q=v+vec2(cos(a)*uRes.y/uRes.x,sin(a))*k*R;
              if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue; // nothing is known beyond the screen edge
              vec3 w=vp(q)-P;float l=dot(w,w);o+=max(dot(w,n)/sqrt(l+1e-4)-.12,0.)*smoothstep(1.6,.1,l);}
            ao=mix(clamp(1.-o*.24,0.,1.),1.,smoothstep(50.,90.,z));ao*=ao;}}
        if(uF[9]>.01&&uSunP.z>0.){vec2 dl=(uSunP.xy-v)/22.,q=v+dl*j;float w=1.;
          for(int i=0;i<22;i++){if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec3 c=texture2D(tC,q).rgb;g+=step(.99999,texture2D(tD,q).x)*w*clamp(dot(c,vec3(.33))-uTh,0.,1.5);}w*=.955;q+=dl;}
          g=g/22.*uSunP.z*smoothstep(1.15,.1,length((uSunP.xy-v)*vec2(uRes.x/uRes.y,1.)));}
        gl_FragColor=vec4(ao,g,0.,1.);}`);
    this.comp=mk(`uniform vec3 uC[8],uHi;uniform float uFl,uSp,uFog,uF[12],uMB,uT,uCy,uHurt,uWave;uniform vec3 uDel,uSunD,uSunP;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(.41666))-.055,step(.0031308,c));}
      void main(){float d=texture2D(tD,v).x;vec3 P=rel(v,d);float z=length(P);vec3 dir=P/z;bool sky=d>.99999;
        vec4 C=texture2D(tC,v);vec3 c=min(C.rgb,vec3(30.)),c0=c;float bl=0.;
        if(uMB>.001&&C.a>.5){vec4 q=uPP*vec4(P+uDel,1.);vec2 ve=(v-(q.xy/q.w*.5+.5))*uMB;ve*=smoothstep(.10,.62,length((v-vec2(.5,.56))*vec2(1.,1.15)));ve*=min(1.,.036/(length(ve)+1e-5));bl=smoothstep(.0008,.005,length(ve));
          float W=1.,j=ign(gl_FragCoord.xy);for(int i=0;i<8;i++){vec4 s=texture2D(tC,v+ve*((float(i)+j)/8.-.5));c+=min(s.rgb,vec3(30.))*s.a;W+=s.a;}c/=W;}
        {vec2 o=1./uRes;vec3 n=(min(texture2D(tC,v+vec2(o.x,0)).rgb,30.)+min(texture2D(tC,v-vec2(o.x,0)).rgb,30.)+min(texture2D(tC,v+vec2(0,o.y)).rgb,30.)+min(texture2D(tC,v-vec2(0,o.y)).rgb,30.))*.25;
          c=max(c+clamp((c0-n)*.55,-c0*.22,c0*.22)*(1.-bl),0.);} // crisp edges where nothing is moving fast
        vec2 px=1.5/uRes;vec2 F=(texture2D(tF,v+px*vec2(1,.4)).xy+texture2D(tF,v+px*vec2(-.4,1)).xy+texture2D(tF,v+px*vec2(-1,-.4)).xy+texture2D(tF,v+px*vec2(.4,-1)).xy)*.25;
        if(!sky){c*=mix(1.,F.x,uF[3]);
          float G=uF[5],m=max(dot(dir,uSunD),0.),y=max(uCy+P.y,0.);
          float a=1.-exp(-z*uFog*mix(.00045,.00060,G)-z*uFog*.00045*uF[9]*exp(-y*.02));
          vec3 fc=mix(uC[0],mix(uC[2]*vec3(.74,.87,.97),uC[3],pow(m,5.)),G);
          c=mix(c,fc,a*step(.5,C.a+.5*step(12.,z)));}
        c+=F.y*uF[9]*uC[6]*vec3(1.15,.97,.86)*.62;
        if(uWave>=0.){float r=length((v-vec2(.5,.3))*vec2(uRes.x/uRes.y,1.));c+=vec3(1.,.68,.2)*smoothstep(.07,0.,abs(r-uWave*1.5))*(1.-uWave)*1.4;}
        c*=1.+uFl*(sky?2.6:1.1);
        if(uSp>.01){vec2 q=(v-vec2(.5,.56))*vec2(uRes.x/uRes.y,1.);float r=length(q),an=atan(q.y,q.x)*26.,id=floor(an),h=fract(sin(id*91.7)*4375.5);float ln=smoothstep(.5,.1,abs(fract(an)-.5))*step(.72,h)*smoothstep(.0,.12,fract(r*1.3-uT*(2.2+h*2.)+h*7.)-.72)*smoothstep(.34,.75,r);c+=vec3(1.,.92,.8)*ln*uSp*.5*step(.5,C.a);}
        vec3 flatc=srgb(clamp(c,0.,1.));
        vec2 e=v-.5;vec3 g=c*.95*(1.-dot(e,e)*.95);g=aces(g);float l=dot(g,vec3(.21,.72,.07));g=mix(vec3(l),g,1.2);
        g=g*mix(vec3(.93,1.01,1.08),uHi,smoothstep(0.,.65,l));g=srgb(clamp(g,0.,1.));g=mix(g,g*g*(3.-2.*g),.5);
        g+=(ign(gl_FragCoord.xy+fract(uT)*61.)-.5)*.028;
        vec3 o=mix(flatc,g,uF[11]);o=mix(o,vec3(.75,.02,.08),uHurt*smoothstep(.15,.75,length(e)));
        gl_FragColor=vec4(o,1.);}`);
    this.qs=new THREE.Scene();this.qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.comp);this.qm.frustumCulled=false;this.qs.add(this.qm);this.qc=new THREE.Camera();
    // two skies baked to light probes
    const pm=new THREE.PMREMGenerator(r),es=new THREE.Scene(),dm=world.dome.clone();dm.position.set(0,0,0);dm.scale.setScalar(.02);es.add(dm);
    const fl=new THREE.Mesh(new THREE.CircleGeometry(40,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x4a3c30}));fl.position.y=-3;es.add(fl);
    this.bake=()=>[0,1].map(g=>{world.su.uG.value=g;world.su.uSun.value.copy(g?GOLD:DAY);return pm.fromScene(es,0,.1,100).texture});
    this.envs={};this.theme(0)  }
  theme(i){const t=this.t=MAPS[i],w=this.world;t.c.forEach((c,k)=>w.su.uC.value[k].set(...c));w.su.uStar.value=t.star||0;w.wu.uDp.value.set(...t.water);
    U.uSnow.value=t.snow||0;U.uWet.value=t.wet||0;U.uTint.value.set(...(t.tint||[1,1,1]));w.su.uCl.value=t.cloud||0;if(w.th)w.theme(t);glowMat.emissiveIntensity=t.lit?2.6:.5;this.u.uTh.value=t.th;this.u.uFog.value=t.fog;this.u.uHi.value.set(...t.hi);this.env=this.envs[i]??=this.bake();if(this.lamp)this.lamp.visible=!!t.lamp;this.warm=false}
  size(w,h,pr,samples){
    this.w=Math.max(2,Math.round(w*pr));this.h=Math.max(2,Math.round(h*pr));
    this.rt?.dispose();this.rt?.depthTexture?.dispose();this.hf?.dispose();
    const dt=new THREE.DepthTexture(this.w,this.h,THREE.UnsignedIntType);
    this.rt=new THREE.WebGLRenderTarget(this.w,this.h,{type:THREE.HalfFloatType,samples,depthTexture:dt});
    this.hf=new THREE.WebGLRenderTarget(this.w>>1||1,this.h>>1||1,{type:THREE.HalfFloatType,depthBuffer:false});
    this.world.rt.setSize(Math.min(640,this.w>>1),Math.min(640,this.h>>1));
    this.u.tC.value=this.rt.texture;this.u.tD.value=dt;this.u.tF.value=this.hf.texture;this.u.uRes.value.set(this.w,this.h)}
  apply(f){
    const g=f[5],w=this.world,s=this.sun;
    U.uTex.value=f[0];U.uTrans.value=f[7]*lerp(.35,1,g);
    for(const m of mats){const u=m.userData;if(m.normalMap)m.normalScale.setScalar(u.ns*f[1]);m.roughness=lerp(.94,u.r,f[2]);m.metalness=u.me*f[2]}
    const d=w.su.uSun.value.copy(DAY).lerp(GOLD,g).normalize();w.su.uG.value=g;w.wu.uR.value=f[6];
    s.position.copy(s.target.position).addScaledVector(d,120);s.shadow.intensity=f[4];
    const t=this.t,L=(a,b,i)=>lerp(a[i],b[i],g);s.color.setRGB(L(t.s0,t.s1,0),L(t.s0,t.s1,1),L(t.s0,t.s1,2));s.intensity=L(t.s0,t.s1,3);
    this.hemi.color.setRGB(L(t.h0,t.h1,0),L(t.h0,t.h1,1),L(t.h0,t.h1,2));this.hemi.groundColor.setRGB(.45,.36,.28);this.hemi.intensity=L(t.h0,t.h1,3);
    this.scene.environment=this.env[g>.5?1:0];this.scene.environmentIntensity=lerp(.12,.75,f[2]);
    U.uSunV.value.copy(d).transformDirection(this.cam.matrixWorldInverse);
    for(let i=0;i<12;i++)this.u.uF.value[i]=f[i]}
  draw(f,x0=0,x1=1){
    const r=this.r,c=this.cam,u=this.u;c.updateMatrixWorld();this.apply(f);if(this.pts)this.pts.visible=f[8]>.02;
    r.shadowMap.needsUpdate=f[4]>.01||!this.warm;this.warm=true;
    if(f[6]>.01){const k=r.shadowMap.needsUpdate;r.shadowMap.needsUpdate=false;this.world.reflect(r,c);r.shadowMap.needsUpdate=k}
    r.setRenderTarget(this.rt);r.setClearColor(0x88aacc,1);r.clear();r.render(this.scene,c);
    const rot=c.matrixWorldInverse.clone();rot.elements[12]=rot.elements[13]=rot.elements[14]=0;
    const vp=c.projectionMatrix.clone().multiply(rot);u.uP.value.copy(c.projectionMatrix);u.uIP.value.copy(vp).invert();this.vp=vp;
    u.uPP.value.copy(this.prevRot);u.uDel.value.copy(c.position).sub(this.prevPos);u.uCy.value=c.position.y-WL;
    u.uMB.value=f[10]*this.blur;u.uHurt.value=this.hurt;u.uWave.value=this.wave;u.uFl.value=this.flash||0;u.uSp.value=this.speed||0;
    const q=new THREE.Vector4(...u.uSunD.value.toArray(),0).applyMatrix4(vp);u.uSunP.value.set(q.x/q.w*.5+.5,q.y/q.w*.5+.5,q.w>0?1:0);
    if(f[3]>.01||f[9]>.01){this.qm.material=this.half;r.setRenderTarget(this.hf);r.render(this.qs,this.qc)}
    this.qm.material=this.comp;r.setRenderTarget(null);
    const W=r.domElement.width/r.getPixelRatio(),Hh=r.domElement.height/r.getPixelRatio();
    r.setScissorTest(true);r.setScissor(W*x0,0,W*(x1-x0),Hh);r.render(this.qs,this.qc);r.setScissorTest(false)}
  commit(){this.prevRot.copy(this.vp);this.prevPos.copy(this.cam.position)}
}
export const ZERO=new Array(12).fill(0),ONE=new Array(12).fill(1);
