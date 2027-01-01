/* Content and metadata for queries that Search Console already shows for this site
 * (see seo/SEARCH_DEMAND_2027-01.md). Runs after the page generators
 * and before the last social-preview pass, so Open Graph text follows the new titles.
 * Container figures come from public/assets/cargo-core.js, the same source the calculator uses.
 */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../public');
const {containers,CBM_TO_CFT}=require('../public/assets/cargo-core.js');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const FILL=0.85;

/* English tool pages whose titles were bare labels ("Sign PDF") or described the method, not the task. */
const tools={
 'compress-pdf':['Compress PDF Online: Make Scanned PDFs Smaller','Reduce the size of a scanned or image-heavy PDF in your browser. Pages become compressed images, so searchable text and form fields are removed.'],
 'merge-pdf':['Merge PDF Files Online: Combine PDFs in Order','Combine two or more PDF files into one document, in the order you select them. Free, no account, and the files are processed in your browser.'],
 'sign-pdf':['Sign PDF Online: Draw and Place a Signature','Draw your signature with a mouse or finger, place it on the PDF and download a signed copy. Free, no account, processed in your browser.'],
 'fill-pdf':['Fill PDF Forms Online: Text Fields and Checkboxes','Fill in the text fields and checkboxes of an interactive PDF form, then download the completed copy. Free, no account, processed in your browser.'],
 'pdf-to-jpg':['PDF to JPG Converter: Save PDF Pages as Images','Convert PDF pages to high-resolution JPG images. Several pages download together as a ZIP. Free, no account, processed in your browser.'],
 'pdf-to-png':['PDF to PNG Converter: Save PDF Pages as PNG','Convert PDF pages to clear PNG images, one file per page. Free, no account, and the PDF is processed in your browser.'],
 'pdf-to-text':['Extract Text from PDF Online: PDF to TXT','Pull the selectable text out of a PDF and save it as a TXT file. Free and processed in your browser. Scanned pages need separate OCR software.'],
 'images-to-pdf':['JPG to PDF and PNG to PDF: Combine Images','Turn JPG and PNG photos, scans or receipts into a single A4 PDF. Free, no account, and the images are processed in your browser.'],
 'add-image-to-pdf':['Add Image to PDF Online: Insert JPG or PNG','Insert a JPG or PNG logo, photo or stamp onto the PDF page you choose, then download the result. Free, no account, processed in your browser.'],
 'compress-image':['Compress Image Online: Reduce JPG or WebP Size','Reduce the file size of a JPEG or WebP image and choose the quality setting yourself. Free, no account, processed in your browser.'],
 'organize-pdf':['Organize PDF Pages: Reorder or Duplicate Online','Set a new page order for your PDF, or repeat a page number to duplicate that page, then download a fresh copy. Free, processed in your browser.'],
 'remove-pages':['Remove Pages from PDF Online: Delete PDF Pages','Delete single pages or page ranges from a PDF and download the cleaned copy. Your original file stays unchanged. Free, processed in your browser.'],
 'rotate-pdf':['Rotate PDF Online: Turn and Save PDF Pages','Turn PDF pages by 90, 180 or 270 degrees and save the rotated file. Free, no account, and the PDF is processed in your browser.'],
 'watermark-pdf':['Watermark PDF Online: Add Text to Every Page','Mark every page of a PDF with text such as DRAFT, SAMPLE or CONFIDENTIAL and download the copy. Free, processed in your browser.']
};

