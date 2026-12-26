function renderEventProgramme(list, events) {
  const viewer = document.querySelector('.poster-view')
  const close = viewer.querySelector('button')
  const photo = viewer.querySelector('img')
  close.setAttribute('aria-label',ui('Fermer','Close','إغلاق'))
  close.onclick = () => viewer.close()
  viewer.onclick = event => { if (event.target === viewer) viewer.close() }
  const closed = getData().siteSettings?.registrationClosed === true
  const action = closed ? ui('Contacter l’école','Contact the school','اتصلوا بالمدرسة') : t('preRegister')
  const locale = {fr:'fr-FR',en:'en-GB',ar:'ar-TN'}[currentLang()]
  const format = new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:'Africa/Tunis'})
  list.replaceChildren()
  if (!events.length) {
    const message = document.createElement('p')
    message.className = 'programme-empty'
    message.textContent = ui('Les prochaines dates seront annoncées ici.','New dates will be announced here.','سنعلن عن المواعيد القادمة هنا.')
    list.append(message)
  }
  for (const event of events) {
    const title = catalogueText(event.title,event.titleFr) || event.title
    const description = catalogueText(event.description,event.descriptionFr) || ''
    const date = event.date && Number.isFinite(Date.parse(event.date)) ? format.format(new Date(event.date)) : event.date
    const entry = document.createElement('article')
    entry.className = 'programme-entry'
    entry.innerHTML = `<div class="show-detail">
      <div class="show-meta">
        ${date ? `<time datetime="${publicEsc(event.date)}">${publicEsc(date)}</time>` : ''}
        ${event.location ? `<span>${publicEsc(event.location)}</span>` : ''}
      </div>
      <h2 dir="auto">${publicEsc(title)}</h2>
      <div class="show-copy">${description.trim().split(/\n\s*\n/).filter(Boolean).map(text => `<p dir="auto">${publicEsc(text)}</p>`).join('')}</div>
      <a class="button" href="/contact">${publicEsc(action)}</a>
    </div>`
    if (/^https?:\/\//i.test(event.poster)) {
      const poster = document.createElement('button')
      poster.type = 'button'
      poster.className = 'show-poster'
      poster.setAttribute('aria-label',ui('Agrandir l’affiche','View full poster','تكبير الملصق') + ' · ' + title)
      poster.innerHTML = '<img alt=""><span aria-hidden="true">⤢</span>'
      const image = poster.querySelector('img')
      image.onerror = () => poster.remove()
      image.loading = list.childElementCount ? 'lazy' : 'eager'
      image.src = event.poster
      poster.onclick = () => {
        photo.src = image.src
        photo.alt = title
        viewer.showModal()
      }
      entry.prepend(poster)
    }
    list.append(entry)
  }
}
