'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const languages=['','es','fr','de','pt','ar','hi','id','tr','zh'];
const tools=['organize-pdf','pdf-to-jpg','pdf-to-png','pdf-to-text','sign-pdf','fill-pdf','add-image-to-pdf','compress-image','compress-pdf'];
const root=path.join(__dirname,'..','public');
let count=0;
for(const lang of languages)for(const tool of tools){
 const prefix=lang?lang+'/':'',route=prefix+'tools/'+tool+'/';
 const file=path.join(root,route,'index.html');
 assert(fs.existsSync(file),'Missing route '+route);
 const text=fs.readFileSync(file,'utf8'),canonical='https://docvelio.com/'+route;
 assert(text.includes('rel="canonical" href="'+canonical+'"'),'Missing canonical '+route);
 assert(text.includes('src="/assets/extra-tools.js"'),'Missing functionality '+route);
 assert(text.includes('hreflang="x-default"'),'Missing language alternatives '+route);
 assert(text.includes('data-tool="'+tool+'"'),'Missing function route '+route);
 count++;
}
assert(count===90,'Expected 90 localized tool routes');
const robots=fs.readFileSync(path.join(root,'robots.txt'),'utf8');
assert(robots.includes('Sitemap: https://docvelio.com/sitemap.xml'),'Missing sitemap');
assert(!robots.includes('Disallow: /'),'robots.txt still blocked');
const headers=fs.readFileSync(path.join(root,'_headers'),'utf8');
assert(!headers.includes('noindex'),'Header still blocks indexing');
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
for(const tool of tools)assert(sitemap.includes('<loc>https://docvelio.com/tools/'+tool+'/</loc>'),'Missing sitemap tool '+tool);
for(const locale of languages){
 const home=fs.readFileSync(path.join(root,locale?locale+'/':'','index.html'),'utf8');
 assert(home.includes('DOCVELIO_EXTRA_TOOLS_START'),'Home has no added tools: '+locale);
}
for(const locale of ['','es','ar']){
 const contact=fs.readFileSync(path.join(root,locale?locale+'/':'','contact','index.html'),'utf8');
 assert(contact.includes('alihamzasbr@gmail.com'),'Missing public operator email: '+locale);
}
for(const required of ['docvelio-logo-icon.svg','docvelio-logo.svg','docvelio-social-card.svg','social-sharing.js','social-sharing.css']){
 assert(fs.existsSync(path.join(root,'assets',required)), 'Missing branding asset '+required);
}
for(const locale of languages){
 const prefix=locale?locale+'/':'';
 for(const route of ['index.html','tools/organize-pdf/index.html','tools/edit-pdf/index.html']){
  const html=fs.readFileSync(path.join(root,prefix,route),'utf8');
  assert(html.includes('/assets/social-sharing.js'),'Missing share script: '+prefix+route);
  assert(html.includes('/assets/social-sharing.css'),'Missing share styling: '+prefix+route);
  assert(html.includes('property="og:image"'),'Missing OG image: '+prefix+route);
  assert(html.includes('name="twitter:image"'),'Missing social image: '+prefix+route);
 }
}
console.log('PASS: 90 localized routes, SEO, owner details and build output.');

const shareCode=fs.readFileSync(path.join(root,'assets','social-sharing.js'),'utf8');
const shareStyles=fs.readFileSync(path.join(root,'assets','social-sharing.css'),'utf8');
for(const platform of ['whatsapp','facebook','linkedin','x','telegram']){
 assert(shareCode.includes("id:'"+platform+"'"),'Missing share platform '+platform);
 assert(shareStyles.includes('.dv-share-'+platform),'Missing platform style '+platform);
}
for(const essential of ['dv-sharing--compact','dv-share-buttons','dv-share-icon','dv-share-copy','aria-live','intro.after(panel)','toolPath']){
 assert(shareCode.includes(essential),'Missing compact share behavior '+essential);
}
assert(shareCode.includes('icons.check'),'Copy confirmation must be visual');
assert(shareStyles.includes('@media(max-width:520px)'),'Mobile share styling missing');
assert(!shareStyles.includes('.dv-share-tile'),'Oversized sharing tiles should be removed');
const originalTools=['merge-pdf','split-pdf','rotate-pdf','images-to-pdf','watermark-pdf','remove-pages','view-pdf','edit-pdf','word-editor'];
for(const locale of languages){
 for(const tool of [...originalTools,...tools]){
  const prefix=locale?locale+'/':'';
  const html=fs.readFileSync(path.join(root,prefix,'tools',tool,'index.html'),'utf8');
  assert(html.includes('/assets/social-sharing.js'),'No share icons in '+locale+'/'+tool);
  assert(html.includes('/assets/social-sharing.css'),'No sharing CSS in '+locale+'/'+tool);
 }
}
console.log('PASS: compact social icons available on 180 tool pages across 10 languages.');


