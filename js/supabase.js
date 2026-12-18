/* Solid Dance School server-backed persistence.
   The browser never receives the Supabase service-role key. Public pages use a
   filtered data response; authenticated admin pages use the protected API. */
(function(){
  const json=v=>JSON.stringify(v);
  function localData(){try{return JSON.parse(localStorage.getItem('solidData')||'null')}catch{return null}}
  async function api(path, options={}){
    const response=await fetch(path,{credentials:'include',headers:{'content-type':'application/json',...(options.headers||{})},...options});
    const data=await response.json().catch(()=>null);
    if(!response.ok || !data || data.ok===false)throw Object.assign(new Error(data?.error||`Request failed (${response.status})`),{code:data?.code});
    return data;
  }
  async function restore(){
    if(document.body.dataset.admin==='login')return;
    try{
      const scope=document.body.dataset.admin?'?scope=admin':'';
      const initial=window.homeContent
      delete window.homeContent
      const result=(await initial)||await api(`/api/data${scope}`,{cache:'no-store'});
      if (!result.data) throw Error('Missing school data')
      window.solidCloud.registrationMessages=result.data.siteSettings?.registrationClosedMessages
      window.dispatchEvent(new CustomEvent('registration-availability',{detail:result.data.siteSettings?.registrationClosed===true}))
      const current=localData();
      if(json(current)!==json(result.data)){
        localStorage.setItem('solidData',json(result.data));
        if(['home','contact','partners','videos','gallery'].includes(document.body.dataset.page)){
          window.dispatchEvent(new Event('school-content'))
        }else if(document.readyState!=='loading')location.reload();
      }
    }catch(err){
      window.dispatchEvent(new CustomEvent('registration-availability',{detail:null}))
      console.warn('[Solid API] restore skipped:',err.message||err)
    }
  }
  async function save(data){
    localStorage.setItem('solidData',json(data));
    try{return await api('/api/data',{method:'PUT',body:JSON.stringify({data})})}
    catch(err){console.warn('[Solid API] save skipped:',err.message||err);return {ok:false,error:err.message}}
  }
  async function savePublicRegistration(entry){
    const result=await api('/api/public-registration',{method:'POST',body:JSON.stringify({entry})})
    if(result.ok!==true)throw new Error('Registration not confirmed')
    return result
  }
  async function session(){return api('/api/session')}
  window.solidCloud={enabled:true,restore,save,savePublicRegistration,session,api};
  if(['home','contact','partners','videos','gallery'].includes(document.body.dataset.page)){
    window.addEventListener('DOMContentLoaded',restore)
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)restore()})
    window.addEventListener('pageshow',e=>{if(e.persisted)restore()})
  }else window.addEventListener('load',()=>setTimeout(restore,120));
})();
