// Both the editor and the public banner use the same language defaults.
function bannerText(hero,lang,translations={}){
  const defaults={
    fr:['Trouve ton','rythme.','Découvrir les cours','Pré-inscription'],
    en:['Find your','rhythm.','Discover classes','Pre-register'],
    ar:['اكتشف','إيقاعك.','اكتشف الدروس','التسجيل المسبق']
  }
  const [first,accent,discover,register]=defaults[lang]||defaults.fr
  const lines=[].concat(hero.headline||[]).join('\n').split('\n').filter(Boolean)
  const custom=lines.length && (hero.customTitle || lines.join(' ')!=='SOLID DANCE SCHOOL')
  const copy={
    label:hero.label||'Solid Dance School · Sfax',
    first:custom?lines[0]:first,
    accent:custom?lines.slice(1).join('\n'):accent,
    subtitle:hero.subheadline||'',
    primary:hero.ctaText||translations[lang]?.discover||discover,
    secondary:translations[lang]?.preRegister||register
  }
  for(const key of Object.keys(copy)){
    const value=hero.overlayText?.[lang]?.[key]
    if(typeof value==='string')copy[key]=value
  }
  return copy
}

function paintBanner(container,copy){
  for(const [key,selector] of Object.entries({
    label:'.eyebrow',first:'.banner-first',accent:'.banner-accent',
    subtitle:'.stage-sub',primary:'.stage-links > :first-child',secondary:'.stage-links > :last-child'
  })){
    const el=container.querySelector(selector)
    el.textContent=copy[key]
    el.hidden=!copy[key]
  }
  container.querySelector('.stage-links').hidden=!copy.primary&&!copy.secondary
}