/* Enforce one consistent server-rendered header and meaningful content on all routes. */
const htmlPages=[];
function listPages(folder){
 for(const f of fs.readdirSync(folder,{withFileTypes:true}).filter(e=>e.name!=='profile-template')){
  const absolute=path.join(folder,f.name);
  if(f.isDirectory())listPages(absolute);
  else if(f.name.endsWith('.html'))htmlPages.push(absolute);
 }
}
listPages(root);
assert(htmlPages.length===584,'Expected 583 index pages plus custom 404, got '+htmlPages.length);
const headerTemplates=new Map(),titles=new Set(),pageTitles=new Map();
let tips=0,headCount=0;
for(const file of htmlPages){
 const rel=path.relative(root,file).replaceAll('\\','/');
 if(!rel.endsWith('/index.html')&&rel!=='index.html')continue;
 const parts=rel.split('/');
 const locale=['es','fr','de','pt','ar','hi','id','tr','zh'].includes(parts[0])?parts.shift():'en';
 const route=parts.slice(0,-1).join('/');
 const html=fs.readFileSync(file,'utf8');
 assert(html.includes('<main'),'No main content: '+rel);
 const nav=(html.match(/<header\b[^>]*>[\s\S]*?<\/header>/gi)||[]);
 assert(nav.length===1,'Expected exactly one header: '+rel);
 if(route==='ali-hamza'){
  assert(/class="[^"]*site-header[^"]*"/.test(nav[0]),'Portfolio-owned header missing');
  assert(!nav[0].includes('data-dv-unified="1"'),'Docvelio global header must not be used on portfolio');
  assert(!html.includes('href="/assets/shared-header.css"'),'Docvelio shared header CSS must not be injected on portfolio');
  assert(!/<footer\\b/.test(html),'Portfolio footer should be removed as requested');
  assert(html.includes('class="whatsapp-float"'),'Sticky WhatsApp contact missing');
 }else{
  assert(nav[0].includes('data-dv-unified="1"'),'Missing shared header: '+rel);
  assert(nav[0].includes('aria-controls="dv-primary-nav"'),'Mobile navigation not accessible: '+rel);
  assert(nav[0].includes('id="language-select"'),'Language switcher missing: '+rel);
  assert(nav[0].includes('data-page="'+route+'"'),'Language switcher wrong route: '+rel);
  const norm=nav[0].replace(/data-page="[^"]*"/,'data-page=""');
  if(!headerTemplates.has(locale))headerTemplates.set(locale,norm);
  assert.equal(norm,headerTemplates.get(locale),'Header differs in language '+locale+': '+rel);
  assert(html.includes('href="/assets/shared-header.css"'),'Shared CSS missing: '+rel);
 }
 assert(html.includes('data-dv-editorial="1"') || route==='ali-hamza' || route==='blog' || route.startsWith('blog/') || (route==='image-editor'||route.startsWith('image-tools/')||route==='cbm-calculator'||route.startsWith('shipping-tools/') || ['tools/qr-code-generator','tools/barcode-generator'].includes(route)),'Missing relevant page content: '+rel);
 const heading=(html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi)||[]);
 assert(heading.length===1,'Missing or duplicated page heading: '+rel);
 const title=html.match(/<title>([\s\S]*?)<\/title>/i)?.[1];
 assert(title&&title.length>10,'Title is missing or thin: '+rel);
 assert(/<meta\b[^>]*name="description"|<meta\b[^>]*content="[^"]+" name="description"/i.test(html),'Missing SEO description: '+rel);
 assert(/<link\b[^>]*rel="canonical"|<link\b[^>]*href="https:\/\/docvelio\.com\/[^"]*" rel="canonical"/i.test(html),'Missing self canonical: '+rel);
 assert(html.includes('hreflang="x-default"'),'Missing multilingual alternate: '+rel);
 const url='https://docvelio.com/'+rel.replace(/index\.html$/,'');
 assert(html.includes(url),'Absolute page URL missing: '+rel);
 if(route.startsWith('tools/') && !['tools/qr-code-generator','tools/barcode-generator'].includes(route)){
  assert(html.includes('class="dv-related-links"'),'Tool links missing: '+rel);
  tips++;
 }
 headCount++;
}
assert.equal(headerTemplates.size,10,'All ten language headers are not present');
assert.equal(tips,180,'Expected tool-specific guidance on all 180 tool pages');
assert.equal(headCount,583);
console.log('PASS: identical header per locale, 583 meaningful pages, 180 tool guidance sections and metadata');


