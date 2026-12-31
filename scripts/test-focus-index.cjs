/* Run after the production build. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../public');
const {isUnlisted,EXPECTED}=require('./unlisted-pages.cjs');
const listed=new Set(fs.readFileSync(path.join(root,'sitemap.txt'),'utf8').trim().split('\n'));
const xml=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
assert.deepEqual(new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])),listed);
for(const [,u] of xml.matchAll(/(?:<loc>|href=")(https:[^<"]+)/g))assert(!isUnlisted(u),'Unlisted URL in sitemap: '+u);
let hidden=0;
(function walk(dir){
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const f=path.join(dir,e.name);if(e.isDirectory()){walk(f);continue;}if(e.name!=='index.html')continue;
  const route=path.relative(root,f).replaceAll('\\','/').replace(/index\.html$/,''),h=fs.readFileSync(f,'utf8');
  const no=/<meta name="robots" content="noindex/.test(h),alt=[...h.matchAll(/<link\b[^>]*hreflang=[^>]*href="([^"]+)"|<link\b[^>]*href="([^"]+)"[^>]*hreflang=/g)].map(m=>m[1]||m[2]);
  if(isUnlisted(route)){hidden++;assert(no,'Not noindex: '+route);assert.equal(alt.length,0,'hreflang left on '+route);}
  else{if(listed.has('https://docvelio.com/'+route))assert(!no,'Listed page is noindex: '+route);for(const u of alt)assert(!isUnlisted(u),route+' points hreflang at '+u);}
 }
})(root);
assert.equal(hidden,EXPECTED);
for(const u of ['','cbm-calculator/','tools/split-pdf/','blog/','pt/','pt/image-tools/resize-image/','zh/shipping-tools/container-capacity-calculator/'])assert(listed.has('https://docvelio.com/'+u),'Missing from sitemap: '+u);
console.log('PASS: '+hidden+' unlisted pages, '+listed.size+' listed URLs, no conflicting hreflang.');