/* Per locale: title, description, heading, lead, table headings, note. {a},{b},{c} are m³ volumes. */
const capacity={
 en:['20ft Container CBM and 40ft Capacity: Size Chart','A 20ft container holds about {a} CBM, a 40ft about {b} CBM and a 40ft high cube about {c} CBM. See dimensions, cubic feet and check your own load.','How many CBM fit in a 20ft and 40ft container?','A 20ft container has about {a} m³ of internal volume, a 40ft container about {b} m³ and a 40ft high cube about {c} m³. The last column shows the volume at 85% fill, a common planning allowance for gaps.',['Container','Internal L × W × H (m)','Volume (m³)','Volume (ft³)','85% fill (m³)'],'Typical figures for dry containers. Check the real container dimensions and payload limit with your carrier.'],
 es:['Contenedor de 20 y 40 pies: medidas y capacidad en m³','Un contenedor de 20 pies tiene unos {a} m³, uno de 40 pies unos {b} m³ y un 40 pies High Cube unos {c} m³. Consulta las medidas y calcula tu carga.','¿Cuántos m³ caben en un contenedor de 20 y 40 pies?','Un contenedor de 20 pies tiene unos {a} m³ de volumen interior, uno de 40 pies unos {b} m³ y uno de 40 pies High Cube unos {c} m³. La última columna muestra el volumen con un 85 % de ocupación, un margen habitual para los huecos.',['Contenedor','Interior L × An × Al (m)','Volumen (m³)','Volumen (ft³)','Al 85 % (m³)'],'Valores típicos de contenedores secos. Confirma con el transportista las medidas reales y la carga máxima.'],
 fr:['Conteneur 20 et 40 pieds : dimensions et volume en m³','Un conteneur 20 pieds fait environ {a} m³, un 40 pieds {b} m³ et un 40 pieds High Cube {c} m³. Consultez les dimensions et calculez votre chargement.','Combien de m³ (CBM) dans un conteneur 20 ou 40 pieds ?','Un conteneur 20 pieds offre environ {a} m³ de volume intérieur, un 40 pieds environ {b} m³ et un 40 pieds High Cube environ {c} m³. La dernière colonne indique le volume rempli à 85 %, une marge courante pour les espaces perdus.',['Conteneur','Intérieur L × l × H (m)','Volume (m³)','Volume (ft³)','À 85 % (m³)'],'Valeurs courantes pour des conteneurs secs. Vérifiez les dimensions réelles et la charge utile auprès du transporteur.'],
 de:['20- und 40-Fuß-Container: Maße und Volumen in m³','Ein 20-Fuß-Container fasst rund {a} m³, ein 40-Fuß-Container {b} m³ und ein 40-Fuß-High-Cube {c} m³. Maße ansehen und eigene Ladung berechnen.','Wie viele m³ passen in einen 20- oder 40-Fuß-Container?','Ein 20-Fuß-Container hat rund {a} m³ Innenvolumen, ein 40-Fuß-Container rund {b} m³ und ein 40-Fuß-High-Cube rund {c} m³. Die letzte Spalte zeigt das Volumen bei 85 % Auslastung, einem üblichen Planwert für Lücken.',['Container','Innen L × B × H (m)','Volumen (m³)','Volumen (ft³)','Bei 85 % (m³)'],'Typische Werte für Trockencontainer. Prüfen Sie die tatsächlichen Maße und die Nutzlast bei der Spedition.'],
 pt:['Contêiner de 20 e 40 pés: medidas e capacidade em m³','Um contêiner de 20 pés tem cerca de {a} m³, um de 40 pés {b} m³ e um 40 pés High Cube {c} m³. Veja as medidas e calcule a sua carga.','Quantos m³ cabem em um contêiner de 20 e 40 pés?','Um contêiner de 20 pés tem cerca de {a} m³ de volume interno, um de 40 pés cerca de {b} m³ e um de 40 pés High Cube cerca de {c} m³. A última coluna mostra o volume com 85% de ocupação, uma margem comum para os espaços vazios.',['Contêiner','Interno C × L × A (m)','Volume (m³)','Volume (ft³)','A 85% (m³)'],'Valores típicos de contêineres secos. Confirme as medidas reais e a carga máxima com a transportadora.'],
 ar:['سعة حاوية 20 و40 قدم بالمتر المكعب والأبعاد','تتسع حاوية 20 قدم لنحو {a} متر مكعب، و40 قدم لنحو {b}، و40 قدم هاي كيوب لنحو {c}. اطّلع على الأبعاد واحسب حجم شحنتك.','كم متراً مكعباً تتسع له حاوية 20 و40 قدم؟','يبلغ الحجم الداخلي لحاوية 20 قدم نحو {a} م³، ولحاوية 40 قدم نحو {b} م³، ولحاوية 40 قدم هاي كيوب نحو {c} م³. يعرض العمود الأخير الحجم عند إشغال 85%، وهو هامش شائع لمراعاة الفراغات.',['الحاوية','الأبعاد الداخلية: طول × عرض × ارتفاع (م)','الحجم (م³)','الحجم (قدم³)','عند 85% (م³)'],'قيم شائعة للحاويات الجافة. تأكد من الأبعاد الفعلية والحمولة القصوى مع شركة الشحن.'],
 hi:['20 और 40 फीट कंटेनर का CBM, साइज़ और क्षमता','20 फीट कंटेनर में लगभग {a} CBM, 40 फीट में {b} CBM और 40 फीट हाई क्यूब में {c} CBM जगह होती है। माप देखें और अपना लोड निकालें।','20 और 40 फीट कंटेनर में कितने CBM आते हैं?','20 फीट कंटेनर का अंदरूनी आयतन लगभग {a} m³, 40 फीट का लगभग {b} m³ और 40 फीट हाई क्यूब का लगभग {c} m³ होता है। आखिरी कॉलम 85% भराव पर आयतन दिखाता है, जो खाली जगह के लिए आम अनुमान है।',['कंटेनर','अंदरूनी लंबाई × चौड़ाई × ऊँचाई (m)','आयतन (m³)','आयतन (ft³)','85% पर (m³)'],'ये ड्राई कंटेनर के सामान्य आँकड़े हैं। असली माप और अधिकतम वज़न शिपिंग कंपनी से जाँच लें।'],
 id:['Kontainer 20 dan 40 Feet: Ukuran dan Kapasitas CBM','Kontainer 20 feet memuat sekitar {a} CBM, 40 feet {b} CBM, dan 40 feet high cube {c} CBM. Lihat ukurannya dan hitung muatan Anda.','Berapa CBM isi kontainer 20 dan 40 feet?','Kontainer 20 feet memiliki volume dalam sekitar {a} m³, kontainer 40 feet sekitar {b} m³, dan 40 feet high cube sekitar {c} m³. Kolom terakhir menunjukkan volume saat terisi 85%, perkiraan umum untuk ruang kosong.',['Kontainer','Dalam P × L × T (m)','Volume (m³)','Volume (ft³)','Terisi 85% (m³)'],'Angka umum untuk kontainer kering. Pastikan ukuran sebenarnya dan batas muatan kepada perusahaan pelayaran.'],
 tr:['20 ve 40 Feet Konteyner Ölçüleri ve m³ Kapasitesi','20 feet konteyner yaklaşık {a} m³, 40 feet {b} m³, 40 feet high cube ise {c} m³ hacme sahiptir. Ölçülere bakın ve kendi yükünüzü hesaplayın.','20 ve 40 feet konteyner kaç m³ (CBM) alır?','20 feet konteynerin iç hacmi yaklaşık {a} m³, 40 feet konteynerin yaklaşık {b} m³, 40 feet high cube konteynerin ise yaklaşık {c} m³ kadardır. Son sütun, boşluklar için yaygın bir planlama payı olan %85 dolulukta hacmi gösterir.',['Konteyner','İç U × G × Y (m)','Hacim (m³)','Hacim (ft³)','%85 dolu (m³)'],'Kuru yük konteynerleri için tipik değerlerdir. Gerçek ölçüleri ve azami yükü taşıyıcınızla doğrulayın.'],
 zh:['20尺和40尺集装箱尺寸与容积（CBM）对照表','20尺集装箱约 {a} 立方米，40尺约 {b} 立方米，40尺高柜约 {c} 立方米。查看内部尺寸、立方英尺换算，并计算您的货物装载体积。','20尺和40尺集装箱能装多少立方米？','20尺集装箱的内部容积约为 {a} m³，40尺约为 {b} m³，40尺高柜约为 {c} m³。最后一列是按 85% 装载率计算的体积，这是考虑空隙时常用的估算比例。',['集装箱','内部长 × 宽 × 高 (m)','容积 (m³)','容积 (ft³)','85% 装载 (m³)'],'以上为干货集装箱的常见数值。请向承运人确认实际尺寸和最大载重。']
};