/* Layout regression: the tool guide must be contained and follow the workspace,
 * not be rendered flush-left below the entire page (reported on Edit PDF).
 */
for(const locale of languages){
 const prefix=locale?locale+'/':'';
 for(const slug of [...originalTools,...tools]){
  const file=path.join(root,prefix+'tools/'+slug+'/index.html');
  const html=fs.readFileSync(file,'utf8');
  const article='<section class="dv-editorial-zone"';
  const articleAt=html.indexOf(article),mainAt=html.indexOf('<main');
  assert(articleAt>mainAt,'Guidance missing or outside main: '+prefix+slug);
  assert(html.indexOf('</main>')>articleAt,'Guidance inserted after main: '+prefix+slug);
  assert(html.includes('<div class="container dv-editorial-container">'),'Guidance has no responsive page container: '+prefix+slug);
  const pattern=/<\/?section\b[^>]*>/gi;
  pattern.lastIndex=mainAt;
  let depth=0,firstEnd=-1,started=false,match;
  while((match=pattern.exec(html))){
   if(match[0].startsWith('</')){
    depth--;
    if(started&&depth===0){firstEnd=pattern.lastIndex;break;}
   }else{depth++;started=true;}
  }
  assert.equal(articleAt,firstEnd,'Guidance must follow the tool workspace: '+prefix+slug);
  assert(html.includes('class="dv-related-links"'),'Related tools missing: '+prefix+slug);
 }
}
for(const locale of languages){
 const prefix=locale?locale+'/':'';
 for(const slug of ['','about/','privacy/','guides/']){
  const p=path.join(root,prefix+slug+'index.html');
  const html=fs.readFileSync(p,'utf8');
  assert(html.includes('<div class="container dv-editorial-container">'),'Non-tool editorial layout is not contained: '+prefix+slug);
 }
}
const editPage=fs.readFileSync(path.join(root,'tools/edit-pdf/index.html'),'utf8');
assert(editPage.indexOf('class="dv-editorial-zone"')<editPage.indexOf('class="container seo-help"'),
 'Edit PDF guidance should precede its additional help article');
console.log('PASS: 180 in-flow tool guidance cards and 40 other aligned page sections.');


/* October 2026 SEOptimer remediation regression checks. */
const homepage=fs.readFileSync(path.join(root,'index.html'),'utf8');
const pageTitle=homepage.match(/<title>(.*?)<\/title>/i)?.[1]||'';
assert.equal(pageTitle,'Free PDF Tools, Word Editor &amp; Image Tools | Docvelio');
const metaTag=(homepage.match(/<meta\b[^>]*name="description"[^>]*>/i)||[])[0]||'';
const homeDesc=metaTag.match(/content="([^"]+)"/)?.[1]||'';
assert(homeDesc.length>=120&&homeDesc.length<=160,'Homepage description length is not meaningful: '+homeDesc.length);
assert(homepage.includes('<h1>Free PDF, Word &amp; image tools.'),'Homepage H1 does not describe the full tool offering');
assert(homepage.includes('class="section dv-home-seo"'),'Missing people-first homepage guidance');
assert(homepage.includes('/assets/seo-content.css'),'Missing homepage SEO styling');
const pagesForAlt=[];
function collectHtml(folder){
 for(const item of fs.readdirSync(folder,{withFileTypes:true}).filter(e=>e.name!=='profile-template')){
  const full=path.join(folder,item.name);
  if(item.isDirectory())collectHtml(full);
  else if(item.name==='index.html')pagesForAlt.push(full);
 }
}
collectHtml(root);
for(const file of pagesForAlt){
 const content=fs.readFileSync(file,'utf8');
 const tags=content.match(/<img\b[^>]*>/gi)||[];
 for(const tag of tags)assert(/\balt="[^"]*"/i.test(tag),'Image is missing alt: '+file);
}
assert(fs.existsSync(path.join(root,'llms.txt')),'Missing optional llms.txt');
assert(fs.existsSync(path.join(root,'sitemap.txt')),'Missing TXT sitemap fallback');
const generatedSitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
assert((generatedSitemap.match(/<url>/g)||[]).length===583,'Missing sitemap routes');
assert(!/X-Robots-Tag:\s*noindex/i.test(fs.readFileSync(path.join(root,'_headers'),'utf8')),'X-Robots-Tag blocks indexing');
console.log('PASS: SEOptimer remediation, title, description, image alt attributes and sitemap count.');

