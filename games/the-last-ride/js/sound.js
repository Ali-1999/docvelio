// All sound is synthesised here; the announcer uses the phone's own voice.
import {save,VO} from './data.js';
let A,mB,sB,eng,engF,engG,wind,rainG,nb,step=0,next=0;export const S={layers:6,playing:false,key:0,beat:.145};
const set=save.set;
export function start(){if(A){A.resume();return}
  try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const c=A.createDynamicsCompressor();c.connect(A.destination);mB=A.createGain();sB=A.createGain();mB.connect(c);sB.connect(c);levels();
  nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  engG=A.createGain();engG.gain.value=0;engF=A.createBiquadFilter();engF.type='lowpass';engF.frequency.value=300;
  eng=[1,.5,1.503,2.01].map((m,i)=>{const o=A.createOscillator(),g=A.createGain();g.gain.value=[1,.8,.5,.25][i];o.type=i==1?'square':'sawtooth';o.frequency.value=60*m;o.m=m;o.connect(g).connect(engF);o.start();return o});engF.connect(engG).connect(sB);
  const loop=(t,f,q)=>{const n=A.createBufferSource(),F=A.createBiquadFilter(),g=A.createGain();n.buffer=nb;n.loop=true;F.type=t;F.frequency.value=f;F.Q.value=q;g.gain.value=0;n.connect(F).connect(g).connect(sB);n.start();return g};
  wind=loop('bandpass',700,.4);rainG=loop('highpass',2600,.3)}
export function levels(){if(!A)return;mB.gain.setTargetAtTime(set.music?.5:0,A.currentTime,.05);sB.gain.setTargetAtTime(set.sfx?.62:0,A.currentTime,.05)}
export function engine(v,boost,on,air,rain){if(!A)return;const t=A.currentTime,g=(v*.85)%12/12;eng.forEach(o=>o.frequency.setTargetAtTime((44+g*38+v*.55+(boost?24:0)+(air?30:0))*o.m,t,.06));
  engF.frequency.setTargetAtTime(220+v*13+(boost?600:0),t,.1);engG.gain.setTargetAtTime(on?.075:0,t,.1);wind.gain.setTargetAtTime(on?Math.min(.2,v*v*.00008):0,t,.2);rainG.gain.setTargetAtTime(rain?.055:0,t,.4)}
function tone(f,t,l,g,ty='triangle',slide,b=sB){const o=A.createOscillator(),a=A.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+l);
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.006);a.gain.exponentialRampToValueAtTime(.0008,t+l);o.connect(a).connect(b);o.start(t);o.stop(t+l+.02)}
function hiss(t,l,g,fr,ty='bandpass',b=sB){const n=A.createBufferSource(),f=A.createBiquadFilter(),a=A.createGain();n.buffer=nb;f.type=ty;f.frequency.value=fr;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+l);n.connect(f).connect(a).connect(b);n.start(t,Math.random());n.stop(t+l)}
const at=f=>(...a)=>{if(A)f(A.currentTime,...a)};
export const sfx={
  tap:at(t=>tone(520,t,.07,.08,'triangle',700)),
  chai:at((t,n)=>tone(660*2**([0,2,4,7,9,12][n%6]/12),t,.22,.16)),
  power:at(t=>{[0,4,7,12].forEach((k,i)=>tone(392*2**(k/12),t+i*.055,.5,.14));hiss(t,.6,.1,3800,'highpass')}),
  near:at(t=>{hiss(t,.28,.3,1500);tone(980,t,.1,.07,'square')}),
  crash:at(t=>{hiss(t,.7,.8,380,'lowpass');tone(150,t,.5,.5,'sawtooth',36);hiss(t+.05,.5,.25,4200,'highpass')}),
  horn:at(t=>{for(const f of[311,392])tone(f,t,.45,.06,'square')}),
  beep:at((t,hi)=>tone(hi?880:440,t,hi?.6:.2,.2,'square')),
  boost:at(t=>{hiss(t,.9,.35,900);tone(110,t,.6,.2,'sawtooth',420)}),
  jump:at(t=>{tone(220,t,.35,.14,'triangle',640);hiss(t,.4,.14,1200)}),land:at(t=>{tone(95,t,.2,.35,'sine',42);hiss(t,.2,.3,420,'lowpass')}),
  star:at((t,i)=>{tone(523*2**([0,4,9][i]/12),t,.7,.2);tone(1046*2**([0,4,9][i]/12),t+.04,.6,.09)}),
  win:at(t=>[0,4,7,12,7,12,16].forEach((k,i)=>tone(392*2**(k/12),t+i*.11,i>5?1.2:.3,.17))),lose:at(t=>[7,3,0].forEach((k,i)=>tone(262*2**(k/12),t+i*.22,.5,.16))),
  buy:at(t=>{tone(784,t,.14,.15);tone(1175,t+.09,.4,.15)}),no:at(t=>tone(160,t,.2,.18,'square',120)),
  thunder:at(t=>{hiss(t,2.6,.9,160,'lowpass');hiss(t+.15,1.4,.4,420,'lowpass')})};
