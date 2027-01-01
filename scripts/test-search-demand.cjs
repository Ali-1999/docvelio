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
/* Help sections: run every printed example through the input rules the tools really use. */
const between=(h,id)=>{assert.equal(count(h,'id="'+id+'"'),1,'Section '+id);return h.slice(h.indexOf('id="'+id+'"')).split('</section>')[0];};
const rowsOf=s=>[...s.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(m=>[...m[1].matchAll(/<t[hd][^>]*>([^<]*)<\/t[hd]>/g)].map(c=>plain(c[1])));
const rule=(file,name)=>{
 const src=fs.readFileSync(path.join(root,'assets',file),'utf8'),at=src.indexOf('function '+name+'(');
 assert(at>=0,name+' not found in '+file);
 let depth=0,i=src.indexOf('{',at);
 for(const start=i;i<src.length;i++){if(src[i]==='{')depth++;if(src[i]==='}'&&--depth===0)break;assert(i-start<3000,'Cannot read '+name);}
 return Function('return '+src.slice(at,i+1))();
};
const pages=a=>a.map(n=>n+1).join(',');
{
 const {paper}=require('../public/assets/europe-tools-core.js');
 const rel='image-tools/a4-a3-dpi-pixel-calculator',h=read(rel),rows=rowsOf(between(h,'paper-pixels-table'));
 assert.equal(rows.length,6);
 assert(h.indexOf('id="paper-pixels-table"')<h.indexOf('data-dv-next-tool'),'Paper table should come before the next-tool link');
 for(const row of rows.slice(1)){const size=row[0].split(' ')[0];[72,150,300,600].forEach((dpi,i)=>assert.equal(row[i+1],paper({size,dpi}).pixels.join(' × '),size+' at '+dpi));}
 const known={A5:'1748 × 2480',A4:'2480 × 3508',A3:'3508 × 4961',A2:'4961 × 7016',Letter:'2550 × 3300'};
 for(const [size,px] of Object.entries(known))assert.equal(rows.find(r=>r[0].startsWith(size+' '))[3],px,size+' at 300 DPI');
}
{
 const order=rule('extra-tools.js','order'),rows=rowsOf(between(read('tools/organize-pdf'),'page-order-examples'));
 assert.equal(rows.length,9);
 for(const row of rows.slice(1,6)){assert.equal(String(order(row[1],5).length),row[2]);}
 for(const row of rows.slice(7))assert.equal(pages(order(row[1],6)),row[1]);
 assert.equal(pages(order('1-5',5)),'1,2,3,4,5');assert.equal(pages(order('5-1',5)),'5,4,3,2,1');assert.equal(pages(order('5,1-4',5)),'5,1,2,3,4');assert.equal(pages(order('1,2,2-5',5)),'1,2,2,3,4,5');assert.throws(()=>order('1-6',5));assert.throws(()=>order('1-',5));
 assert.equal(order(Array(25).fill(1).join(','),5).length,25);assert.throws(()=>order(Array(26).fill(1).join(','),5));
}
{
 const select=rule('tools.js','pageSelection'),rows=rowsOf(between(read('tools/remove-pages'),'remove-page-examples'));
 assert.equal(rows.length,6);
 for(const row of rows.slice(1)){const gone=select(row[1],10),left=[...Array(10).keys()].filter(i=>!gone.includes(i));assert.equal(pages(left),pages(select(row[2],10)),row[0]);}
 assert.equal(pages(select('5,8',10)),'5,8');
 for(const bad of ['11','7-5','2,,5','2,','last'])assert.throws(()=>select(bad,10),undefined,bad+' should be rejected');
}
{
 const src=fs.readFileSync(path.join(root,'assets/extra-tools.js'),'utf8');
 const text=between(read('tools/pdf-to-text'),'text-layer-check'),sign=between(read('tools/sign-pdf'),'sign-steps');
 assert.equal(rowsOf(text).length,5);assert.equal(count(sign,'<li>'),5);
 assert(text.includes('extracted-text.txt')&&src.includes("'extracted-text.txt'"));
 assert(sign.includes('signed-copy.pdf')&&src.includes("'signed-copy.pdf'"));
 assert(src.includes("[['last','Last page'],['first','First page']]")&&src.includes('Math.min(size.width*.55,260)')&&src.includes('100*1024*1024'),'Sign PDF changed: review the steps on its page');
}
const listed=[...fs.readFileSync(path.join(root,'sitemap-marketing.xml'),'utf8').matchAll(/<loc>https:\/\/docvelio\.com\/([^<]*)<\/loc>/g)].map(m=>m[1]);
assert(listed.length>=5);
for(const u of listed){const h=read(u);assert(h.includes('rel="canonical" href="https://docvelio.com/'+u+'"'),'Canonical on '+u);assert(!/noindex/.test(h),'Noindex on '+u);}
console.log('PASS: search demand titles, 10 container tables, 10 CBM tables, tool links, 5 help sections and '+listed.length+' marketing sitemap URLs.');
