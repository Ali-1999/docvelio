/* Ali Hamza Sabir portfolio: language, theme, menu and section highlighting.
   English text lives in the HTML; switching back to English restores it exactly. */
const translations={ar:{
navWork:"الأعمال",navSeo:"السيو والإعلانات",navMarketing:"التسويق",marketingLink:"شاهد خدماتي التسويقية",experience:"الخبرات",skills:"المهارات",certifications:"الشهادات",contact:"تواصل",
introName:"علي حمزة صابر، مطور Full Stack في الرياض",
headline:"أبني مواقع يجدها الناس ويثقون بها ويشترون منها.",
lead:"منذ عام 2022 أبني وأدير متاجر إلكترونية ومواقع لجذب العملاء المحتملين وتطبيقات ويب لعملاء في باكستان والمملكة المتحدة وكندا، إلى جانب أعمال السيو وإعلانات Google التي تجلب الزوار إليها.",
ctaWhatsapp:"راسلني على واتساب",ctaCv:"اطلب سيرتي الذاتية بالبريد",
factPlace:"مقيم في الرياض، المملكة العربية السعودية، بإقامة قابلة للنقل.",factAvailable:"متاح فوراً للعمل بدوام كامل أو عن بُعد.",
workTitle:"الأعمال",workIntro:"بعض المشاريع التي صممتها وبنيتها وما زلت أديرها. 20 مشروعاً في المجموع.",
tyCode:"الشيفرة المصدرية على GitHub",
tyDesc:"منتجي الخاص: نظام طلبات عبر واتساب للمطاعم. يطلب العميل داخل المحادثة، ويرد الموظف بضغطة واحدة، ويدير المالك كل شيء من لوحة واحدة. بنيته باستخدام التطوير بمساعدة الذكاء الاصطناعي.",
tyDemo:"اطلب عرضاً تجريبياً",
tyWhat:"ماذا يقدم",
tyHow:"كيف بُني",
tyGallery:"معرض الصور",
tyNote:"الشاشات تعرض بيانات تجريبية. ما زال ربط واتساب والدفع المباشر قيد الاختبار.",
gClose:"إغلاق",
gPrev:"السابق",
gNext:"التالي",
tyF1:"يتصفح العملاء القائمة ويختارون الحجم والإضافات ويطلبون داخل المحادثة",
tyF2:"يقبل الموظف الطلب بضغطة واحدة، وإن لم يرد أحد ينتقل الطلب إلى الشخص التالي",
tyF3:"المندوبون ومناطق التوصيل وساعات العمل والإيصالات مع الضريبة وتقارير المبيعات",
tyF4:"الإنجليزية والعربية والأردية للعملاء، وبيانات منفصلة لكل مطعم",
tyS1:"بُني باستخدام",
tyS2:"يعمل على",
tyS3:"قاعدة البيانات",
tyS4:"المراسلة",
tyS5:"الدفع الإلكتروني",
tyS6:"الأمان",
tyS7:"الاختبار والنشر",
tyG1:"لوحة الطلبات",
tyG2:"عميل يطلب وموظف يقبل الطلب",
tyG3:"محادثات العملاء",
tyG4:"تقارير المبيعات",
tyG5:"القائمة والتوفر",
tyG6:"تفاصيل الطلب",
tyG7:"على الهاتف",
elorawellDesc:"متجر إلكتروني متكامل لبيع الكتب الإلكترونية المسيحية. صممته وبنيته بالكامل بنفسي باستخدام التطوير بمساعدة الذكاء الاصطناعي (Vibe Engineering)، من الكتالوج وصفحات المنتجات إلى السلة والدفع.",
ecoGreenVideo:"شاهد فيديو الموقع ونظام إدارة العملاء",
ecoGreenDesc:"موقع لجذب العملاء المحتملين لشركة بريطانية للعزل والأسقف والطاقة الشمسية. كل شيء مبني بشكل مخصص دون نظام إدارة محتوى: صفحات الخدمات ونماذج حجز المعاينة والاستفسار، ونظام CRM يجمع كل عميل محتمل ويتابعه.",
docvelioDesc:"أدوات مجانية لملفات PDF وWord والصور تعمل في المتصفح. بنيت المنصة وأطلقتها، بما في ذلك مئات صفحات الأدوات والأدلة بعشر لغات وبنية السيو الخاصة بها.",
applinovoDesc:"متجر إلكتروني يتصفح فيه العملاء المنتجات حسب العلامة التجارية والطراز. طورت المتجر وبنية الكتالوج وسير عمل الإدارة.",
asanDesc:"موقع تعليمي يستكشف فيه الطلاب البرامج ويرسلون استفساراتهم. بنيت الموقع وطريقة عرض البرامج ونماذج الاستفسار.",
rabitaDesc:"نظامي الخاص للبحث عن العملاء والتواصل معهم. يجد الأنشطة التجارية، ويفحص مواقعها، ويكتب رسالة خاصة لكل نشاط ثم يتابع معه. بنيته بمساعدة الذكاء الاصطناعي ويعمل على الإنترنت ليلاً ونهاراً.",
rabitaNote:"الأنشطة الظاهرة في هذه الشاشات أمثلة غير حقيقية.",
rabitaFindT:"يجد العملاء بنفسه",
rabitaFindD:"اكتب هدفاً مثل «عيادة أسنان في دبي» فيجمع الأنشطة من الخريطة المجانية دون تكرار.",
rabitaCheckT:"يفحص كل موقع",
rabitaCheckD:"يفحص السرعة والعرض على الجوال ورابط واتساب ونموذج الحجز ووسوم جوجل، ثم يعطي كل عميل درجة.",
rabitaAdsT:"يكشف مشاكل إعلانات جوجل",
rabitaAdsD:"الأنشطة التي لديها وسم إعلانات جوجل وصفحة ضعيفة تظهر أولاً.",
rabitaWriteT:"يكتب رسالة خاصة لكل عميل",
rabitaWriteD:"كل رسالة بريد أو واتساب تذكر المشكلة الفعلية في موقع العميل، بالعربية أو الإنجليزية.",
rabitaSendT:"يرسل بحذر",
rabitaSendD:"حدود يومية، وفحص قبل كل رسالة، وثلاث متابعات كحد أقصى، وتوقف تام عندما يرفض العميل.",
rabitaReplyT:"يجهز الردود",
rabitaReplyD:"يقرأ الردود ويعرف إن كان العميل يريد السعر أو اتصالاً أو لا يرغب، ثم يجهز الرد.",
rabitaOfferT:"تقارير وعروض أسعار",
rabitaOfferD:"فحص للموقع وعرض سعر في صفحة واحدة بروابط خاصة، مع تنبيه عندما يفتحها العميل.",
rabitaTrackT:"يوضح سير المبيعات",
rabitaTrackD:"لوحة بالسحب والإفلات، وتذكيرات، ونسب الردود، وملخص يومي بالبريد، وتنزيل Excel.",
rabitaLiveC:"البحث المباشر: فحص كل عميل أمامك",
rabitaAuditC:"فحص الموقع مع الدرجة والنقاط الناقصة",
rabitaBoardC:"لوحة المبيعات من الجاهز إلى المكتمل",
rabitaPhoneC:"على الجوال",
additionalProjects:"مواقع أخرى بنيتها أو أدرتها",
seoTitle:"السيو وإعلانات Google",seoIntro:"الموقع لا يفيد النشاط التجاري إلا إذا وجده الناس. إلى جانب التطوير، توليت تحسين محركات البحث والإعلانات المدفوعة في معظم أدواري.",
seoHeading:"تحسين محركات البحث",
seo1:"بنيت هيكل السيو لموقع Docvelio: البيانات الوصفية وخرائط الموقع وhreflang بعشر لغات والبيانات المنظمة.",
seo2:"في Degenrex حسّنت البيانات الوصفية وبنية الصفحات وسرعة التحميل وتحسين الصور في الصفحات الموجهة للسيو.",
seo3:"في Veraco UK أنشأت صفحات هبوط موجهة للسيو ونفذت عمليات نقل WordPress دون فقدان الصفحات.",
seo4:"في AAAAI نقلت المحتوى إلى WordPress وأعدت هيكلة الصفحات لتحسين سهولة الاستخدام والسيو.",
seo5:"كتبت ونظمت صفحات الخدمات لمواقع جذب العملاء مثل Eco Green Solutions.",
adsHeading:"إعلانات Google والتحليلات",
ads1:"في Veraco UK أدرت حملات إعلانات Google وتابعت أداءها.",
ads2:"أعددت GA4 وتكاملات التحليلات وتتبع التحويلات في Degenrex.",
ads3:"ربطت نماذج الاستفسار والمعاينة بتتبع العملاء المحتملين لمتابعة كل استفسار.",
ads4:"أكملت دورة Google Ads for Beginners على Coursera.",
toolsUsed:"الأدوات التي أستخدمها:",
experienceTitle:"الخبرات",skillsTitle:"المهارات",
skFront:"الواجهات الأمامية",skBack:"الخلفية والبيانات",skCms:"أنظمة المحتوى والتجارة الإلكترونية",skMarketing:"البحث والتسويق",skOps:"الاستضافة والعمليات",skDesign:"التصميم والأدوات",skAi:"التطوير بمساعدة الذكاء الاصطناعي",
skAiText:"بناء مواقع كاملة وإطلاقها باستخدام أدوات البرمجة بالذكاء الاصطناعي (Vibe Engineering)، مع مراجعتي واختباري الخاص",
educationTitle:"التعليم",degreeMeta:"من ربيع 2019 إلى يوليو 2023. منحت الدرجة في يوليو 2023، المعدل 2.90.",
certTitle:"الشهادات",downloadCertificate:"تنزيل PDF",verifyCertificate:"التحقق عبر Coursera",
issuerIbm:"IBM عبر Coursera",issuerCoursera:"مشروع Coursera",issuerColorado:"جامعة كولورادو بولدر عبر Coursera",issuerDuke:"جامعة ديوك عبر Coursera",
date20261114:"14 نوفمبر 2026",date20240519:"19 مايو 2024",date20240403:"3 أبريل 2024",date20220828:"28 أغسطس 2022",date20220515:"15 مايو 2022",date20211116:"16 نوفمبر 2021",
contactTitle:"تبحث عن موظف أو لديك موقع يحتاج إلى عمل؟ أسرع طريقة للتواصل معي هي واتساب. عادةً أرد خلال يوم.",
whatsapp:"واتساب",email:"البريد الإلكتروني",upworkProfile:"عرض ملفي الشخصي",profileTemplate:"قالب الملف الشخصي",askAi:"اسأل عن علي",
navReviews:"الآراء",reviewsTitle:"ماذا يقول العملاء",reviewMeta:"تقييم 5 من 5 لتصميم WordPress على LinkedIn، يوليو 2024",reviewLink:"اقرأ التقييمات على صفحة خدماتي في LinkedIn",
garageAOneDesc:"موقع لخدمات إصلاح السيارات وصيانتها في رأس الخيمة، الإمارات العربية المتحدة.",
americaSportsHubDesc:"منصة للأخبار والفعاليات والمستجدات الرياضية للجمهور في الولايات المتحدة.",
xlanticSolutionsDesc:"مزود لحلول الأعمال والخدمات التقنية.",
rpsExpertsDesc:"استشارات تعليمية للدراسة في الخارج والتوجيه المهني.",
marksolsDesc:"وكالة للتسويق الرقمي وحلول تقنية المعلومات في باكستان.",
digitalWaqeelDesc:"منصة لخدمات الاستشارات القانونية وإعداد الوثائق.",
shahidSkinCareDesc:"موقع لعيادة الأمراض الجلدية وخدمات العناية بالبشرة.",
veracoDesc:"شركة بريطانية تصنّع منتجات النظافة والمنتجات المضادة للميكروبات.",
royalWatchesDesc:"متجر إلكتروني للساعات الفاخرة والإكسسوارات.",
degenrexDesc:"منصة للتعليم عبر الإنترنت.",
evincewayDesc:"شركة كندية لتطوير البرمجيات واستشارات تقنية المعلومات.",
skopeSecurityDesc:"مزود لأنظمة الأمن وحلول المراقبة.",
jadoreCakesDesc:"متجر بريطاني للحلويات والكعك المصمم حسب الطلب.",
flowTitle:"كيف أربط الإعلان بالعميل المحتمل",
flow1:"إعلان بحث",flow1d:"حملة إعلانات Google لما يبحث عنه الناس",
flow2:"صفحة هبوط",flow2d:"صفحة سريعة وجاهزة للسيو مكتوبة لهذا البحث",
flow3:"نموذج استفسار",flow3d:"نموذج معاينة أو عرض سعر أو تواصل",
flow4:"وسم التحويل",flow4d:"يسجل GA4 وGoogle Tag الاستفسار",
flow5:"CRM",flow5d:"يُحفظ العميل المحتمل وتتم متابعته"
}};
const root=document.documentElement;

