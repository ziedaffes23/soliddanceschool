function publishedPartners(data) {
  const saved = data?.siteSettings?.partners
  // An empty list is intentional when the last partner is hidden or deleted.
  if (Array.isArray(saved)) return saved
  return [
    ['institut-francais', 'Institut français de Tunisie'],
    ['orkis', 'Orkis Déco'],
    ['sam', 'SAM'],
    ['palais-royal', 'Palais Royal Luxury Hotel'],
    ['tpm', 'TPM Group'],
    ['aml', 'AML'],
    ['joker', 'Joker Prod'],
    ['rihet-el-bled', 'ريحة البلاد']
  ].map(([slug, name], index) => ({
    id: 'partner-' + slug,
    name,
    logo: 'https://soliddance.com/assets/partner-' + slug + '.jpg',
    order: (index + 1) * 10,
    published: true
  }))
}

function partnerUrl(value, image = false) {
  const text = String(value || '').trim()
  if (image && /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(text)) return text
  try {
    const url = new URL(text)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}

function partnerLogo(box, source, name) {
  box.textContent = name.slice(0, 1)
  const url = partnerUrl(source, true)
  if (!url) return
  const img = new Image()
  img.alt = ''
  img.loading = 'lazy'
  img.referrerPolicy = 'no-referrer'
  const initial = document.createElement('span')
  initial.textContent = box.textContent
  box.replaceChildren(initial, img)
  img.onload = () => { initial.hidden = true }
  img.onerror = () => img.remove()
  img.src = url
}

function renderPartners() {
  const grid = document.querySelector('[data-partners]')
  if (!grid) return
  const lang = currentLang()
  const copy = {
    fr: ['Nos partenaires', 'Découvrez les organisations qui accompagnent Solid Dance School.', 'Les partenaires seront présentés prochainement.', 'Visiter le site'],
    en: ['Meet our partners', 'Discover the organizations that support Solid Dance School.', 'Our partners will be introduced soon.', 'Visit website'],
    ar: ['تعرّفوا على شركائنا', 'اكتشفوا المؤسسات التي تدعم مدرسة سوليد للرقص.', 'سنقدّم شركاءنا قريبًا.', 'زيارة الموقع']
  }[lang]
  const split = copy[0].lastIndexOf(' ')
  const emphasis = document.createElement('span')
  emphasis.textContent = copy[0].slice(split + 1)
  document.querySelector('#partners-title').replaceChildren(copy[0].slice(0, split + 1), emphasis)
  document.querySelector('.partners-intro').textContent = copy[1]
  grid.replaceChildren()
  const published = publishedPartners(getData()).filter(partner => partner?.published === true && partner.name)
    .sort((a, b) => a.order - b.order)
  if (!published.length) {
    const message = document.createElement('p')
    message.className = 'partners-empty'
    message.textContent = copy[2]
    grid.append(message)
  }
  for (const partner of published) {
    const card = document.createElement('article')
    card.className = 'partner-card'
    const mark = document.createElement('div')
    mark.className = 'partner-logo'
    mark.setAttribute('aria-hidden', 'true')
    partnerLogo(mark, partner.logo, partner.name)
    const title = document.createElement('h2')
    title.textContent = partner.name
    card.append(mark, title)
    const description = partner.descriptions?.[lang] || partner.descriptions?.fr || partner.descriptions?.en || partner.descriptions?.ar
    if (description) {
      const paragraph = document.createElement('p')
      paragraph.textContent = description
      card.append(paragraph)
    }
    const href = partnerUrl(partner.website)
    if (href) {
      const link = document.createElement('a')
      link.href = href
      link.textContent = copy[3] + ' ↗'
      link.setAttribute('aria-label', copy[3] + ' · ' + partner.name)
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      card.append(link)
    }
    grid.append(card)
  }
}
