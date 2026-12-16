function setupPartnerEditor() {
  if (!adminStart('partners')) return
  const tr = (fr, en) => adminLang() === 'fr' ? fr : en
  const panel = document.querySelector('#partner-panel')
  panel.innerHTML = `
    <div class="faculty-top"><h2>${tr('Partenaires du site','Website partners')}</h2>
      <button type="button" class="admin-btn ops-positive" id="add-partner">${tr('Ajouter un partenaire','Add partner')}</button></div>
    <p><a href="/partenaires" target="_blank" rel="noopener">${tr('Ouvrir la page publique ↗','Open the public page ↗')}</a></p>
    <div id="partner-list"></div><p id="partner-status" role="status"></p>
    <dialog id="teacherDialog" aria-labelledby="partner-form-title"><form class="partner-editor-form">
      <div class="faculty-top"><h2 id="partner-form-title"></h2>
        <button type="button" class="modal-close" aria-label="${tr('Fermer','Close')}">×</button></div>
      <fieldset class="faculty-fields" style="border:0;padding:0;margin:0;min-inline-size:0">
        <label>${tr('Nom du partenaire','Partner name')}<input name="partnerName" required maxlength="100" autofocus></label>
        <label>${tr('Site web (facultatif)','Website (optional)')}<input name="website" type="url" placeholder="https://…" maxlength="500"></label>
        <label>Description FR<textarea name="fr" maxlength="500" lang="fr"></textarea></label>
        <label>Description EN<textarea name="en" maxlength="500" lang="en"></textarea></label>
        <label>Description AR<textarea name="ar" maxlength="500" lang="ar" dir="rtl"></textarea></label>
        <label>${tr('Ordre d’affichage','Display order')}<input name="order" type="number" min="0" max="999" value="0" required></label>
        <div class="faculty-portrait"><div class="portrait-box"></div><div>
          <label>${tr('Téléverser un logo','Upload a logo')}<input name="logoFile" type="file" accept="image/png,image/jpeg,image/webp"></label>
          <button type="button" class="admin-btn secondary" id="clear-partner-logo">${tr('Retirer le logo','Remove logo')}</button>
        </div></div>
        <label>${tr('Ou lien HTTPS du logo','Or HTTPS logo URL')}<input name="logoUrl" type="url" placeholder="https://…" maxlength="500"></label>
        <label class="faculty-visible"><input name="published" type="checkbox"> ${tr('Afficher sur la page Partenaires','Show on the Partners page')}</label>
      </fieldset>
      <p role="alert" id="partner-error"></p>
      <div class="faculty-buttons">
        <button type="button" class="admin-btn danger" id="delete-partner">${tr('Supprimer','Delete')}</button>
        <button type="submit" class="admin-btn ops-positive">${tr('Enregistrer','Save')}</button>
      </div>
    </form></dialog>`
  const dialog = panel.querySelector('dialog')
  const form = dialog.querySelector('form')
  const fields = form.elements
  const list = panel.querySelector('#partner-list')
  const status = panel.querySelector('#partner-status')
  const error = panel.querySelector('#partner-error')
  const remove = panel.querySelector('#delete-partner')
  const preview = dialog.querySelector('.portrait-box')
  const upload = fields.namedItem('logoFile')
  const logoUrl = fields.namedItem('logoUrl')
  const source = () => {
    const data = solidCloud.read()
    const partners = data?.siteSettings?.partners
    const drafts = data?.partnerDrafts
    return [...(Array.isArray(partners) ? partners : []), ...(Array.isArray(drafts) ? drafts : [])]
  }
  let saved = source(), selected, uploadedLogo = '', busy = false

  function refreshPreview() {
    // A fresh container keeps a slower image from replacing a newer choice.
    const box = document.createElement('span')
    preview.replaceChildren(box)
    partnerLogo(box, uploadedLogo || logoUrl.value, fields.partnerName.value)
  }
  function render() {
    list.replaceChildren()
    if (!saved.length) list.textContent = tr('Aucun partenaire pour le moment.','No partners yet.')
    for (const partner of [...saved].sort((a, b) => a.order - b.order)) {
      const row = document.createElement('div')
      row.className = 'faculty-row'
      row.innerHTML = '<div class="portrait-box"></div><strong></strong><span class="ops-status"></span><button type="button" class="admin-btn secondary"></button>'
      partnerLogo(row.firstElementChild, partner.logo, partner.name)
      row.querySelector('strong').textContent = partner.name
      row.querySelector('.ops-status').textContent = partner.published ? tr('Publié','Published') : tr('Masqué','Hidden')
      const edit = row.querySelector('button')
      edit.textContent = tr('Modifier','Edit')
      edit.onclick = () => open(partner)
      list.append(row)
    }
  }
  function open(partner) {
    selected = partner?.id
    form.reset()
    error.textContent = status.textContent = ''
    for (const key of ['fr', 'en', 'ar']) fields[key].value = partner?.descriptions?.[key] || ''
    fields.partnerName.value = partner?.name || ''
    fields.website.value = partner?.website || ''
    fields.order.value = partner?.order ?? 0
    fields.published.checked = partner?.published === true
    logoUrl.value = partnerUrl(partner?.logo)
    uploadedLogo = logoUrl.value ? '' : partner?.logo || ''
    remove.hidden = !selected
    panel.querySelector('#partner-form-title').textContent = selected ? tr('Modifier le partenaire','Edit partner') : tr('Ajouter un partenaire','Add partner')
    refreshPreview()
    dialog.showModal()
  }
  function lock(value) {
    busy = value
    for (const control of form.querySelectorAll('input,textarea,button')) control.disabled = value
  }
  panel.querySelector('#add-partner').onclick = () => open()
  dialog.querySelector('.modal-close').onclick = () => dialog.close()
  dialog.oncancel = event => { if (busy) event.preventDefault() }
  panel.querySelector('#clear-partner-logo').onclick = () => {
    upload.value = logoUrl.value = uploadedLogo = ''
    refreshPreview()
  }
  logoUrl.oninput = () => {
    uploadedLogo = upload.value = ''
    refreshPreview()
  }
  upload.onchange = async () => {
    const file = upload.files[0]
    if (!file) return
    lock(true)
    error.textContent = ''
    try {
      if (file.size > 10000000 || !['image/png','image/jpeg','image/webp'].includes(file.type)) throw Error()
      const bitmap = await createImageBitmap(file)
      try {
        const canvas = document.createElement('canvas')
        const scale = Math.min(1, 640 / Math.max(bitmap.width, bitmap.height))
        canvas.width = Math.max(1, Math.round(bitmap.width * scale))
        canvas.height = Math.max(1, Math.round(bitmap.height * scale))
        canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
        const logo = canvas.toDataURL('image/webp', 0.82)
        if (logo.length > 150000) throw Error()
        uploadedLogo = logo
        logoUrl.value = ''
        refreshPreview()
      } finally {
        bitmap.close()
      }
    } catch {
      upload.value = ''
      error.textContent = tr('Choisissez un logo JPG, PNG ou WebP plus léger.','Choose a smaller JPG, PNG or WebP logo.')
    } finally {
      lock(false)
    }
  }
  async function persist(deleting = false) {
    if (busy) return
    const name = fields.partnerName.value.trim()
    const website = partnerUrl(fields.website.value)
    const logo = partnerUrl(uploadedLogo || logoUrl.value, true)
    if (!deleting && (!name || fields.website.value && !website || logoUrl.value && !logo)) {
      error.textContent = tr('Indiquez un nom et utilisez des liens HTTPS valides.','Enter a name and use valid HTTPS links.')
      return
    }
    const data = solidCloud.read()
    const partners = saved.filter(partner => partner.id !== selected)
    if (!deleting) partners.push({
      id: selected || crypto.randomUUID(), name, website, logo,
      descriptions: {fr: fields.fr.value.trim(), en: fields.en.value.trim(), ar: fields.ar.value.trim()},
      order: Number(fields.order.value), published: fields.published.checked
    })
    data.siteSettings = {...data.siteSettings, partners: partners.filter(partner => partner.published)}
    data.partnerDrafts = partners.filter(partner => !partner.published)
    error.textContent = ''
    lock(true)
    try {
      const result = await solidCloud.save(data)
      if (!result?.ok) throw Error()
      saved = partners
      dialog.close()
      render()
      status.textContent = tr('Modifications enregistrées.','Changes saved.')
    } catch {
      error.textContent = tr('Enregistrement impossible. Réessayez.','Could not save. Please try again.')
    } finally {
      lock(false)
    }
  }
  remove.onclick = () => {
    if (confirm(tr('Supprimer ce partenaire ?', 'Delete this partner?'))) persist(true)
  }
  form.onsubmit = event => { event.preventDefault(); persist() }
  render()
}
