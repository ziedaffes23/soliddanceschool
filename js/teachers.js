// Apply the translations only to the published copy they were written for.
const founderSource = "Tunisian dancer, choreographer, and multidisciplinary artist, founder and director of SOLIDE Dance School and Art Movement Company (AMC). Born on February 19, 1991, in Sfax, his artistic journey lies at the intersection of Breaking, contemporary dance, choreographic theatre, and visual arts.\n\nRooted in Hip-Hop culture, he has gradually developed an artistic approach that goes beyond disciplinary boundaries, exploring the body as a medium, a language, and a space for expression. Through his work, he investigates the relationships between movement, identity, perception, transformation, and the tensions that shape both individuals and society.\n\nHolding a Master's degree in Fine Arts Research, obtained in 2016, he also works in scenography and artistic creation in public spaces. This multidisciplinary approach shapes his choreographic universe, where movement becomes a way to question the relationship between the body, space, and the world.\n\nIn 2019, he founded SOLIDE Dance School, an institution dedicated to dance education, artistic creation, and performance, as well as Art Movement Company (AMC), through which he develops artistic and cultural projects.\n\nHis choreographic work includes Marionnette (2016), Urgence (2018), I… (2020), Résurrection (2022), and Absurd (2025). He has also contributed to the design and production of scenographic projects and performances across various artistic contexts.\n\nAlongside his artistic practice, Tarek Bouzid is actively committed to developing Hip-Hop culture and choreographic practices in Tunisia. He has initiated and organized several artistic events, gatherings, and cultural initiatives, including Nehtaflou Chtih, Panorama du Corps, International Dance Day celebrations, and Philosofloor.\n\nThroughout his journey, he advocates for a vision of dance as a space for research, confrontation, and transformation, where the body does not simply execute movements but becomes a powerful tool for thought and artistic creation."
const founderBio = {
  "fr": "Tarek Bouzid est danseur, chorégraphe et artiste pluridisciplinaire tunisien. En 2019, il fonde à Sfax SOLID Dance School et Art Movement Company (AMC), qu’il dirige aujourd’hui.\n\nIssu du hip-hop, il fait dialoguer le breaking, la danse contemporaine, le théâtre chorégraphique et les arts visuels. Son travail en scénographie et dans l’espace public nourrit ses recherches sur la façon dont le corps habite un lieu.\n\nParmi ses créations figurent Marionnette (2016), Urgence (2018), I… (2020), Résurrection (2022) et Absurd (2025). Il contribue aussi à la vie chorégraphique tunisienne à travers Nehtaflou Chtih, Panorama du Corps et Philosofloor.",
  "en": "Tarek Bouzid is a Tunisian dancer, choreographer and multidisciplinary artist. In 2019, he founded SOLID Dance School and Art Movement Company (AMC) in Sfax. He directs both today.\n\nHis roots are in hip-hop. His choreography brings breaking and contemporary dance into conversation with theatre and visual art. His work in stage design and public spaces explores how the body shapes our experience of a place.\n\nHis works include Marionnette (2016), Urgence (2018), I… (2020), Résurrection (2022) and Absurd (2025). He also brings dancers together in Tunisia through Nehtaflou Chtih, Panorama du Corps and Philosofloor.",
  "ar": "طارق بوزيد راقص ومصمّم رقص وفنّان تونسي متعدّد الاختصاصات. أسّس سنة 2019 مدرسة SOLID Dance School وشركة Art Movement Company (AMC) في صفاقس، ويتولّى إدارتهما.\n\nانطلق من ثقافة الهيب هوب وجمع في أعماله بين البريكينغ والرقص المعاصر والمسرح والفنون البصرية. ومن خلال عمله في السينوغرافيا والفضاءات العامة، يستكشف علاقة الجسد بالمكان.\n\nمن أعماله Marionnette وUrgence وI… وRésurrection وAbsurd. ويساهم في تنشيط مشهد الرقص في تونس من خلال Nehtaflou Chtih وPanorama du Corps وPhilosofloor."
}

