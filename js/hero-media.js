// Hosted media stays outside the school data record. The browser handles buffering.
const heroMediaListeners = new WeakMap()
const schoolMediaHosts = new Set([
  'soliddance.com',
  'www.soliddance.com',
  'solid-dance-redesign.ziedaffes678.workers.dev',
])

function heroVideoSources(url, compact) {
  const parsed = new URL(url, location.href)
  const schoolUpload = parsed.origin === location.origin ||
    schoolMediaHosts.has(parsed.hostname) && schoolMediaHosts.has(location.hostname)
  if (!schoolUpload || !/^\/media\/[a-f0-9-]{36}\.(mp4|webm)$/i.test(parsed.pathname)) return [url]
  const media = new URL(parsed.pathname, location.origin)
  const preferred = compact ? 'mobile' : 'desktop'
  const backup = compact ? 'desktop' : 'mobile'
  return [preferred, backup].map(quality => {
    media.searchParams.set('quality', quality)
    return media.href
  })
}

function renderHeroMedia(stage,hero){
  const media=stage.querySelector('.hero-media')
  const url=String(hero.videoUrl||'').trim()
  const videoMode=hero.type==='video' && /^https?:\/\//i.test(url)
  const mobile=matchMedia('(max-width: 800px)').matches || navigator.connection?.saveData
  let sources=[]
  if(videoMode){
    try { sources=heroVideoSources(url,mobile) } catch { sources=[url] }
  }
  const effect=hero.videoColor==='bw'?'grayscale(1)':'none'
  const current=media.querySelector('video,iframe')
  if(current)current.style.filter=effect
  const still=matchMedia('(max-width:720px)').matches && hero.mobileImageUrl || hero.imageUrl
  const poster=videoMode && hero.posterUrl || still || '/assets/dance.png'
  const signature=JSON.stringify([videoMode,sources,poster])
  if(media.dataset.signature===signature){
    stage.querySelector('.film-toggle')?.dispatchEvent(new Event('languagechange'))
    return
  }
  media.dataset.signature=signature
  heroMediaListeners.get(media)?.abort()
  heroMediaListeners.delete(media)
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
  player.style.filter=effect
  const button=document.createElement('button')
  button.type='button'
  button.className='film-toggle'
  stage.append(button)
  let playing=false
  let userPaused=false
  let sourceIndex=0
  let automaticRecoveryUsed=false
  function update(active){
    playing=active
    button.classList.toggle('playing',active)
    const title=active?ui('Mettre en pause','Pause video','إيقاف مؤقت'):ui('Lire la vidéo','Play video','تشغيل الفيديو')
    button.setAttribute('aria-label',title)
    button.title=title
  }
  button.addEventListener('languagechange',()=>update(playing))
  function stop(){
    userPaused=true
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
    const listeners=new AbortController()
    let retryTimer
    heroMediaListeners.set(media,listeners)
    listeners.signal.addEventListener('abort',()=>clearTimeout(retryTimer),{once:true})
    player.preload='auto'
    player.autoplay=true
    player.setAttribute('muted','')
    player.setAttribute('playsinline','')
    player.muted=true
    player.defaultMuted=true
    player.loop=true
    player.playsInline=true
    player.poster=poster
    player.onplaying=()=>update(true)
    player.onpause=()=>update(false)
    player.onerror=()=>{
      update(false)
      if(!userPaused && sourceIndex+1<sources.length){
        player.src=sources[++sourceIndex]
        start()
      }else if(!userPaused && !automaticRecoveryUsed){
        clearTimeout(retryTimer)
        retryTimer=setTimeout(recover,1800)
      }
    }
    function recover(){
      if(userPaused || document.visibilityState==='hidden' || !player.isConnected)return
      if(player.error){
        if(automaticRecoveryUsed)return
        automaticRecoveryUsed=true
        sourceIndex=0
        player.src=sources[0]
      }
      if(player.paused)start()
    }
    document.addEventListener('visibilitychange',recover,{signal:listeners.signal})
    window.addEventListener('online',recover,{signal:listeners.signal})
    player.src=sources[0]
    media.append(player)
  }
  button.onclick=()=>{
    if(playing){stop();return}
    userPaused=false
    automaticRecoveryUsed=false
    if(!embed && player.error){
      sourceIndex=0
      player.src=sources[0]
    }
    start()
  }
  update(false)
  start()
}
