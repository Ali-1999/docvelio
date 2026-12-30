/* Copies the standalone Tajdeed app into public/ as the LAST build stage.
 * It lives outside public/ so the site-wide stages never add ads, analytics or
 * the shared header to it: its pages promise that staff data stays in the browser.
 */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),src=path.join(root,'tajdeed'),out=path.join(root,'public','tajdeed');
const pages=['index.html','planner/index.html'];
fs.rmSync(out,{recursive:true,force:true});
for(const p of pages){
 const html=fs.readFileSync(path.join(src,p),'utf8');
 if(/googletagmanager|googlesyndication|google-analytics|docvelio-ga4/i.test(html))throw Error('Tracker found in tajdeed/'+p);
 fs.mkdirSync(path.dirname(path.join(out,p)),{recursive:true});
 fs.writeFileSync(path.join(out,p),html);
}
fs.copyFileSync(path.join(src,'share.png'),path.join(out,'share.png'));
console.log('Tajdeed installed: '+pages.length+' pages at /tajdeed/.');
