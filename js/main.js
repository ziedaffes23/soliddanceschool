
const DEFAULT_DATA={siteSettings:{schoolName:'Solid Dance School',tagline:'Move different.',imageTreatment:'bw',address:'Dance School Solide, Sfax, Tunisia',phone:'+216 55 939 535 / +216 93 939 526',email:'tarakbouzid@gmail.com',hours:'[HOURS]',social:{instagram:'[INSTAGRAM_LINK]',facebook:'[FACEBOOK_LINK]',tiktok:'[TIKTOK_LINK]'}},hero:{type:'image',imageUrl:'',mobileImageUrl:'',videoUrl:'',posterUrl:'',headline:['SOLID','DANCE','SCHOOL'],subheadline:'Move different.',label:'Sfax / Tunisia',ctaText:'Discover classes',ctaUrl:'/cours',overlay:55,active:true},classes:[{id:'c1',name:'Contemporary',style:'Contemporary',age:'12+',level:'Open',teacher:'[TEACHERS_LIST]',schedule:'[CLASSES_LIST]',description:'A physical practice for musicality, weight, release and presence.'},{id:'c2',name:'Hip Hop',style:'Hip Hop',age:'10+',level:'All levels',teacher:'[TEACHERS_LIST]',schedule:'[CLASSES_LIST]',description:'Groove, foundations and freestyle in a focused studio rhythm.'},{id:'c3',name:'Kids Movement',style:'Movement',age:'6–11',level:'Beginner',teacher:'[TEACHERS_LIST]',schedule:'[CLASSES_LIST]',description:'A playful introduction to coordination, rhythm and confidence.'}],teachers:[{id:'t1',name:'[TEACHERS_LIST]',styles:'[TEACHERS_LIST]',bio:'[SCHOOL_STORY]',published:true}],schedules:[{id:'s1',day:'Monday',time:'[CLASSES_LIST]',className:'Contemporary',teacher:'[TEACHERS_LIST]',room:'Studio 01',availability:'[CLASSES_LIST]'}],events:[],news:[],videos:[],gallery:[{id:'g1',caption:'Movement / 01',published:true},{id:'g2',caption:'Practice / 02',published:true},{id:'g3',caption:'Rhythm / 03',published:true},{id:'g4',caption:'Presence / 04',published:true}],registrations:[],translations:{fr:{classes:'Cours',teachers:'Professeurs',schedule:'Horaires & tarifs',contact:'Contact',register:'Inscription',discover:'Découvrir les cours'},en:{classes:'Classes',teachers:'Teachers',schedule:'Schedule & rates',contact:'Contact',register:'Register',discover:'Discover classes'},ar:{classes:'الدروس',teachers:'الأساتذة',schedule:'الجدول والأسعار',contact:'اتصل بنا',register:'التسجيل',discover:'اكتشف الدروس'}}};
const UI_TRANSLATIONS={fr:{home:'Accueil',tagline:'Bouge autrement.',classes:'Cours',teachers:'Professeurs',schedule:'Horaires & tarifs',events:'Événements',gallery:'Galerie',videos:'Vidéos',viewVideos:'Voir les vidéos →',contact:'Contact',preRegister:'Pré-inscription',ageFilter:'Groupe d’âge',allAges:'Tous les âges',owner:'Contact du propriétaire',location:'Localisation',map:'Voir sur Google Maps',credit:'Conception & développement — Zied Affes',admin:'Admin',theme:'Changer de thème',language:'Langue',discover:'Découvrir les cours',viewAll:'Tout voir →',selectedClasses:'Cours sélectionnés',school:'L’école',est:'Fondée / Sfax',next:'Prochain mouvement',allEvents:'Tous les événements →',archive:'Les archives',galleryLink:'Voir la galerie →',upcoming:'Événement à venir',countdown:'Compte à rebours',registerContact:'Inscription / contact',yourNext:'Votre prochaine étape',all:'Tous',close:'Fermer',noVideos:'Aucune vidéo publiée pour le moment.',motion:'Mouvement',practice:'Pratique',people:'Équipe',timetable:'Horaires',gatherings:'Rassemblements',movingImage:'Image en mouvement',archiveLabel:'Archives',classesHero:'COURS<br>EN MOUVEMENT.',teachersHero:'LES<br>PROFESSEURS.',scheduleHero:'TROUVEZ VOTRE<br>RYTHME.',eventsHero:'ÉVÉNEMENTS<br>EN MOUVEMENT.',galleryHero:'LA<br>GALERIE.',videosHero:'REGARDEZ<br>LE TRAVAIL.',contactHero:'VENEZ<br>BOUGER.',registerTitle:'PRÉ-INSCRIPTION',studentInfo:'Informations sur l’élève',fatherInfo:'Informations sur le père',motherInfo:'Informations sur la mère',lastName:'Nom',firstName:'Prénom',birthInfo:'Date et lieu de naissance',danceStyle:'Style de danse',fatherName:'Nom du père',address:'Adresse',mobile:'Tél. portable',email:'Adresse e-mail',motherName:'Nom de la mère',sendRegistration:'Envoyer l’inscription',thankYou:'Merci. Votre demande a bien été enregistrée.',duplicate:'Une demande existe déjà avec cette adresse e-mail ou ce numéro de téléphone. Cette tentative ne crée pas de nouvelle demande et ne renvoie pas d’e-mail.',pricing:'Calculateur de tarifs',numberOfClasses:'Nombre de cours',familyMembers:'Membres de la famille',priceNote:'Les tarifs sont gérés par l’école.'},en:{home:'Home',tagline:'Move different.',classes:'Classes',teachers:'Teachers',schedule:'Schedule & rates',events:'Events',gallery:'Gallery',videos:'Videos',viewVideos:'View videos →',contact:'Contact',preRegister:'Pre-register',ageFilter:"Age group",allAges:'All ages',owner:'Owner contact',location:'Location',map:'Open in Google Maps',credit:'Design & development — Zied Affes',admin:'Admin',theme:'Toggle theme',language:'Language',discover:'Discover classes',viewAll:'View all →',selectedClasses:'Selected classes',school:'The school',est:'Est. / Sfax',next:'Next movement',allEvents:'All events →',archive:'The archive',galleryLink:'View gallery →',upcoming:'Upcoming event',countdown:'Countdown',registerContact:'Register / contact',yourNext:'Your next step',all:'All',close:'Close',noVideos:'No videos published yet.',motion:'Motion',practice:'Practice',people:'People',timetable:'Timetable',gatherings:'Gatherings',movingImage:'Moving image',archiveLabel:'Archive',classesHero:'CLASSES<br>THAT MOVE.',teachersHero:'THE<br>PROFESSORS.',scheduleHero:'FIND YOUR<br>RHYTHM.',eventsHero:'EVENTS<br>IN MOTION.',galleryHero:'THE<br>GALLERY.',videosHero:'WATCH<br>THE WORK.',contactHero:'COME<br>MOVE.',registerTitle:'PRE-REGISTER',studentInfo:'Student information',fatherInfo:'Father’s information',motherInfo:'Mother’s information',lastName:'Last name',firstName:'First name',birthInfo:'Date and place of birth',danceStyle:'Dance style',fatherName:'Father’s name',address:'Address',mobile:'Mobile phone',email:'Email address',motherName:'Mother’s name',sendRegistration:'Send registration',thankYou:'Thank you. Your registration has been received.',duplicate:'A request already exists with this email address or phone number. This attempt does not create a new request or resend an email.',pricing:'Pricing calculator',numberOfClasses:'Number of classes',familyMembers:'Family members',priceNote:'Prices are managed by the school.'},ar:{home:'الرئيسية',tagline:'تحرّك بشكل مختلف.',classes:'الدروس',teachers:'الأساتذة',schedule:'الجدول والأسعار',events:'الفعاليات',gallery:'المعرض',videos:'الفيديوهات',viewVideos:'شاهد الفيديوهات ←',contact:'اتصل بنا',preRegister:'التسجيل المسبق',ageFilter:'عمر الطفل',allAges:'كل الأعمار',owner:'معلومات المالك',location:'الموقع',map:'افتح في خرائط Google',credit:'تصميم وتطوير — زياد عفاس',admin:'الإدارة',theme:'تغيير المظهر',language:'اللغة',discover:'اكتشف الدروس',viewAll:'عرض الكل ←',selectedClasses:'الدروس المختارة',school:'المدرسة',est:'تأسست / صفاقس',next:'الحركة القادمة',allEvents:'كل الفعاليات ←',archive:'الأرشيف',galleryLink:'عرض المعرض ←',upcoming:'الفعالية القادمة',countdown:'العد التنازلي',registerContact:'التسجيل / اتصل بنا',yourNext:'خطوتك القادمة',all:'الكل',close:'إغلاق',noVideos:'لا توجد فيديوهات منشورة حالياً.',motion:'حركة',practice:'تدريب',people:'فريقنا',timetable:'الجدول الزمني',gatherings:'فعاليات',movingImage:'صورة متحركة',archiveLabel:'الأرشيف',classesHero:'دروس<br>تتحرك.',teachersHero:'الأساتذة',scheduleHero:'اكتشف<br>إيقاعك.',eventsHero:'فعاليات<br>في حركة.',galleryHero:'المعرض',videosHero:'شاهد<br>العمل.',contactHero:'هيا<br>نرقص.',registerTitle:'التسجيل المسبق',studentInfo:'معلومات الطالب',fatherInfo:'معلومات الأب',motherInfo:'معلومات الأم',lastName:'اللقب',firstName:'الاسم',birthInfo:'تاريخ ومكان الميلاد',danceStyle:'أسلوب الرقص',fatherName:'اسم الأب',address:'العنوان',mobile:'الهاتف المحمول',email:'البريد الإلكتروني',motherName:'اسم الأم',sendRegistration:'إرسال التسجيل',thankYou:'شكراً. تم تسجيل طلبك بنجاح.',duplicate:'يوجد طلب مسجّل بهذا البريد الإلكتروني أو رقم الهاتف. لا تُنشئ هذه المحاولة طلبًا جديدًا ولا تُعيد إرسال رسالة.',pricing:'حاسبة الأسعار',numberOfClasses:'عدد الدروس',familyMembers:'عدد أفراد العائلة',priceNote:'الأسعار تحددها المدرسة.'}};
const PUBLIC_COPY={
  'Move different.':{fr:'Bouge autrement.',en:'Move different.',ar:'تحرّك بشكل مختلف.'},
  'A studio for bodies, rhythm and fearless expression.':{fr:'Un studio pour le corps, le rythme et une expression libre.',en:'A studio for bodies, rhythm and fearless expression.',ar:'استوديو للجسد والإيقاع والتعبير الجريء.'},
  'Discover classes':{fr:'Découvrir les cours',en:'Discover classes',ar:'اكتشف الدروس'},
  'Pre-register':{fr:'Pré-inscription',en:'Pre-register',ar:'التسجيل المسبق'},
  'READY TO MOVE?':{fr:'PRÊT À BOUGER ?',en:'READY TO MOVE?',ar:'جاهز للتحرك؟'},
  'Register / contact':{fr:'Inscription / contact',en:'Register / contact',ar:'التسجيل / اتصل بنا'},

  'View all →':{fr:'Tout voir →',en:'View all →',ar:'عرض الكل ←'},
  'All events →':{fr:'Tous les événements →',en:'All events →',ar:'كل الفعاليات ←'},
  'View gallery →':{fr:'Voir la galerie →',en:'View gallery →',ar:'عرض المعرض ←'},
  'Open in Google Maps':{fr:'Ouvrir dans Google Maps',en:'Open in Google Maps',ar:'افتح في خرائط Google'},
  'WhatsApp owner':{fr:'WhatsApp du propriétaire',en:'WhatsApp owner',ar:'واتساب المالك'},
  'Owner contact':{fr:'Contact du propriétaire',en:'Owner contact',ar:'معلومات المالك'},
  'Location':{fr:'Localisation',en:'Location',ar:'الموقع'},
  'The school':{fr:'L’école',en:'The school',ar:'المدرسة'},
  'Est. / Sfax':{fr:'Fondée / Sfax',en:'Est. / Sfax',ar:'تأسست / صفاقس'},
  'Selected classes':{fr:'Cours sélectionnés',en:'Selected classes',ar:'الدروس المختارة'},
  'Next movement':{fr:'Prochain mouvement',en:'Next movement',ar:'الحركة القادمة'},
  'Upcoming event':{fr:'Événement à venir',en:'Upcoming event',ar:'الفعالية القادمة'},
  'Countdown':{fr:'Compte à rebours',en:'Countdown',ar:'العد التنازلي'},
  'The archive':{fr:'Les archives',en:'The archive',ar:'الأرشيف'},
  'No events published yet. Contact the school for upcoming sessions.':{fr:'Aucun événement publié. Contactez l’école pour connaître les prochaines sessions.',en:'No events published yet. Contact the school for upcoming sessions.',ar:'لا توجد فعاليات منشورة. تواصل مع المدرسة لمعرفة الجلسات القادمة.'},
  'Schedule coming soon. Contact the school for current availability.':{fr:'Les horaires arrivent bientôt. Contactez l’école pour connaître les disponibilités.',en:'Schedule coming soon. Contact the school for current availability.',ar:'سيُنشر الجدول قريباً. تواصل مع المدرسة لمعرفة التوفر الحالي.'},
  'No videos published yet.':{fr:'Aucune vidéo publiée pour le moment.',en:'No videos published yet.',ar:'لا توجد فيديوهات منشورة حالياً.'},
  'Open video ↗':{fr:'Ouvrir la vidéo ↗',en:'Open video ↗',ar:'فتح الفيديو ↗'},
  'Motion':{fr:'Mouvement',en:'Motion',ar:'حركة'},
  'Practice':{fr:'Pratique',en:'Practice',ar:'تدريب'},
  'People':{fr:'Équipe',en:'People',ar:'فريقنا'},
  'Timetable':{fr:'Horaires',en:'Timetable',ar:'الجدول الزمني'},
  'Gatherings':{fr:'Rassemblements',en:'Gatherings',ar:'فعاليات'},
  'Moving image':{fr:'Image en mouvement',en:'Moving image',ar:'صورة متحركة'},
  'Archive':{fr:'Archives',en:'Archive',ar:'الأرشيف'},
  'Day':{fr:'Jour',en:'Day',ar:'اليوم'}, 'Time':{fr:'Heure',en:'Time',ar:'الوقت'}, 'Class':{fr:'Cours',en:'Class',ar:'الدرس'}, 'Teacher':{fr:'Professeur',en:'Teacher',ar:'الأستاذ'}, 'Room':{fr:'Studio',en:'Room',ar:'القاعة'}, 'Availability':{fr:'Disponibilité',en:'Availability',ar:'التوفر'},
  'Pricing calculator':{fr:'Calculateur de tarifs',en:'Pricing calculator',ar:'حاسبة الأسعار'},
  'Number of classes':{fr:'Nombre de cours',en:'Number of classes',ar:'عدد الدروس'}, 'Family members':{fr:'Membres de la famille',en:'Family members',ar:'عدد أفراد العائلة'}, 'Prices are managed by the school.':{fr:'Les tarifs sont gérés par l’école.',en:'Prices are managed by the school.',ar:'الأسعار تحددها المدرسة.'},
  'Student information':{fr:'Informations sur l’élève',en:'Student information',ar:'معلومات الطالب'}, 'Father’s information':{fr:'Informations sur le père',en:'Father’s information',ar:'معلومات الأب'}, 'Mother’s information':{fr:'Informations sur la mère',en:'Mother’s information',ar:'معلومات الأم'},
  'Last name':{fr:'Nom',en:'Last name',ar:'اللقب'}, 'First name':{fr:'Prénom',en:'First name',ar:'الاسم'}, 'Date and place of birth':{fr:'Date et lieu de naissance',en:'Date and place of birth',ar:'تاريخ ومكان الميلاد'}, 'Dance style':{fr:'Style de danse',en:'Dance style',ar:'أسلوب الرقص'}, 'Father’s name':{fr:'Nom du père',en:'Father’s name',ar:'اسم الأب'}, 'Address':{fr:'Adresse',en:'Address',ar:'العنوان'}, 'Mobile phone':{fr:'Tél. portable',en:'Mobile phone',ar:'الهاتف المحمول'}, 'Email address':{fr:'Adresse e-mail',en:'Email address',ar:'البريد الإلكتروني'}, 'Mother’s name':{fr:'Nom de la mère',en:'Mother’s name',ar:'اسم الأم'},
  'I agree that the school may use these details to contact me about classes.':{fr:'J’accepte que l’école utilise ces informations pour me contacter au sujet des cours.',en:'I agree that the school may use these details to contact me about classes.',ar:'أوافق على استخدام المدرسة لهذه المعلومات للتواصل معي بخصوص الدروس.'}, 'Send registration':{fr:'Envoyer l’inscription',en:'Send registration',ar:'إرسال التسجيل'},
  'Conception & développement — Zied Affes':{fr:'Conception & développement — Zied Affes',en:'Design & development — Zied Affes',ar:'تصميم وتطوير — زياد عفاس'}, 'Instagram':{fr:'Instagram',en:'Instagram',ar:'إنستغرام'}
};
function translatePublicUI(){const lang=currentLang(),variants=new Map();Object.entries(PUBLIC_COPY).forEach(([key,vals])=>Object.values(vals).forEach(v=>variants.set(v,vals[lang]||v)));const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);nodes.forEach(n=>{if(n.parentElement?.closest('script,style,.stage-copy,[translate=no]'))return;const raw=n.nodeValue||'',trim=raw.trim(),translated=variants.get(trim);if(translated&&translated!==trim)n.nodeValue=raw.replace(trim,translated)});document.querySelectorAll('input,textarea').forEach(el=>{const val=el.getAttribute('placeholder');if(val&&variants.has(val))el.setAttribute('placeholder',variants.get(val))});document.querySelectorAll('[title],[aria-label]').forEach(el=>['title','aria-label'].forEach(a=>{const val=el.getAttribute(a);if(val&&variants.has(val))el.setAttribute(a,variants.get(val))}))}
function currentLang(){const saved=localStorage.getItem('solidLang');return UI_TRANSLATIONS[saved]?saved:'fr'}
function t(key){if(key==='partners')return ({fr:'Partenaires',en:'Partners',ar:'الشركاء'})[currentLang()];return (UI_TRANSLATIONS[currentLang()]||UI_TRANSLATIONS.fr)[key]||key}
function translatePage(){const p=document.body.dataset.page;const text=(selector,key)=>document.querySelectorAll(selector).forEach(el=>el.textContent=t(key));const attr=(selector,name,key)=>document.querySelectorAll(selector).forEach(el=>el.setAttribute(name,t(key)));const html=(selector,key)=>document.querySelectorAll(selector).forEach(el=>el.innerHTML=t(key));document.querySelectorAll('[data-i18n]').forEach(el=>{const key=el.dataset.i18n;if(key)el.textContent=t(key)});attr('[data-theme]','aria-label','theme');attr('.language-switcher','aria-label','language');if(p==='home'){text('.hero-sub p','tagline');text('.hero-sub .button','discover');text('.hero-sub .pre-register','preRegister');text('.hero-sub .pre-register','preRegister');text('.section:nth-of-type(2) .section-kicker:first-child','school');text('.section:nth-of-type(2) .section-kicker:last-child','est');text('.section:nth-of-type(3) .section-kicker:first-child','selectedClasses');text('.section:nth-of-type(3) .section-kicker:last-child','viewAll');text('.section:nth-of-type(5) .section-kicker:first-child','next');text('.section:nth-of-type(5) .section-kicker:last-child','allEvents');text('.event-feature .eyebrow:first-child','upcoming');text('.event-feature .eyebrow:last-child','countdown');text('.event-feature .button','preRegister');text('.section:nth-of-type(6) .section-kicker:first-child','archive');text('.section:nth-of-type(6) .section-kicker:last-child','galleryLink')}if(p==='classes'){text('.page-hero .eyebrow','practice');html('.page-hero h1','classesHero');}if(p==='teachers'){text('.page-hero .eyebrow','people');html('.page-hero h1','teachersHero')}if(p==='schedule'){text('.page-hero .eyebrow','timetable');text('.page-hero h1','schedule')}if(p==='events'){text('.page-hero .eyebrow','gatherings');html('.page-hero h1','eventsHero');text('.event-card .button','preRegister')}if(p==='gallery'){text('.page-hero .eyebrow','archiveLabel');html('.page-hero h1','galleryHero');attr('.lightbox .close','aria-label','close')}if(p==='videos'){text('.page-hero .eyebrow','movingImage');html('.page-hero h1','videosHero')}if(p==='contact'){text('.page-hero .eyebrow','registerContact');html('.page-hero h1','contactHero')}if(p==='contact'||p==='home'){html('.section-title','registerTitle');text('#registrationForm fieldset:nth-of-type(1) legend','studentInfo');text('#registrationForm fieldset:nth-of-type(2) legend','fatherInfo');text('#registrationForm fieldset:nth-of-type(3) legend','motherInfo');[['lastName','lastName'],['firstName','firstName'],['birthInfo','birthInfo'],['danceStyle','danceStyle'],['fatherName','fatherName'],['fatherAddress','address'],['fatherPhone','mobile'],['fatherEmail','email'],['motherName','motherName'],['motherPhone','mobile']].forEach(([id,key])=>{const el=document.querySelector(`label[for="${id}"]`);if(el)el.textContent=t(key)});text('#registrationForm button','sendRegistration');const placeholders={birthInfo:{fr:'JJ/MM/AAAA — Ville',en:'DD/MM/YYYY — City',ar:'يوم/شهر/سنة — المدينة'},danceStyle:{fr:'Hip Hop, Contemporain...',en:'Hip Hop, Contemporary...',ar:'هيب هوب، معاصر...'}};Object.entries(placeholders).forEach(([id,vals])=>{const el=document.getElementById(id);if(el)el.placeholder=vals[currentLang()]})}translatePublicUI()}

