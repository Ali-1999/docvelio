// All sound is synthesised. Every unlocked effect also adds a layer to the music.
let A,out,eng,engF,engG,wind,nb,step=0,next=0;export const S={on:true,layers:0,playing:false};
export function start(){if(A){A.resume();return}
  try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  out=A.createGain();out.gain.value=S.on?.55:0;const c=A.createDynamicsCompressor();out.connect(c).connect(A.destination);
  nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  engG=A.createGain();engG.gain.value=0;engF=A.createBiquadFilter();engF.type='lowpass';engF.frequency.value=300;
  eng=[1,.5,1.503].map((m,i)=>{const o=A.createOscillator();o.type=i==1?'square':'sawtooth';o.frequency.value=60*m;o.m=m;o.connect(engF);o.start();return o});engF.connect(engG).connect(out);
  const n=A.createBufferSource();n.buffer=nb;n.loop=true;const f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.4;wind=A.createGain();wind.gain.value=0;n.connect(f).connect(wind).connect(out);n.start()}
export function mute(v){S.on=!v;if(out)out.gain.setTargetAtTime(v?0:.55,A.currentTime,.05)}
export function engine(v,boost,on){if(!A)return;const t=A.currentTime,g=(v*.9)%13/13;eng.forEach(o=>o.frequency.setTargetAtTime((46+g*34+v*.5+(boost?22:0))*o.m,t,.06));
  engF.frequency.setTargetAtTime(220+v*12+(boost?500:0),t,.1);engG.gain.setTargetAtTime(on?.085:0,t,.1);wind.gain.setTargetAtTime(on?Math.min(.16,v*v*.00008):0,t,.2)}
function tone(f,t,l,g,ty='triangle',slide){const o=A.createOscillator(),a=A.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+l);
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.006);a.gain.exponentialRampToValueAtTime(.0008,t+l);o.connect(a).connect(out);o.start(t);o.stop(t+l+.02)}
function hiss(t,l,g,fr,ty='bandpass'){const n=A.createBufferSource(),f=A.createBiquadFilter(),a=A.createGain();n.buffer=nb;f.type=ty;f.frequency.value=fr;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+l);n.connect(f).connect(a).connect(out);n.start(t,Math.random());n.stop(t+l)}
export const sfx={
  chai(n){if(A)tone(660*2**([0,2,4,7,9,12][n%6]/12),A.currentTime,.22,.16)},
  word(n){if(!A)return;const t=A.currentTime;[0,4,7,12,16].forEach((k,i)=>tone(330*2**((k+(n%3)*2)/12),t+i*.07,.8,.15));hiss(t,1,.12,3800,'highpass')},
  near(){if(A){hiss(A.currentTime,.28,.3,1500);tone(980,A.currentTime,.1,.07,'square')}},
  crash(){if(A){const t=A.currentTime;hiss(t,.7,.8,380,'lowpass');tone(150,t,.5,.5,'sawtooth',36)}},
  horn(){if(A){const t=A.currentTime;for(const f of[311,392])tone(f,t,.45,.06,'square')}}};
const SC=[0,1,4,5,7,8,10,12],ML=[0,-1,4,3,-1,2,1,-1,0,-1,2,3,4,-1,5,4,7,-1,5,4,-1,3,2,-1,1,-1,2,1,0,-1,-1,-1];
export function music(){if(!A||!S.playing)return;const t=A.currentTime;if(next<t)next=t+.05;
  while(next<t+.14){const k=step%32,L=S.layers,b=146.8;
    if(ML[k]>=0)tone(b*2*2**(SC[ML[k]]/12),next,.5,.085,'triangle');
    if(L>1&&ML[k]>=0&&k%2==0)tone(b*4*2**(SC[ML[k]]/12),next+.15,.3,.028,'sawtooth');
    if(L>2&&(k%8==0||k%8==3||k%8==6))tone(k%8?110:92,next,.26,.34,'sine',48);
    if(L>4&&(k%8==2||k%8==5||k%16==15))hiss(next,.07,.16,1900);
    if(L>6)hiss(next,.03,k%2?.035:.06,7000,'highpass');
    if(L>8&&k%8==0)tone(b/2*2**([0,0,-2,1][k/8|0]/12),next,1.1,.15,'sawtooth');
    if(L>10&&k%16==0)for(const q of[0,7,12])tone(b*2**((q+(k?-2:0))/12),next,2.2,.045,'sawtooth');
    step++;next+=.145}}
