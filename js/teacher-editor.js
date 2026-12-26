function setupTeachers(){
  if(!adminStart('teachers'))return
  const tr=(fr,en)=>adminLang()==='fr'?fr:en
  const panel=document.querySelector('#teacherPanel')
  panel.innerHTML=`
    <div class="faculty-top"><h2>${tr('Équipe pédagogique','Teaching team')}</h2>
      <button class="admin-btn" id="newTeacher">+ ${tr('Ajouter un professeur','Add teacher')}</button></div>
    <div id="teacherList"></div><p id="teacherMessage" role="status"></p>
    <dialog aria-labelledby="teacherTitle" id="teacherDialog">
      <form id="teacherForm">
        <div class="faculty-top"><h2 id="teacherTitle"></h2>
          <button type="button" class="modal-close" aria-label="${tr('Fermer','Close')}">×</button></div>
        <div class="faculty-fields">
          <label>${tr('Nom complet','Full name')}<input name="name" required autofocus></label>
          <label>${tr('Styles de danse','Dance styles')}<input name="styles"></label>
          <div class="bio-field">
            <div class="faculty-top"><strong>${tr('Biographie','Biography')}</strong>
              <div role="group" aria-label="${tr('Langue de la biographie','Biography language')}">
                <button type="button" data-bio="bioFr">FR</button>
                <button type="button" data-bio="bio">EN</button>
                <button type="button" data-bio="bioAr">AR</button>
              </div>
            </div>
            <textarea lang="fr" name="bioFr" aria-label="Biographie en français"></textarea>
            <textarea lang="en" name="bio" aria-label="Biography in English"></textarea>
            <textarea lang="ar" dir="rtl" name="bioAr" aria-label="السيرة الذاتية بالعربية"></textarea>
            <small>${tr('Une langue vide reprend une biographie disponible.','An empty language uses an available biography.')}</small>
          </div>
          <div class="faculty-portrait">
            <div class="portrait-box"></div>
            <div>
              <label>${tr('Photo du professeur','Teacher portrait')}<input type="file" accept="image/jpeg,image/png,image/webp" id="portraitFile"></label>
              <button class="secondary admin-btn" type="button" id="removePortrait">${tr('Retirer la photo','Remove photo')}</button>
            </div>
          </div>
          <label>${tr('Lien de la photo (facultatif)','Photo URL (optional)')}<input type="url" name="portraitUrl" placeholder="https://…"></label>
          <label>${tr('Description de la photo','Photo description')}<input name="alt"></label>
          <label class="faculty-visible"><input type="checkbox" name="published"> ${tr('Afficher sur le site','Show on website')}</label>
        </div>
        <p role="alert" id="teacherError"></p>
        <div class="faculty-buttons"><button type="button" class="admin-btn danger" id="deleteTeacher">${tr('Supprimer','Delete')}</button>
          <button type="button" class="admin-btn secondary" id="cancelTeacher">${tr('Annuler','Cancel')}</button>
          <button class="admin-btn" type="submit">${tr('Enregistrer','Save')}</button></div>
      </form>
    </dialog>`
  const dialog=panel.querySelector('dialog'),form=dialog.querySelector('form'),fields=form.elements
  const list=panel.querySelector('#teacherList'),notice=panel.querySelector('#teacherMessage')
  const error=panel.querySelector('#teacherError'),remove=panel.querySelector('#deleteTeacher')
  const photo=panel.querySelector('.portrait-box'),file=panel.querySelector('#portraitFile')
  const buttons=form.querySelectorAll('[data-bio]')
  const imageOf=t=>t.imageurl||t.imageUrl||''
  const visible=t=>!['false','0','off','no'].includes(String(t.published).toLowerCase().trim())
  let selected=null,portrait='',processing=false,saving=false
  function portraitIn(box,src,name){
    box.textContent=name?.trim().slice(0,1)||'＋'
    if(!src)return
    const img=new Image()
    img.alt=''
    img.onerror=()=>img.remove()
    img.src=src
    box.append(img)
  }
  let confirmed=getData().teachers||[]
  function render(){
    const teachers=confirmed
    list.replaceChildren()
    if(!teachers.length)list.textContent=tr('Aucun professeur.','No teachers yet.')
    teachers.map((t,i)=>({t,i})).sort((a,b)=>teacherPriority(a.t)-teacherPriority(b.t)).forEach(({t,i})=>{
      const row=document.createElement('div')
      row.className='faculty-row'
      row.innerHTML=`<div class="portrait-box"></div>
        <div translate="no"><strong>${escapeHTML(t.name)}</strong><p>${escapeHTML(t.styles||'')}</p></div>
        <span class="ops-status ${visible(t)?'ops-confirmed':''}">${visible(t)?tr('Publié','Published'):tr('Masqué','Hidden')}</span>
        <button class="admin-btn secondary">${tr('Modifier','Edit')}</button>`
      portraitIn(row.firstElementChild,imageOf(t),t.name)
      row.querySelector('button').onclick=()=>openEditor(i,t)
      list.append(row)
    })
  }
  function switchBio(key){
    buttons.forEach(button=>{
      const on=button.dataset.bio===key
      fields[button.dataset.bio].hidden=!on
      button.setAttribute('aria-pressed',on)
    })
  }
  buttons.forEach(button=>button.onclick=()=>switchBio(button.dataset.bio))
  function refreshPhoto(){
    portraitIn(photo,portrait,fields.namedItem('name').value)
    panel.querySelector('#removePortrait').hidden=!portrait
  }
  function openEditor(i,t){
    selected=i===null?null:{index:i,id:t.id}
    form.reset()
    notice.textContent=error.textContent=''
    panel.querySelector('#teacherTitle').textContent=selected?tr('Modifier le profil','Edit profile'):tr('Ajouter un professeur','Add teacher')
    remove.hidden=!selected
    const bios=profileBios(t)
    for(const key of ['name','styles','alt','bio','bioFr','bioAr'])fields.namedItem(key).value=bios[key]??t[key]??''
    fields.published.checked=visible(t)
    portrait=imageOf(t)
    fields.portraitUrl.value=/^https?:\/\//i.test(portrait)?portrait:''
    refreshPhoto()
    switchBio(tr('bioFr','bio'))
    dialog.showModal()
    dialog.scrollTop=0
  }
  panel.querySelector('#newTeacher').onclick=()=>openEditor(null,{})
  panel.querySelector('#cancelTeacher').onclick=panel.querySelector('.modal-close').onclick=()=>dialog.close()
  dialog.oncancel=e=>{if(processing||saving)e.preventDefault()}
  fields.portraitUrl.oninput=()=>{
    if(!fields.portraitUrl.validity.valid)return
    file.value=''
    portrait=fields.portraitUrl.value.trim()
    refreshPhoto()
  }
  panel.querySelector('#removePortrait').onclick=()=>{
    file.value=fields.portraitUrl.value=portrait=''
    refreshPhoto()
  }
  function lock(value){
    for(const el of fields)el.disabled=value
  }
  file.onchange=async()=>{
    const input=file.files[0]
    if(!input)return
    processing=true
    lock(true)
    error.textContent=''
    try{
      if(!['image/png','image/jpeg','image/webp'].includes(input.type)||input.size>15000000)throw Error()
      const bitmap=await createImageBitmap(input)
      const canvas=document.createElement('canvas')
      const scale=Math.min(1,1080/Math.max(bitmap.width,bitmap.height))
      canvas.width=Math.max(1,Math.round(bitmap.width*scale))
      canvas.height=Math.max(1,Math.round(bitmap.height*scale))
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
      bitmap.close()
      portrait=canvas.toDataURL('image/webp',.85)
      fields.portraitUrl.value=''
      refreshPhoto()
    }catch{
      file.value=''
      error.textContent=tr('Choisissez une image JPG, PNG ou WebP de 15 Mo maximum.','Choose a JPG, PNG or WebP up to 15 MB.')
    }finally{processing=false;lock(false)}
  }
  async function persist(deleting){
    if(processing||saving)return
    error.textContent=''
    const data=getData()
    const teachers=data.teachers=structuredClone(confirmed)
    const index=selected?(selected.id!=null?teachers.findIndex(t=>t.id===selected.id):selected.index):-1
    if(selected&&!teachers[index]){
      error.textContent=tr('Profil introuvable. Actualisez la page.','Profile not found. Refresh the page.')
      return
    }
    if(deleting){
      if(!selected||!confirm(tr('Supprimer ce profil ?','Delete this profile?')))return
      teachers.splice(index,1)
    }else{
      const row=selected?{...teachers[index]}:{id:'T'+crypto.randomUUID()}
      for(const key of ['name','styles','alt','bio','bioFr','bioAr'])row[key]=fields.namedItem(key).value.trim()
      if(!row.name){error.textContent=tr('Indiquez un nom.','Enter a name.');return}
      if(fields.portraitUrl.value&&!/^https?:\/\//i.test(fields.portraitUrl.value)){error.textContent='URL https://…';return}
      row.imageurl=portrait
      if('imageUrl' in row)row.imageUrl=portrait
      row.published=fields.published.checked
      if(selected)teachers[index]=row
      else teachers.push(row)
    }
    saving=true
    lock(true)
    try{
      const result=await solidCloud.save(data)
      if(!result?.ok)throw Error()
      confirmed=teachers
      dialog.close()
      render()
      notice.textContent=deleting?tr('Profil supprimé.','Profile deleted.'):tr('Profil enregistré.','Profile saved.')
    }catch{
      error.textContent=tr('Échec de l’enregistrement. Réessayez.','Unable to save. Please retry.')
    }finally{saving=false;lock(false)}
  }
  form.onsubmit=e=>{e.preventDefault();persist(false)}
  remove.onclick=()=>persist(true)
  render()
}
