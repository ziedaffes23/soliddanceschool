// Apply the translations only to the published copy they were written for.
const founderSource = "Tunisian dancer, choreographer, and multidisciplinary artist, founder and director of SOLIDE Dance School and Art Movement Company (AMC). Born on February 19, 1991, in Sfax, his artistic journey lies at the intersection of Breaking, contemporary dance, choreographic theatre, and visual arts.\n\nRooted in Hip-Hop culture, he has gradually developed an artistic approach that goes beyond disciplinary boundaries, exploring the body as a medium, a language, and a space for expression. Through his work, he investigates the relationships between movement, identity, perception, transformation, and the tensions that shape both individuals and society.\n\nHolding a Master's degree in Fine Arts Research, obtained in 2016, he also works in scenography and artistic creation in public spaces. This multidisciplinary approach shapes his choreographic universe, where movement becomes a way to question the relationship between the body, space, and the world.\n\nIn 2019, he founded SOLIDE Dance School, an institution dedicated to dance education, artistic creation, and performance, as well as Art Movement Company (AMC), through which he develops artistic and cultural projects.\n\nHis choreographic work includes Marionnette (2016), Urgence (2018), I… (2020), Résurrection (2022), and Absurd (2025). He has also contributed to the design and production of scenographic projects and performances across various artistic contexts.\n\nAlongside his artistic practice, Tarek Bouzid is actively committed to developing Hip-Hop culture and choreographic practices in Tunisia. He has initiated and organized several artistic events, gatherings, and cultural initiatives, including Nehtaflou Chtih, Panorama du Corps, International Dance Day celebrations, and Philosofloor.\n\nThroughout his journey, he advocates for a vision of dance as a space for research, confrontation, and transformation, where the body does not simply execute movements but becomes a powerful tool for thought and artistic creation."
const founderBio = {
  "fr": "Tarek Bouzid est danseur, chorégraphe et artiste pluridisciplinaire tunisien. En 2019, il fonde à Sfax SOLID Dance School et Art Movement Company (AMC), qu’il dirige aujourd’hui.\n\nIssu du hip-hop, il fait dialoguer le breaking, la danse contemporaine, le théâtre chorégraphique et les arts visuels. Son travail en scénographie et dans l’espace public nourrit ses recherches sur la façon dont le corps habite un lieu.\n\nParmi ses créations figurent Marionnette (2016), Urgence (2018), I… (2020), Résurrection (2022) et Absurd (2025). Il contribue aussi à la vie chorégraphique tunisienne à travers Nehtaflou Chtih, Panorama du Corps et Philosofloor.",
  "en": "Tarek Bouzid is a Tunisian dancer, choreographer and multidisciplinary artist. In 2019, he founded SOLID Dance School and Art Movement Company (AMC) in Sfax. He directs both today.\n\nHis roots are in hip-hop. His choreography brings breaking and contemporary dance into conversation with theatre and visual art. His work in stage design and public spaces explores how the body shapes our experience of a place.\n\nHis works include Marionnette (2016), Urgence (2018), I… (2020), Résurrection (2022) and Absurd (2025). He also brings dancers together in Tunisia through Nehtaflou Chtih, Panorama du Corps and Philosofloor.",
  "ar": "طارق بوزيد راقص ومصمّم رقص وفنّان تونسي متعدّد الاختصاصات. أسّس سنة 2019 مدرسة SOLID Dance School وشركة Art Movement Company (AMC) في صفاقس، ويتولّى إدارتهما.\n\nانطلق من ثقافة الهيب هوب وجمع في أعماله بين البريكينغ والرقص المعاصر والمسرح والفنون البصرية. ومن خلال عمله في السينوغرافيا والفضاءات العامة، يستكشف علاقة الجسد بالمكان.\n\nمن أعماله Marionnette وUrgence وI… وRésurrection وAbsurd. ويساهم في تنشيط مشهد الرقص في تونس من خلال Nehtaflou Chtih وPanorama du Corps وPhilosofloor."
}

function teacherBiography(teacher){
  const source=String(cleanField(teacher.bio)||'').trim().replaceAll('Tarak Bouzid','Tarek Bouzid')
  if(currentLang()==='fr' && teacher.bioFr?.trim())return teacher.bioFr
  if(source===founderSource)return founderBio[currentLang()]
  return catalogueText(source)
}

function initTeachers(){
  const grid=document.querySelector('[data-teachers]')
  if(!grid)return
  const priority=t=>{
    const name=t.name.toLowerCase().trim().replace(/\s+/g,' ')
    if(/^tar[ae]k bouzid$/.test(name))return 0
    if(name==='nadine ben amor')return 1
    return 2
  }
  const teachers=publicPublished(getData().teachers).filter(t=>cleanField(t.name))
    .sort((a,b)=>priority(a)-priority(b))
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
        ${photo?`<img loading="lazy" src="${escapeHTML(photo)}" alt="" onerror="this.remove()">`:''}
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
          ${bio.split(/\n\s*\n/).map(paragraph=>`<p>${escapeHTML(paragraph)}</p>`).join('')}
        </div>
      </div>`
      translatePublicUI()
      dialog.showModal()
      dialog.scrollTop=0
    }
    grid.append(card)
  }
}
