function setupBannerEditor(form,hero,fr){
  const root=form.querySelector('#bannerEditor')
  const translations=getData().translations
  const copy={}
  for(const lang of ['fr','en','ar'])copy[lang]=bannerText(hero,lang,translations)
  let lang=fr?'fr':'en'
  const labels=fr?
    {label:'Petite ligne au-dessus du titre',first:'Titre en blanc',accent:'Titre en vert',subtitle:'Sous-titre',primary:'Bouton principal',secondary:'Lien de pré-inscription'}:
    {label:'Text above the title',first:'White title',accent:'Green title',subtitle:'Subtitle',primary:'Main button',secondary:'Pre-registration link'}
  root.innerHTML=`
    <div class="banner-options">
      <h3>${fr?'Texte sur la vidéo':'Video overlay text'}</h3>
      <div role="group" aria-label="${fr?'Langue du texte':'Text language'}">
        <button type="button" data-locale="fr">FR</button>
        <button type="button" data-locale="en">EN</button>
        <button type="button" data-locale="ar">AR</button>
      </div>
    </div>
    <p>${fr?'Modifiez chaque langue séparément. Videz un champ pour masquer son texte.':'Edit each language separately. Clear a field to hide its text.'}</p>
    <div class="banner-layout">
      <div class="banner-fields">${Object.entries(labels).map(([key,label])=>
        `<label>${label}<${key==='accent'?'textarea':'input'} data-copy="${key}"${key==='accent'?' rows="2"></textarea>':'>'}</label>`).join('')}
      </div>
      <div class="banner-view">
        <div class="banner-sample">
          <div class="banner-caption" translate="no">
            <small class="eyebrow"></small>
            <strong class="banner-first"></strong><em class="banner-accent"></em>
            <div class="stage-sub"></div>
            <div class="stage-links"><b></b><span></span></div>
          </div>
        </div>
        <button class="admin-btn secondary" type="button" data-preview>▶</button>
      </div>
    </div>`
  const video=form.querySelector('#bannerUpload video')
  const sample=root.querySelector('.banner-sample')
  sample.prepend(video)
  const preview=root.querySelector('[data-preview]')
  const updatePlayer=()=>{
    preview.hidden=video.hidden
    preview.textContent=video.paused?(fr?'▶ Lire l’aperçu':'▶ Play preview'):(fr?'Ⅱ Pause':'Ⅱ Pause')
  }
  preview.onclick=()=>video.paused?video.play().catch(updatePlayer):video.pause()
  video.controls=false
  video.addEventListener('play',updatePlayer)
  video.addEventListener('pause',updatePlayer)
  new MutationObserver(updatePlayer).observe(video,{attributes:true,attributeFilter:['hidden']})
  updatePlayer()
  const caption=root.querySelector('.banner-caption')
  const fields=root.querySelectorAll('[data-copy]')
  const buttons=root.querySelectorAll('[data-locale]')
  function refresh(){
    const dir=lang==='ar'?'rtl':'ltr'
    caption.dir=dir
    caption.lang=lang
    buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.locale===lang))
    fields.forEach(el=>{
      el.dir=dir
      el.lang=lang
      el.value=copy[lang][el.dataset.copy]
    })
    paintBanner(caption,copy[lang])
  }
  buttons.forEach(button=>button.onclick=()=>{lang=button.dataset.locale;refresh()})
  fields.forEach(el=>el.oninput=()=>{
    copy[lang][el.dataset.copy]=el.value.trim()
    paintBanner(caption,copy[lang])
  })
  refresh()
  return ()=>structuredClone(copy)
}
