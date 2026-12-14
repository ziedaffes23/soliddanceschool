function initTeachers(){
  const grid=document.querySelector('[data-teachers]')
  if(!grid)return
  const teachers=publicPublished(getData().teachers).filter(t=>cleanField(t.name))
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
      const bio=catalogueText(cleanField(teacher.bio),teacher.bioFr)
      dialog.innerHTML=`<div class="profile-layout">
        <form method="dialog"><button autofocus aria-label="${escapeHTML(t('close'))}">×</button></form>
        ${card.querySelector('.team-photo').outerHTML}
        <div class="profile-content" tabindex="0">
          <h2 id="profileName">${escapeHTML(name)}</h2>
          ${styles?`<strong>${escapeHTML(styles)}</strong>`:''}
          <p>${escapeHTML(bio||'')}</p>
        </div>
      </div>`
      translatePublicUI()
      dialog.showModal()
      dialog.scrollTop=0
    }
    grid.append(card)
  }
}
