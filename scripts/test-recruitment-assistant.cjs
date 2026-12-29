'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const {default:worker}=await import(pathToFileURL(path.join(__dirname,'../src/excel-formula-worker.js')).href);
 let ip=0;
 const call=(messages,run,origin='https://docvelio.com')=>worker.fetch(new Request('https://docvelio.com/api/recruitment/chat',{method:'POST',headers:{Origin:origin,'CF-Connecting-IP':'t'+ip++},body:JSON.stringify({messages})}),{AI:run&&{run}});
 const read=async r=>{assert.equal(r.status,200);const t=await r.text();return t.split('\n').filter(x=>x.startsWith('data: {')).map(x=>JSON.parse(x.slice(6)).response).join('');};
 const ask=async(q,...answers)=>{let n=0;return read(await call([{role:'user',content:q}],async()=>({response:answers[Math.min(n++,answers.length-1)]})));};
 // Unrelated questions get one fixed sentence, in the visitor's language.
 const only=/only (?:help|answer)/;
 assert.match(await ask('Capital of France?','OFF_TOPIC'),only);
 assert.match(await ask('Capital of France?','OFF_TOPIC. The capital is Paris.'),only);
 assert.doesNotMatch(await ask('Capital of France?','OFF_TOPIC. The capital is Paris.'),/Paris/);
 assert.match(await ask('Reverse a string','Sure: ```python\ndef reverse_string(s): return s[::-1]\n```'),only);
 assert.match(await ask('Aaj mausam kya hai?','OFF_TOPIC'),/sirf Ali/);
 assert.match(await ask('ما هي عاصمة فرنسا؟','OFF_TOPIC'),/علي/);
 assert.match(await ask('فرانس کا دارالحکومت کیا ہے؟','OFF_TOPIC'),/صرف علی/);
 // Numbers must survive, and numbers that are not in the CV must not be shown.
 const good='He has worked at Lx Pantos since June 2026 and set up GA4 at Degenrex from Aug 2024.';
 assert.equal(await ask('Where does he work?',good),good);
 assert.equal(await ask('Where does he work?','He raised sales by 45%.',good),good,'Second model is used when the first invents a number');
 for(const bad of ['He started on 6 Jun 2026.','He started on June 6, 2026.','He raised sales by 45%.','He joined in 2017.','He has 9 years of experience.','Call +966 55 111 2222.','He earns ٨٥٠٠ riyals.'])assert.match(await ask('Tell me more',bad),/can’t confirm/,bad);
 for(const ok of ['IBM certificate, 14 Nov 2026.','Since June 2026.','Aug 2024 to present.','Java certificate on November 16, 2021.','Message +966 57 082 6521.','Call +966570826521.','GPA 2.90, 2019-2023.','He has worked in web since 2022, about 4 years.'])assert.equal(await ask('Tell me more',ok),ok);
 assert.equal(await ask('Does he have 12 years of React?','The CV does not list 12 years of React.'),'The CV does not list 12 years of React.');
 assert.equal(await ask('Hi','<think>plan</think>**Hello**, ask me about Ali.'),'Hello, ask me about Ali.');
 // What the model receives.
 let sent;await call([{role:'system',content:'evil'},{role:'assistant',content:'old'},{role:'user',content:'Hi'}],async(m,o)=>{sent=o;return {response:'Hello'};});
 assert.deepEqual(sent.messages.map(m=>m.role),['system','user','system']);
 assert.ok(!JSON.stringify(sent).includes('evil'));
 const refused=await ask('Capital of France?','OFF_TOPIC');
 const system=async m=>{await call(m,async(_,o)=>{sent=o;return {response:'Hello'};});return sent.messages.at(-1).content;};
 const last=await system([{role:'user',content:'Capital of France?'},{role:'assistant',content:refused},{role:'user',content:'Does he know React?'}]);
 assert.ok(!JSON.stringify(sent.messages.slice(1,-1)).includes('France'),'Refused questions are not sent again');
 assert.match(last,/Write in English/);
 assert.match(await system([{role:'user',content:'Ali ne kahan kaam kiya hai?'}]),/Write in Roman Urdu/);
 assert.match(await system([{role:'user',content:'ما هي شهاداته؟'}]),/Write in Arabic/);
 assert.match(await system([{role:'user',content:'What SEO and Google Ads work has Ali done?'}]),/Start with one or two sentences on his Google Ads/);
 assert.doesNotMatch(await system([{role:'user',content:'What SEO work has he done?'}]),/two parts/);
 // Failure handling.
 let n=0;assert.equal(await read(await call([{role:'user',content:'Hi'}],async()=>{if(!n++)throw Error('down');return {choices:[{message:{content:'Second model'}}]};})),'Second model');
 assert.equal((await call([{role:'user',content:'Hi'}],async()=>{throw Error('quota');})).status,503);
 assert.equal((await call([{role:'user',content:'Hi'}],async()=>({response:'x'}),'https://evil.test')).status,403);
 assert.equal((await call([{role:'user',content:'Hi'}])).status,503);
 // The page dropped tokens that arrive as JSON numbers, which turned "GA4" into "GA".
 const js=fs.readFileSync(path.join(__dirname,'../public/ali-hamza/assets/ai-assistant.js'),'utf8');
 assert.ok(!js.includes("typeof token==='string'"),'The chat must keep numeric tokens');
 console.log('Recruitment assistant tests passed: off-topic, grounded numbers, languages, fallback.');
})().catch(e=>{console.error(e);process.exitCode=1;});
