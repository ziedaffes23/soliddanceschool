// Hosted media stays outside the school data record. The browser handles buffering.
function renderHeroMedia(stage,hero){
  const media=stage.querySelector('.hero-media')
  const url=String(hero.videoUrl||'').trim()
  const videoMode=hero.type==='video' && /^https?:\/\//i.test(url)
  const still=matchMedia('(max-width:720px)').matches && hero.mobileImageUrl || hero.imageUrl
  const poster=videoMode && hero.posterUrl || still || '/assets/dance.png'
  const signature=JSON.stringify([videoMode,url,poster])
  if(media.dataset.signature===signature){
    stage.querySelector('.film-toggle')?.dispatchEvent(new Event('languagechange'))
    return
  }
  media.dataset.signature=signature
  stage.querySelector('.film-toggle')?.remove()
  const image=media.querySelector('img') || new Image()
  image.alt=''
  image.onerror=()=>{image.onerror=null; image.src='/assets/dance.png'}
  if(image.getAttribute('src')!==poster)image.src=poster
  media.replaceChildren(image)
  stage.classList.toggle('film',Boolean(videoMode))
  if(!videoMode)return

  const youtube=url.match(/(?:youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]+)/i)
  const vimeo=url.match(/vimeo\.com\/(?:video\/)?(\d+)/i)
  let embed=''
  if(youtube)embed='https://www.youtube.com/embed/'+youtube[1]+'?autoplay=1&mute=1&loop=1&playlist='+youtube[1]+'&controls=0&playsinline=1'
  if(vimeo)embed='https://player.vimeo.com/video/'+vimeo[1]+'?autoplay=1&muted=1&loop=1&background=1'
  const player=document.createElement(embed?'iframe':'video')
  const button=document.createElement('button')
  button.type='button'
  button.className='film-toggle'
  stage.append(button)
  let playing=false
  function update(active){
    playing=active
    button.classList.toggle('playing',active)
    const title=active?ui('Mettre en pause','Pause video','إيقاف مؤقت'):ui('Lire la vidéo','Play video','تشغيل الفيديو')
    button.setAttribute('aria-label',title)
    button.title=title
  }
  button.addEventListener('languagechange',()=>update(playing))
  function stop(){
    if(embed)player.remove()
    else player.pause()
    update(false)
  }
  function start(){
    if(embed){
      player.allow='autoplay; fullscreen; picture-in-picture'
      player.title='Solid Dance School'
      player.src=embed
      media.append(player)
      update(true)
    }else{
      player.play().catch(()=>update(false))
    }
  }
  if(!embed){
    player.preload='none'
    player.muted=true
    player.defaultMuted=true
    player.loop=true
    player.playsInline=true
    player.poster=poster
    player.onplaying=()=>update(true)
    player.onpause=()=>update(false)
    player.onerror=()=>{player.remove();button.remove();stage.classList.remove('film')}
    player.src=url
    media.append(player)
  }
  button.onclick=()=>playing?stop():start()
  update(false)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData)start()
}
