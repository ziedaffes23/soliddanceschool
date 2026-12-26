function bannerUpload(form,fr){
  const say=(a,b)=>fr?a:b
  const box=document.getElementById('bannerUpload')
  box.innerHTML=`
    <label for="bannerFile">${say('Vidéo depuis mon ordinateur','Video from my computer')}</label>
    <input id="bannerFile" type="file" accept="video/mp4,video/webm,.mp4,.webm">
    <small>${say('MP4 (H.264) ou WebM, jusqu’à 500 Mo. Vérifiez l’aperçu puis enregistrez la page pour publier la vidéo.','MP4 (H.264) or WebM, up to 500 MB. Check the preview and save the homepage to publish.')}</small>
    <video hidden controls muted playsinline preload="metadata"></video>
    <progress hidden max="100" value="0"></progress>
    <div role="status" aria-live="polite"></div>
    <button hidden type="button" class="admin-btn secondary">${say('Retirer le fichier','Remove file')}</button>`
  const file=box.querySelector('input'), preview=box.querySelector('video')
  const status=box.querySelector('[role=status]'), meter=box.querySelector('progress')
  const remove=box.querySelector('button'), url=form.elements.videoUrl
  const type=form.elements.type, active=form.elements.active
  const color=form.elements.videoColor
  const choices=form.querySelectorAll('[data-color]')
  function selectColor(value){
    color.value=value==='bw'?'bw':'original'
    preview.style.filter=color.value==='bw'?'grayscale(1)':'none'
    choices.forEach(button=>button.setAttribute('aria-pressed',button.dataset.color===color.value))
  }
  document.getElementById('lookTitle').textContent=say('Rendu de la vidéo','Video appearance')
  choices[0].textContent=say('Couleurs d’origine','Original colors')
  choices[1].textContent=say('Noir et blanc','Black and white')
  choices.forEach(button=>button.onclick=()=>selectColor(button.dataset.color))
  selectColor(color.value)
  let local,previous,selected,busy=false
  function showSaved(){
    if(!local&&url.value.startsWith(location.origin+'/media/')){
      preview.src=url.value.split('?')[0]+'?quality=mobile'
      preview.hidden=false
    }
  }
  showSaved()
  function clear(){
    if(local)URL.revokeObjectURL(local)
    local=null
    selected=null
    file.value=''
    url.readOnly=false
    preview.removeAttribute('src')
    preview.load()
    preview.hidden=remove.hidden=meter.hidden=true
    status.textContent=''
  }
  remove.onclick=()=>{
    clear()
    type.value=previous.type
    active.checked=previous.active
    showSaved()
  }
  file.onchange=()=>{
    const video=file.files[0]
    if(!video)return
    if(!local)previous={type:type.value,active:active.checked}
    if(local)URL.revokeObjectURL(local)
    meter.hidden=true
    if(!/\.(mp4|webm)$/i.test(video.name)||!video.size||video.size>500000000){
      clear()
      status.textContent=say('Sélectionnez un fichier MP4 ou WebM de 500 Mo maximum.','Select an MP4 or WebM file up to 500 MB.')
      type.value=previous.type
      active.checked=previous.active
      return
    }
    local=URL.createObjectURL(video)
    preview.src=local
    preview.hidden=remove.hidden=false
    url.readOnly=true
    type.value='video'
    active.checked=true
    selected=video
    status.textContent=video.name+' · '+(video.size/1000000).toFixed(1)+' MB'
  }
  preview.onerror=()=>{
    if(local)status.textContent=say('Aperçu indisponible. Essayez un MP4 encodé en H.264.','Preview unavailable. Try an H.264 MP4.')
  }
  window.addEventListener('beforeunload',event=>{if(busy){event.preventDefault();event.returnValue=''}})
  async function send(path,body){
    const r=await fetch('/api/hero-video'+path,{method:'POST',body})
    if(!r.ok)throw new Error(String(r.status))
    return r.json()
  }
  return async()=>{
    if(!local)return true
    if(type.value!=='video'||!active.checked||preview.error){
      status.textContent=say('Activez la bannière vidéo avec un fichier lisible ou retirez le fichier.','Enable the video banner with a playable file or remove the file.')
      return false
    }
    const video=selected
    const controls=[...form.elements].filter(el=>!el.disabled)
    controls.forEach(el=>el.disabled=true)
    busy=true
    preview.pause()
    meter.hidden=false
    meter.value=0
    status.textContent=say('Transfert en cours…','Uploading…')
    let token,completing=false
    try{
      const ext=video.name.split('.').pop().toLowerCase()
      const init=await send('',JSON.stringify({size:video.size,ext}))
      token=init.token
      const parts=[]
      for(let start=0;start<video.size;start+=init.chunk){
        const blob=video.slice(start,start+init.chunk)
        const part=await send('/part?token='+encodeURIComponent(token)+'&n='+(parts.length+1),blob)
        parts.push(part)
        meter.value=Math.floor(100*(start+blob.size)/video.size)
        status.textContent=say('Transfert','Uploading')+' · '+meter.value+'%'
      }
      completing=true
      const result=await send('/complete',JSON.stringify({token,parts}))
      url.value=new URL(result.path,location.origin).href
      clear()
      showSaved()
      status.textContent=say('Vidéo transférée.','Video uploaded.')
      return true
    }catch(e){
      if(token&&!completing)send('/cancel',JSON.stringify({token})).catch(()=>{})
      status.textContent=['401','403'].includes(e.message)?say('Reconnectez-vous pour publier.','Sign in again to publish.'):say('Échec du transfert. Réessayez en enregistrant la page.','Upload failed. Save the page to retry.')
      return false
    }finally{
      busy=false
      controls.forEach(el=>el.disabled=false)
    }
  }
}
