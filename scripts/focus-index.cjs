/* Marks the pages in unlisted-pages.cjs noindex,follow and removes them from the sitemaps and from hreflang.
 * Runs after every page generator and audit that expects the full set. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../public');
const {isUnlisted,EXPECTED}=require('./unlisted-pages.cjs');
let marked=0,cleaned=0;
function walk(dir){
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,e.name);
  if(e.isDirectory()){walk(file);continue;}
  if(e.name!=='index.html')continue;
  const route=path.relative(root,file).replaceAll('\\','/').replace(/index\.html$/,'');
  const before=fs.readFileSync(file,'utf8');let html=before;
  if(isUnlisted(route)){
   html=html.replace(/<link\b[^>]*\bhreflang=[^>]*>/gi,'').replace(/<meta\b[^>]*\bname=["']robots["'][^>]*>/gi,'');
   html=html.replace('</head>','<meta name="robots" content="noindex,follow"></head>');marked++;
  }else html=html.replace(/<link\b[^>]*\bhreflang=[^>]*>/gi,t=>isUnlisted(t.match(/href="([^"]*)"/)?.[1]||'')?'':t);
  if(html!==before){fs.writeFileSync(file,html,'utf8');cleaned++;}
 }
}
walk(root);
if(marked!==EXPECTED)throw Error('Expected '+EXPECTED+' unlisted pages, marked '+marked);
const xmlFile=path.join(root,'sitemap.xml');
let xml=fs.readFileSync(xmlFile,'utf8');
xml=xml.replace(/\s*<url>[\s\S]*?<\/url>/g,u=>isUnlisted(u.match(/<loc>([^<]*)<\/loc>/)[1])?'':u.replace(/\s*<xhtml:link\b[^>]*\/>/g,l=>isUnlisted(l.match(/href="([^"]*)"/)[1])?'':l));
fs.writeFileSync(xmlFile,xml,'utf8');
const txtFile=path.join(root,'sitemap.txt');
const lines=fs.readFileSync(txtFile,'utf8').trim().split(/\r?\n/).filter(u=>!isUnlisted(u));
fs.writeFileSync(txtFile,lines.join('\n')+'\n','utf8');
const locs=(xml.match(/<loc>/g)||[]).length;
if(locs!==lines.length)throw Error('Sitemaps disagree: '+locs+' and '+lines.length);
console.log('Focus index: '+marked+' translated tool and blog pages set to noindex; '+locs+' URLs left in the sitemaps.');