/* Per locale: heading, lead, column headings, row labels, formula heading, unit names (cm, mm, in, ft). */
const convert={
 en:['1 CBM in kg, cubic feet and litres','CBM measures volume, so it has no fixed weight. For freight pricing, carriers turn volume into a chargeable weight with a divisor. These are the common equivalents of one cubic metre.',['1 CBM equals','Value'],['Cubic feet','Litres','Volumetric weight, divisor 5,000','Volumetric weight, divisor 6,000'],'CBM formula by unit',['Centimetres','Millimetres','Inches','Feet']],
 es:['1 CBM en kg, pies cúbicos y litros','El CBM mide volumen, así que no tiene un peso fijo. Para calcular el flete, los transportistas convierten el volumen en peso facturable con un divisor. Estas son las equivalencias habituales de un metro cúbico.',['1 CBM equivale a','Valor'],['Pies cúbicos','Litros','Peso volumétrico, divisor 5000','Peso volumétrico, divisor 6000'],'Fórmula del CBM según la unidad',['Centímetros','Milímetros','Pulgadas','Pies']],
 fr:['1 CBM en kg, pieds cubes et litres','Le CBM mesure un volume et n’a donc pas de poids fixe. Pour le fret, les transporteurs convertissent le volume en poids taxable à l’aide d’un diviseur. Voici les équivalences courantes d’un mètre cube.',['1 CBM équivaut à','Valeur'],['Pieds cubes','Litres','Poids volumétrique, diviseur 5000','Poids volumétrique, diviseur 6000'],'Formule du CBM selon l’unité',['Centimètres','Millimètres','Pouces','Pieds']],
 de:['1 CBM in kg, Kubikfuß und Liter','CBM ist ein Volumenmaß und hat deshalb kein festes Gewicht. Für die Fracht rechnen Spediteure das Volumen mit einem Divisor in ein frachtpflichtiges Gewicht um. Das sind die üblichen Entsprechungen für einen Kubikmeter.',['1 CBM entspricht','Wert'],['Kubikfuß','Liter','Volumengewicht, Divisor 5000','Volumengewicht, Divisor 6000'],'CBM-Formel nach Einheit',['Zentimeter','Millimeter','Zoll','Fuß']],
 pt:['1 CBM em kg, pés cúbicos e litros','O CBM mede volume e por isso não tem um peso fixo. No frete, as transportadoras convertem o volume em peso taxável com um divisor. Estas são as equivalências comuns de um metro cúbico.',['1 CBM equivale a','Valor'],['Pés cúbicos','Litros','Peso cubado, divisor 5000','Peso cubado, divisor 6000'],'Fórmula do CBM por unidade',['Centímetros','Milímetros','Polegadas','Pés']],
 ar:['كم يساوي 1 CBM بالكيلوغرام والقدم المكعب واللتر؟','يقيس CBM الحجم، ولذلك لا يقابله وزن ثابت. عند تسعير الشحن تحوّل شركات النقل الحجم إلى وزن محتسب باستخدام معامل قسمة. وهذه هي المكافئات الشائعة للمتر المكعب الواحد.',['1 CBM يساوي','القيمة'],['قدم مكعب','لتر','الوزن الحجمي بمعامل 5000','الوزن الحجمي بمعامل 6000'],'معادلة CBM حسب الوحدة',['سنتيمتر','مليمتر','بوصة','قدم']],
 hi:['1 CBM कितने किलो, घन फुट और लीटर होता है?','CBM आयतन नापता है, इसलिए इसका कोई तय वज़न नहीं होता। भाड़ा तय करने के लिए ट्रांसपोर्ट कंपनियाँ आयतन को एक डिवाइज़र से चार्जेबल वज़न में बदलती हैं। एक घन मीटर के आम बराबर मान ये हैं।',['1 CBM बराबर','मान'],['घन फुट','लीटर','वॉल्यूमेट्रिक वज़न, डिवाइज़र 5000','वॉल्यूमेट्रिक वज़न, डिवाइज़र 6000'],'इकाई के अनुसार CBM का सूत्र',['सेंटीमीटर','मिलीमीटर','इंच','फीट']],
 id:['1 CBM berapa kg, kaki kubik, dan liter?','CBM mengukur volume, jadi tidak punya berat tetap. Untuk ongkos kirim, perusahaan kargo mengubah volume menjadi berat tertagih dengan angka pembagi. Berikut padanan umum untuk satu meter kubik.',['1 CBM sama dengan','Nilai'],['Kaki kubik','Liter','Berat volumetrik, pembagi 5000','Berat volumetrik, pembagi 6000'],'Rumus CBM menurut satuan',['Sentimeter','Milimeter','Inci','Kaki']],
 tr:['1 CBM kaç kg, kaç fit küp ve kaç litre?','CBM hacim ölçüsüdür, bu yüzden sabit bir ağırlığı yoktur. Navlun hesabında taşıyıcılar hacmi bir bölenle ücrete esas ağırlığa çevirir. Bir metreküpün yaygın karşılıkları şunlardır.',['1 CBM karşılığı','Değer'],['Fit küp','Litre','Hacimsel ağırlık, bölen 5000','Hacimsel ağırlık, bölen 6000'],'Birime göre CBM formülü',['Santimetre','Milimetre','İnç','Fit']],
 zh:['1 CBM 等于多少公斤、立方英尺和升？','CBM 是体积单位，因此没有固定重量。计算运费时，承运人会用除数把体积换算成计费重量。以下是一立方米的常见换算值。',['1 CBM 等于','数值'],['立方英尺','升','体积重量（除数 5000）','体积重量（除数 6000）'],'不同单位的 CBM 公式',['厘米','毫米','英寸','英尺']]
};

