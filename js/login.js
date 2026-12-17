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
function recoveryScreen() {
  const fragment = location.hash
  const token = fragment.startsWith('#reset=') ? fragment.slice(7) : ''
  const requestLink = fragment === '#forgot'
  if (!requestLink && !fragment.startsWith('#reset=')) return false
  history.replaceState(null, '', location.pathname)
  const title = document.querySelector('h1')
  const back = document.createElement('a')
  back.href = '/admin/login'
  back.className = 'recovery-link'
  back.textContent = '← Retour à la connexion'
  notice.after(back)
  title.textContent = requestLink ? 'Mot de passe oublié ?' : 'Nouveau mot de passe'
  form.innerHTML = requestLink ? `
    <p>Un lien valable 15 minutes sera envoyé à la boîte Gmail de l’école pour le compte admin.</p>
    <button type="submit" class="login-submit">Envoyer le lien <span>→</span></button>` : `
    <label for="next">Nouveau mot de passe</label>
    <input type="password" required minlength="10" maxlength="128" id="next" name="newPassword" autocomplete="new-password">
    <small>10 à 128 caractères avec des lettres et des chiffres.</small>
    <label for="repeat">Confirmer le mot de passe</label>
    <input type="password" required id="repeat" name="repeat" autocomplete="new-password">
    <button type="submit" class="login-submit">Enregistrer <span>→</span></button>`

  function expired() {
    title.textContent = 'Lien invalide ou expiré'
    form.innerHTML = '<a class="recovery-link" href="/admin/login?recovery#forgot">Demander un nouveau lien</a>'
  }
  if (!requestLink && !/^[\w-]{43}$/.test(token)) {
    expired()
    return true
  }
  form.onsubmit = async event => {
    event.preventDefault()
    const button = form.querySelector('button')
    if (!button || button.disabled) return
    const newPassword = form.elements.newPassword?.value
    if (!requestLink && newPassword !== form.elements.repeat.value) {
      notice.textContent = 'Les mots de passe ne correspondent pas.'
      return
    }
    button.disabled = true
    notice.textContent = ''
    try {
      const action = requestLink ? 'request' : 'confirm'
      await solidCloud.api('/api/password-reset/' + action, {
        method:'POST', body:JSON.stringify(requestLink ? {} : {token, newPassword})
      })
      form.reset()
      title.textContent = requestLink ? 'Lien envoyé' : 'Mot de passe modifié'
      form.textContent = requestLink
        ? 'Consultez la boîte Gmail de l’école et les courriers indésirables.'
        : 'Connectez-vous avec votre nouveau mot de passe.'
      form.onsubmit = null
      back.focus()
    } catch (error) {
      if (error.status === 410 || error.status === 400) return expired()
      const messages = {
        409:'Une modification est en cours. Réessayez dans un instant.',
        422:'Choisissez un mot de passe différent avec au moins 10 caractères, des lettres et des chiffres.',
        429:'Un lien a déjà été demandé. Consultez la boîte de l’école avant de réessayer.'
      }
      notice.textContent = messages[error.status] || 'Service indisponible. Réessayez plus tard.'
    } finally {
      button.disabled = false
    }
  }
  return true
}

if (!recoveryScreen()) solidCloud.api('/api/session').then(result=>{
  if(result.user && !form.querySelector('[type=submit]').disabled)enter(result.user)
}).catch(()=>{})

// Opening a recovery link in an existing login tab can be a fragment-only navigation.
window.addEventListener('hashchange', () => {
  if (location.hash.startsWith('#reset=') || location.hash === '#forgot') location.reload()
})