const clone=o=>JSON.parse(JSON.stringify(o));
function getData(){try{const stored=JSON.parse(localStorage.getItem('solidData')||'{}');const d=Object.assign(clone(DEFAULT_DATA),stored);d.siteSettings=Object.assign(clone(DEFAULT_DATA.siteSettings),stored.siteSettings||{});if(!d.siteSettings.phone||d.siteSettings.phone==='[NUMBER]')d.siteSettings.phone=DEFAULT_DATA.siteSettings.phone;if(!d.siteSettings.email||d.siteSettings.email==='[EMAIL]')d.siteSettings.email=DEFAULT_DATA.siteSettings.email;return d}catch{return clone(DEFAULT_DATA)}}
function saveData(data){localStorage.setItem('solidData',JSON.stringify(data));window.solidCloud?.save(data)}
function mergeData(){const d=getData(); return d}
function escapeHTML(s=''){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function cleanInternalUrl(url=''){const raw=String(url||'');if(/^(https?:|#|mailto:|tel:)/i.test(raw))return raw;let clean=raw.replace(/^\.\//,'').replace(/(^|\/)index\.html(?=([?#]|$))/,'$1').replace(/\.html(?=([?#]|$))/g,'').replace(/^\/+/, '');return clean?'/'+clean:'/'}
function applyTheme(){const saved=localStorage.getItem('solidTheme');const dark=saved?saved==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.body.classList.toggle('dark',dark);document.querySelectorAll('[data-theme]').forEach(b=>b.textContent=dark?'☼':'◐')}
function applyImageTreatment(){const mode=getData().siteSettings.imageTreatment==='color'?'color':'bw';document.body.classList.toggle('images-color',mode==='color');document.documentElement.dataset.imageTreatment=mode}
function toggleTheme(){localStorage.setItem('solidTheme',document.body.classList.contains('dark')?'light':'dark');applyTheme()}
function setLang(lang){lang=UI_TRANSLATIONS[lang]?lang:'fr';localStorage.setItem('solidLang',lang);document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';const d=Object.assign({},UI_TRANSLATIONS[lang],getData().translations?.[lang]||{});document.querySelectorAll('[data-i18n]').forEach(el=>{const key=el.dataset.i18n;if(key&&d[key])el.textContent=d[key]});document.querySelectorAll('[data-lang]').forEach(b=>{const active=b.dataset.lang===lang;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active?'true':'false')});window.setupCourses?.();window.renderPartners?.();setupVideos();setupPublicContent?.();setupPublicEvents?.();setupPublicSchedule?.();setupPublicPricing?.();renderStudio();translatePage();renderRegistrationAvailability()}
function renderHeader(){const page=document.body.dataset.page||'';return `<header class="site-header site-header-zero"><a class="logo" href="/"><img src="/assets/solid-dance-school-logo-dark.png" alt="Solid Dance School" width="543" height="118"></a><nav class="nav" id="siteNav"><a class="${page==='home'?'active':''}" data-i18n="home" href="/">Home</a><a class="${page==='classes'?'active':''}" data-i18n="classes" href="/cours">Classes</a><a class="${page==='teachers'?'active':''}" data-i18n="teachers" href="/professeurs">Teachers</a><a class="${page==='schedule'?'active':''}" data-i18n="schedule" href="/horaires-tarifs">Schedule & rates</a><a data-i18n="events" href="/evenements">Events</a><a data-i18n="videos" href="/videos">Videos</a><a data-i18n="gallery" href="/galerie">Gallery</a><a class="${page==='partners'?'active':''}" data-i18n="partners" href="/partenaires">Partenaires</a><a data-i18n="preRegister" href="/contact">Pre-register</a></nav><div class="header-actions"><div class="language-switcher" role="group" aria-label="Language"><button type="button" data-lang="fr">FR</button><span>/</span><button type="button" data-lang="en">EN</button><span>/</span><button type="button" data-lang="ar">AR</button></div><button class="icon-btn" data-theme aria-label="Toggle theme">◐</button><button class="icon-btn menu-btn" aria-label="Open menu" aria-expanded="false">MENU</button></div></header>`}
function renderFooter(){
  const settings=getData().siteSettings
  const email=cleanField(settings.email)||'tarakbouzid@gmail.com'
  const social=settings.social?.instagram||''
  const instagram=/^https?:\/\//i.test(social)?social:'https://www.instagram.com/solide_dance/'
  const phones=(cleanField(settings.phone)||'+216 55 939 535').split('/').map(number=>number.trim())
  return `<footer class="footer school-footer">
    <div class="footer-grid">
      <div>
        <a href="/" class="footer-brand"><img src="/assets/solid-dance-school-logo-dark.png" width="543" height="118" alt="Solid Dance School"></a>
        <address>${escapeHTML(cleanField(settings.address)||'Sfax, Tunisia')}</address>
        ${phones.map(number=>`<a href="tel:${number.replace(/[^+\d]/g,'')}">${escapeHTML(number)}</a>`).join('')}
      </div>
      <div>
        <a href="/cours" data-i18n="classes"></a>
        <a href="/professeurs" data-i18n="teachers"></a>
        <a href="/horaires-tarifs" data-i18n="schedule"></a>
        <a href="/la-salle">Solid / The space</a>
      </div>
      <div>
        <a href="/evenements" data-i18n="events"></a>
        <a href="/galerie" data-i18n="gallery"></a>
        <a href="/videos" data-i18n="videos"></a>
        <a href="/nouvelles">Solid / Notes</a>
      </div>
      <div class="footer-contact">
        <a href="${escapeHTML(instagram)}" target="_blank" rel="noopener noreferrer">
          <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.25"/><circle cx="17.5" cy="6.5" r="1.2" stroke="none" fill="currentColor"/></svg>Instagram ↗
        </a>
        <a href="mailto:${escapeHTML(email)}">
          <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>${escapeHTML(email)}
        </a>
        <a href="/contact" class="button" data-i18n="preRegister"></a>
      </div>
    </div>
    <div class="school-credit"><span>© ${new Date().getFullYear()} Solid Dance School</span><span data-i18n="credit"></span></div>
  </footer>`
}

document.addEventListener('error',event=>{
  if(event.target.matches?.('img[data-remove-broken]'))event.target.remove()
},true)
function setupCommon(){document.body.insertAdjacentHTML('afterbegin',renderHeader())
  const header=document.querySelector('.site-header')
  header.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>setLang(button.dataset.lang)))
  header.querySelector('[data-theme]').addEventListener('click',toggleTheme)
  header.querySelector('.menu-btn').addEventListener('click',event=>{
    const open=document.getElementById('siteNav').classList.toggle('open')
    event.currentTarget.setAttribute('aria-expanded',String(open))
  })
  document.body.insertAdjacentHTML('beforeend',renderFooter());applyTheme();applyImageTreatment();setLang(localStorage.getItem('solidLang')||'fr')}
function cardClass(c,i){return `<article class="class-card"><span class="card-num">0${i+1}</span><div class="eyebrow">${escapeHTML(c.style)}</div><h3 class="card-title">${escapeHTML(c.name)}</h3><div class="meta"><span class="tag">${escapeHTML(c.age)}</span><span class="tag">${escapeHTML(c.level)}</span></div><p>${escapeHTML(c.description)}</p></article>`}
function renderCards(){const el=document.querySelector('[data-classes]');if(!el)return;const d=getData();el.innerHTML=d.classes.map(cardClass).join('')}
let registrationClosed, registrationMessages
function renderRegistrationAvailability(closed = registrationClosed) {
  const form = document.querySelector('#registrationForm')
  if (!form) return
  registrationClosed = closed
  const unavailable = closed !== false
  form.hidden = unavailable
  const jump = document.querySelector('.jump-form')
  if (jump) jump.hidden = unavailable
  let box = document.querySelector('#registration-state')
  if (!box) {
    box = document.createElement('div')
    box.id = 'registration-state'
    box.setAttribute('role','status')
    form.before(box)
  }
  box.hidden = !unavailable
  if (!unavailable) return
  box.style.whiteSpace = 'pre-line'
  box.style.overflowWrap = 'anywhere'
  const notice = registrationMessages?.[currentLang()]
  if(closed===true && typeof notice==='string' && notice.trim()){
    box.textContent=notice.trim()
    return
  }
  box.textContent = closed === true
    ? ui('Désolés, les pré-inscriptions sont fermées pour le moment. Contactez l’école pour connaître la prochaine ouverture.', 'Sorry, pre-registration is currently closed. Contact the school for the next opening date.', 'نعتذر، التسجيل الأوّلي مغلق حاليًا. تواصلوا مع المدرسة لمعرفة موعد فتح التسجيل القادم.')
    : closed === null
      ? ui('Service indisponible. Actualisez la page ou contactez l’école.', 'Service unavailable. Reload the page or contact the school.', 'الخدمة غير متاحة. حدّثوا الصفحة أو اتصلوا بالمدرسة.')
      : ui('Vérification des inscriptions…','Checking registration…','جارٍ التحقق من التسجيل…')
}
window.addEventListener('registration-availability', event => {
  registrationMessages = window.solidCloud.registrationMessages
  renderRegistrationAvailability(event.detail)
})
function setupRegistration(){const form=document.querySelector('#registrationForm');if(!form)return;const data=getData(),classSelect=form.elements.class;if(classSelect&&data.classes?.length)classSelect.innerHTML=data.classes.map(c=>`<option value="${escapeHTML(c.name)}">${escapeHTML(c.name)}</option>`).join('');let submitting=false;form.addEventListener('submit',async e=>{e.preventDefault();if(submitting||registrationClosed!==false||!form.reportValidity())return;const entry=Object.fromEntries(new FormData(form)),now=new Date().toISOString();entry.registrationChannel='website';entry.name=[entry.firstName,entry.lastName].filter(Boolean).join(' ').trim();entry.phone=entry.fatherPhone||entry.motherPhone||'';entry.email=entry.fatherEmail||'';entry.address=entry.fatherAddress||'';entry.parentName=entry.fatherName||'';entry.parentPhone=entry.fatherPhone||entry.motherPhone||'';entry.dob=entry.birthInfo||'';entry.id='R'+Date.now().toString().slice(-6);entry.registrationDate=now;entry.date=now;entry.className='';entry.classId='';entry.status='New';entry.interestStatus='pending';entry.studentStatus='lead';entry.paymentMethod='';entry.paymentStatus='unpaid';entry.paymentPlan={total:0,insurance:0,classPrice:0,showFee:0,payments:[]};entry.audit=[{id:'A'+Date.now().toString().slice(-6),at:now,action:'Registration created',detail:'Public registration'}];const notice=document.querySelector('#registrationNotice');
    const submit=form.querySelector('button[type="submit"]')
    submitting=true
    form.setAttribute('aria-busy','true')
    submit.disabled=true
    notice.setAttribute('role','status')
    notice.textContent=''
    try{const result=await window.solidCloud.savePublicRegistration(entry);if(!result.duplicate)form.reset();notice.textContent=result.duplicate?t('duplicate'):t('thankYou');notice.classList.add('notice')}catch(err){if(err.code==='registration_closed'){renderRegistrationAvailability(true);return}notice.textContent=currentLang()==='fr'?'Impossible d’enregistrer pour le moment. Réessayez.':currentLang()==='ar'?'تعذر حفظ التسجيل حالياً. حاول مرة أخرى.':'Registration could not be saved right now. Please try again.';notice.classList.add('notice');console.warn('[Registration]',err)}
    finally{
      submitting=false
      form.removeAttribute('aria-busy')
      submit.disabled=false
    }
  })
}
function renderPublicGallery(){
  const grid=document.querySelector('#photo-wall')
  if(!grid)return
  const rows=(getData().gallery||[]).slice().reverse().filter(x=>x&&isPublished(x)&&String(x.imageUrl||'').trim())
  const empty=document.createElement('p')
  empty.textContent=ui('Aucune photo publiée pour le moment.','No photos yet.','لا توجد صور منشورة حالياً.')
  grid.replaceChildren()
  if(!rows.length)grid.append(empty)
  rows.forEach((row,index)=>{
    const button=document.createElement('button')
    button.type='button'
    button.className='photo-tile'
    const photo=new Image()
    photo.alt=row.caption?.trim()||'Solid Dance School · '+(index+1)
    photo.decoding='async'
    if(index>11)photo.loading='lazy'
    photo.onload=()=>button.style.setProperty('--ratio',photo.naturalWidth/photo.naturalHeight)
    photo.onerror=()=>{
      button.remove()
      if(!grid.childElementCount){
        empty.textContent=ui('Photos indisponibles pour le moment.','Photos temporarily unavailable.','الصور غير متوفرة حالياً.')
        grid.append(empty)
      }
    }
    button.dataset.caption=row.caption||''
    button.append(photo)
    grid.append(button)
    photo.src=row.imageUrl.trim()
  })
}
function setupGallery(){
  const grid=document.getElementById('photo-wall')
  if(!grid)return
  const viewer=document.querySelector('#photo-viewer')
  const picture=viewer.querySelector('img')
  const prev=viewer.querySelector('[data-prev]')
  const next=viewer.querySelector('[data-next]')
  const close=viewer.querySelector('[data-close]')
  let current,refresh=false
  function show(tile){
    if(!tile)return
    current=tile
    const tiles=[...grid.querySelectorAll('button')]
    picture.src=tile.firstChild.src
    picture.alt=tile.firstChild.alt
    viewer.querySelector('output').textContent=(tiles.indexOf(tile)+1)+' / '+tiles.length
    viewer.querySelector('figcaption').textContent=tile.dataset.caption
    prev.hidden=next.hidden=tiles.length<2
    prev.ariaLabel=ui('Précédente','Previous','السابقة')
    next.ariaLabel=ui('Suivante','Next','التالية')
    close.ariaLabel=ui('Fermer','Close','إغلاق')
    if(!viewer.open)viewer.showModal()
  }
  const move=step=>show(step>0?current.nextElementSibling||grid.firstElementChild:current.previousElementSibling||grid.lastElementChild)
  grid.onclick=e=>show(e.target.closest('button'))
  close.onclick=()=>viewer.close()
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
  next.onclick=()=>move(1)
  prev.onclick=()=>move(-1)
  viewer.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      move(e.key==='ArrowRight'?1:-1)
    }
  }
  let start
  viewer.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
  viewer.ontouchend=e=>{
    if(!start)return
    const dx=start.clientX-e.changedTouches[0].clientX
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(start.clientY-e.changedTouches[0].clientY))move(Math.sign(dx))
    start=null
  }
  window.addEventListener('school-content',()=>{
    if(viewer.open)refresh=true
    else renderPublicGallery()
  })
  viewer.onclose=()=>{
    picture.removeAttribute('src')
    if(refresh){refresh=false;renderPublicGallery()}
  }
}

