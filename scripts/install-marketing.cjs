/* Writes the marketing site into public/ali-hamza/marketing/ as the LAST build stage.
 * Its source lives in marketing/, outside public/, so the site-wide stages never add
 * the Docvelio header, ads or analytics to it. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');
const root=path.resolve(__dirname,'..'),src=path.join(root,'marketing'),out=path.join(root,'public','ali-hamza','marketing');
const pages=require(path.join(src,'pages.cjs'));
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const f of['site.css','site.js'])fs.copyFileSync(path.join(src,f),path.join(out,f));
for(const p of pages){const dir=path.join(out,p.path);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),p.html)}
for(const p of pages){
 const h=p.html;assert.equal((h.match(/<h1/g)||[]).length,1,'One h1 on '+p.path);assert(!/undefined|\[object/.test(h),'Broken template on '+p.path);
 const ids=[...h.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'Duplicate id on '+p.path);
 const d=h.match(/name="description" content="([^"]+)"/)[1];assert(d.length>=110&&d.length<=160,`Description length ${d.length} on /${p.path}`);
 for(const [,u] of h.matchAll(/(?:href|src)="(\/ali-hamza\/[^"#?]*)/g)){const f=path.join(root,'public',u);assert(fs.existsSync(u.endsWith('/')?path.join(f,'index.html'):f),'Missing '+u+' on /'+p.path)}
 for(const [,i] of h.matchAll(/href="#([^"]+)"/g))assert(ids.includes(i),'Missing #'+i+' on /'+p.path);
}
// The main sitemap is closed before this stage, so these pages get their own, listed in robots.txt.
fs.writeFileSync(path.join(root,'public','sitemap-marketing.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>'<url><loc>https://docvelio.com/ali-hamza/marketing/'+p.path+'</loc></url>').join('\n')+'\n</urlset>\n');
assert(fs.readFileSync(path.join(root,'public','robots.txt'),'utf8').includes('/sitemap-marketing.xml'),'robots.txt omits the marketing sitemap');
console.log('Marketing site installed: '+pages.length+' pages at /ali-hamza/marketing/.');
