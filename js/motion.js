(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const root = document.documentElement
  const curtain = document.createElement('div')
  curtain.className = 'solid-curtain'
  curtain.setAttribute('aria-hidden','true')
  curtain.innerHTML = '<img src="/assets/solid-dance-school-logo.png" alt="" width="543" height="118">'
  document.body.append(curtain)
  let leaving = false
  let resetTimer

  function reset(){
    leaving = false
    clearTimeout(resetTimer)
    root.classList.remove('departing','arriving')
  }
  window.addEventListener('pageshow',event=>{if(event.persisted) reset()})
  if(root.classList.contains('arriving'))resetTimer=setTimeout(reset,1000)

  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]')
    if(!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey ||
       event.altKey || event.shiftKey || link.target || link.hasAttribute('download') || reduced.matches)return
    const url=new URL(link.href)
    if(url.origin!==location.origin || (url.pathname===location.pathname && url.search===location.search))return
    if(!/^\/(?:index|contact|cours|evenements|galerie|horaires-tarifs|la-salle|nouvelles|professeurs|videos)?\/?$/.test(url.pathname))return
    event.preventDefault()
    if(leaving)return
    reset()
    document.querySelector('#siteNav')?.classList.remove('open')
    document.querySelector('.menu-btn')?.setAttribute('aria-expanded','false')
    leaving=true
    root.classList.add('departing')
    setTimeout(()=>{
      try{sessionStorage.setItem('solidArrival',JSON.stringify([url.pathname,Date.now()]))}catch{}
      location.assign(url.href)
      resetTimer=setTimeout(reset,4500)
    },420)
  })

  if(reduced.matches)return
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      entry.target.classList.add('in-view')
      observer.unobserve(entry.target)
    }
  },{rootMargin:'0px 0px 4% 0px'})
  document.querySelectorAll('main .section, .page-cta, .footer').forEach(el=>observer.observe(el))

  const hero=document.querySelector('.stage')
  if(!hero)return
  const stagger=()=>{
    for(const selector of ['#classes details','#teachers .team-card','#schedule .day-picker button']){
      document.querySelectorAll(selector).forEach((element,index)=>{
        element.style.setProperty('--item',Math.min(index,7))
      })
    }
  }
  stagger()
  window.addEventListener('school-content',stagger)
  document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',stagger))

  let frame=0
  function syncScroll(){
    const distance=Math.max(0,Math.min(scrollY,hero.offsetHeight))
    const progress=scrollY/Math.max(1,root.scrollHeight-innerHeight)
    root.style.setProperty('--reading',Math.max(0,Math.min(progress,1)))
    hero.style.setProperty('--drift',distance*.14+'px')
    hero.style.setProperty('--copy-drift',distance*.06+'px')
    frame=0
  }
  function queueScroll(){
    if(!frame)frame=requestAnimationFrame(syncScroll)
  }
  window.addEventListener('scroll',queueScroll,{passive:true})
  window.addEventListener('resize',queueScroll)
  new ResizeObserver(queueScroll).observe(document.body)
  syncScroll()
  const photo=hero.querySelector('.hero-media img')
  if(photo && matchMedia('(pointer:fine)').matches){
    hero.addEventListener('pointermove',event=>{
      const bounds=hero.getBoundingClientRect()
      photo.style.translate = ((event.clientX-bounds.left)/bounds.width-.5)*16+'px '+((event.clientY-bounds.top)/bounds.height-.5)*12+'px'
    })
    hero.addEventListener('pointerleave',()=>photo.style.translate='0 0')
  }
})()
