function setupRegistrationControl() {
  const panel = document.querySelector('[data-enrollment-control]')
  const button = panel.querySelector('button')
  const status = panel.querySelector('[role=status]')
  const tr = (fr,en) => adminLang() === 'en' ? en : fr
  let closed = solidCloud.read().siteSettings?.registrationClosed === true
  const editor = document.createElement('form')
  editor.style.cssText = 'margin-top:24px;padding-top:22px;border-top:1px solid #8885;display:grid;gap:14px;min-width:0'
  const title = document.createElement('h3')
  title.textContent = tr('Message de fermeture','Closure message')
  const help = document.createElement('p')
  help.textContent = tr('Ce texte remplace le formulaire lorsque les pré-inscriptions sont fermées. Laissez un champ vide pour utiliser le message par défaut dans cette langue.', 'This replaces the form when registration is closed. Leave a field blank to use the default message in that language.')
  editor.append(title,help)
  const saved = solidCloud.read().siteSettings?.registrationClosedMessages
  const defaults = ['Désolés, les pré-inscriptions sont fermées pour le moment. Contactez l’école pour connaître la prochaine ouverture.', 'Sorry, pre-registration is currently closed. Contact the school for the next opening date.', 'نعتذر، التسجيل الأوّلي مغلق حاليًا. تواصلوا مع المدرسة لمعرفة موعد فتح التسجيل القادم.']
  const fields = ['fr','en','ar'].map((lang,index)=>{
    const label = document.createElement('label')
    label.className = 'field'
    label.textContent = ['Français','English','العربية'][index]
    const input = document.createElement('textarea')
    input.lang = input.name = lang
    input.dir = lang === 'ar' ? 'rtl' : 'ltr'
    input.rows = 3
    input.maxLength = 500
    input.style.cssText = 'resize:vertical;width:100%;min-width:0;min-height:94px;line-height:1.5;text-transform:none'
    input.placeholder = defaults[index]
    input.value = saved?.[lang] || ''
    label.append(input)
    editor.append(label)
    return input
  })
  const save = document.createElement('button')
  save.type = 'submit'
  save.className = 'admin-btn'
  save.style.justifySelf = 'start'
  save.textContent = tr('Enregistrer le message','Save message')
  const feedback = document.createElement('p')
  feedback.setAttribute('role','status')
  editor.append(save,feedback)
  panel.append(editor)
  editor.oninput = ()=>{feedback.textContent=''}
  editor.onsubmit = async event=>{
    event.preventDefault()
    if(save.disabled || button.disabled)return
    save.disabled = button.disabled = true
    fields.forEach(field=>field.readOnly=true)
    feedback.textContent = tr('Enregistrement…','Saving…')
    try {
      const data = solidCloud.read()
      const messages = Object.fromEntries(fields.map(field=>[field.lang,field.value.trim()]))
      data.siteSettings = {...data.siteSettings,registrationClosedMessages:messages}
      if(!(await solidCloud.save(data)).ok)throw Error()
      feedback.textContent = tr('Message enregistré.','Message saved.')
    }catch{
      feedback.textContent = tr('Échec de l’enregistrement. Réessayez.','Save failed. Try again.')
    }finally{
      fields.forEach(field=>field.readOnly=false)
      save.disabled = button.disabled = false
    }
  }
  function render() {
    panel.querySelector('h2').textContent = tr('Pré-inscriptions en ligne','Online pre-registration')
    button.textContent = closed ? tr('Rouvrir les pré-inscriptions','Reopen registration') : tr('Fermer les pré-inscriptions','Close registration')
    button.classList.toggle('danger', !closed)
    status.textContent = closed ? tr('Fermées · Les familles voient un message de fermeture.','Closed · Families see a closure message.') : tr('Ouvertes · Les familles peuvent envoyer une demande.','Open · Families can submit a request.')
  }
  button.onclick = async () => {
    if (!confirm(button.textContent + ' ?')) return
    button.disabled = true
    try {
      const data = solidCloud.read()
      data.siteSettings = {...data.siteSettings,registrationClosed:!closed}
      if (!(await solidCloud.save(data)).ok) throw Error()
      closed = !closed
      render()
    } catch {
      status.textContent = tr('Échec de l’enregistrement. Actualisez la page.','Save failed. Refresh this page.')
    } finally {
      button.disabled = false
    }
  }
  render()
}