const table=(heads,rows)=>'<div class="dv-ref-scroll"><table class="dv-ref"><thead><tr>'+heads.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'
 +rows.map(r=>'<tr>'+r.map((c,i)=>i?'<td dir="ltr">'+esc(c)+'</td>':'<th scope="row">'+esc(c)+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';
const num=(lang,n,d)=>new Intl.NumberFormat(lang==='ar'?'ar-u-nu-latn':lang==='hi'?'en-IN':lang,{minimumFractionDigits:d,maximumFractionDigits:d,numberingSystem:'latn'}).format(n);

function editHead(html,file,title,description){
 const full=title+' | Docvelio';
 const oldTitle=html.match(/<title>([\s\S]*?)<\/title>/i),oldMeta=html.match(/<meta\b[^>]*\bname=["']description["'][^>]*>/i);
 if(!oldTitle||!oldMeta)throw Error('Missing title or description: '+file);
 const oldDesc=oldMeta[0].match(/\bcontent=(["'])([\s\S]*?)\1/i)[2].replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
 html=html.replace(oldTitle[0],()=>'<title>'+esc(full)+'</title>').replace(oldMeta[0],()=>'<meta name="description" content="'+esc(description)+'">');
 // Keep the WebApplication description equal to the visible search description.
 return html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi,s=>s.split(JSON.stringify(oldDesc)).join(JSON.stringify(description)));
}
function addStyles(html){return html.includes('/assets/reference-table.css')?html:html.replace('</head>','<link rel="stylesheet" href="/assets/reference-table.css"></head>');}
function afterCalculator(html,file,id,body){
 if(html.includes('id="'+id+'"'))throw Error('Search demand content ran twice: '+file);
 const at=html.indexOf('<section class="cargo-seo">');
 if(at<0)throw Error('Missing cargo-seo section: '+file);
 return addStyles(html.slice(0,at)+'<section class="dv-ref-section" id="'+id+'"><div class="container">'+body+'</div></section>'+html.slice(at));
}
const edit=(rel,fn)=>{const file=path.join(root,rel,'index.html');fs.writeFileSync(file,fn(fs.readFileSync(file,'utf8'),rel),'utf8');};

for(const [slug,[title,description]] of Object.entries(tools))edit('tools/'+slug,(h,f)=>editHead(h,f,title,description));

for(const lang of Object.keys(capacity)){
 const prefix=lang==='en'?'':lang+'/';
 const [title,description,heading,lead,heads,note]=capacity[lang];
 const vol=Object.fromEntries(['a','b','c'].map((k,i)=>[k,num(lang,containers[i].volume,1)]));
 const fill=s=>s.replace(/\{([abc])\}/g,(m,k)=>vol[k]);
 const rows=containers.map((c,i)=>[['20 ft','40 ft','40 ft HC'][i],c.dimensions.map(d=>num(lang,d,2)).join(' × '),num(lang,c.volume,1),num(lang,c.volume*CBM_TO_CFT,0),num(lang,c.volume*FILL,1)]);
 edit(prefix+'shipping-tools/container-capacity-calculator',(h,f)=>afterCalculator(editHead(h,f,title,fill(description)),f,'container-table',
  '<h2>'+esc(heading)+'</h2><p>'+esc(fill(lead))+'</p>'+table(heads,rows)+'<p class="dv-ref-note">'+esc(note)+'</p>'));

 const [cHeading,cLead,cHeads,labels,fHeading,units]=convert[lang];
 const values=[num(lang,CBM_TO_CFT,2)+' ft³',num(lang,1000,0)+' L',num(lang,1e6/5000,0)+' kg',num(lang,1e6/6000,2)+' kg'];
 const divisors=[num(lang,1e6,0),num(lang,1e9,0),num(lang,1/Math.pow(.0254,3),0),num(lang,1/Math.pow(.3048,3),3)];
 edit(prefix+'cbm-calculator',(h,f)=>afterCalculator(h,f,'cbm-equivalents',
  '<h2>'+esc(cHeading)+'</h2><p>'+esc(cLead)+'</p>'+table(cHeads,labels.map((l,i)=>[l,values[i]]))
  +'<h3>'+esc(fHeading)+'</h3>'+table(['cm / mm / in / ft','m³'],units.map((u,i)=>[u,'L × W × H ÷ '+divisors[i]]))));
}

/* English calculator pages: the worked figures people search for, computed here rather than typed. */
const box=(l,w,h)=>l+' × '+w+' × '+h;
edit('shipping-tools/volumetric-weight-calculator',(h,f)=>{
 h=editHead(h,f,'Volumetric Weight Calculator: kg, cm and Inches','Calculate volumetric (dimensional) weight from box size in cm or inches. Set the divisor to 5,000 or 6,000 and compare it with actual weight.');
 if(!/<h1>[^<]*<\/h1>/.test(h))throw Error('Missing H1: '+f);
 h=h.replace(/<h1>[^<]*<\/h1>/,'<h1>Volumetric Weight Calculator</h1>');
 const cm=[[30,20,10],[40,30,20],[50,40,30],[60,40,40],[80,60,50],[120,80,100]];
 const inch=[[12,12,12],[16,12,10],[18,18,16],[24,18,18],[30,20,20]];
 return afterCalculator(h,f,'volumetric-table',
  '<h2>Volumetric weight formula in cm and inches</h2><p>Multiply length, width and height, then divide by the divisor your carrier uses. UPS, FedEx and DHL Express commonly use 5,000 for centimetres and 139 for inches. Some services use 6,000 or 166.</p>'
  +table(['Box size (cm)','Volume (m³)','Divisor 5,000 (kg)','Divisor 6,000 (kg)'],cm.map(b=>{const v=b[0]*b[1]*b[2];return[box(...b),num('en',v/1e6,3),num('en',v/5000,2),num('en',v/6000,2)]}))
  +'<h3>Volumetric weight in inches and pounds</h3>'
  +table(['Box size (in)','Volume (in³)','Divisor 139 (lb)','Divisor 166 (lb)'],inch.map(b=>{const v=b[0]*b[1]*b[2];return[box(...b),num('en',v,0),num('en',v/139,2),num('en',v/166,2)]}))
  +'<p class="dv-ref-note">Figures are before rounding. Carriers usually round up, and some round each side first. Check the current divisor in your contract.</p>');
});
edit('shipping-tools/cubic-feet-calculator',(h,f)=>afterCalculator(h,f,'cbm-cubic-feet',
 '<h2>CBM to cubic feet conversion table</h2><p>One cubic metre is '+num('en',CBM_TO_CFT,4)+' cubic feet. Multiply CBM by that figure to get cubic feet, or divide cubic feet by it to get CBM. The last column shows the share of a 20ft container ('+containers[0].volume+' m³).</p>'
 +table(['CBM (m³)','Cubic feet (ft³)','Share of a 20ft container'],[1,2,5,10,13,14,15,20,25,27,28,30].map(v=>[String(v),num('en',v*CBM_TO_CFT,1),num('en',v/containers[0].volume*100,0)+'%']))));
edit('shipping-tools/cubic-meter-calculator',(h,f)=>afterCalculator(h,f,'carton-volume-table',
 '<h2>Cubic metres of common carton sizes</h2><p>The volume of one carton, and how many of them make one cubic metre by volume alone.</p>'
 +table(['Carton (cm)','One carton (m³)','100 cartons (m³)','Cartons per 1 m³'],[[30,20,20],[30,30,30],[40,30,20],[40,40,40],[50,40,30],[60,40,40],[60,50,40],[80,60,60]].map(b=>{const v=b[0]*b[1]*b[2]/1e6;return[box(...b),num('en',v,3),num('en',v*100,1),num('en',Math.floor(1/v+1e-9),0)]}))));
{
 const pallet=require('../public/assets/europe-tools-core.js').pallet;
 edit('calculators/euro-pallet-stacking-calculator',(h,f)=>{
  if(!h.includes('</main>')||h.includes('id="pallet-table"'))throw Error('Cannot add pallet table: '+f);
  const rows=[[600,400,400],[600,400,300],[400,300,300],[400,300,200],[300,200,200],[500,400,300]].map(b=>{const p=pallet({length:b[0],width:b[1],height:b[2],kg:.001,maxHeight:1500,loadLimit:1500});return[box(...b),String(p.perLayer),String(p.fullLayers),String(p.boxes)]});
  return addStyles(h.replace('</main>',()=>'<section class="dv-ref-section" id="pallet-table"><div class="container"><h2>How many boxes fit on a Euro pallet?</h2><p>Boxes on a 1200 × 800 mm Euro pallet with a total height of 1,500 mm including the pallet. All boxes face the same way and weight is not limited here, so enter your carton weight above.</p>'
   +table(['Box (mm)','Per layer','Layers','Boxes per pallet'],rows)
   +'<h3>Standard pallet sizes</h3>'+table(['Pallet','Footprint (mm)','Common in'],[['Euro pallet (EUR 1)','1200 × 800','Europe'],['UK / industrial pallet','1200 × 1000','UK and Europe'],['GMA pallet','1219 × 1016','North America'],['Asia pallet','1100 × 1100','Asia']])
   +'<p class="dv-ref-note">The calculator on this page covers the Euro pallet only.</p></div></section></main>'));
 });
}
/* Split PDF can now save each page as its own file (public/assets/tools.js), so the page must say so. */
edit('tools/split-pdf',(h,f)=>{
 const swap=(a,b)=>{if(h.split(a).length!==2)throw Error('Split page copy changed: '+a);h=h.replace(a,()=>b);};
 swap('This starter exports one PDF with selected pages. Separate downloads are not yet supported.','Yes. Under “Save as”, choose a separate PDF for each page. The selected pages download together as a ZIP file.');
 swap('This tool creates a single output file containing the selected pages, not one file per page.','By default you get one file with the selected pages. To get one file per page, choose the separate PDF option under “Save as”.');
 h=editHead(h,f,'Extract Pages from PDF Online: Split PDF Pages','Extract pages from a PDF into one new file, or save each page as a separate PDF in a ZIP. Free, no account, processed in your browser.');
 return h.replace('</head>',()=>'<script defer src="https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js"></script></head>');
});

/* Worked help on five English tool pages. Every example follows the input rules in public/assets/extra-tools.js
 * and public/assets/tools.js; scripts/test-search-demand.cjs runs the examples through those same rules. */
function beforeSection(rel,marker,id,body){edit(rel,(h,f)=>{
 if(h.includes('id="'+id+'"'))throw Error('Search demand content ran twice: '+f);
 const at=h.indexOf(marker);
 if(at<0||h.indexOf(marker,at+1)>=0)throw Error('Expected one "'+marker+'" on '+f);
 return addStyles(h.slice(0,at)+'<section class="dv-ref-section" id="'+id+'"><div class="container">'+body+'</div></section>'+h.slice(at));
});}
const toolHelp=(slug,id,body)=>beforeSection('tools/'+slug,'<section class="dv-search-answer"',id,body);
{
 const {paper}=require('../public/assets/europe-tools-core.js');
 const dpis=[72,150,300,600];
 const rows=['A5','A4','A3','A2','Letter'].map(size=>[size+' ('+paper({size,dpi:300}).mm.join(' × ')+' mm)',...dpis.map(dpi=>paper({size,dpi}).pixels.join(' × '))]);
 const photo=[3000,2000],cm=n=>num('en',n/300*2.54,1);
 beforeSection('image-tools/a4-a3-dpi-pixel-calculator','<section class="dv-eu-related"','paper-pixels-table',
  '<h2>A5, A4, A3, A2 and Letter size in pixels</h2><p>Width × height in pixels for a portrait page. For landscape, swap the two numbers.</p>'
  +table(['Paper size',...dpis.map(d=>d+' DPI')],rows)
  +'<p>Doubling the DPI doubles both sides, so a 600 DPI page has about four times as many pixels as a 300 DPI page. Many printers ask for 300 DPI. Check what yours needs before you start the design.</p>'
  +'<h3>Is my photo large enough to print?</h3><p>Divide each side of the photo in pixels by the DPI to get the print size in inches, then multiply by 2.54 for centimetres. A '+photo.join(' × ')+' pixel photo at 300 DPI prints at '+photo.map(cm).join(' × ')+' cm. That is smaller than A4. Enlarging the file adds pixels but does not bring back detail the photo never had.</p>');
}
toolHelp('organize-pdf','page-order-examples',
 '<h2>Page order examples you can copy</h2><p>These examples are for a PDF with five pages. Type the list into “New page order”.</p>'
 +table(['What you want','Type this','Pages in the new file'],[
  ['Reverse the page order','5,4,3,2,1'],['Move the last page to the front','5,1,2,3,4'],['Duplicate page 2','1,2,2,3,4,5'],
  ['Two full copies, one after the other','1,2,3,4,5,1,2,3,4,5'],['Every page twice in a row','1,1,2,2,3,3,4,4,5,5']
 ].map(r=>[...r,String(r[1].split(',').length)]))
 +'<h3>Collate a double-sided scan</h3><p>Suppose you scanned three sheets one side at a time. Pages 1 to 3 are the fronts and pages 4 to 6 are the backs.</p>'
 +table(['How the backs were scanned','Type this'],[['In the same order as the fronts','1,4,2,5,3,6'],['In reverse, after flipping the stack','1,6,2,5,3,4']])
 +'<h3>Rules for the list</h3><ul><li>List every page you want to keep. The box starts with 1,2,3, so a longer PDF loses its other pages if you leave it unchanged.</li><li>Write each number out. A hyphen is read as a comma here, so 1-5 gives you pages 1 and 5 only.</li><li>The list can hold up to five times as many entries as the PDF has pages.</li></ul>');
toolHelp('pdf-to-text','text-layer-check',
 '<h2>Check whether your PDF has text to extract</h2><p>Open the PDF in any reader and try to highlight one word, or search for a word you can see on the page. If that works, the page has text this tool can read. If the whole page highlights as one block, or the search finds nothing, the page is probably a picture.</p>'
 +'<h3>What the TXT file looks like</h3><ul><li>The file is called extracted-text.txt. Pages follow in order with an empty line after each one. The tool adds no page markers.</li><li>Lines break roughly where they break on the page, so a paragraph is usually split over several lines.</li><li>Fonts, images and table borders are left out. Cells in a table row usually end up on one line with spaces between them.</li><li>You can open the file in Word, but it is plain text and not a DOCX copy of the layout.</li></ul>'
 +'<h3>When the result is wrong or empty</h3>'
 +table(['What you see','Likely cause'],[['Only empty lines','The pages are scanned images'],['Wrong letters or symbols','The PDF font does not map to real characters'],['Columns mixed together','Text is saved in the order the PDF stores it'],['An error about a password','The PDF needs a password to open']]));
toolHelp('sign-pdf','sign-steps',
 '<h2>How to sign a PDF step by step</h2><ol><li>Choose your PDF. The limit is 100 MB.</li><li>Pick “Last page” or “First page”. Other pages cannot be selected.</li><li>Draw in the box. Fill most of it, because the whole box is placed on the page and a small drawing stays small.</li><li>Select “Process file”. The signature goes near the bottom right corner, in an area about 9 cm wide on an A4 page.</li><li>Open signed-copy.pdf and check that the signature does not cover any text. This tool cannot move it.</li></ol>'
 +'<p>For any other page, save your signature as a PNG and use <a href="/tools/add-image-to-pdf/">Add Image to PDF</a>, which accepts a page number.</p>'
 +'<h3>Drawn signature or certificate signature?</h3><p>A drawn signature is a picture on the page. It does not record who drew it or show whether the file changed later. A certificate signature stores cryptographic data in the PDF, so a PDF reader can detect later changes. This tool cannot create or check one. If your PDF already has one, adding a drawing may stop it validating. Ask the person receiving the document which type they accept.</p>');
toolHelp('remove-pages','remove-page-examples',
 '<h2>Page list examples for a 10-page PDF</h2>'
 +table(['What you want to remove','Type this','Original pages left'],[
  ['One page','4','1-3, 5-10'],['The first and last page','1,10','2-9'],['A block of pages','3-6','1-2, 7-10'],['Single pages and a block','1,4-6,9','2-3, 7-8, 10'],['Every even page','2,4,6,8,10','1, 3, 5, 7, 9']])
 +'<h3>Remove duplicate pages</h3><p>The tool does not look for duplicates, so find them first. Scroll through the PDF in a reader and note the position of each extra copy. If page 4 appears again as pages 5 and 8, type 5,8 to keep the first copy.</p><p>All numbers refer to the original file. Page 8 is still page 8 in your list, even though page 5 is removed too.</p>'
 +'<h3>If the list is not accepted</h3><ul><li>A page number is higher than the last page of the PDF.</li><li>A range runs backwards. Write 5-7, not 7-5.</li><li>There is an empty entry, as in 2,,5 or a comma at the end.</li><li>The list contains words. Write 10, not “last”.</li></ul>');

/* QR and barcode pages had two inbound links each. Link them from pages where the next step is a code. */
const next={
 'tools/barcode-generator':['tools/qr-code-generator','Need a code that opens a link or joins Wi-Fi?','Create a QR code'],
 'tools/qr-code-generator':['tools/barcode-generator','Labelling products or cartons?','Make a Code 128, EAN-13 or UPC-A barcode'],
 'calculators/sepa-qr-code-generator':['tools/qr-code-generator','Need a QR code for a website, Wi-Fi network or contact instead?','Use the QR code generator'],
 'calculators/euro-pallet-stacking-calculator':['tools/barcode-generator','Labelling the cartons on this pallet?','Print barcode labels'],
 'shipping-tools/multiple-carton-cbm-calculator':['tools/barcode-generator','Labelling these cartons?','Print barcode labels'],
 'image-tools/bleed-print-margin-calculator':['tools/qr-code-generator','Adding a QR code to the printed piece?','Create a QR code as SVG'],
 'image-tools/a4-a3-dpi-pixel-calculator':['tools/qr-code-generator','Adding a QR code to the page?','Create a QR code as SVG or PNG']
};
for(const [source,[target,question,anchor]] of Object.entries(next))edit(source,(h,f)=>{
 if(!h.includes('</main>'))throw Error('Missing main: '+f);
 return addStyles(h.replace('</main>',()=>'<section class="dv-ref-section" data-dv-next-tool="1"><div class="container"><p>'+esc(question)+' <a href="/'+target+'/">'+esc(anchor)+'</a>.</p></div></section></main>'));
});
console.log('Search demand content: '+Object.keys(tools).length+' tool titles, '+Object.keys(capacity).length+' container tables, '+Object.keys(convert).length+' CBM tables, 5 tool help sections, '+Object.keys(next).length+' tool links.');