const teacherFrench={
  "passionate Tunisian dancer who has been building his artistic journey since 2018 through urban and contemporary dance. His experience in battles, choreographic creations, and stage performances has shaped his approach to movement, which is rooted in musicality, energy, and body expression.\n\nAs a Hip-Hop instructor at SOLIDE DANCE SCHOOL, he has developed a teaching approach that combines technical learning, creativity, and artistic development. His classes focus on mastering the fundamentals, coordination, rhythm, movement precision, and personal exploration. He is committed to guiding each student throughout their progress, adapting his teaching methods to their individual level and potential.\n\nThrough his classes, he encourages students to push their limits, build self-confidence, and develop their own dance identity, while sharing the core values of Hip-Hop culture: discipline, perseverance, sharing, and freedom of expression.": "Ce danseur tunisien pratique les danses urbaines et contemporaines depuis 2018. Les battles, les créations chorégraphiques et la scène ont nourri son sens du rythme et de l’expression corporelle.\n\nDans ses cours de hip-hop à SOLIDE, il associe technique et créativité. Chaque élève travaille les bases, la coordination, la précision et la musicalité à son rythme. Il encourage chacun à prendre confiance, à se dépasser et à trouver son style dans le respect des valeurs du hip-hop, de la persévérance au partage et à la liberté d’expression.",
  "graduate in Sales Techniques with diverse experience in administrative management, communication, marketing, and customer relations. Her professional background and involvement in AIESEC have allowed her to develop strong organizational skills, coordination abilities, and a high level of adaptability.\n\nAt SOLIDE DANCE SCHOOL, she is responsible for administrative follow-up and contributes to the smooth daily operation of the school. Through welcoming students, communicating with students and parents, managing information, and coordinating activities, she helps create an organized, welcoming, and supportive learning environment.\n\nOrganized, dynamic, and attentive, she plays an essential role in maintaining the connection between the administration, teachers, students, and their families, contributing every day to the quality of the experience at the school.": "Diplômée en techniques de vente, elle a travaillé dans la gestion administrative, la communication, le marketing et la relation client. Son parcours et son engagement auprès d’AIESEC ont développé son sens de l’organisation et sa capacité d’adaptation.\n\nÀ SOLIDE, elle assure le suivi administratif, accueille les élèves et coordonne les activités. Elle fait circuler les informations entre les familles, l’équipe pédagogique et l’administration pour que chacun se sente accompagné au quotidien.",
  "Passionate about dance and the world of K-Pop, Ghada Atay develops her artistic approach around musicality, movement precision, and stage expression. Inspired by the richness of Korean choreography, she places particular importance on energy, synchronization, and stage presence.\n\nAs a K-Pop instructor at SOLIDE DANCE SCHOOL, she offers classes focused on choreography learning, coordination, memorization, and movement mastery. Her teaching approach encourages students to build self-confidence, develop their sense of rhythm, and improve their ability to dance as a group, while exploring their own artistic expression.\n\nThrough her classes, she aims to share the joy of dancing, inspire creativity, and support each student in their artistic development, within a dynamic environment built on sharing, discipline, and teamwork.": "Ghada Atay puise dans les chorégraphies coréennes pour travailler la musicalité, la précision du geste et la présence scénique. Elle accorde une attention particulière à l’énergie et à la synchronisation du groupe.\n\nDans ses cours de K-pop à SOLIDE, les élèves apprennent à mémoriser des chorégraphies, à coordonner leurs mouvements et à danser ensemble. Ghada encourage chacun à gagner en assurance et à développer son expression personnelle dans un esprit de partage et de discipline.",
  "Tunisian dancer, choreographer, and performer who has been developing his artistic career since 2015, deeply rooted in Hip-Hop culture and Break Dance. Recognized for his movement mastery, battle experience, and commitment to the urban dance scene, he continues to expand his artistic approach through choreographic creations and collaborations across different artistic disciplines. He is also the founder of the FALLAGA collective and a member of the Tunisian National Breaking Team.\n\nAs a Break Dance instructor at SOLIDE DANCE SCHOOL, he offers classes focused on technical mastery, physical development, and individual expression. His teaching approach is based on the progressive learning of Breaking fundamentals, including footwork, balance, coordination, and the different movement categories: Toprock, Footwork, Freezes, and Powermoves. He guides each student in developing their abilities while encouraging creativity, musicality, and the discovery of their own personal style.\n\nThrough his classes, he also promotes the fundamental values of Hip-Hop culture: respect, perseverance, self-improvement, and sharing, with the aim of developing independent, expressive dancers who are confident in their artistic identity.": "Danseur, chorégraphe et interprète tunisien, il évolue dans le hip-hop et le breaking depuis 2015. Son expérience des battles nourrit ses créations et ses collaborations avec des artistes d’autres disciplines. Il a fondé le collectif FALLAGA et fait partie de l’équipe nationale tunisienne de breaking.\n\nÀ SOLIDE, il enseigne progressivement les bases du breaking, du toprock aux powermoves en passant par le footwork et les freezes. Il accompagne les élèves dans le travail de l’équilibre, de la coordination et de la musicalité. Le respect, la persévérance et le partage aident chacun à gagner en autonomie et à affirmer son style.",
}

