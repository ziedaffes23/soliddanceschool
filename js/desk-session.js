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

// Delegate only explicitly supported actions. Arguments are JSON, never executable source.
function deskAction(type, [name,...args]){
  const encoded=JSON.stringify(args).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
  return 'data-desk-'+type+'="'+name+'" data-desk-args="'+encoded+'"'
}
for(const type of ['click','input','change','submit']){
  document.addEventListener(type,event=>{
    const key='data-desk-'+type
    const node=event.target.closest('['+key+']')
    if(!node)return
    if(type==='submit')event.preventDefault()
    const args=JSON.parse(node.dataset.deskArgs)
    switch(node.getAttribute(key)){
      case 'closeModal': return window.closeModal()
      case 'viewProfile': return window.viewProfile(args[0])
      case 'filterRegistrations': return window.filterRegistrations()
      case 'filterLeads': return window.filterLeads()
      case 'confirmPayment': return window.confirmPayment(event, args[0], args[1])
      case 'updatePaymentTotal': return window.updatePaymentTotal(node)
      case 'syncFacilityPaidDate': return window.syncFacilityPaidDate(args[0], node.value)
      case 'saveFacilityFiche': return window.saveFacilityFiche(event, args[0])
      case 'previewFacilityFiche': return window.previewFacilityFiche()
      case 'savePaymentEdit': return window.savePaymentEdit(event, args[0], args[1])
      case 'filterStudents': return window.filterStudents()
      case 'assignStudentClass': return window.assignStudentClass(event, args[0])
      case 'saveNewStudent': return window.saveNewStudent(event)
      case 'filterPaymentAccounts': return window.filterPaymentAccounts()
      case 'filterPayments': return window.filterPayments()
      case 'saveMethods': return window.saveMethods(event)
      case 'savePack': return window.savePack(event, args[0])
      case 'openAssignClass': return window.openAssignClass(args[0])
      case 'openAddInstallment': return window.openAddInstallment(args[0])
      case 'openInstallments': return window.openInstallments(args[0])
      case 'openFacilityFiche': return window.openFacilityFiche(args[0])
      case 'saveNotes': return window.saveNotes(args[0])
      case 'setInterest': return window.setInterest(args[0], args[1])
      case 'removeStudent': return window.removeStudent(args[0])
      case 'openCash': return window.openCash(args[0])
      case 'printFacilityFiche': return window.printFacilityFiche(args[0])
      case 'markPaymentPaid': return window.markPaymentPaid(args[0], args[1])
      case 'editPayment': return window.editPayment(args[0], args[1])
      case 'deletePayment': return window.deletePayment(args[0], args[1])
      case 'exportClassCsv': return window.exportClassCsv(args[0])
      case 'exportFilteredStudents': return window.exportFilteredStudents()
      case 'openAddStudent': return window.openAddStudent()
      case 'exportPayments': return window.exportPayments()
      case 'printPayments': return window.printPayments()
      case 'openPackForm': return window.openPackForm(args[0])
      case 'deleteRecord': return window.deleteRecord(args[0], args[1])
      case 'editClass': return window.editClass(args[0])
      case 'editAdminUser': return window.editAdminUser(args[0])
      case 'removeAdminUser': return window.removeAdminUser(args[0])
      case 'editSchoolMedia': return window.editSchoolMedia(args[0])
    }
  })
}
document.addEventListener('error',event=>{
  if(event.target.matches?.('img[data-hide-broken]'))event.target.remove()
},true)
