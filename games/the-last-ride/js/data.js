// Words, stages, levels, rewards and the saved game.
export const store={get(k,d){try{return JSON.parse(localStorage.getItem('kkh12.'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('kkh12.'+k,JSON.stringify(v))}catch(e){}},wipe(){try{for(const k of Object.keys(localStorage))if(k.startsWith('kkh12.'))localStorage.removeItem(k)}catch(e){}}};
const fresh={v:2,chai:0,owned:[0],up:{},bike:0,stars:{},ach:[],day:'',streak:0,
 st:{rides:0,dist:0,chai:0,near:0,jump:0,crash:0,wins:0,best:0},
 set:{lang:'',voice:1,music:1,sfx:1,vib:1,ctl:'drag'}};
export const save=(()=>{const s=store.get('save',null);if(s?.v===2)return{...fresh,...s,st:{...fresh.st,...s.st},set:{...fresh.set,...s.set}};
  const n=structuredClone(fresh),bank=store.get('bank',0)|0;n.chai=bank;n.st.chai=bank;n.st.best=store.get('best',0)|0;return n})(); // first version's tea and record carry over
export const keep=()=>store.set('save',save);
export const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};

// map = index in fx.js MAPS, need = stars to enter
export const STAGES=[
 {map:0,need:0,n:['Sunehri Waadi','Golden Valley'],boss:'Sheru',bike:1},
 {map:3,need:8,n:['Registan','Desert Run'],boss:'Raja Registani',bike:3},
 {map:4,need:18,n:['Toofani Ghaati','Storm Pass'],boss:'Toofan Khan',bike:2},
 {map:1,need:30,n:['Chaandni Raat','Moonlit Road'],boss:'Raat ka Raahi',bike:4},
 {map:2,need:44,n:['Barfani Darra','Frozen Summit'],boss:'Barfani Baba',bike:0}];
export const PER=6,TYPES=['reach','chai','time','near','jump','race'];
export function level(s,i){
  const base=22.5+s*1.5+i*.45,len=[800,1000,1200,1250,1350,1600][i]+s*160,type=TYPES[i];
  const n={reach:12+s*2,chai:20+s*4,near:3+s*2,jump:4+Math.ceil(s/2),time:Math.round(len/(base+5.5)+4),race:1}[type];
  return{s,i,id:s+'-'+i,type,n,len,base,dens:Math.min(1,.06+s*.15+i*.055),seed:1000+s*77+i*13}}
export const passed=(s,i)=>(save.stars[s+'-'+i]||0)>0;
export const starSum=s=>{let t=0;for(const k in save.stars)if(s==null||k[0]==s)t+=save.stars[k];return t};
export const stageOpen=s=>s===0||(passed(s-1,PER-1)&&starSum()>=STAGES[s].need);
export const levelOpen=(s,i)=>stageOpen(s)&&(i===0||passed(s,i-1));
export function nextLevel(){for(let s=0;s<STAGES.length;s++){if(!stageOpen(s))break;for(let i=0;i<PER;i++)if(!passed(s,i))return[s,i]}
  for(let s=STAGES.length-1;s>=0;s--)if(stageOpen(s))return[s,PER-1];return[0,0]}
export const UPC=[40,80,140,220,320],DAILY=[20,30,40,60,80,100,200];
export const upOf=b=>save.up[b]||[0,0,0];
export const ACH=[
 ['first',['Pehla qadam','First steps'],['Pehla level jeeto','Finish your first level'],s=>s.st.wins>=1],
 ['boss1',['Sheru ko haraya','Sheru beaten'],['Pehli race jeeto','Win your first race'],()=>passed(0,5)],
 ['lv15',['Aadha safar','Halfway there'],['15 levels jeeto','Finish 15 levels'],s=>Object.values(s.stars).filter(Boolean).length>=15],
 ['lv30',['The Last Ride','The Last Ride'],['Sab 30 levels jeeto','Finish all 30 levels'],s=>Object.values(s.stars).filter(Boolean).length>=30],
 ['star30',['Chamakta sitara','Rising star'],['30 stars jama karo','Collect 30 stars'],()=>starSum()>=30],
 ['star90',['Perfect rider','Perfect rider'],['Sab 90 stars','Collect all 90 stars'],()=>starSum()>=90],
 ['near100',['Baal baal','Hair\'s breadth'],['100 dafa qareeb se guzro','100 close passes'],s=>s.st.near>=100],
 ['jump30',['Hawa mein','Airborne'],['30 jumps','30 jumps'],s=>s.st.jump>=30],
 ['chai500',['Chai ka deewana','Tea lover'],['500 chai uthao','Pick up 500 cups of chai'],s=>s.st.chai>=500],
 ['km50',['Lamba safar','Long haul'],['50 km ride karo','Ride 50 km'],s=>s.st.dist>=50000],
 ['bikes',['Bhara garage','Full garage'],['Sab bikes khareedo','Own every bike'],s=>s.owned.length>=5],
 ['end20',['Sarak ka badshah','King of the road'],['Rozana Ride mein 20,000 score','Score 20,000 in Daily Ride'],s=>s.st.best>=20000]];

const W={
 tag:['Paharon ki sab se aakhri, sab se haseen ride','The last, most beautiful ride in the mountains'],
 play:['Ride shuru karo','Ride now'],levels:['Levels','Levels'],garage:['Garage','Garage'],daily:['Rozana Ride','Daily Ride'],awards:['Inaam','Awards'],back:['Wapas','Back'],settings:['Settings','Settings'],
 stage:['Stage','Stage'],level:['Level','Level'],locked:['{n} stars aur pichli race jeetna zaroori','Needs {n} stars and the previous race won'],start:['Shuru karo','Start'],
 reach:['Finish tak pohancho','Reach the finish'],g_reach:['{n} chai uthao','Collect {n} chai'],chai:['Chai jama karo','Collect chai'],g_chai:['{n} chai uthao','Collect {n} chai'],time:['Waqt se pehle pohancho','Beat the clock'],g_time:['{n} second mein finish karo','Finish in {n} seconds'],
 near:['Gaariyon ke qareeb se guzro','Ride close to traffic'],g_near:['{n} dafa baal baal bacho','{n} close passes'],jump:['Ramp se jump karo','Hit the ramps'],g_jump:['{n} jump karo','Make {n} jumps'],race:['{b} se race','Race {b}'],g_race:['{b} ko harao','Beat {b}'],
 s1:['Finish line paar karo','Cross the finish line'],s3:['Ek bhi takkar na ho','No crashes'],
 pause:['Ride ruki hui hai','Paused'],resume:['Ride jaari rakho','Resume'],retry:['Dobara','Retry'],next:['Agla level','Next level'],map:['Levels','Levels'],home:['Menu','Menu'],
 win:['Level complete!','Level complete!'],winrace:['{b} haar gaya!','You beat {b}!'],lose:['Ride khatam','Ride over'],loserace:['{b} jeet gaya','{b} won'],losetip:['Boost race ke aakhir ke liye bacha ke rakho.','Save your boost for the end of the race.'],crashtip:['Gaariyon ke beech rasta hota hai. Dheere, chhote mor lo.','There is always a gap. Steer in small moves.'],
 earned:['Chai mili','Chai earned'],newrec:['Naya record!','New record!'],score:['Score','Score'],best:['Best','Best'],today:['Aaj','Today'],all:['Hamesha','All time'],top:['Top riders','Top riders'],
 send:['Bhejo','Send'],nick:['Leaderboard ka naam','Leaderboard name'],share:['Challenge bhejo','Share challenge'],photo:['Photo save karo','Save photo'],rank:['Aaj tumhara number: {n}','Your rank today: {n}'],sending:['Bhej raha hai…','Sending…'],badname:['Ye naam nahi chalega, doosra likho.','That name cannot be used. Try another.'],taken:['Aaj ye naam kisi aur ka hai, doosra likho.','Someone else has that name today. Try another.'],sendfail:['Score nahi gaya. Dobara try karo.','Could not send. Try again.'],short:['Kam az kam 2 harf likho.','Use at least 2 letters.'],
 none:['Aaj abhi koi score nahi. Pehla naam tumhara ho sakta hai.','No scores yet today. Yours could be first.'],netfail:['Leaderboard nahi khula. Internet check karo.','Could not open the leaderboard. Check your internet.'],loading:['Aa raha hai…','Loading…'],
 speed:['Speed','Speed'],handling:['Handling','Handling'],boost:['Boost','Boost'],buy:['Khareedo','Buy'],use:['Ye bike chuno','Use this bike'],using:['Yehi bike chal rahi hai','Selected'],short_chai:['{n} chai aur chahiye','{n} more chai needed'],max:['Full','Max'],
 dailyinfo:['Aaj ki sarak: {m}. Sab ke liye same, khatam nahi hoti.','Today\'s road: {m}. Same for everyone, and it never ends.'],go:['Chalo!','Go!'],reward:['Rozana inaam','Daily reward'],claim:['Inaam lo','Claim'],dayn:['Din {n}','Day {n}'],
 voice:['Voice','Voice'],music:['Music','Music'],sfx:['Sounds','Sounds'],vib:['Vibration','Vibration'],lang:['Zaban','Language'],gfx:['Graphics','Graphics'],ctl:['Control','Controls'],drag:['Ungli khiskao','Drag'],tap:['Left / right dabao','Tap sides'],on:['On','On'],off:['Off','Off'],
 privacy:['Privacy policy','Privacy policy'],wipe:['Online score mitao','Delete my online scores'],wiped:['Online score mit gaye.','Your online scores are deleted.'],wipefail:['Nahi mita. Internet check karo.','Could not delete. Check your internet.'],reset:['Game shuru se','Reset progress'],resetq:['Pakka? Sab stars aur bikes chali jayengi. Dobara dabao.','Sure? All stars and bikes will be lost. Press again.'],
 h_steer:['Ungli left / right khiskao','Drag left and right to steer'],h_tap:['Screen ki left ya right side dabao','Press the left or right side to steer'],h_keys:['← → se bike chalao','Use ← → to steer'],h_chai:['Chai uthao: boost bharta hai','Chai fills your boost'],h_near:['Gaari ke qareeb se guzro: extra boost','Pass close to traffic for extra boost'],h_boost:['Boost dabao!','Press Boost!'],
 nearmiss:['Baal baal bache!','So close!'],nicejump:['Zabardast jump!','Great jump!'],shield:['Shield','Shield'],magnet:['Chai magnet','Chai magnet'],nitro:['Nitro!','Nitro!'],shieldoff:['Shield ne bacha liya!','Shield saved you!'],careful:['Dhyan se!','Careful!'],lastlife:['Aakhri zindagi!','Last life!'],goal:['Target poora!','Target done!'],award:['Inaam khula: {n}','Award unlocked: {n}'],stageopen:['Naya stage khul gaya: {n}','New stage unlocked: {n}'],
 first:['1st','1st'],second:['2nd','2nd'],copied:['Copy ho gaya','Copied'],saved:['Save nahi hua','Could not save'],
 sharemsg:['The Last Ride: maine {s} score kiya. Aaj ki sarak sab ke liye same hai. Tum kar ke dikhao!','The Last Ride: I scored {s}. Today\'s road is the same for everyone. Beat me!']};
export const t=(k,o)=>{let s=(W[k]||[k,k])[save.set.lang==='en'?1:0];if(o)for(const q in o)s=s.replace('{'+q+'}',o[q]);return s};
export const L=a=>a[save.set.lang==='en'?1:0];
export const VO={3:['Three','تین'],2:['Two','دو'],1:['One','ایک'],go:['Go!','چلو!'],win:['Level complete! Well done!','شاباش! لیول مکمل!'],lose:['Ride over. Try again!','پھر سے کوشش کرو!'],nitro:['Nitro!','نائٹرو!'],shield:['Shield on','شیلڈ مل گئی'],magnet:['Magnet on','مقناطیس مل گیا'],
 rec:['New record!','نیا ریکارڈ!'],near:['So close!','بال بال بچے!'],fire:['You are on fire!','کمال کر دیا!'],race:['Beat your rival!','حریف کو ہرا دو!'],last:['Last life!','آخری زندگی!'],jump:['Great jump!','زبردست!'],stage:['New stage unlocked!','نیا مرحلہ کھل گیا!'],goal:['Target complete!','ہدف پورا!']};
