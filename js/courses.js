// Render the public course catalogue from the same data as the admin.
function setupCourses() {
  const catalogue=document.querySelector('[data-course-catalogue]')
  if(!catalogue)return
  const wrap=catalogue.querySelector('[data-course-list]')
  const controls=catalogue.querySelector('[data-course-filters]')
  const lang=currentLang()
  const copy={
    fr:{title:'Les cours',intro:'Trouvez votre style et le groupe qui vous correspond.',jump:'Voir les styles',heading:'Styles de danse',ages:'Tranche d’âge',allAges:'Tous les âges',levels:'Niveau',allLevels:'Tous les niveaux',reset:'Réinitialiser',none:'Aucun groupe ne correspond à ces filtres.',unpublished:'Les cours seront annoncés prochainement.',group:'Groupe',groups:'groupes',age:'Âge',time:'Horaire',teacher:'Professeur',cta:'Prêt à danser ?',schedule:'Voir les horaires et tarifs'},
    en:{title:'Classes',intro:'Find your dance style and the group that suits you.',jump:'Explore styles',heading:'Dance styles',ages:'Age group',allAges:'All ages',levels:'Level',allLevels:'All levels',reset:'Reset',none:'No groups match these filters.',unpublished:'Classes will be announced soon.',group:'Group',groups:'groups',age:'Age',time:'Schedule',teacher:'Teacher',cta:'Ready to dance?',schedule:'See schedule and rates'},
    ar:{title:'دروس الرقص',intro:'اكتشف أسلوب الرقص والمجموعة المناسبة لك.',jump:'استكشف الأنماط',heading:'أنماط الرقص',ages:'الفئة العمرية',allAges:'كل الأعمار',levels:'المستوى',allLevels:'كل المستويات',reset:'إعادة ضبط',none:'لا توجد مجموعات تطابق هذه الفلاتر.',unpublished:'سيتم الإعلان عن الدروس قريبًا.',group:'المجموعة',groups:'مجموعات',age:'العمر',time:'الموعد',teacher:'المدرّب',cta:'هل أنت مستعد للرقص؟',schedule:'المواعيد والأسعار'}
  }[lang]
  for(const element of document.querySelectorAll('[data-course-copy]')){
    element.textContent=copy[element.dataset.courseCopy]
  }
  const classes=courseGroups(getData().classes)
  const values=key=>[...new Set(classes.map(course=>String(course[key]||'').trim()).filter(value=>cleanField(value)))]
  const ages=values('age'),levels=values('level')
  const ageBefore=controls.querySelector('[data-age]')?.value
  const levelBefore=controls.querySelector('[data-level]')?.value
  const openBefore=wrap.querySelector('details[open]')?.dataset.style
  const option=(value,label)=>`<option value="${escapeHTML(value)}">${escapeHTML(label)}</option>`
  const localLabel=value=>PUBLIC_COPY[value]?.[lang]||value
  controls.innerHTML=`
    <label><span>${copy.ages}</span><select data-age>${option('',copy.allAges)}${ages.map(age=>option(age,localLabel(age))).join('')}</select></label>
    <label><span>${copy.levels}</span><select data-level>${option('',copy.allLevels)}${levels.map(level=>option(level,localLabel(level))).join('')}</select></label>
    <button type="button" data-course-reset hidden>${copy.reset}</button>`
  const age=controls.querySelector('[data-age]')
  const level=controls.querySelector('[data-level]')
  const reset=controls.querySelector('[data-course-reset]')
  age.value=ages.includes(ageBefore)?ageBefore:''
  level.value=levels.includes(levelBefore)?levelBefore:''
  controls.hidden=!classes.length

  function render(openStyle){
    const visible=classes.filter(course=>(!age.value||String(course.age).trim()===age.value)&&(!level.value||String(course.level).trim()===level.value))
    const styles=new Map()
    for(const course of visible){
      const key=course.name.trim().toLowerCase()
      if(!styles.has(key))styles.set(key,[])
      styles.get(key).push(course)
    }
    reset.hidden=!age.value&&!level.value
    wrap.innerHTML=[...styles].map(([key,rows])=>{
      const title=rows[0].name.trim()
      const groups=new Map()
      for(const row of rows){
        const fields=[row.age,row.level,row.schedule,row.teacher,row.description].map(value=>cleanField(String(value||'').trim())||'')
        groups.set(JSON.stringify(fields),fields)
      }
      const details=[...groups.values()]
      const shared=details.every(row=>row[4]===details[0][4])?details[0][4]:''
      const ages=[...new Set(details.map(fields=>fields[0]).filter(Boolean))]
      const groupText=new Intl.NumberFormat(lang).format(details.length)+' '+(details.length===1?copy.group.toLowerCase():copy.groups)
      return `<details name="course-style" class="course-style" data-style="${escapeHTML(key)}"${key===openStyle?' open':''}>
        <summary>
          <span class="course-style-intro"><strong>${escapeHTML(title)}</strong><span class="course-style-count">${groupText}</span></span>
          <span class="course-style-ages">${ages.slice(0,3).map(value=>`<span>${escapeHTML(localLabel(value))}</span>`).join('')}${ages.length>3?`<span>+${ages.length-3}</span>`:''}</span>
          <span class="course-style-icon" aria-hidden="true"></span>
        </summary>
        <div class="course-style-content">
          ${shared?`<p class="course-style-description">${escapeHTML(shared)}</p>`:''}
          <ul class="course-groups">${details.map(([age,level,schedule,teacher,description])=>{
            const fields=[[copy.age,age],[copy.levels,level],[copy.time,schedule],[copy.teacher,teacher]].filter(([,value])=>value)
            return `<li><dl>${fields.map(([label,value])=>`<div><dt>${label}</dt><dd>${escapeHTML(localLabel(value))}</dd></div>`).join('')}</dl>
              ${!shared&&description?`<p>${escapeHTML(description)}</p>`:''}</li>`
          }).join('')}</ul>
        </div>
      </details>`
    }).join('')
    const message=catalogue.querySelector('[data-course-status]')
    message.textContent=visible.length?'':classes.length?copy.none:copy.unpublished
    message.hidden=!!visible.length
  }
  controls.onchange=()=>render(wrap.querySelector('details[open]')?.dataset.style)
  reset.onclick=()=>{
    age.value=level.value=''
    render(wrap.querySelector('details[open]')?.dataset.style)
    age.focus()
  }
  render(openBefore)
}