function profileBios(teacher){
  const source=String(teacher.bio||'').trim()
  const original=source.replaceAll('Tarak Bouzid','Tarek Bouzid')===founderSource
  return {
    bio:original?founderBio.en:source,
    bioFr:teacher.bioFr??(original?founderBio.fr:teacherFrench[source]||''),
    bioAr:teacher.bioAr??(original?founderBio.ar:'')
  }
}

function teacherBiography(teacher){
  const {bio,bioFr,bioAr}=profileBios(teacher)
  return (currentLang()==='fr'?bioFr:currentLang()==='ar'?bioAr:bio)||bio||bioFr||bioAr||''
}

function teacherPriority(t){
    const name=t.name.toLowerCase().trim().replace(/\s+/g,' ')
    if(/^tar[ae]k bouzid$/.test(name))return 0
    if(name==='nadine ben amor')return 1
    return 2
  }

function initTeachers(){
  const grid=document.querySelector('[data-teachers]')
  if(!grid)return
  const teachers=publicPublished(getData().teachers).filter(t=>cleanField(t.name))
    .sort((a,b)=>teacherPriority(a)-teacherPriority(b))
  grid.innerHTML=''
  if(!teachers.length){
    grid.textContent=ui('L’équipe sera présentée prochainement.','Meet our team soon.','تعرّف على فريقنا قريبًا.')
    return
  }

  let dialog=document.querySelector('#teamProfile')
  if(!dialog){
    dialog=document.createElement('dialog')
    dialog.id='teamProfile'
    dialog.setAttribute('aria-labelledby','profileName')
    dialog.addEventListener('click',event=>{
      if(event.target===dialog)dialog.close()
    })
    document.body.append(dialog)
  }

  for(const teacher of teachers){
    const photo=cleanField(teacher.imageurl)||cleanField(teacher.imageUrl)
    const name=teacher.name.trim()
    const styles=cleanField(teacher.styles)
    const card=document.createElement('button')
    card.type='button'
    card.className='team-card'
    card.setAttribute('aria-haspopup','dialog')
    card.innerHTML=`
      <span class="team-photo">
        <span aria-hidden="true">${escapeHTML(name.slice(0,1))}</span>
        ${photo?`<img loading="lazy" src="${escapeHTML(photo)}" alt="${escapeHTML(teacher.alt||'')}" onerror="this.remove()">`:''}
      </span>
      <span class="team-name">${escapeHTML(name)}</span>
      <span class="team-style">${escapeHTML(styles||'')}</span>
      <span class="team-plus" aria-hidden="true">+</span>`
    card.onclick=()=>{
      const bio=teacherBiography(teacher)
      dialog.innerHTML=`<div class="profile-layout">
        <form method="dialog"><button autofocus aria-label="${escapeHTML(t('close'))}">×</button></form>
        ${card.querySelector('.team-photo').outerHTML}
        <div class="profile-content" tabindex="0">
          <h2 id="profileName">${escapeHTML(name)}</h2>
          ${styles?`<strong>${escapeHTML(styles)}</strong>`:''}
          ${bio.split(/\n\s*\n/).map(paragraph=>`<p translate="no" dir="auto">${escapeHTML(paragraph)}</p>`).join('')}
        </div>
      </div>`
      translatePublicUI()
      dialog.showModal()
      dialog.scrollTop=0
    }
    grid.append(card)
  }
}