/* New blog cluster: ten distinct topic pages with localized content,
 * discoverable site-wide navigation and all reciprocal hreflang links.
 */
const postSlugs=[
 'how-to-edit-pdf-online','how-to-merge-pdf-files',
 'split-pdf-extract-pages','compress-pdf-file-size',
 'convert-pdf-to-jpg-png','convert-images-to-pdf',
 'how-to-sign-pdf-online','fill-pdf-forms-online',
 'extract-text-scanned-pdf-ocr','organize-rotate-delete-pdf-pages'
];
const articleTitles=new Set();
for(const lang of languages){
 const prefix=lang?lang+'/':'',indexPath=path.join(root,prefix+'blog/index.html');
 assert(fs.existsSync(indexPath),'Missing localized blog listing '+lang);
 const index=fs.readFileSync(indexPath,'utf8');
 assert(index.includes('class="dv-blog-grid"'),'Blog index cards missing '+lang);
 assert(index.includes('hreflang="x-default"'),'Missing blog index language links '+lang);
 const guideIndex=fs.readFileSync(path.join(root,prefix+'guides/index.html'),'utf8');
 const home=fs.readFileSync(path.join(root,prefix+'index.html'),'utf8');
 assert(home.includes('class="dv-blog-discovery"'),'Blog homepage links missing '+lang);
 assert(guideIndex.includes('class="dv-blog-discovery"'),'Blog guide-index links missing '+lang);
 for(const slug of postSlugs){
  const relative=prefix+'blog/'+slug+'/';
  const text=fs.readFileSync(path.join(root,relative,'index.html'),'utf8');
  const title=text.match(/<title>(.*?)<\/title>/i)?.[1];
  assert(title && Array.from(title).length>=(lang==='zh'?12:lang==='ar'||lang==='hi'?17:26),'Blog title too short: '+relative);
  if(!lang)articleTitles.add(title);
  assert(text.includes('href="https://docvelio.com/'+relative+'"'),'Missing canonical URL: '+relative);
  assert(text.includes('class="dv-blog-article"'),'Blog article missing: '+relative);
  assert(text.includes('class="dv-blog-related"'),'Blog related reading missing: '+relative);
  assert(text.includes('src="/assets/social-sharing.js"'),'Blog social share missing: '+relative);
  assert(text.includes('data-dv-unified="1"'),'Blog has no shared header: '+relative);
  assert(text.includes('href="'+(prefix?'/'+prefix:'/')+'blog/"'),'Blog navigation missing: '+relative);
  if(!lang){
   const visible=text.match(/<article class="dv-blog-article">([\s\S]*?)<\/article>/)?.[1]||'';
   assert(visible.replace(/<[^>]*>/g,' ').trim().split(/\s+/).length>=280,'English article is too thin: '+relative);
  }
 }
}
assert.equal(articleTitles.size,10,'Expected 10 distinct English blog titles');
assert((generatedSitemap.match(/<url>/g)||[]).length===583,'Blog sitemap coverage missing');
console.log('PASS: 100 localized topic pages, 10 blog indexes, 10 different English topics and multilingual discovery links.');

const portfolioPath=path.join(root,'ali-hamza','index.html');
assert(fs.existsSync(portfolioPath),'Ali Hamza portfolio route missing');
const portfolio=fs.readFileSync(portfolioPath,'utf8');
// An avatar may be present in the repo but unreadable due to a truncated binary upload.
// Verify the actual referenced asset, not just its filename or HTTP status.
const avatarReferences=[...portfolio.matchAll(/\/ali-hamza\/assets\/([a-z0-9-]+\.webp)\?v=\d+/g)].map(match=>match[1]);
assert(avatarReferences.length>=3,'Portfolio avatar references missing');
for(const avatarFilename of new Set(avatarReferences)){
  const avatarPath=path.join(root,'ali-hamza','assets',avatarFilename);
  assert(fs.existsSync(avatarPath),'Referenced avatar does not exist: '+avatarFilename);
  const avatar=fs.readFileSync(avatarPath);
  assert(avatar.length>=12&&avatar.toString('ascii',0,4)==='RIFF'&&avatar.toString('ascii',8,12)==='WEBP','Invalid WebP avatar: '+avatarFilename);
  assert(avatar.readUInt32LE(4)+8===avatar.length,'Truncated WebP avatar: '+avatarFilename);
}