function setLanguage(lang){
 const dict=translations[lang]||{};
 root.lang=lang;root.dir=lang==="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-i18n]").forEach(el=>{
  if(el.dataset.i18nOriginal===undefined)el.dataset.i18nOriginal=el.innerHTML;
  if(lang==="en"){el.innerHTML=el.dataset.i18nOriginal;return}
  const text=dict[el.dataset.i18n];if(text)el.textContent=text;
 });
 const toggle=document.getElementById("langToggle");if(toggle)toggle.textContent=lang==="en"?"العربية":"English";
 try{localStorage.setItem("aliPortfolioLanguage",lang)}catch(e){}
}

const themeToggle=document.getElementById("themeToggle");
const icons={dark:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'};
function setTheme(theme){
 root.dataset.theme=theme;
 const next=theme==="dark"?"light":"dark";
 if(themeToggle){themeToggle.setAttribute("aria-label","Switch to "+next+" theme");const svg=themeToggle.querySelector("svg");if(svg)svg.innerHTML=icons[next];}
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=theme==="dark"?"#0E1630":"#EEF1F6";
}
try{const saved=localStorage.getItem("aliPortfolioTheme2");if(saved==="light"||saved==="dark")setTheme(saved)}catch(e){}
themeToggle?.addEventListener("click",()=>{const next=root.dataset.theme==="dark"?"light":"dark";setTheme(next);try{localStorage.setItem("aliPortfolioTheme2",next)}catch(e){}});
document.getElementById("langToggle")?.addEventListener("click",()=>setLanguage(root.lang==="ar"?"en":"ar"));

const nav=document.querySelector(".sidebar"),menuToggle=document.getElementById("menuToggle");
const menuIcons={open:'<path d="M6 6l12 12M18 6L6 18"/>',closed:'<path d="M4 7h16M4 12h16M4 17h16"/>'};
function setMenu(open){
 nav?.classList.toggle("open",open);
 if(!menuToggle)return;
 menuToggle.setAttribute("aria-expanded",String(open));
 menuToggle.setAttribute("aria-label",open?"Close menu":"Open menu");
 const svg=menuToggle.querySelector("svg");if(svg)svg.innerHTML=open?menuIcons.open:menuIcons.closed;
}
menuToggle?.addEventListener("click",()=>setMenu(!nav?.classList.contains("open")));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav?.classList.contains("open")){setMenu(false);menuToggle?.focus()}});
document.addEventListener("click",e=>{if(nav?.classList.contains("open")&&!nav.contains(e.target)&&!menuToggle?.contains(e.target))setMenu(false)});

