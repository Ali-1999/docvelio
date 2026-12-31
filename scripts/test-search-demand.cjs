/* Checks the generated output of scripts/search-demand-content.cjs. Run after the production build. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../public');
const {containers}=require('../public/assets/cargo-core.js');
const read=rel=>fs.readFileSync(path.join(root,rel,'index.html'),'utf8');
const count=(h,s)=>h.split(s).length-1;
const plain=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const titleOf=h=>plain(h.match(/<title>([^<]*)<\/title>/)[1]);
const metaOf=(h,k,v)=>{const t=(h.match(/<meta\b[^>]*>/g)||[]).find(x=>x.includes(k+'="'+v+'"'));return plain(t.match(/content="([^"]*)"/)[1]);};
const titles=new Map();
const check=(rel,min)=>{
 const h=read(rel),t=titleOf(h),d=metaOf(h,'name','description');
 assert(!titles.has(t),'Duplicate title '+t+' on '+rel);titles.set(t,rel);
 assert(d.length>=min&&d.length<=165,'Description length '+d.length+' on '+rel);
 assert(!/undefined|NaN|\{[abc]\}/.test(t+d),'Broken text on '+rel);
 assert.equal(metaOf(h,'property','og:title'),t,'og:title differs on '+rel);
 assert.equal(metaOf(h,'property','og:description'),d,'og:description differs on '+rel);
 for(const [,j] of h.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g))JSON.parse(j);
 assert.equal(count(h,'<h1'),1,'H1 count on '+rel);
 return h;
};
for(const s of ['compress-pdf','merge-pdf','sign-pdf','fill-pdf','pdf-to-jpg','pdf-to-png','pdf-to-text','images-to-pdf','add-image-to-pdf','compress-image','organize-pdf','remove-pages','rotate-pdf','watermark-pdf'])check('tools/'+s,90);
for(const lang of ['','es/','fr/','de/','pt/','ar/','hi/','id/','tr/','zh/']){
 const h=check(lang+'shipping-tools/container-capacity-calculator',lang==='zh/'?40:90);
 assert.equal(count(h,'id="container-table"'),1,'Container table on '+lang);
 const table=h.slice(h.indexOf('id="container-table"')).split('</table>')[0];
 assert.equal(count(table,'<tr>'),4);
 for(const c of containers)assert(table.replace(/,/g,'.').includes('>'+c.volume.toFixed(1)+'<'),'Table disagrees with the calculator: '+c.id+' '+lang);
 const cbm=read(lang+'cbm-calculator');
 assert.equal(count(cbm,'id="cbm-equivalents"'),1,'CBM table on '+lang);
 for(const v of ['35.31','166.67'])assert(cbm.replace(/,/g,'.').includes(v),v+' missing on '+lang);
}
for(const [a,b] of [['tools/barcode-generator','tools/qr-code-generator'],['tools/qr-code-generator','tools/barcode-generator'],['calculators/sepa-qr-code-generator','tools/qr-code-generator'],['calculators/euro-pallet-stacking-calculator','tools/barcode-generator'],['shipping-tools/multiple-carton-cbm-calculator','tools/barcode-generator']])
 assert(read(a).split('data-dv-next-tool="1"')[1].includes('href="/'+b+'/"'),a+' does not link to '+b);
const listed=[...fs.readFileSync(path.join(root,'sitemap-marketing.xml'),'utf8').matchAll(/<loc>https:\/\/docvelio\.com\/([^<]*)<\/loc>/g)].map(m=>m[1]);
assert(listed.length>=5);
for(const u of listed){const h=read(u);assert(h.includes('rel="canonical" href="https://docvelio.com/'+u+'"'),'Canonical on '+u);assert(!/noindex/.test(h),'Noindex on '+u);}
console.log('PASS: search demand titles, 10 container tables, 10 CBM tables, tool links and '+listed.length+' marketing sitemap URLs.');