assert(portfolio.includes('data-dv-editorial="1"'),'Portfolio editorial marker missing');
assert(/class="[^"]*site-header[^"]*"/.test(portfolio)&&!/<footer\\b/.test(portfolio),'Portfolio-owned header present and footer removed');
assert(!portfolio.includes('dv-global-header')&&!portfolio.includes('data-dv-unified="1"'),'Docvelio global header must not be injected into portfolio');
assert(portfolio.includes('https://wa.me/966570826521'),'Portfolio WhatsApp contact link missing');
assert(portfolio.includes('class="whatsapp-float"')&&portfolio.includes('aria-label="Chat with Ali Hamza on WhatsApp"'),'Sticky WhatsApp CTA missing');
assert(portfolio.includes('id="aiRecruitPanel"')&&portfolio.includes('id="aiRecruitLauncher"'),'AI recruitment assistant widget missing');
assert(portfolio.includes('assets/ai-assistant.css')&&portfolio.includes('assets/ai-assistant.js'),'AI recruitment assets are not loaded');
const aiAssistantJs=fs.readFileSync(path.join(root,'ali-hamza','assets','ai-assistant.js'),'utf8');
const aiAssistantCss=fs.readFileSync(path.join(root,'ali-hamza','assets','ai-assistant.css'),'utf8');
assert.doesNotThrow(()=>new Function(aiAssistantJs),'AI recruitment assistant JavaScript must parse without syntax errors');
assert(aiAssistantJs.includes('/api/recruitment/chat')&&!aiAssistantJs.includes('/api/recruitment/book'),'AI assistant must use chat only, without interview booking');
assert(aiAssistantJs.includes('visualViewport')&&aiAssistantCss.includes('--ai-vv-height'),'AI assistant must keep its composer above the mobile keyboard');
assert(!portfolio.includes('class="hero-copy"'),'Portfolio must not use .hero-copy, which Docvelio scripts inject a logo into');
assert(aiAssistantJs.includes('aria-live')||portfolio.includes('aria-live="polite"'),'AI recruitment status is not announced accessibly');
assert(aiAssistantCss.includes('.ai-recruit-panel')&&aiAssistantCss.includes('@media(max-width:560px)'),'AI recruitment responsive styles missing');
const workerSource=fs.readFileSync(path.join(__dirname,'..','src','excel-formula-worker.js'),'utf8');
for(const endpoint of ['/api/recruitment/chat','/api/recruitment/availability','/api/recruitment/book'])assert(workerSource.includes(endpoint),'Missing recruitment endpoint '+endpoint);
assert(workerSource.includes('GOOGLE_REFRESH_TOKEN')&&workerSource.includes('sendUpdates=all'),'Google Calendar invitation integration missing');
const wranglerConfig=JSON.parse(fs.readFileSync(path.join(__dirname,'..','wrangler.jsonc'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,''));
assert(!wranglerConfig.analytics_engine_datasets?.length,'Deployment must not require an Analytics Engine dataset');
assert(!workerSource.includes('RECRUITMENT_ANALYTICS')&&!workerSource.includes('/api/recruitment/metrics')&&!aiAssistantJs.includes('/api/recruitment/metrics'),'Unsupported recruitment metrics integration must be removed');
const portfolioCss=fs.readFileSync(path.join(root,'ali-hamza','assets','styles.css'),'utf8');
assert(portfolioCss.includes('--paper:#EEF1F6')&&portfolioCss.includes('--pen:#2D5BFF')&&portfolioCss.includes('html[data-theme]{'),'Portfolio colour system missing or not scoped above injected :root variables');
assert(portfolio.includes('class="project-card glass"')&&portfolio.includes('Docvelio')&&portfolio.includes('Applinovo')&&portfolio.includes('Asan Education'),'Portfolio project cards missing');
assert(portfolioCss.includes('.project-grid{display:grid')&&portfolioCss.includes('.project-card{overflow:hidden'),'Responsive project-card layout missing');
assert(portfolio.includes('id="langToggle"')&&portfolio.includes('id="themeToggle"'),'Bilingual and theme controls missing');
assert(portfolio.includes('id="techTimeline"')&&portfolio.includes('Warehouse Administrator')&&!portfolio.includes('id="opsTimeline"'),'Unified experience timeline with Riyadh operations role last missing');
assert(portfolio.indexOf('id="projects"')<portfolio.indexOf('id="experience"'),'Recruiter-focused projects-before-experience order missing');
assert(portfolio.includes('Message me on WhatsApp')&&!portfolio.includes('data-open-interview')&&!portfolio.includes('aiRecruitBooking'),'Portfolio must lead with WhatsApp and have no interview booking UI');
assert(portfolio.includes('Transferable Iqama')&&portfolio.includes('Available immediately'),'Recruiter availability facts missing');
const additionalProjects=portfolio.match(/<ul class="project-grid portfolio-list"[^>]*>([\s\S]*?)<\/ul>/)?.[1] || '';
assert.equal((additionalProjects.match(/<li class="portfolio-entry glass">/g)||[]).length,13,'Expected 13 additional portfolio projects');
assert(portfolio.includes('https://elorawell.com/')&&portfolio.includes('https://ecogreensolution.co.uk/')&&(portfolio.match(/class="project-card glass"/g)||[]).length===5,'Elora Well and Eco Green featured project cards missing');
const tayyarImages=[...portfolio.matchAll(/(?:href|src|poster)="(assets\/projects\/tayyar[^"]+)"/g)].map(match=>match[1]);
assert(portfolio.includes('id="tayyar"')&&tayyarImages.length>=17,'Tayyar product gallery missing');
for(const file of tayyarImages)assert(fs.existsSync(path.join(root,'ali-hamza',file)),'Tayyar gallery file missing: '+file);
const rabitaImages=[...portfolio.matchAll(/(?:href|src)="(assets\/projects\/rabita[^"]+)"/g)].map(match=>match[1]);
assert(portfolio.includes('id="rabita"')&&rabitaImages.length===9,'Rabita product gallery missing');
for(const file of rabitaImages)assert(fs.existsSync(path.join(root,'ali-hamza',file)),'Rabita gallery file missing: '+file);
assert(workerSource.includes('Rabita (https://docvelio.com/ali-hamza/#rabita'),'Recruitment assistant Rabita facts are missing');
assert(workerSource.includes('Tayyar (https://docvelio.com/ali-hamza/#tayyar'),'Recruitment assistant Tayyar facts are missing');
assert(portfolio.includes('href="#certifications"'),'Portfolio certificate navigation is missing');
assert(portfolio.includes('id="reviews"')&&portfolio.includes('Stephen Rogan')&&portfolio.includes('linkedin.com/services/page/2819a6323816788b80'),'LinkedIn client review section missing');
const certificateSection=portfolio.match(/<section [^>]*id="certifications"[^>]*>([\s\S]*?)<\/section>/)?.[1] || '';
const certificatePdfs=[...certificateSection.matchAll(/href="assets\/certificates\/([a-z-]+\.pdf)" download/g)].map(match=>match[1]);
const verificationLinks=[...certificateSection.matchAll(/href="https:\/\/coursera\.org\/verify\/([A-Z0-9]+)"/g)].map(match=>match[1]);
assert.equal(new Set(certificatePdfs).size,7,'Expected seven distinct downloadable certificates');
assert.equal(new Set(verificationLinks).size,7,'Expected seven distinct Coursera verification links');
for(const filename of certificatePdfs){
 const pdf=fs.readFileSync(path.join(root,'ali-hamza','assets','certificates',filename));
 assert.equal(pdf.subarray(0,5).toString(),'%PDF-','Invalid certificate PDF: '+filename);
}
assert(workerSource.includes('https://docvelio.com/ali-hamza/#certifications')&&
       workerSource.includes('Introduction to Cybersecurity Tools & Cyberattacks'),'Recruitment assistant certificate facts are missing');
assert(portfolioCss.includes('.whatsapp-float{position:fixed'),'Sticky WhatsApp styling missing');
for(const script of ['site-shell.cjs','final-global-shell.cjs']){
 const source=fs.readFileSync(path.join(__dirname,script),'utf8');
 assert(source.includes("rel==='ali-hamza/index.html'"),'Standalone portfolio exclusion missing from '+script);
}
console.log('PASS: Ali Hamza standalone portfolio keeps its own header with no footer, Kan3an-inspired glass dashboard, bilingual controls and responsive project cards and sticky WhatsApp CTA.');