const navLinks=[...document.querySelectorAll(".side-nav a[href^=\"#\"]")];
function setActive(id){navLinks.forEach(a=>{const on=a.getAttribute("href")==="#"+id;a.classList.toggle("active",on);if(on)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")})}
navLinks.forEach(a=>a.addEventListener("click",()=>{setActive(a.getAttribute("href").slice(1));setMenu(false)}));
if("IntersectionObserver" in window){
 const targets=navLinks.map(a=>document.querySelector(a.getAttribute("href"))).filter(Boolean);
 const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)setActive(entry.target.id)}),{rootMargin:"-30% 0px -60% 0px"});
 targets.forEach(t=>io.observe(t));
}
try{if(localStorage.getItem("aliPortfolioLanguage")==="ar")setLanguage("ar")}catch(e){}

/* Hero deck: a small tilt that follows the pointer (mouse only, motion allowed). */
const deck=document.querySelector(".deck"),intro=document.querySelector(".intro");
if(deck&&intro&&matchMedia("(pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 let raf=0;
 intro.addEventListener("pointermove",e=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const r=intro.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;deck.style.setProperty("--ty",(x*10).toFixed(2)+"deg");deck.style.setProperty("--tx",(-y*8).toFixed(2)+"deg")})});
 intro.addEventListener("pointerleave",()=>{cancelAnimationFrame(raf);deck.style.setProperty("--ty","0deg");deck.style.setProperty("--tx","0deg")});
}