const SC=[0,1,4,5,7,8,10,12],ML=[0,-1,4,3,-1,2,1,-1,0,-1,2,3,4,-1,5,4,7,-1,5,4,-1,3,2,-1,1,-1,2,1,0,-1,-1,-1],MB=[4,-1,4,5,7,-1,5,4,3,-1,3,4,5,-1,4,3,2,-1,2,3,4,-1,3,2,1,2,1,-1,0,-1,0,-1];
export function music(){if(!A||!S.playing||!set.music)return;const t=A.currentTime;if(next<t)next=t+.05;
  while(next<t+.14){const k=step%32,P=(step>>5)%4,N=P===2?MB:ML,Y=S.layers,b=146.8*2**(S.key/12),T=(...a)=>tone(...a,mB);
    if(N[k]>=0){T(b*2*2**(SC[N[k]]/12),next,.5,.085,'triangle',0);T(b*4*2**(SC[N[k]]/12),next+.012,.16,.03,'square',0)}
    if(Y>1&&N[k]>=0&&k%2==0)T(b*4*2**(SC[N[k]]/12),next+S.beat,.3,.026,'sawtooth',0);
    if(Y>2&&(k%8==0||k%8==3||k%8==6))T(k%8?110:92,next,.26,.34,'sine',48);
    if(Y>3&&(k%8==2||k%8==5||k%16==15))hiss(next,.07,.16,1900,'bandpass',mB);
    if(Y>4)hiss(next,.03,k%2?.03:.055,7000,'highpass',mB);
    if(Y>4&&k%4==0)T(b/2*2**([0,0,0,0,-2,-2,1,1][k>>2]/12),next,.5,.15,'sawtooth',0);
    if(Y>5&&k%16==0)for(const q of[0,7,12])T(b*2**((q+(k?-2:0))/12),next,2.2,.042,'sawtooth',0);
    step++;next+=S.beat}}
// announcer
let V=null,lastSay=0;const pick=()=>{try{V=speechSynthesis.getVoices()}catch(e){V=[]}};if('speechSynthesis'in window){pick();try{speechSynthesis.addEventListener('voiceschanged',pick)}catch(e){}}
export function say(k,force){if(!set.voice||!VO[k])return;const n=performance.now();if(!force&&n-lastSay<2600)return;lastSay=n;const ur=set.lang!=='en';
  if(window.App12?.say){App12.say(VO[k][0],ur?VO[k][1]:'');return}
  if(!V)return;const v=ur&&V.find(x=>/^ur/i.test(x.lang)),u=new SpeechSynthesisUtterance(VO[k][v?1:0]);const e=v||V.find(x=>/^en[-_](GB|IN|US)/i.test(x.lang));if(e)u.voice=e;u.lang=v?'ur-PK':e?.lang||'en-US';u.rate=1.1;u.pitch=.95;u.volume=1;
  try{speechSynthesis.cancel();speechSynthesis.speak(u)}catch(x){}}
