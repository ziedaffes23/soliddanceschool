const ui = (fr,en,ar) => ({fr,en,ar})[currentLang()]
const cleanField = value => /^\[.*\]$/.test(value) ? '' : value
function courseGroups(list){
  if(!Array.isArray(list))return []
  return list.filter(c=>cleanField(c.name)&&isPublished(c)).map(course=>({
    ...course,
    description:catalogueText(course.description,course.descriptionFr),
    schedule:course.schedule?.trim().replace(/^\w+/,day=>PUBLIC_COPY[day]?.[currentLang()]||day),
    age:String(course.age||'').trim().replace(/^\+(\d+)$/, '$1+'),
    level:/^(medium|meduim)$/i.test(course.level)?'Intermediate':course.level
  })).sort((a,b)=>(parseInt(a.age)||Infinity)-(parseInt(b.age)||Infinity))
}
function groupCourses(classes) {
  const groups = new Map()
  for (const course of classes) {
    const key = course.name.trim().toLowerCase()
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(course)
  }
  return [...groups.values()].map(group => {
    const first = group[0]
    const sameDescription = group.every(c => c.description === first.description)
    const rows = group.map(c => {
      const details = [c.age, c.level, c.schedule, c.teacher].map(cleanField).filter(Boolean)
      return `<li>${details.map(value => `<span>${escapeHTML(value)}</span>`).join('')}
      ${!sameDescription && c.description ? '<p>'+escapeHTML(c.description)+'</p>' : ''}</li>`
    })
    return `<article class="course"><h3>${escapeHTML(first.name)}</h3>
    ${sameDescription && first.description ? '<p>'+escapeHTML(first.description)+'</p>' : ''}
    <ul>${[...new Set(rows)].join('')}</ul></article>`
  }).join('')
}

