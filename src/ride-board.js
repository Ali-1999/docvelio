/* Leaderboard for the The Last Ride game. One Durable Object holds nickname, score and a hash of a
 * random per-install id, so players can delete their own scores and nobody else can use their name that day;
 * IP addresses are used in memory for rate limiting and never stored. */
const ORIGINS=new Set(['https://docvelio.com','https://www.docvelio.com','https://appassets.androidplatform.net']);
const BAD=/fuck|shit|bitch|cunt|nigg|rape|porn|sex|dick|pussy|nazi|hitler|chut|lund|gand|gaand|madar|behen?ch|bhosd|randi|harami|kutt[aeiy]|https?|www|\.com/;
const today=()=>new Date().toISOString().slice(0,10);
export function cleanName(v){
 if(typeof v!=='string')return '';
 const n=v.normalize('NFKC').replace(/[^\p{L}\p{M}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14);
 const flat=n.toLowerCase().replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/[^\p{L}.]/gu,'');
 return n.length<2||BAD.test(flat)||BAD.test(flat.replace(/\./g,''))||/\d{7}/.test(n.replace(/\D/g,''))?'':n;
}
export async function ownerHash(v){
 if(typeof v!=='string'||!/^[a-f0-9-]{32,40}$/i.test(v))return null;
 return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ride:'+v)))].slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('');
}
export function validRun(d){
 const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 return !!d&&int(d.score,1,2000000)&&int(d.words,0,12)&&int(d.dist,1,500000)&&int(d.secs,3,14400)&&int(d.map,0,9)&&int(d.bike,0,9)
  &&d.dist<=d.secs*68&&d.score<=3000+d.secs*900&&d.words*3<=d.secs;
}
export async function rideApi(request,env,url){
 const origin=request.headers.get('Origin')||'',ok=ORIGINS.has(origin);
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin',...(ok?{'Access-Control-Allow-Origin':origin}:{})};
 const reply=(data,status=200)=>Response.json(data,{status,headers});
 if(request.method==='OPTIONS')return new Response(null,{status:ok?204:403,headers:{...headers,'Access-Control-Allow-Methods':'GET, POST','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'}});
 if(!env.RIDE_BOARD)return reply({error:'unavailable'},503);
 const call=body=>env.RIDE_BOARD.get(env.RIDE_BOARD.idFromName('v1')).fetch('https://board/',{method:'POST',body:JSON.stringify(body)});
 if(url.pathname==='/api/ride/top'){
  if(request.method!=='GET')return reply({error:'method'},405);
  const r=await call({op:'top',board:url.searchParams.get('board')==='all'?'all':'day'});return reply(await r.json(),r.status);
 }
 const forget=url.pathname==='/api/ride/forget';
 if(!forget&&url.pathname!=='/api/ride/score')return reply({error:'not found'},404);
 if(request.method!=='POST')return reply({error:'method'},405);
 if(!ok)return reply({error:'origin'},403);
 let d;try{const t=await request.text();if(t.length>600)return reply({error:'size'},413);d=JSON.parse(t)}catch{return reply({error:'invalid'},400)}
 const owner=await ownerHash(d?.owner),ip=(request.headers.get('CF-Connecting-IP')||'unknown').slice(0,80);
 if(forget){if(!owner)return reply({error:'invalid'},400);const r=await call({op:'forget',owner,ip});return reply(await r.json(),r.status);}
 if(!validRun(d))return reply({error:'invalid'},400);
 const name=cleanName(d.name);if(!name)return reply({error:'name'},400);
 const r=await call({op:'add',name,score:d.score,words:d.words,map:d.map,bike:d.bike,owner,ip});
 return reply(await r.json(),r.status);
}
export class RideBoard{
 constructor(state){
  this.sql=state.storage.sql;this.hits=new Map();
  this.sql.exec('CREATE TABLE IF NOT EXISTS runs(id INTEGER PRIMARY KEY,day TEXT,key TEXT,name TEXT,score INTEGER,words INTEGER,map INTEGER,bike INTEGER,UNIQUE(day,key))');
  try{this.sql.exec('ALTER TABLE runs ADD COLUMN owner TEXT')}catch{/* already there */}
  this.sql.exec('CREATE INDEX IF NOT EXISTS runs_day ON runs(day,score DESC)');this.sql.exec('CREATE INDEX IF NOT EXISTS runs_score ON runs(score DESC)');
 }
 async fetch(request){
  const d=await request.json(),day=today();
  if(d.op==='top')return Response.json({top:(d.board==='all'
   ?this.sql.exec('SELECT name,MAX(score) score,words FROM runs GROUP BY key ORDER BY score DESC LIMIT 50')
   :this.sql.exec('SELECT name,score,words FROM runs WHERE day=? ORDER BY score DESC LIMIT 50',day)).toArray()});
  const now=Date.now(),h=(this.hits.get(d.ip)||[]).filter(t=>now-t<600000);if(h.length>=20)return Response.json({error:'rate'},{status:429});
  if(this.hits.size>5000)this.hits.clear();h.push(now);this.hits.set(d.ip,h);
  if(d.op==='forget')return Response.json({deleted:this.sql.exec('DELETE FROM runs WHERE owner=?',d.owner).rowsWritten});
  const held=this.sql.exec('SELECT owner FROM runs WHERE day=? AND key=?',day,d.name.toLowerCase()).toArray()[0];
  if(held?.owner&&held.owner!==d.owner)return Response.json({error:'taken'},{status:409});
  // one row per name per day, keeping that day's best run
  this.sql.exec('INSERT INTO runs(day,key,name,score,words,map,bike,owner) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(day,key) DO UPDATE SET score=excluded.score,words=excluded.words,map=excluded.map,bike=excluded.bike,name=excluded.name,owner=COALESCE(excluded.owner,owner) WHERE excluded.score>score',day,d.name.toLowerCase(),d.name,d.score,d.words,d.map,d.bike,d.owner||null);
  // past days: keep the best 2000 rows
  this.sql.exec('DELETE FROM runs WHERE day<? AND id NOT IN (SELECT id FROM runs ORDER BY score DESC LIMIT 2000)',day);
  const best=this.sql.exec('SELECT score FROM runs WHERE day=? AND key=?',day,d.name.toLowerCase()).one().score;
  return Response.json({rank:this.sql.exec('SELECT COUNT(*) n FROM runs WHERE day=? AND score>?',day,best).one().n+1});
 }
}
