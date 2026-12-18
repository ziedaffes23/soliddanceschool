function setupPartnerEditor() {
  if (!adminStart('partners')) return
  const tr = (fr, en) => adminLang() === 'fr' ? fr : en
  const panel = document.querySelector('#partner-panel')
  panel.innerHTML = `
    <div class="faculty-top"><h2>${tr('Partenaires du site','Website partners')}</h2>
      <button type="button" class="admin-btn ops-positive" id="add-partner">${tr('Ajouter un partenaire','Add partner')}</button></div>
    <p><a href="/partenaires" target="_blank" rel="noopener">${tr('Ouvrir la page publique ↗','Open the public page ↗')}</a></p>
    <div id="partner-list"></div><p id="partner-status" role="status"></p>
    <dialog id="partner-dialog" aria-labelledby="partner-form-title">
      <form class="partner-editor-form">
        <header>
          <h2 id="partner-form-title"></h2>
          <button type="button" class="modal-close" aria-label="${tr('Fermer','Close')}">×</button>
        </header>
        <div class="partner-fields">
          <div class="partner-upload">
            <label class="portrait-box" for="partner-file" aria-hidden="true"></label>
            <div>
              <div class="partner-tools">
                <button class="admin-btn secondary" type="button" id="choose-partner-logo">${tr('Importer un logo','Upload logo')}</button>
                <input id="partner-file" name="logoFile" type="file" accept="image/png,image/jpeg,image/webp" hidden>
                <button type="button" id="clear-partner-logo">${tr('Retirer','Remove')}</button>
              </div>
              <small>JPG, PNG, WebP · 10 ${tr('Mo','MB')} max.</small>
              <details>
                <summary>${tr('Utiliser un lien','Use a link')}</summary>
                <input name="logoUrl" aria-label="${tr('Lien du logo','Logo URL')}" type="url" placeholder="https://…" maxlength="500">
              </details>
            </div>
          </div>
          <div class="partner-identity">
            <label>${tr('Nom du partenaire','Partner name')}<input name="partnerName" required maxlength="100" autofocus></label>
            <label>${tr('Ordre','Order')}<input name="order" type="number" min="0" max="999" value="0" required></label>
          </div>
          <label>${tr('Site web (facultatif)','Website (optional)')}<input name="website" type="url" placeholder="https://…" maxlength="500"></label>
          <div>
            <div class="partner-description-heading">
              <span>Description</span>
              <div role="group" aria-label="${tr('Langue de la description','Description language')}">
                ${['fr','en','ar'].map(lang => `<button type="button" data-description="${lang}">${lang.toUpperCase()}</button>`).join('')}
              </div>
            </div>
            ${['fr','en','ar'].map(lang => `<textarea name="${lang}" maxlength="500" aria-label="Description ${lang.toUpperCase()}" lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" hidden></textarea>`).join('')}
          </div>
          <label class="partner-visibility">
            ${tr('Afficher sur la page Partenaires','Show on the Partners page')}
            <input name="published" type="checkbox" role="switch">
          </label>
        </div>
        <p role="alert" id="partner-error"></p>
        <footer>
          <button type="button" class="admin-btn danger" id="delete-partner">${tr('Supprimer','Delete')}</button>
          <button type="button" class="admin-btn secondary" id="cancel-partner">${tr('Annuler','Cancel')}</button>
          <button type="submit" class="admin-btn ops-positive">${tr('Enregistrer','Save')}</button>
        </footer>
      </form>
    </dialog>`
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
    const drafts = data?.partnerDrafts
    return [...publishedPartners(data), ...(Array.isArray(drafts) ? drafts : [])]
  }
  let saved = source(), selected, uploadedLogo = '', busy = false

  const linkOptions = dialog.querySelector('details')
  const clearLogo = panel.querySelector('#clear-partner-logo')
  const languages = dialog.querySelectorAll('[data-description]')
  function showDescription(lang) {
    for (const button of languages) {
      const code = button.dataset.description
      button.setAttribute('aria-pressed', String(code === lang))
      fields[code].hidden = code !== lang
    }
  }
  for (const button of languages) {
    button.onclick = () => showDescription(button.dataset.description)
  }
  dialog.querySelector('#choose-partner-logo').onclick = () => upload.click()
  dialog.querySelector('#cancel-partner').onclick = () => dialog.close()
  logoUrl.oninvalid = () => { linkOptions.open = true }

  function refreshPreview() {
    clearLogo.hidden = !uploadedLogo && !logoUrl.value
    if (clearLogo.hidden) {
      preview.replaceChildren()
      return
    }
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
    showDescription(adminLang() === 'fr' ? 'fr' : 'en')
    error.textContent = status.textContent = ''
    for (const key of ['fr', 'en', 'ar']) fields[key].value = partner?.descriptions?.[key] || ''
    fields.partnerName.value = partner?.name || ''
    fields.website.value = partner?.website || ''
    fields.order.value = partner?.order ?? 0
    fields.published.checked = partner?.published === true
    logoUrl.value = partnerUrl(partner?.logo)
    uploadedLogo = logoUrl.value ? '' : partner?.logo || ''
    linkOptions.open = false
    remove.hidden = !selected
    panel.querySelector('#partner-form-title').textContent = selected ? tr('Modifier le partenaire','Edit partner') : tr('Ajouter un partenaire','Add partner')
    refreshPreview()
    dialog.showModal()
    dialog.querySelector(".partner-fields").scrollTop = 0
  }
  function lock(value) {
    busy = value
    for (const control of form.querySelectorAll('input,textarea,button')) control.disabled = value
  }
  panel.querySelector('#add-partner').onclick = () => open()
  dialog.querySelector('.modal-close').onclick = () => dialog.close()
  dialog.oncancel = event => { if (busy) event.preventDefault() }
  clearLogo.onclick = () => {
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
        linkOptions.open = false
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
      if (logoUrl.value && !logo) linkOptions.open = true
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