function renderStudio(){
  const stage = document.querySelector('.stage')
  if(stage){
    const h = getData().hero || {}
    const custom=Array.isArray(h.headline)?h.headline.filter(cleanField):[]
    const title = custom.length && custom.join(' ')!=='SOLID DANCE SCHOOL' ? [custom[0],custom.slice(1).join(' ')] : ui(['Trouve ton','rythme.'],['Find your','rhythm.'],['اكتشف','إيقاعك.'])
    stage.querySelector('h1 span').textContent = title[0]
    stage.querySelector('h1 em').textContent = title[1]
    renderHeroMedia(stage,h.active===false?{}:h)
    stage.querySelector('.stage-down').setAttribute('aria-label',t('classes'))
    const belt=document.querySelector('.style-belt')
    const courses=courseGroups(getData().classes)
    const names=[...new Set(courses.map(c=>c.name.trim()))]
    const index=stage.parentElement.querySelector('[data-home-styles]')
    const opened=index.querySelector('details[open]')?.dataset.style
    index.innerHTML=names.map(name=>{
      const group=courses.filter(course=>course.name.trim()===name)
      const ages=[...new Set(group.map(c=>c.age).filter(Boolean))]
      return `<details name="homeStyles" data-style="${escapeHTML(name)}" ${opened===name?'open':''}>
        <summary><strong>${escapeHTML(name)}</strong>
          <span>${ages.map(age=>`<span>${escapeHTML(age)}</span>`).join('')}</span>
        </summary>
        <div>${group.map(c=>`<p>${[c.age,c.level,c.schedule,c.teacher].map(cleanField).filter(Boolean).map(item=>`<span>${escapeHTML(item)}</span>`).join('')}</p>`).join('')}</div>
      </details>`
    }).join('')
    const group=names.map(name=>`<span>${escapeHTML(name)}</span>`).join('')
    belt.innerHTML=group?`<div>${group.repeat(Math.max(1,Math.ceil(6/names.length)))}</div>`.repeat(2):''
    if(h.label && h.label!=='Sfax / Tunisia')stage.querySelector('.eyebrow').textContent=h.label
    if(h.ctaText && h.ctaText!=='Discover classes')stage.querySelector('.button').textContent=h.ctaText
    if(h.active!==false && h.ctaUrl && h.ctaUrl!=='/cours'){
      stage.querySelector('.button').href=cleanInternalUrl(h.ctaUrl)
    }
  }
  window.initTeachers?.()
  const news = document.querySelector('[data-page="news"] .page-hero h1')
  if(news) news.textContent = ui('Actualités','News','الأخبار')
  const studio = document.querySelector('[data-page="studio"] .page-hero h1')
  if(studio) studio.textContent = ui('La salle','The studio','القاعة')
  const heading = document.querySelector('.page-hero h1')
  document.title = (heading ? heading.innerText.replace(/\n/g,' ') : 'Sfax')+' — Solid Dance School'
}
const studioCopy = [
['SOLID / NEXT STEP','Prochaine étape','الخطوة التالية'],
['Medium','Intermédiaire','متوسط'],['Meduim','Intermédiaire','متوسط'],['Adult','Adultes','كبار'],['Contemporary Dance','Danse contemporaine','رقص معاصر'],['Movement','Mouvement','حركة'],['Open menu','Ouvrir le menu','افتح القائمة'],
['Dance School Solide, Sfax, Tunisia','Dance School Solide, Sfax, Tunisie','مدرسة سوليد، صفاقس، تونس'],
['Sfax, Tunisia','Sfax, Tunisie','صفاقس، تونس'],
['Contemporary','Contemporain','رقص معاصر'],['Kids Movement','Éveil à la danse','حركة الأطفال'],
['All levels','Tous niveaux','كل المستويات'],['Open','Tous publics','للجميع'],['Beginner','Débutant','مبتدئ'],
['Intermediate','Intermédiaire','متوسط'],['Advanced','Avancé','متقدم'],['Kids','Enfants','أطفال'],['Teens','Ados','مراهقون'],
['A physical practice for musicality, weight, release and presence.','Explore le poids du corps, le relâchement et la musicalité.','اكتشف وزن الجسم والاسترخاء والموسيقى.'],
['Groove, foundations and freestyle in a focused studio rhythm.','Travaille le groove, les bases du hip-hop et le freestyle.','تدرّب على أساسيات الهيب هوب والارتجال.'],
['A playful introduction to coordination, rhythm and confidence.','Des jeux pour développer la coordination, le rythme et la confiance.','ألعاب لتنمية التنسيق والإيقاع والثقة.'],
['Solid Dance Faculty','L’équipe pédagogique','فريق التدريس'],
['Contemporary · Hip Hop · Movement','Contemporain · Hip-hop · Mouvement','معاصر · هيب هوب · حركة'],
['A teaching team dedicated to technique, musicality and confident expression.','Nos professeurs vous aident à développer votre technique, votre musicalité et votre confiance.','يساعدك أساتذتنا على تطوير التقنية والحس الموسيقي والثقة.'],
['No gallery images published yet.','Aucune photo publiée pour le moment.','لا توجد صور منشورة.'],
['Solid / The space','La salle','القاعة'],['Solid / Notes','Actualités','الأخبار'],
['A ROOM','UN ESPACE','مساحة'],['TO BECOME.','POUR GRANDIR.','للنمو.'],
['Studio notes and school news will appear here as the programme grows.','Retrouvez bientôt ici les actualités de l’école.','تابع أخبار المدرسة هنا قريباً.'],
['404 / Lost in the rhythm','404 / Hors tempo','٤٠٤'],['PAGE','PAGE','الصفحة'],['NOT FOUND.','INTROUVABLE.','غير موجودة'],['Return home','Retour à l’accueil','العودة للرئيسية'],
['Upcoming','À venir','قريباً'],['Ask us','Nous contacter','اتصل بنا'],['Available','Disponible','متاح'],['Full','Complet','مكتمل'],
['Monday','Lundi','الإثنين'],['Tuesday','Mardi','الثلاثاء'],['Wednesday','Mercredi','الأربعاء'],['Thursday','Jeudi','الخميس'],['Friday','Vendredi','الجمعة'],['Saturday','Samedi','السبت'],['Sunday','Dimanche','الأحد']
]
for(const [en,fr,ar] of studioCopy) PUBLIC_COPY[en]={en,fr,ar}

