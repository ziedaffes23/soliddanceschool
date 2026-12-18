function setupRegistrationControl() {
  const panel = document.querySelector('[data-enrollment-control]')
  const button = panel.querySelector('button')
  const status = panel.querySelector('[role=status]')
  const tr = (fr,en) => adminLang() === 'en' ? en : fr
  let closed = solidCloud.read().siteSettings?.registrationClosed === true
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
