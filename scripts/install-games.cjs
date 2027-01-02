/* Copies games/ into public/games/ as a late build stage, like the marketing site, so the
 * site-wide stages never add the Docvelio header, ads or analytics to a full-screen game. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');
const root=path.resolve(__dirname,'..'),src=path.join(root,'games'),out=path.join(root,'public','games');
fs.rmSync(out,{recursive:true,force:true});
for(const g of fs.readdirSync(src)){
 const dir=path.join(out,g);fs.cpSync(path.join(src,g),dir,{recursive:true});
 const h=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 assert(h.includes(`<link rel="canonical" href="https://docvelio.com/games/${g}/">`),'Canonical on '+g);
 assert(!/(?:src|href)="https?:\/\/(?!docvelio\.com)/.test(h)&&!/@import|url\(https?:/.test(h),'External request on '+g);
 for(const [,u] of h.matchAll(/(?:src|href)="(?!https?:|#)([^"]+)"/g))assert(fs.existsSync(path.join(dir,u)),'Missing '+u+' on '+g);
 const ids=[...h.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'Duplicate id on '+g);
}
// The game was first live as /games/12-shabd/: links people already shared must keep working.
const redirects=path.join(root,'public','_redirects'),rule='/games/12-shabd/* /games/the-last-ride/:splat 301\n',now=fs.existsSync(redirects)?fs.readFileSync(redirects,'utf8'):'';
if(!now.includes(rule))fs.writeFileSync(redirects,now+rule);
console.log('Games installed at /games/: '+fs.readdirSync(src).join(', ')+'.');