// Use the source copy as the key so an edited biography never gets a stale translation.
const frenchCatalogue = {
  "An energetic class where you'll learn Hip-Hop moves, improve your rhythm, build confidence, and express your own style while having fun!": "Apprends les pas du hip-hop, travaille ton rythme et prends confiance en développant ton propre style.",
  "Feel the rhythm, master new moves, and unleash your creativity! A fun and dynamic class to develop your skills and express yourself through Hip-Hop.": "Explore de nouveaux pas et laisse libre cours à ta créativité dans un cours de hip-hop dynamique.",
  "Learn, move, and grow through Hip-Hop! Develop your technique, explore your style, and enjoy every beat in a positive and energetic atmosphere.": "Affine ta technique et trouve ton style au rythme du hip-hop dans une ambiance encourageante.",
  "Move to the beat, learn new choreography, and explore the true spirit of Hip-Hop in a fun, creative, and energetic environment!": "Découvre de nouvelles chorégraphies et la culture hip-hop dans un cours plein d’énergie.",
  "From basic steps to powerful moves, discover Hip-Hop, boost your confidence, and let your energy speak through dance!": "Des premiers pas aux mouvements plus puissants, gagne en assurance et exprime ton énergie.",
  "Discover the world of Breaking! Learn powerful moves, develop your skills, and express yourself through movement.": "Découvre le breaking, ses figures et les bases qui te permettront de créer tes propres mouvements.",
  "Build strength, balance, and creativity while learning the fundamentals of Breakdance.": "Travaille ta force, ton équilibre et ta créativité en apprenant les bases du breakdance.",
  "From footwork to freezes, master new moves and challenge yourself on the dance floor.": "Du jeu de jambes aux freezes, relève de nouveaux défis sur la piste.",
  "Feel the rhythm, develop your own style, and experience the energy of Breaking!": "Ressens le rythme et développe ton style avec toute l’énergie du breaking.",
  "Connect with your body, improve your flexibility, and express yourself through fluid movements.": "Explore les mouvements fluides, améliore ta souplesse et apprends à écouter ton corps.",
  "Master iconic dance routines, build confidence, and shine like a K-POP star!": "Apprends les chorégraphies emblématiques de la K-pop et gagne en assurance sur scène.",
  "Combine rhythm, precision, and creativity while learning exciting K-POP routines.": "Associe rythme, précision et créativité dans les chorégraphies de K-pop.",
  "Bring your favorite K-POP songs to life through dance, energy, and self-expression!": "Donne vie à tes chansons de K-pop préférées avec tes mouvements et ton énergie.",
  "passionate Tunisian dancer who has been building his artistic journey since 2018 through urban and contemporary dance. His experience in battles, choreographic creations, and stage performances has shaped his approach to movement, which is rooted in musicality, energy, and body expression.\n\nAs a Hip-Hop instructor at SOLIDE DANCE SCHOOL, he has developed a teaching approach that combines technical learning, creativity, and artistic development. His classes focus on mastering the fundamentals, coordination, rhythm, movement precision, and personal exploration. He is committed to guiding each student throughout their progress, adapting his teaching methods to their individual level and potential.\n\nThrough his classes, he encourages students to push their limits, build self-confidence, and develop their own dance identity, while sharing the core values of Hip-Hop culture: discipline, perseverance, sharing, and freedom of expression.": "Ce danseur tunisien pratique les danses urbaines et contemporaines depuis 2018. Les battles, les créations chorégraphiques et la scène ont nourri son sens du rythme et de l’expression corporelle.\n\nDans ses cours de hip-hop à SOLIDE, il associe technique et créativité. Chaque élève travaille les bases, la coordination, la précision et la musicalité à son rythme. Il encourage chacun à prendre confiance, à se dépasser et à trouver son style dans le respect des valeurs du hip-hop, de la persévérance au partage et à la liberté d’expression.",
  "graduate in Sales Techniques with diverse experience in administrative management, communication, marketing, and customer relations. Her professional background and involvement in AIESEC have allowed her to develop strong organizational skills, coordination abilities, and a high level of adaptability.\n\nAt SOLIDE DANCE SCHOOL, she is responsible for administrative follow-up and contributes to the smooth daily operation of the school. Through welcoming students, communicating with students and parents, managing information, and coordinating activities, she helps create an organized, welcoming, and supportive learning environment.\n\nOrganized, dynamic, and attentive, she plays an essential role in maintaining the connection between the administration, teachers, students, and their families, contributing every day to the quality of the experience at the school.": "Diplômée en techniques de vente, elle a travaillé dans la gestion administrative, la communication, le marketing et la relation client. Son parcours et son engagement auprès d’AIESEC ont développé son sens de l’organisation et sa capacité d’adaptation.\n\nÀ SOLIDE, elle assure le suivi administratif, accueille les élèves et coordonne les activités. Elle fait circuler les informations entre les familles, l’équipe pédagogique et l’administration pour que chacun se sente accompagné au quotidien.",
  "Passionate about dance and the world of K-Pop, Ghada Atay develops her artistic approach around musicality, movement precision, and stage expression. Inspired by the richness of Korean choreography, she places particular importance on energy, synchronization, and stage presence.\n\nAs a K-Pop instructor at SOLIDE DANCE SCHOOL, she offers classes focused on choreography learning, coordination, memorization, and movement mastery. Her teaching approach encourages students to build self-confidence, develop their sense of rhythm, and improve their ability to dance as a group, while exploring their own artistic expression.\n\nThrough her classes, she aims to share the joy of dancing, inspire creativity, and support each student in their artistic development, within a dynamic environment built on sharing, discipline, and teamwork.": "Ghada Atay puise dans les chorégraphies coréennes pour travailler la musicalité, la précision du geste et la présence scénique. Elle accorde une attention particulière à l’énergie et à la synchronisation du groupe.\n\nDans ses cours de K-pop à SOLIDE, les élèves apprennent à mémoriser des chorégraphies, à coordonner leurs mouvements et à danser ensemble. Ghada encourage chacun à gagner en assurance et à développer son expression personnelle dans un esprit de partage et de discipline.",
  "Tunisian dancer, choreographer, and performer who has been developing his artistic career since 2015, deeply rooted in Hip-Hop culture and Break Dance. Recognized for his movement mastery, battle experience, and commitment to the urban dance scene, he continues to expand his artistic approach through choreographic creations and collaborations across different artistic disciplines. He is also the founder of the FALLAGA collective and a member of the Tunisian National Breaking Team.\n\nAs a Break Dance instructor at SOLIDE DANCE SCHOOL, he offers classes focused on technical mastery, physical development, and individual expression. His teaching approach is based on the progressive learning of Breaking fundamentals, including footwork, balance, coordination, and the different movement categories: Toprock, Footwork, Freezes, and Powermoves. He guides each student in developing their abilities while encouraging creativity, musicality, and the discovery of their own personal style.\n\nThrough his classes, he also promotes the fundamental values of Hip-Hop culture: respect, perseverance, self-improvement, and sharing, with the aim of developing independent, expressive dancers who are confident in their artistic identity.": "Danseur, chorégraphe et interprète tunisien, il évolue dans le hip-hop et le breaking depuis 2015. Son expérience des battles nourrit ses créations et ses collaborations avec des artistes d’autres disciplines. Il a fondé le collectif FALLAGA et fait partie de l’équipe nationale tunisienne de breaking.\n\nÀ SOLIDE, il enseigne progressivement les bases du breaking, du toprock aux powermoves en passant par le footwork et les freezes. Il accompagne les élèves dans le travail de l’équilibre, de la coordination et de la musicalité. Le respect, la persévérance et le partage aident chacun à gagner en autonomie et à affirmer son style.",
  "Tunisian dancer, choreographer, and multidisciplinary artist, founder and director of SOLIDE Dance School and Art Movement Company (AMC). Born on February 19, 1991, in Sfax, his artistic journey lies at the intersection of Breaking, contemporary dance, choreographic theatre, and visual arts.\n\nRooted in Hip-Hop culture, he has gradually developed an artistic approach that goes beyond disciplinary boundaries, exploring the body as a medium, a language, and a space for expression. Through his work, he investigates the relationships between movement, identity, perception, transformation, and the tensions that shape both individuals and society.\n\nHolding a Master's degree in Fine Arts Research, obtained in 2016, he also works in scenography and artistic creation in public spaces. This multidisciplinary approach shapes his choreographic universe, where movement becomes a way to question the relationship between the body, space, and the world.\n\nIn 2019, he founded SOLIDE Dance School, an institution dedicated to dance education, artistic creation, and performance, as well as Art Movement Company (AMC), through which he develops artistic and cultural projects.\n\nHis choreographic work includes Marionnette (2016), Urgence (2018), I… (2020), Résurrection (2022), and Absurd (2025). He has also contributed to the design and production of scenographic projects and performances across various artistic contexts.\n\nAlongside his artistic practice, Tarak Bouzid is actively committed to developing Hip-Hop culture and choreographic practices in Tunisia. He has initiated and organized several artistic events, gatherings, and cultural initiatives, including Nehtaflou Chtih, Panorama du Corps, International Dance Day celebrations, and Philosofloor.\n\nThroughout his journey, he advocates for a vision of dance as a space for research, confrontation, and transformation, where the body does not simply execute movements but becomes a powerful tool for thought and artistic creation.": "Né à Sfax le 19 février 1991, il est danseur, chorégraphe et artiste pluridisciplinaire. Fondateur et directeur de SOLIDE Dance School et d’Art Movement Company (AMC), il croise le breaking, la danse contemporaine, le théâtre chorégraphique et les arts visuels.\n\nIssu de la culture hip-hop, il explore les liens entre mouvement, identité, perception et transformation, ainsi que les tensions qui traversent les individus et la société. Titulaire d’un master de recherche en arts plastiques obtenu en 2016, il travaille aussi en scénographie et dans l’espace public.\n\nEn 2019, il fonde SOLIDE Dance School pour réunir enseignement, création et spectacle, ainsi qu’AMC pour mener des projets artistiques et culturels. Parmi ses créations figurent Marionnette (2016), Urgence (2018), I… (2020), Résurrection (2022) et Absurd (2025).\n\nIl contribue au développement du hip-hop et de la danse en Tunisie à travers Nehtaflou Chtih, Panorama du Corps, la Journée internationale de la danse et Philosofloor. Pour lui, la danse est un espace de recherche où le corps devient un outil de pensée et de création."
}
function catalogueText(text,override){
  return currentLang()==='fr' ? override||frenchCatalogue[text?.trim()]||text : text
}

