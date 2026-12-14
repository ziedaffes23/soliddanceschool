// The catalogue remains available when the photographic view is switched off.
function homeDance(h, courses, index){
  const teachers=publicPublished(getData().teachers)
  const key=name=>String(name||'').trim().toLowerCase()
  const photo=person=>cleanField(person?.imageurl)||cleanField(person?.imageUrl)
  const wall=document.querySelector('#style-wall')
  const story=document.querySelector('#school-story')
  const rows=[...index.querySelectorAll('details')]
  const portraits=rows.map(row=>{
    const candidates=courses.filter(c=>c.name.trim()===row.dataset.style)
    return teachers.find(t=>photo(t)&&key(t.name)&&candidates.some(c=>key(c.teacher)===key(t.name)))
  })
  wall.hidden=h.showStyleWall===false||!portraits.some(Boolean)
  index.hidden=!wall.hidden
  if(!wall.hidden){
    const previous=wall.querySelector('[aria-pressed=true]')?.dataset.name
    wall.innerHTML='<div class="style-shots"></div><div class="style-sheet" aria-live="polite"></div>'
    const shots=wall.firstElementChild
    const sheet=wall.lastElementChild
    function choose(i){
      const teacher=portraits[i]
      const row=rows[i]
      ;[...shots.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
      const data=row.querySelector('div').cloneNode(true)
      sheet.innerHTML=`<div><h3>${escapeHTML(row.dataset.style)}</h3>
        ${teacher?'<p>'+escapeHTML(teacher.name)+'</p>':''}</div>
        <div class="shot-info"></div>`
      const info=sheet.lastElementChild
      const groups=[...data.children]
      const list=courses.filter(c=>c.name.trim()===row.dataset.style)
      groups.forEach(line=>{
        if(teacher&&key(line.lastElementChild?.textContent)===key(teacher.name))line.lastElementChild.remove()
      })
      if(groups.length>1){
        const options=document.createElement('div')
        options.className='shot-ages'
        const label=document.createElement('span')
        label.textContent=ui('Groupe','Group','المجموعة')
        options.append(label)
        groups.forEach((line,n)=>{
          const option=document.createElement('button')
          option.type='button'
          const age=list[n]?.age
          option.textContent=age&&list.filter(c=>c.age===age).length===1 ? age : [age,list[n]?.level,n+1].filter(Boolean).join(' · ')
          option.setAttribute('aria-pressed',n===0)
          line.hidden=n!==0
          option.onclick=()=>{
            groups.forEach((p,j)=>p.hidden=j!==n)
            options.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===n))
          }
          options.append(option)
        })
        info.append(options)
      }
      info.append(data)
    }
    rows.forEach((row,i)=>{
      const b=document.createElement('button')
      b.type='button'
      b.dataset.name=row.dataset.style
      const src=photo(portraits[i])
      b.innerHTML=`<span aria-hidden="true">${String(i+1).padStart(2,'0')}</span><strong>${escapeHTML(row.dataset.style)}</strong>`
      if(src){
        const image=new Image()
        image.alt=''
        image.loading='lazy'
        image.onerror=()=>image.remove()
        image.src=src
        b.prepend(image)
      }
      b.onclick=()=>choose(i)
      shots.append(b)
    })
    choose(Math.max(0,rows.findIndex(row=>row.dataset.style===previous)))
  }else wall.replaceChildren()

  const founder=teachers.find(t=>/^tar[ae]k bouzid$/i.test(t.name?.trim()))
  story.hidden=h.showStory===false||!founder||!photo(founder)
  if(story.hidden){story.replaceChildren();return}
  story.innerHTML=`<div class="archive-photo">
      <img loading="lazy" src="${escapeHTML(photo(founder))}" alt="Tarek Bouzid">
      <span aria-hidden="true">2019</span></div>
    <div class="archive-copy">
      <p class="archive-label">${ui('L’école','The school','المدرسة')} &nbsp; / &nbsp; SFAX · TN</p>
      <h2>${ui('Tout a commencé','It started','البداية كانت')} <em>${ui('à Sfax.','in Sfax.','في صفاقس.')}</em></h2>
      <p>${ui('En 2019, le danseur et chorégraphe Tarek Bouzid fonde Solid Dance School à Sfax. Du breaking à la danse contemporaine, ses créations mêlent la danse, le théâtre et les arts visuels.','Dancer and choreographer Tarek Bouzid founded Solid Dance School in Sfax in 2019. His work brings breaking and contemporary dance into conversation with theatre and visual art.','أسّس الراقص ومصمّم الرقصات طارق بوزيد مدرسة سوليد في صفاقس سنة 2019. تجمع أعماله بين البريكينغ والرقص المعاصر والمسرح والفنون البصرية.')}</p>
      <button type="button" aria-haspopup="dialog">${ui('Découvrir Tarek Bouzid','Meet Tarek Bouzid','تعرّف على طارق بوزيد')} ↗</button>
    </div>`
  story.querySelector('img').onerror=()=>story.hidden=true
  story.querySelector('button').onclick=()=>{
    const card=[...document.querySelectorAll('.team-card')].find(c=>key(c.querySelector('.team-name').textContent)===key(founder.name))
    card?.click()
  }
}
