function renderSchoolContact(){
  const slot=document.querySelector('[data-school-contact]')
  if(!slot)return
  const settings=getData().siteSettings
  const address=ui('Résidence Océana, impasse Marrakchi','Résidence Océana, impasse Marrakchi','إقامة أوشيانا، نهج المراكشي')
  const street=ui('Route El Aïn, Sfax','Route El Aïn, Sfax','طريق العين، صفاقس')
  const location=address+', '+street
  const map='https://www.google.com/maps/dir/?api=1&destination=34.7423519%2C10.7457896&destination_place_id=ChIJhR-QthfTARMRZkwh_YIQG-s'
  const phones=(cleanField(settings.phone)||'+216 55 939 535 / +216 93 939 526').split('/').map(n=>n.trim()).filter(Boolean)
  const email=cleanField(settings.email)||'tarakbouzid@gmail.com'
  const whatsapp=/^https:\/\/wa\.me\/\d+/.test(settings.whatsappUrl)?settings.whatsappUrl:'https://wa.me/21655939535'
  const directions=ui('Itinéraire','Get directions','الاتجاهات')
  const detail=document.body.dataset.page==='contact'
  const icon=path=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`
  const pin=icon('M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0')
  const call=icon('M4 3h4l2 5-3 2c1.5 3 4 5.5 7 7l2-3 5 2v4c-1 3-9 0-14-5S0 4 4 3Z')
  const mail=icon('M2 5h20v14H2z M2 5l10 8L22 5')
  if(detail){
    document.title=t('registerTitle')+' · Solid Dance School'
    document.querySelector('.jump-form').textContent=ui('Aller au formulaire ↓','Go to form ↓','انتقل إلى الاستمارة ↓')
  }
  const footer=document.querySelector('.school-footer address')
  if(footer)footer.textContent=location
  const signature=JSON.stringify([currentLang(),phones,email,whatsapp])
  if(slot.dataset.signature===signature)return
  slot.dataset.signature=signature
  slot.innerHTML=`
    <div class="school-details">
      <strong class="school-sign">Solid Dance School</strong>
      <div class="school-line">${pin}<address>${address}<br>${street}</address></div>
      <div class="school-line">${call}<div>${phones.map(n=>`<a dir="ltr" href="tel:${n.replace(/[^+\d]/g,'')}">${escapeHTML(n)}</a>`).join('')}</div></div>
      <div class="school-line">${mail}<a dir="ltr" href="mailto:${escapeHTML(email)}">${escapeHTML(email)}</a></div>
      <div class="school-links">
        <a href="${map}" target="_blank" rel="noopener noreferrer">${directions} ↗</a>
        <a href="${escapeHTML(whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
      </div>
    </div>
    ${detail?`<iframe loading="lazy" title="${escapeHTML(location)}" src="https://www.google.com/maps?q=34.7423519,10.7457896&amp;z=17&amp;hl=${currentLang()}&amp;output=embed" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`:''}`
}
