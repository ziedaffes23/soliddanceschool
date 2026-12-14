const form=document.getElementById('loginForm')
const notice=document.getElementById('loginNotice')
const password=document.getElementById('password')
const reveal=document.getElementById('reveal')

reveal.onclick=()=>{
  const visible=password.type==='password'
  password.type=visible?'text':'password'
  reveal.textContent=visible?'Masquer':'Afficher'
  reveal.setAttribute('aria-pressed',String(visible))
}

function changePassword(){
  document.querySelector('h1').textContent='Nouveau mot de passe'
  notice.textContent=''
  form.innerHTML=`
    <label for="current">Mot de passe actuel</label>
    <input type="password" required name="currentPassword" id="current" autocomplete="current-password">
    <label for="next">Nouveau mot de passe</label>
    <input type="password" required minlength="10" name="newPassword" id="next" autocomplete="new-password">
    <small>Au moins 10 caractères, avec des lettres et des chiffres.</small>
    <label for="repeat">Confirmer le mot de passe</label>
    <input type="password" required name="repeat" id="repeat" autocomplete="new-password">
    <button type="submit" class="login-submit">Enregistrer et continuer <span>→</span></button>`
  form.elements.currentPassword.focus()
}

function enter(user){
  if(!user?.username)throw new Error('Session indisponible')
  if(user.mustChange)changePassword()
  else location.replace('/admin')
}

form.onsubmit=async event=>{
  event.preventDefault()
  const button=form.querySelector('[type=submit]')
  if(button.disabled)return
  const values=Object.fromEntries(new FormData(form))
  const changing=!!form.elements.newPassword
  notice.textContent=''
  if(changing && values.newPassword!==values.repeat){
    notice.textContent='Les mots de passe ne correspondent pas.'
    return
  }
  delete values.repeat
  if(!changing)values.username=values.username.trim()
  button.disabled=true
  try{
    const path=changing?'/api/change-password':'/api/login'
    const result=await solidCloud.api(path,{method:'POST',body:JSON.stringify(values)})
    enter(result.user)
  }catch(error){
    const messages={
      400:changing?'Vérifiez le mot de passe actuel et choisissez un nouveau mot de passe valide.':'Vérifiez les champs.',
      401:'Identifiant ou mot de passe incorrect.',
      403:'Accès refusé par le serveur. Ouvrez la page de connexion du site.',
      429:'Trop de tentatives. Réessayez dans quelques minutes.'
    }
    notice.textContent=messages[error.status]||'Le service de connexion est indisponible. Réessayez dans un instant.'
  }finally{
    button.disabled=false
  }
}
solidCloud.api('/api/session').then(result=>{
  if(result.user && !form.querySelector('[type=submit]').disabled)enter(result.user)
}).catch(()=>{})