function isPublished(row){return !['false','0','no','off'].includes(String(row.published??'').trim().toLowerCase())}
function videoMarkup(row){const raw=String(row.url||'').trim();const url=/^(https?:|\/)/i.test(raw)?raw:'#';const title=escapeHTML(row.title||'Solid Dance School video');const youtube=raw.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([^?&/]+)/i);const vimeo=raw.match(/vimeo\.com\/(?:video\/)?(\d+)/i);if(youtube)return `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(youtube[1])}?autoplay=0&controls=1&rel=0&modestbranding=1&playsinline=1&origin=${encodeURIComponent(location.origin)}&widget_referrer=${encodeURIComponent(location.href)}" title="${title}" loading="lazy" referrerpolicy="origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;if(vimeo)return `<iframe src="https://player.vimeo.com/video/${encodeURIComponent(vimeo[1])}" title="${title}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;if(/\.(mp4|webm|ogg)(?:\?|$)/i.test(raw))return `<video controls playsinline preload="metadata" src="${escapeHTML(url)}"></video>`;return `<a class="video-external" href="${escapeHTML(url)}" target="_blank" rel="noopener">Open video ↗</a>`}
function setupVideos() {
  const section = document.querySelector('[data-video-list]')
  if (!section) return
  const videos = (getData().videos || []).slice().reverse().filter(isPublished).filter(video => {
    const value = String(video.url || '').trim()
    try {
      return /^(https?:\/\/|\/[^/])/i.test(value) && ['http:','https:'].includes(new URL(value,location.origin).protocol)
    } catch {
      return false
    }
  })
  const signature = JSON.stringify(videos)
  if (section.catalogue === signature && section.lang === currentLang()) return
  section.lang = currentLang()
  section.catalogue = signature
  if (!videos.length) {
    section.textContent = t('noVideos')
    return
  }
  const title = video => video.title?.trim() || ui('Vidéo','Video','فيديو')
  const play = ui('Lire la vidéo','Play video','تشغيل الفيديو')
  section.replaceChildren()
  let activePreview
  for (const video of videos) {
    const card = document.createElement('article')
    card.className = 'screening'
    card.innerHTML = `<div class="cinema-screen"></div>
      <div class="film-info">
        <h2 dir="auto"></h2>
        <a target="_blank" rel="noopener">${ui('Ouvrir la vidéo','Open video','فتح الفيديو')} ↗</a>
      </div>`
    section.append(card)
    const screen = card.querySelector('.cinema-screen')
    const url = new URL(String(video.url).trim(),location.origin)
    const youtube = /^(www\.|m\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(url.hostname)
    const id = youtube && (url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop())
    const valid = id && /^[\w-]{11}$/.test(id)
    card.querySelector('h2').textContent = title(video)
    card.querySelector('a').href = url.href
    if (!valid) {
      screen.innerHTML = videoMarkup(video)
      continue
    }
    const button = document.createElement('button')
    button.className = 'cinema-play'
    button.setAttribute('aria-label',play + ' · ' + title(video))
    const image = new Image()
    image.alt = ''
    const sizes = ['maxresdefault','hqdefault']
    function nextPreview() {
      const size = sizes.shift()
      if (!size) {
        image.onerror = image.onload = null
        image.src = '/assets/dance.png'
        return
      }
      image.src = 'https://i.ytimg.com/vi/' + id + '/' + size + '.jpg'
    }
    image.onerror = nextPreview
    image.onload = () => { if (image.naturalWidth < 200) nextPreview() }
    nextPreview()
    button.append(image, document.createElement('span'))
    button.onclick = () => {
      activePreview?.()
      const frame = document.createElement('iframe')
      frame.title = title(video)
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      frame.allowFullscreen = true
      frame.referrerPolicy = 'origin'
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1&rel=0&autoplay=1'
      screen.replaceChildren(frame)
      activePreview = () => screen.replaceChildren(button)
      frame.focus()
    }
    screen.replaceChildren(button)
  }
}
function setupCountdown(){const e=getData().events.find(x=>x.published&&x.date);const out=document.querySelector('[data-countdown]');if(!out||!e)return;const tick=()=>{const diff=new Date(e.date)-new Date();if(diff<0)return;const days=Math.floor(diff/86400000);const hours=Math.floor(diff/3600000)%24;out.innerHTML=`<div><strong>${days}</strong><small>DAYS</small></div><div><strong>${hours}</strong><small>HOURS</small></div>`};tick();setInterval(tick,60000)}



/* Production polish: render public content from the same data source as the admin. */
function publicEsc(value=''){return escapeHTML(value || '')}
function publicPublished(list){return (Array.isArray(list)?list:[]).filter(isPublished)}
function setupPublicContent(){
  const d=getData(), contactStrip=document.querySelector('[data-home-contact-marquee]');
  if(contactStrip){const settings=d.siteSettings||{},clean=(value,fallback)=>value&& !/^\[[A-Z_]+\]$/.test(value)?value:fallback;contactStrip.textContent=[clean(settings.schoolName,'Dance School Solide'),clean(settings.address,'Dance School Solide, Sfax, Tunisia'),clean(settings.phone,'+216 55 939 535 / +216 93 939 526'),clean(settings.email,'tarakbouzid@gmail.com'),'Instagram'].join(' · ')+' · ';}
  const story=document.querySelector('[data-home-story]');
  if(story){const text=d.siteSettings?.story||'Solid Dance School is a place for practice, connection and performance. Come as you are. Leave sharper.';story.textContent=text}
  const event=publicPublished(d.events).find(x=>x.date&&new Date(x.date)>=new Date())||publicPublished(d.events)[0];
  const title=document.querySelector('[data-home-event-title]'), desc=document.querySelector('[data-home-event-description]'), meta=document.querySelector('[data-home-event-meta]');
  if(title) title.textContent=event?.title||'Community session';
  if(desc) desc.textContent=event?.description||'New movement is coming soon. Follow the school for the next gathering.';
  if(meta) meta.textContent=event?[event.date?new Date(event.date).toLocaleDateString(currentLang()==='fr'?'fr-FR':currentLang()==='ar'?'ar-TN':'en-US',{dateStyle:'long'}):'',event.location||'Sfax'].filter(Boolean).join(' · '):'Check back for the next event.';
  const studio=document.querySelector('[data-studio-copy]');
  if(studio) studio.innerHTML=[d.siteSettings.story||ui('Découvrez notre salle de danse à Sfax.','Visit our dance studio in Sfax.','زوروا قاعتنا في صفاقس.'),d.siteSettings.address,cleanField(d.siteSettings.hours)||ui('Contactez-nous pour les horaires.','Contact us for opening hours.','اتصل بنا لمعرفة المواعيد.')].map(publicEsc).join('<br><br>')
}
function setupPublicEvents(){
  const el=document.querySelector('[data-events-list]'); if(!el)return;
  const events=publicPublished(getData().events).filter(e=>cleanField(e.title));
  if(window.renderEventProgramme)return renderEventProgramme(el,events)
  if(!events.length){el.innerHTML='<div class="notice">No events published yet. Contact the school for upcoming sessions.</div>';return}
  el.innerHTML=events.map((e,i)=>`<article class="event-card">${e.poster && /^https?:\/\//i.test(e.poster) ? `<img class="poster" src="${publicEsc(e.poster)}" alt="${publicEsc(e.title)}" loading="lazy">` : ""}<div><div class="eyebrow">${publicEsc(e.date&&!isNaN(Date.parse(e.date))?new Date(e.date).toLocaleDateString(currentLang()==='fr'?'fr-FR':currentLang()==='ar'?'ar-TN':'en-US',{dateStyle:'medium'}):e.date||'Upcoming')} ${e.location?`· ${publicEsc(e.location)}`:''}</div><h2 class="card-title">${publicEsc(catalogueText(e.title,e.titleFr)||`Event ${i+1}`)}</h2><p>${publicEsc(catalogueText(e.description,e.descriptionFr)||'')}</p><a class="button" data-i18n="preRegister" href="/contact">${publicEsc(t('preRegister'))}</a></div></article>`).join('');
}
const HOME_COPY={
  fr:{manifestKicker:'Solid / Pratique',manifestTitle:'UN CORPS\nAU TRAVAIL.',manifestCopy:'Un studio pour le corps, le rythme et une expression libre. Trouvez votre ligne, votre présence, votre intention.',practiceTitle:'Pratique',practiceCopy:'Cours de contemporain, hip hop et mouvement, construits autour de chaque personne.',peopleTitle:'Équipe',peopleCopy:'Une équipe proche de professeurs et d’artistes qui crée un espace pour chacun.',rhythmTitle:'Rythme',rhythmCopy:'Consultez le rythme de la semaine, choisissez votre moment et commencez ici.',programKicker:'Solid / Programme',programTitle:'Le\nprogramme.',programCopy:'Votre prochaine pratique vous attend. Explorez les cours actuels et trouvez votre nouveau rythme.',closerKicker:'Solid / Prochaine étape',closerLineOne:'Prêt',closerLineTwo:'à bouger ?',classFallback:'Cours',levelFallback:'Tous niveaux'},
  en:{manifestKicker:'Solid / Practice',manifestTitle:'A BODY\nOF WORK.',manifestCopy:'A studio for bodies, rhythm and fearless expression. Find your line, your presence, your intent.',practiceTitle:'Practice',practiceCopy:'Contemporary, hip hop and movement classes shaped around the person in front of us.',peopleTitle:'People',peopleCopy:'A close team of teachers and artists making space for each other.',rhythmTitle:'Rhythm',rhythmCopy:'Check the weekly rhythm, choose your moment, and start where you are.',programKicker:'Solid / Programme',programTitle:'The\nprogramme.',programCopy:'Your next practice is already waiting. Explore the current classes and choose a new rhythm.',closerKicker:'Solid / Next step',closerLineOne:'Ready',closerLineTwo:'to move?',classFallback:'Class',levelFallback:'All levels'},
  ar:{manifestKicker:'سوليد / التدريب',manifestTitle:'جسد\nفي العمل.',manifestCopy:'استوديو للجسد والإيقاع والتعبير الجريء. اكتشف خطك وحضورك ونواياك.',practiceTitle:'التدريب',practiceCopy:'دروس معاصرة وهيب هوب وحركة مصممة لكل شخص.',peopleTitle:'الفريق',peopleCopy:'فريق قريب من المدرسين والفنانين يخلق مساحة للجميع.',rhythmTitle:'الإيقاع',rhythmCopy:'اكتشف إيقاع الأسبوع واختر وقتك وابدأ من هنا.',programKicker:'سوليد / البرنامج',programTitle:'البرنامج.',programCopy:'تدريبك القادم بانتظارك. استكشف الدروس الحالية واختر إيقاعك الجديد.',closerKicker:'سوليد / الخطوة التالية',closerLineOne:'مستعد',closerLineTwo:'للتحرك؟',classFallback:'درس',levelFallback:'كل المستويات'}
};
function homeCopy(key){const lang=currentLang();return HOME_COPY[lang]?.[key]||HOME_COPY.en[key]||key}
function setupHomeV2(){
  if(document.body.dataset.page!=='home')return;
  document.querySelectorAll('[data-home-copy]').forEach(el=>{const key=el.dataset.homeCopy;if(key)el.innerHTML=homeCopy(key).replace(/\n/g,'<br>')});
  const list=document.querySelector('[data-home-program]');if(!list)return;
  const rows=(Array.isArray(getData().classes)?getData().classes:[]).filter(c=>c&&c.name&&!/^\[[A-Z_]+\]$/.test(String(c.name).trim())).slice(0,5);
  const fallback=rows.length?rows:[{name:homeCopy('classFallback'),style:homeCopy('practiceTitle'),age:'',level:homeCopy('levelFallback')}];
  list.innerHTML=fallback.map((c,i)=>`<a class="home-v2-program-item" href="/cours"><span class="num">${String(i+1).padStart(2,'0')} /</span><div><h3>${publicEsc(c.name||homeCopy('classFallback'))}</h3><p>${publicEsc([c.style,c.age,c.level].filter(Boolean).join(' · '))}</p></div><span class="arrow">↗</span></a>`).join('');
}

function setupMotion(){
  const targets=[...document.querySelectorAll('.hero h1,.page-hero h1,.section-title,.statement,.card-title,.teacher-feature h2,.page-cta h2,.event-feature h3')];
  const wrapWords=el=>{if(el.dataset.motionReady)return;el.dataset.motionReady='true';let index=0;const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement?.closest('script,style')?NodeFilter.FILTER_REJECT:(n.nodeValue||'').trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);nodes.forEach(node=>{const frag=document.createDocumentFragment();node.nodeValue.split(/(\s+)/).forEach(part=>{if(!part.trim()){frag.appendChild(document.createTextNode(part));return}const span=document.createElement('span');span.className='word';span.style.setProperty('--word-index',index++);span.textContent=part;frag.appendChild(span)});node.parentNode.replaceChild(frag,node)});el.classList.add('motion-words')};
  targets.forEach(wrapWords);
  document.querySelectorAll('.class-card,.teacher-card,.event-card,.gallery-item,.section-head,.story p,.page-cta,.owner-card,.map-panel,.video-card').forEach((el,i)=>{el.classList.add('motion-reveal');el.style.setProperty('--reveal-index',i%8)});
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.14,rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('.motion-words,.motion-reveal').forEach(el=>observer.observe(el));
  requestAnimationFrame(()=>document.body.classList.add('page-ready'));
  document.querySelectorAll('a[href]').forEach(link=>link.addEventListener('click',e=>{const href=link.getAttribute('href');if(!href||href.startsWith('#')||href.startsWith('mailto:')||href.startsWith('tel:')||link.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;let url;try{url=new URL(href,location.href)}catch{return}if(url.origin!==location.origin)return;e.preventDefault();document.body.classList.add('page-leave');setTimeout(()=>{location.href=url.href},260)}));
}


function setupIntro(){const intro=document.querySelector('[data-solid-intro]');if(!intro)return;const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;let seen=false;try{seen=sessionStorage.getItem('solidIntroSeen')==='1'}catch{};const replay=new URLSearchParams(location.search).get('intro')==='1';if(reduce||(seen&&!replay)){intro.remove();document.body.classList.add('intro-complete');return}document.body.classList.add('intro-active');const finish=()=>{if(intro.classList.contains('is-done'))return;try{sessionStorage.setItem('solidIntroSeen','1')}catch{};intro.classList.add('is-done');document.body.classList.remove('intro-active');document.body.classList.add('intro-complete');setTimeout(()=>intro.remove(),800)};intro.querySelector('[data-intro-skip]')?.addEventListener('click',finish);setTimeout(finish,3000)}

function initPublic(){setupCommon();renderPublicGallery();setupGallery();setupRegistration();translatePublicUI()}
