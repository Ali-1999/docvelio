/* Score validation, name filter and API rules for the The Last Ride leaderboard. */
'use strict';
const assert=require('node:assert'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const {cleanName,validRun,rideApi,ownerHash}=await import(pathToFileURL(path.resolve(__dirname,'../src/ride-board.js')).href);
 assert.equal(cleanName('  Ali   Hamza '),'Ali Hamza');assert.equal(cleanName('<b>علی</b>'),'bعلیb');
 for(const n of['','a','f.u.c.k','Sh1t','www.spam.com','03001234567',5])assert.equal(cleanName(n),'',String(n));
 const run={score:29014,words:12,dist:5323,secs:150,map:0,bike:0};assert(validRun(run));
 for(const x of[{score:9e5},{dist:20000},{words:13},{secs:10},{score:1.5},{map:-1}])assert(!validRun({...run,...x}),JSON.stringify(x));
 const id='0f8fad5b-d9cb-469f-a165-70867728950e',hash=await ownerHash(id);assert(/^[a-f0-9]{32}$/.test(hash)&&!hash.includes(id.slice(0,8)));assert.equal(await ownerHash('short'),null);
 const call=(p,o)=>rideApi(new Request('https://docvelio.com'+p,o),{RIDE_BOARD:{idFromName:x=>x,get:()=>({fetch:async(u,i)=>Response.json({got:JSON.parse(i.body).op})})}},new URL('https://docvelio.com'+p));
 const post=(body,origin='https://docvelio.com')=>call('/api/ride/score',{method:'POST',headers:{Origin:origin},body:JSON.stringify(body)});
 assert.equal((await post({...run,name:'Ali'})).status,200);assert.equal((await post({...run,name:'Ali'},'https://evil.example')).status,403);
 assert.equal((await post({...run,name:'x'})).status,400);assert.equal((await post({name:'Ali'})).status,400);
 assert.equal((await call('/api/ride/top?board=all')).status,200);assert.equal((await rideApi(new Request('https://docvelio.com/api/ride/top'),{},new URL('https://docvelio.com/api/ride/top'))).status,503);
 const forget=body=>call('/api/ride/forget',{method:'POST',headers:{Origin:'https://docvelio.com'},body:JSON.stringify(body)});
 assert.equal((await (await forget({owner:id})).json()).got,'forget');assert.equal((await forget({owner:'x'})).status,400);
 console.log('Ride leaderboard tests OK.');
})().catch(e=>{console.error(e);process.exit(1)});
