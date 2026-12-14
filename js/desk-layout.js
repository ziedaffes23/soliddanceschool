// The caller supplies its existing permission check.
function mountDesk(active, allowed, role) {
  const fr = localStorage.getItem('solidAdminLang') !== 'en'
  const groups = [
    ['Opérations','Operations',[
      ['dashboard','Tableau de bord','Dashboard'],
      ['registrations','Inscriptions','Registrations'],
      ['students','Élèves et groupes','Students and groups'],
      ['leads','Contacts','Leads']
    ]],
    ['Finances','Finance',[
      ['payments','Paiements','Payments'],
      ['packs','Packs et tarifs','Packs and pricing']
    ]],
    ['Studio','Studio',[
      ['classes','Cours','Classes'],
      ['schedules','Horaires','Schedules'],
      ['teachers','Professeurs','Teachers']
    ]],
    ['Plus d’outils','More tools',[
      ['events','Événements','Events'],
      ['news','Actualités','News'],
      ['videos','Vidéos','Videos'],
      ['gallery','Galerie','Gallery'],
      ['hero','Accueil du site','Homepage'],
      ['pages','Contenu des pages','Page content'],
      ['settings','Paramètres','Settings']
    ]]
  ]
  let title = '', expanded = false
  const nav = groups.map(([f,e,items],index)=>{
    const links = items.filter(([id])=>allowed(id)).map(([id,french,english])=>{
      const text = fr ? french : english
      if (active === id) {
        title = text
        expanded = index === 3
      }
      return `<a ${active===id?'class="active" aria-current="page"':''} href="/admin${id==='dashboard'?'':'/'+id}">${text}</a>`
    }).join('')
    if (!links) return ''
    if (index === 3) return `<button type="button" class="nav-more-toggle" aria-controls="desk-tools" aria-expanded="${expanded}">${fr?f:e}<b aria-hidden="true">+</b></button><div id="desk-tools" class="nav-group nav-advanced">${links}</div>`
    return `<div class="nav-group"><span class="nav-group-label">${fr?f:e}</span>${links}</div>`
  }).join('')
  const sidebar = document.createElement('aside')
  sidebar.className = 'admin-sidebar ops-sidebar' + (expanded?' nav-expanded':'')
  sidebar.innerHTML = `
    <a class="ops-brand" href="/admin"><img src="/assets/solid-dance-school-logo-dark.png" alt="Solid Dance School"></a>
    <div class="ops-sidebar-meta"><span class="ops-rail-label">${role==='admin'?(fr?'Administration':'Admin account'):(fr?'Gestion':'Manager account')}</span></div>
    <button class="desk-menu" aria-expanded="false" aria-controls="desk-nav">Menu</button>
    <nav class="admin-nav" id="desk-nav">${nav}</nav>
    <div class="ops-sidebar-footer"><a href="/">${fr?'Voir le site':'View site'}</a><button>${fr?'Déconnexion':'Log out'}</button></div>`
  document.querySelector('.ops-root').prepend(sidebar)
  sidebar.querySelector('.ops-sidebar-footer button').onclick = ()=>window.solidCloud.logout()
  for (const [selector,cls] of [['.desk-menu','menu-open'],['.nav-more-toggle','nav-expanded']]) {
    sidebar.querySelector(selector)?.addEventListener('click',e=>{
      e.currentTarget.setAttribute('aria-expanded',sidebar.classList.toggle(cls))
    })
  }
  document.documentElement.lang = fr?'fr':'en'
  document.title = title + ' · Solid Dance School'
  if (active !== 'dashboard') {
    const header = document.createElement('header')
    header.className = 'desk-heading'
    header.innerHTML = '<div><p class="desk-label"></p><h1 class="admin-title"></h1></div><time></time>'
    header.querySelector('h1').textContent = title
    header.querySelector('p').textContent = sessionStorage.getItem('solidAdminUser')
    header.querySelector('time').textContent = new Date().toLocaleDateString(fr?'fr-FR':'en-GB',{dateStyle:'full'})
    document.querySelector('.ops-content').prepend(header)
  }
}