const weekdays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']

function scheduleRows(data){
  const saved=publicPublished(data.schedules).filter(row=>cleanField(row.time))
  if(saved.length)return saved
  return publicPublished(data.classes).flatMap(course=>{
    const parts=course.schedule?.trim().match(/^(\S+)\s+(\d{1,2}[:h]\d{2}.*)$/)
    if(!parts)return []
    const [,day,time]=parts
    return [{day,time,className:course.name,teacher:course.teacher,age:course.age,level:course.level}]
  })
}

function setupPublicSchedule(){
  const board=document.querySelector('[data-schedule-board]')
  if(!board)return
  const groups=new Map()
  for(const row of scheduleRows(getData())){
    const label=String(row.day||'').trim()
    const day=weekdays.find(key=>Object.values(PUBLIC_COPY[key]).some(v=>v.toLowerCase()===label.toLowerCase()))||label
    if(!groups.has(day))groups.set(day,[])
    groups.get(day).push(row)
  }
  const days=[...new Set([...weekdays,...groups.keys()])].filter(day=>groups.has(day))
  if(!days.length){
    board.innerHTML='<div class="notice">Schedule coming soon. Contact the school for current availability.</div>'
    return
  }
  const home=document.body.dataset.page==='home'
  const all=ui('Semaine','Week','الأسبوع')
  const choices=home?days:['*',...days]
  let selected=choices.includes(board.dataset.day)?board.dataset.day:choices[0]
  const render=()=>{
    board.dataset.day=selected
    board.innerHTML=`<div class="day-picker">${choices.map(day=>
      `<button type="button" class="filter" data-day="${escapeHTML(day)}" aria-pressed="${day===selected}">${escapeHTML(day==='*'?all:day)}</button>`
    ).join('')}</div>`+days.filter(day=>selected==='*'||selected===day).map(day=>{
      const rows=groups.get(day).sort((a,b)=>a.time.localeCompare(b.time,'en',{numeric:true}))
      return `<section class="week-day">
        ${selected==='*'?`<h3>${escapeHTML(day)}</h3>`:''}
        <div>${rows.map(row=>{
          const age=String(row.age||'').replace(/^\+(\d+)$/,'$1+')
          const level=/^(medium|meduim)$/i.test(row.level)?'Intermediate':row.level
          return `<article class="week-row">
            <time dir="ltr">${escapeHTML(row.time)}</time>
            <strong>${escapeHTML(row.className||row.class||'')}</strong>
            <span>${escapeHTML(row.teacher||'')}</span>
            <div>${[age,level,row.room,row.availability].map(cleanField).filter(Boolean).map(value=>`<span>${escapeHTML(value)}</span>`).join('')}</div>
          </article>`
        }).join('')}</div>
      </section>`
    }).join('')
  }
  board.onclick=event=>{
    const button=event.target.closest('[data-day].filter')
    if(!button)return
    selected=button.dataset.day
    render()
    translatePublicUI()
    board.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
  render()
}

function setupPublicPricing(){
  const box=document.querySelector('[data-rates]')
  if(!box)return
  const packs=publicPublished(getData().packs).filter(pack=>!['false','0','off','no'].includes(String(pack.active).toLowerCase()))
  const price=value=>Number(value).toLocaleString('fr-FR')+' DT'
  const total=pack=>[pack.classPrice,pack.insurance,pack.showFee].reduce((sum,value)=>sum+(Number(value)||0),0)
  const family=box.querySelector('input')?.value||'1'
  const previous=box.querySelector('select')?.value
  const year=ui('an','year','سنة')
  const terms=pack=>{
    const description=String(pack.description||'').trim()
    if(/^2 classes per week \+ 1 free class$/i.test(description))return ui('2 cours par semaine + 1 cours offert',description,'حصتان في الأسبوع + حصة مجانية')
    if(description&&!/^classes per week$/i.test(description))return description
    return /^all$/i.test(pack.classesPerWeek)?'':pack.classesPerWeek||''
  }
  box.innerHTML=`<h2>${ui('Tarifs annuels','Annual rates','التعريفات السنوية')}</h2>`
  if(!packs.length){
    box.innerHTML+=`<a class="button" href="/contact">${ui('Demander les tarifs','Ask about pricing','استفسر عن الأسعار')}</a>`
    return
  }
  box.innerHTML+=`<div class="pack-options">${packs.map(pack=>{
    const fees=[[pack.classPrice,t('classes')],[pack.insurance,ui('Assurance','Insurance','التأمين')],[pack.showFee,ui('Spectacle','Show','العرض')]]
    return `<article>
      <h3>${escapeHTML(pack.name)}</h3>
      <strong>${price(total(pack))}</strong> / ${year}
      <p>${escapeHTML(terms(pack))}</p>
      ${fees.slice(1).some(([value])=>Number(value))?`<small>${fees.filter(([value])=>Number(value)).map(([value,name])=>name+' '+price(value)).join(' + ')}</small>`:''}
    </article>`
  }).join('')}</div>
  <div class="rate-total">
    <label>${ui('Forfait','Pack','الباقة')}<select>${packs.map((pack,i)=>`<option value="${i}" ${String(i)===previous?'selected':''}>${escapeHTML(pack.name)}</option>`).join('')}</select></label>
    <label>${ui('Nombre d’élèves','Students','عدد التلاميذ')}<input type="number" min="1" step="1" required value="${escapeHTML(family)}"></label>
    <output aria-live="polite"></output>
  </div>`
  const students=box.querySelector('input')
  const update=()=>{
    const pack=packs[box.querySelector('select').selectedIndex]
    box.querySelector('output').textContent=students.validity.valid?
      'Total · '+price(total(pack)*students.valueAsNumber)+' / '+year:
      ui('Entrez un nombre entier positif.','Enter a positive whole number.','أدخل عددًا صحيحًا موجبًا.')
  }
  box.oninput=update
  update()
}

// Refresh the catalogue without replaying the entrance or clearing the registration form.
window.addEventListener('school-content',()=>{
  document.querySelector('.footer').outerHTML=renderFooter()
  applyImageTreatment()
  setLang(currentLang())
})
