// Keep private records in this document only. Each admin page loads a verified snapshot.
window.solidCloud=(()=>{
  let snapshot, revision, known
  let pending=0
  let queue=Promise.resolve()
  const onLogin=document.body.dataset.admin==='login'

  function leave(){
    snapshot=null
    for(const key of ['solidAdmin','solidAdminRole','solidAdminUser'])sessionStorage.removeItem(key)
    location.replace('/admin/login')
  }

  async function api(path,options={}){
    const response=await fetch(path,{...options,credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'}})
    const result=await response.json().catch(()=>null)
    if(!response.ok || !result || result.ok===false){
      if(!onLogin && (response.status===401 || result?.code==='password_change_required'))leave()
      throw Object.assign(new Error(result?.error||'Service indisponible'),{status:response.status})
    }
    return result
  }

  const tracked=['registrations','notifications']
  function remember(data,rev){
    revision=rev
    known=Object.fromEntries(tracked.map(key=>[key,(data[key]||[]).map(row=>row.id).filter(Boolean)]))
  }

  function showError(message){
    let error=document.getElementById('deskError')
    if(!error){
      error=document.createElement('div')
      error.id='deskError'
      error.setAttribute('role','alert')
      error.style.cssText='position:fixed;inset:0 0 auto;background:#911e25;color:white;padding:16px;text-align:center;z-index:10000'
      document.body.append(error)
    }
    error.textContent=message
  }

  async function start(render){
    try{
      const {user}=await api('/api/session')
      if(!user || user.mustChange)return leave()
      const result=await api('/api/data?scope=admin')
      if(!result.data)throw new Error('Données indisponibles')
      snapshot=result.data
      remember(snapshot,result.rev)
      sessionStorage.setItem('solidAdmin','true')
      sessionStorage.setItem('solidAdminUser',user.username)
      sessionStorage.setItem('solidAdminRole',result.role||user.role)
      render()
      document.body.removeAttribute('aria-busy')
    }catch{
      showError('Chargement impossible. Actualisez la page pour réessayer.')
    }
  }

  function save(data){
    const previous=snapshot
    const optimistic=structuredClone(data)
    snapshot=optimistic
    const outgoing=structuredClone(data)
    pending++
    queue=queue.then(async()=>{
      const result=await api('/api/data',{method:'PUT',body:JSON.stringify({data:outgoing,rev:revision,known})})
      for(const key of tracked){
        const merged=result.merged?.[key]
        if(!Array.isArray(merged))continue
        const sent=new Set((outgoing[key]||[]).map(item=>item.id))
        const current=new Set((snapshot[key]||[]).map(item=>item.id))
        const arrived=merged.filter(item=>!sent.has(item.id)&&!current.has(item.id))
        snapshot[key]=[...arrived,...(snapshot[key]||[])]
      }
      // A queued edit may predate the last response. Only acknowledge IDs it actually sent.
      remember(outgoing,result.rev)
      document.querySelector('#deskError')?.remove()
      return {ok:true}
    }).catch(()=>{
      if(snapshot===optimistic)snapshot=previous
      showError('Enregistrement impossible. Gardez cette page ouverte et réessayez.')
      return {ok:false}
    }).finally(()=>pending--)
    return queue
  }

  async function logout(){
    await queue
    try{
      await api('/api/logout',{method:'POST'})
      leave()
    }catch{showError('Déconnexion impossible. Réessayez.')}
  }

  window.addEventListener('beforeunload',event=>{
    if(pending){event.preventDefault();event.returnValue=''}
  })
  window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
  return {start,api,save,logout,read:()=>structuredClone(snapshot)}
})()
