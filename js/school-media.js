function renderGalleryLibrary(container, photos) {
  const tr = (fr,en) => adminLang() === 'en' ? en : fr
  const heading = container.closest('.admin-panel').querySelector('h2')
  heading.textContent = tr('Photothèque','Photo library') + ' · ' + photos.length
  container.classList.add('photo-library')
  container.replaceChildren()
  if (!photos.length) {
    container.textContent = tr('Ajoutez votre première photo ci-dessus.','Add your first photo above.')
    return
  }

  // The public gallery shows newest first. Keep each original index for editing and deletion.
  for (let index = photos.length - 1; index >= 0; index--) {
    const photo = photos[index]
    const name = String(photo.caption || '').trim() || 'Photo ' + String(index + 1).padStart(2,'0')
    const published = !['false','0','no','off'].includes(String(photo.published).trim().toLowerCase())
    const card = document.createElement('article')
    card.className = 'library-card'
    const edit = tr('Modifier','Edit')
    const remove = tr('Supprimer','Delete')
    card.innerHTML = `
      <button type="button" class="library-preview" ${deskAction('click',['editSchoolMedia',index])}>
        <span hidden>${tr('Aperçu indisponible','Preview unavailable')}</span>
      </button>
      <div class="library-info">
        <strong dir="auto"></strong>
        <span class="library-state ${published?'is-public':''}">${published?tr('Publié','Published'):tr('Masqué','Hidden')}</span>
      </div>
      <div class="library-actions">
        <button type="button" class="admin-btn" ${deskAction('click',['editSchoolMedia',index])}>${edit}</button>
        <button type="button" class="admin-btn secondary" ${deskAction('click',['deleteRecord','gallery',index])}>${remove}</button>
      </div>`
    card.querySelector('strong').textContent = name
    const preview = card.querySelector('.library-preview')
    preview.setAttribute('aria-label',edit+' · '+name)
    const url = String(photo.imageUrl || '').trim()
    const fallback = preview.querySelector('span')
    fallback.hidden = !!url
    if (url) {
      const image = new Image()
      image.alt = name
      image.loading = 'lazy'
      image.referrerPolicy = 'no-referrer'
      image.onerror = () => { image.remove(); fallback.hidden = false }
      preview.append(image)
      image.src = url
    }
    container.append(card)
  }
}

function setupSchoolMedia(key, fields) {
  const form = document.querySelector('[data-crud-form]')
  const gallery = key === 'gallery'
  const field = gallery ? 'imageUrl' : 'poster'
  const link = form.elements[field]
  const tr = (fr, en) => adminLang() === 'en' ? en : fr
  const group = link.closest('.field')
  const preview = document.createElement('img')
  preview.alt = tr('Aperçu', 'Preview')
  preview.hidden = true
  group.classList.add('media-upload')
  group.insertAdjacentHTML('afterbegin', `
    <strong>${gallery ? tr('Photo de la galerie','Gallery photo') : tr('Affiche de l’événement','Event poster')}</strong>
    <div class="media-picker">
      <button type="button" class="admin-btn secondary" data-pick>↑ ${tr('Choisir une image','Choose an image')}</button>
      <input type="file" hidden accept="image/jpeg,image/png,image/webp">
      <small>JPG, PNG, WebP · 15 ${tr('Mo','MB')} max.</small>
      <button type="button" data-clear hidden>${tr('Retirer','Remove')}</button>
    </div>`)
  group.prepend(preview)
  const picker = group.querySelector('[type=file]')
  const clear = group.querySelector('[data-clear]')
  const submit = form.querySelector('[type=submit]')
  const status = document.createElement('p')
  status.setAttribute('role','status')
  submit.before(status)
  let pendingImage = null
  let busy = false

  function show(url) {
    if (preview.src.startsWith('blob:')) URL.revokeObjectURL(preview.src)
    preview.hidden = clear.hidden = !url
    if (url) preview.src = url
    else preview.removeAttribute('src')
  }
  function lock(value) {
    busy = value
    for (const el of form.elements) el.disabled = value
    document.querySelectorAll('[data-table] button').forEach(button => button.disabled = value)
  }
  function reset() {
    form.reset()
    delete form.dataset.editId
    pendingImage = null
    show('')
    cancel.hidden = true
    status.textContent = ''
  }
  const cancel = document.createElement('button')
  cancel.type = 'button'
  cancel.className = 'admin-btn secondary'
  cancel.textContent = tr('Annuler','Cancel')
  cancel.hidden = true
  cancel.onclick = reset
  submit.after(cancel)
  group.querySelector('[data-pick]').onclick = () => picker.click()
  link.oninput = () => {
    pendingImage = null
    show(link.validity.valid ? link.value.trim() : '')
  }
  clear.onclick = () => {
    link.value = ''
    pendingImage = null
    show('')
  }
  picker.onchange = async () => {
    const file = picker.files[0]
    if (!file) return
    picker.value = ''
    lock(true)
    status.textContent = tr('Préparation…','Preparing…')
    try {
      if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 15000000) throw Error()
      const image = await createImageBitmap(file)
      try {
        const ratio = Math.min(1, 1920 / Math.max(image.width,image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1,Math.round(image.width * ratio))
        canvas.height = Math.max(1,Math.round(image.height * ratio))
        canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
        const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/webp',0.88))
        if (!blob || blob.size > 5000000) throw Error()
        pendingImage = blob
        link.value = ''
        show(URL.createObjectURL(blob))
        status.textContent = ''
      } finally {
        image.close()
      }
    } catch {
      status.textContent = tr('Choisissez une image JPG, PNG ou WebP de moins de 15 Mo.','Choose a JPG, PNG or WebP under 15 MB.')
    } finally {
      lock(false)
    }
  }
  form.onsubmit = async event => {
    event.preventDefault()
    if (busy) return
    if (gallery && !pendingImage && !link.value.trim()) {
      status.textContent = tr('Choisissez une photo ou indiquez son lien.','Choose a photo or enter its link.')
      return
    }
    const row = Object.fromEntries(new FormData(form))
    lock(true)
    status.textContent = tr('Enregistrement…','Saving…')
    try {
      if (pendingImage) {
        const response = await fetch('/api/school-image',{method:'POST',body:pendingImage})
        if (!response.ok) throw Error()
        const {url} = await response.json()
        if (!url) throw Error()
        row[field] = link.value = url
        pendingImage = null
      }
      const data = solidCloud.read()
      const items = data[key] ||= []
      if (form.dataset.editId) {
        const existing = items.find(item => String(item.id) === form.dataset.editId)
        if (!existing) throw Error()
        Object.assign(existing,row)
      } else {
        row.id = crypto.randomUUID()
        items.push(row)
      }
      if (!(await solidCloud.save(data)).ok) throw Error()
      reset()
      renderAdminTable(key,fields)
      toast(tr('Enregistré','Saved'))
    } catch {
      status.textContent = tr('Échec de l’enregistrement. Réessayez.','Could not save. Try again.')
    } finally {
      lock(false)
    }
  }
  window.editSchoolMedia = index => {
    if (busy) return
    reset()
    const row = getData()[key][index]
    form.dataset.editId = row.id
    for (const input of form.elements) {
      if (input.name) input.value = row[input.name] ?? ''
    }
    form.elements.published.value = String(!['false','0','no','off'].includes(String(row.published)))
    show(link.value)
    cancel.hidden = false
    form.elements[gallery ? 'caption' : 'title'].focus()
  }
}