/* Videos: nothing from the YouTube player loads until the visitor presses play. Without JavaScript the link opens YouTube. */
document.querySelectorAll("a[data-youtube]").forEach(link=>link.addEventListener("click",e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  const frame=document.createElement("iframe");
  frame.src="https://www.youtube-nocookie.com/embed/"+link.dataset.youtube+"?autoplay=1&rel=0&playsinline=1";
  frame.title=link.dataset.title;
  frame.allow="autoplay; encrypted-media; fullscreen; picture-in-picture";
  frame.allowFullscreen=true;
  frame.referrerPolicy="strict-origin-when-cross-origin";
  link.replaceWith(frame);
  frame.focus();
}));

/* Product gallery: opens pictures in a dialog. Without JavaScript each link opens the full picture. */
document.querySelectorAll(".product-gallery").forEach(gallery=>{
 const items=[...gallery.querySelectorAll(".gallery-item")];
 if(!items.length||!window.HTMLDialogElement)return;
 const label=(key,en)=>root.lang==="ar"?translations.ar[key]:en;
 const box=document.createElement("dialog");box.className="lightbox";
 box.innerHTML='<img alt=""><div class="lightbox-bar"><p aria-live="polite"></p><button type="button" class="control-btn" data-go="-1"></button><button type="button" class="control-btn" data-go="1"></button><button type="button" class="control-btn" data-close></button></div>';
 document.body.append(box);
 const img=box.querySelector("img"),text=box.querySelector("p"),[prev,next,close]=box.querySelectorAll("button");
 let at=0;
 function show(i){at=(i+items.length)%items.length;const a=items[at];img.src=a.href;img.alt=a.querySelector("img").alt;text.textContent=a.querySelector("span").textContent+" ("+(at+1)+"/"+items.length+")"}
 items.forEach((a,i)=>a.addEventListener("click",e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();prev.textContent=label("gPrev","Previous");next.textContent=label("gNext","Next");close.textContent=label("gClose","Close");show(i);box.showModal();
 }));
 box.addEventListener("click",e=>{const b=e.target.closest("button");if(b?.dataset.go)show(at+Number(b.dataset.go));else if(b||e.target===box)box.close()});
 box.addEventListener("keydown",e=>{const step=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(step){e.preventDefault();show(at+(root.dir==="rtl"?-step:step))}});
 box.addEventListener("close",()=>{img.removeAttribute("src");items[at].focus()});
});
