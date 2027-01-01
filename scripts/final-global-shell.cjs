'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..','public');
const langs=['en','es','fr','de','pt','ar','hi','id','tr','zh'];
const labels={
 en:['PDF Tools','Image Tools','Calculators','Fun Tools','Resources','All PDF Tools','Edit PDF','Merge PDF','Compress PDF','Word Editor','Image Studio','Resize Image','Crop Image','Convert Image','CBM Calculator','Volumetric Weight','Spin the Wheel','Guides','Blog','About','Contact','Language','Menu','All Tools','Container Capacity'],
 es:['Herramientas PDF','Imágenes','Calculadoras','Diversión','Recursos','Todas las herramientas PDF','Editar PDF','Unir PDF','Comprimir PDF','Editor de Word','Editor de imágenes','Cambiar tamaño de imagen','Recortar imagen','Convertir imagen','Calculadora CBM','Peso volumétrico','Ruleta de nombres','Guías','Blog','Acerca de','Contacto','Idioma','Menú','Todas las herramientas','Capacidad de contenedores'],fr:['Outils PDF','Images','Calculateurs','Loisirs','Ressources','Tous les outils PDF','Modifier un PDF','Fusionner des PDF','Compresser un PDF','Éditeur Word','Éditeur d’images','Redimensionner une image','Recadrer une image','Convertir une image','Calculateur CBM','Poids volumétrique','Roue des noms','Guides','Blog','À propos','Contact','Langue','Menu','Tous les outils','Capacité des conteneurs'],de:['PDF-Tools','Bilder','Rechner','Zufall','Ressourcen','Alle PDF-Tools','PDF bearbeiten','PDF zusammenfügen','PDF komprimieren','Word-Editor','Bildeditor','Bildgröße ändern','Bild zuschneiden','Bild umwandeln','CBM-Rechner','Volumengewicht','Glücksrad','Anleitungen','Blog','Über uns','Kontakt','Sprache','Menü','Alle Tools','Containerkapazität'],pt:['Ferramentas PDF','Imagens','Calculadoras','Diversão','Recursos','Todas as ferramentas PDF','Editar PDF','Juntar PDF','Comprimir PDF','Editor de Word','Editor de imagens','Redimensionar imagem','Cortar imagem','Converter imagem','Calculadora CBM','Peso cubado','Roleta de nomes','Guias','Blog','Sobre','Contato','Idioma','Menu','Todas as ferramentas','Capacidade de contêineres'],ar:['أدوات PDF','أدوات الصور','الحاسبات','أدوات ممتعة','الموارد','كل أدوات PDF','تحرير PDF','دمج PDF','ضغط PDF','محرر Word','محرر الصور','تغيير حجم الصورة','قص الصورة','تحويل الصورة','حاسبة CBM','الوزن الحجمي','عجلة الأسماء','الأدلة','المدونة','من نحن','اتصل بنا','اللغة','القائمة','كل الأدوات','سعة الحاويات'],hi:['PDF टूल','इमेज टूल','कैलकुलेटर','मज़ेदार टूल','संसाधन','सभी PDF टूल','PDF संपादित करें','PDF जोड़ें','PDF कंप्रेस करें','Word एडिटर','इमेज एडिटर','इमेज का आकार बदलें','इमेज क्रॉप करें','इमेज बदलें','CBM कैलकुलेटर','वॉल्यूमेट्रिक वज़न','नामों का पहिया','गाइड','ब्लॉग','परिचय','संपर्क','भाषा','मेनू','सभी टूल','कंटेनर क्षमता'],id:['Alat PDF','Alat Gambar','Kalkulator','Alat Acak','Sumber','Semua Alat PDF','Edit PDF','Gabungkan PDF','Kompres PDF','Editor Word','Editor Gambar','Ubah Ukuran Gambar','Potong Gambar','Konversi Gambar','Kalkulator CBM','Berat Volumetrik','Roda Nama','Panduan','Blog','Tentang','Kontak','Bahasa','Menu','Semua Alat','Kapasitas Kontainer'],tr:['PDF Araçları','Görseller','Hesaplayıcılar','Eğlence','Kaynaklar','Tüm PDF Araçları','PDF Düzenle','PDF Birleştir','PDF Sıkıştır','Word Düzenleyici','Görsel Düzenleyici','Görsel Boyutlandır','Görsel Kırp','Görsel Dönüştür','CBM Hesaplayıcı','Hacimsel Ağırlık','İsim Çarkı','Rehberler','Blog','Hakkında','İletişim','Dil','Menü','Tüm Araçlar','Konteyner Kapasitesi'],zh:['PDF 工具','图片工具','计算器','趣味工具','资源','全部 PDF 工具','编辑 PDF','合并 PDF','压缩 PDF','Word 编辑器','图片编辑器','调整图片大小','裁剪图片','转换图片','CBM 计算器','体积重量','名字转盘','指南','博客','关于','联系我们','语言','菜单','全部工具','集装箱容量']
};
const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const excelFormulaLabels={
 en:'Excel Formula Generator',
 es:'Generador de fórmulas de Excel',
 fr:'Générateur de formules Excel',
 de:'Excel-Formelgenerator',
 pt:'Gerador de fórmulas do Excel',
 ar:'منشئ صيغ Excel',
 hi:'Excel फ़ॉर्मूला जनरेटर',
 id:'Generator Rumus Excel',
 tr:'Excel Formül Oluşturucu',
 zh:'Excel 公式生成器'
};
const europeToolLinks=['/calculators/euro-pallet-stacking-calculator/','/image-tools/a4-a3-dpi-pixel-calculator/','/calculators/sepa-qr-code-generator/','/image-tools/bleed-print-margin-calculator/','/calculators/rf-creditor-reference-generator/'];
const europeLabels={
 en:['Euro Pallet Calculator','A4/A3 DPI Calculator','SEPA QR Code','Print Bleed Calculator','RF Reference Generator'],
 es:['Calculadora de palés EUR','Calculadora DPI A4/A3','Código QR SEPA','Calculadora de sangrado','Generador referencia RF'],
 fr:['Calculateur de palettes EUR','Calculateur DPI A4/A3','QR de paiement SEPA','Calculateur de fond perdu','Générateur de référence RF'],
 de:['Europaletten-Rechner','A4/A3 DPI Rechner','SEPA-QR-Code','Beschnitt-Rechner','RF-Referenzgenerator'],
 pt:['Calculadora de paletes EUR','Calculadora DPI A4/A3','Código QR SEPA','Calculadora de sangria','Referência RF'],
 ar:['حاسبة منصات اليورو','حاسبة DPI لأحجام A4/A3','رمز SEPA QR','حاسبة هوامش الطباعة','منشئ مرجع RF'],
 hi:['यूरो पैलेट कैलकुलेटर','A4/A3 DPI कैलकुलेटर','SEPA QR कोड','प्रिंट ब्लीड कैलकुलेटर','RF रेफ़रेंस जनरेटर'],
 id:['Kalkulator Palet Euro','Kalkulator DPI A4/A3','Kode QR SEPA','Kalkulator Bleed Cetak','Generator Referensi RF'],
 tr:['Euro Palet Hesaplayıcı','A4/A3 DPI Hesaplayıcı','SEPA QR Kodu','Baskı Taşma Hesaplayıcı','RF Referans Oluşturucu'],
 zh:['欧标托盘计算器','A4/A3 DPI 计算器','SEPA 支付二维码','印刷出血计算器','RF 收款参考号生成器']
};
const options=[['en','English'],['es','Español'],['fr','Français'],['de','Deutsch'],['pt','Português'],['ar','العربية'],['hi','हिन्दी'],['id','Bahasa Indonesia'],['tr','Türkçe'],['zh','简体中文']];
const a=(href,name)=>'<a href="'+href+'">'+esc(name)+'</a>';
function menu(title,items){return '<details class="dv-mega"><summary>'+esc(title)+'<span aria-hidden="true" class="dv-chevron">⌄</span></summary><div class="dv-mega-panel">'+items.map(x=>a(...x)).join('')+'</div></details>';}
function header(lang,route){
 const l=labels[lang];if(l.length!==labels.en.length)throw Error('Incomplete navigation labels: '+lang);
 const base=lang==='en'?'/':'/'+lang+'/';
 const local=r=>base+r;
 const groups=[
 menu(l[0],[[local(''),l[23]],[local('tools/edit-pdf/'),l[6]],[local('tools/merge-pdf/'),l[7]],[local('tools/compress-pdf/'),l[8]],[local('tools/word-editor/'),l[9]]]),
 menu(l[1],[[local('image-editor/'),l[10]],[local('image-tools/resize-image/'),l[11]],[local('image-tools/crop-image/'),l[12]],[local('image-tools/convert-image/'),l[13]]]),
 menu(l[2],[...europeToolLinks.map((url,i)=>[url,europeLabels[lang][i]]),['/excel-formula-generator/',excelFormulaLabels[lang]],[local('cbm-calculator/'),l[14]],[local('shipping-tools/volumetric-weight-calculator/'),l[15]],[local('shipping-tools/container-capacity-calculator/'),l[24]]]),
 menu(l[3],[['/wheel-of-names/',l[16]]]),
 menu(l[4],[[local('guides/'),l[17]],[local('blog/'),l[18]],[local('about/'),l[19]],[local('contact/'),l[20]]])
 ].join('');
 return '<header class="header dv-site-header dv-global-header" data-dv-unified="1"><nav class="container dv-global-nav" aria-label="Main navigation">'+
 '<a class="brand dv-global-brand" href="'+base+'" aria-label="Docvelio"><span class="brandmark"><img src="/assets/docvelio-logo-icon.svg" width="34" height="34" alt=""></span><span>Docvelio<span class="branddot">.</span></span></a>'+
 '<div class="links dv-global-links" id="dv-primary-nav">'+groups+'</div>'+
 '<div class="nav-actions dv-global-actions"><label class="dv-language-label" for="language-select"><span aria-hidden="true">🌐</span><span class="sr-only">'+esc(l[21])+'</span><select id="language-select" aria-label="'+esc(l[21])+'" data-page="'+esc(route)+'">'+options.map(([v,n])=>'<option value="'+v+'"'+(v===lang?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
 '<button class="mobile-toggle dv-global-toggle" type="button" aria-label="'+esc(l[22])+'" aria-expanded="false" aria-controls="dv-primary-nav">☰</button></div></nav></header>';
}
const footers={};
for(const lang of langs){
 const source=path.join(root,lang==='en'?'index.html':path.join(lang,'index.html'));
 const html=fs.readFileSync(source,'utf8');
 const match=html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i)?.[0];
 if(!match)throw Error('Localized footer missing: '+lang);
 const tiktok='<a class="dv-social-tiktok" href="https://www.tiktok.com/@docvelio" target="_blank" rel="noopener noreferrer" aria-label="Docvelio on TikTok">TikTok</a>';
 footers[lang]=match.includes('https://www.tiktok.com/@docvelio')?match:match.replace('</footer>','<div class="dv-social-footer" style="text-align:center;padding:12px 16px"><span>Follow Docvelio: </span>'+tiktok+'</div></footer>');
}
let count=0;
function walk(dir){for(const ent of fs.readdirSync(dir,{withFileTypes:true}).filter(e=>e.name!=='profile-template')){
 const file=path.join(dir,ent.name);if(ent.isDirectory()){walk(file);continue;}
 if(ent.name!=='index.html'&&ent.name!=='404.html')continue;
 let h=fs.readFileSync(file,'utf8'),rel=path.relative(root,file).replaceAll('\\','/');
 // Standalone Ali Hamza portfolio uses its own identity, navigation and footer.
 if(rel==='ali-hamza/index.html'){count++;continue;}
 const parts=rel.split('/');const lang=langs.includes(parts[0])&&parts[0]!=='en'?parts.shift():'en';
 const route=parts.slice(0,-1).join('/');
 if(!/<header\b[^>]*>[\s\S]*?<\/header>/i.test(h))throw Error('Header missing: '+rel);
 h=h.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i,header(lang,route));
 if(/<footer\b[^>]*>[\s\S]*?<\/footer>/i.test(h))h=h.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/i,footers[lang]);
 else throw Error('Footer missing: '+rel);
 if(!h.includes('/assets/global-navigation.css'))h=h.replace('</head>','<link rel="stylesheet" href="/assets/global-navigation.css"></head>');
 if(!h.includes('/assets/site-polish.css'))h=h.replace('</head>','<link rel="stylesheet" href="/assets/site-polish.css"></head>');
 if(!h.includes('/assets/global-navigation.js'))h=h.replace('</body>','<script defer src="/assets/global-navigation.js"></script></body>');
 fs.writeFileSync(file,h);count++;
}}
walk(root);
if(count<490)throw Error('Unexpected page count: '+count);
console.log('FINAL GLOBAL SHELL: '+count+' pages receive categorised header and identical footer.');
