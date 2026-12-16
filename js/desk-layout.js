// The caller supplies its existing permission check.
function mountDesk(active, allowed, role) {
  const fr = localStorage.getItem('solidAdminLang') !== 'en'
  const word = (french, english) => fr ? french : english
  const groups = [
    ['Gestion quotidienne','Daily work',[
      ['dashboard','Tableau de bord','Dashboard'],
      ['registrations','Inscriptions','Registrations'],
      ['students','Élèves et groupes','Students and groups'],
      ['payments','Paiements','Payments'],
      ['leads','Prospects intéressés','Interested leads']
    ]],
    ['Organisation des cours','Classes and staff',[
      ['classes','Cours','Classes'],
      ['schedules','Horaires','Schedules'],
      ['teachers','Professeurs','Teachers'],
      ['packs','Forfaits et tarifs','Packs and pricing']
    ]],
    ['Site public','Public website',[
      ['hero','Accueil du site','Homepage'],
      ['pages','Contenu des pages','Page content'],
      ['events','Événements','Events'],
      ['news','Actualités','News'],
      ['videos','Vidéos','Videos'],
      ['gallery','Galerie','Gallery'],
      ['partners','Partenaires','Partners']
    ]],
    ['Compte','Account',[
      ['settings','Paramètres','Settings']
    ]]
  ]
  const guide = {
    registrations:word('Examinez les demandes reçues et ouvrez une fiche pour poursuivre l’inscription.','Review incoming requests and open a profile to continue an enrolment.'),
    students:word('Retrouvez les élèves confirmés, leurs fiches et les listes par groupe.','Find confirmed students, their profiles and class lists.'),
    payments:word('Enregistrez les règlements et suivez les soldes et les échéances.','Record payments and track balances and upcoming installments.'),
    leads:word('Retrouvez les demandes marquées comme intéressées qui doivent encore être suivies.','Find interested applicants who still need follow-up.'),
    classes:word('Gérez les groupes, les niveaux et les tranches d’âge proposés.','Manage the groups, levels and age ranges you offer.'),
    schedules:word('Modifiez les horaires des cours et les créneaux affichés sur le site.','Manage class times and the schedule shown on the website.'),
    teachers:word('Modifiez les fiches des professeurs et leur ordre sur le site.','Edit teacher profiles and their order on the website.'),
    packs:word('Gérez les forfaits, leurs tarifs et les modes de paiement.','Manage packages, prices and payment methods.'),
    hero:word('Modifiez le texte, la photo ou la vidéo en haut de la page d’accueil.','Change the text, image or video at the top of the homepage.')
  }
  let title = ''
  let currentGroup = ''
  const nav = groups.map(([french,english,items],index)=>{
    const group = word(french,english)
    const visible = items.filter(([id])=>allowed(id))
    if (!visible.length) return ''
    const activeGroup = visible.some(([id])=>active===id)
    const links = visible.map(([id,f,e])=>{
      const label = word(f,e)
      if (active===id) {
        title = label
        currentGroup = group
      }
      return `<a ${active===id?'class="active" aria-current="page"':''} href="/admin${id==='dashboard'?'':'/'+id}">${label}</a>`
    }).join('')
    if (index===0 || visible.length===1) {
      return `<div class="nav-group"><span class="nav-group-label">${group}</span>${links}</div>`
    }
    return `<details class="nav-section"${activeGroup?' open':''}>
      <summary>${group}</summary>
      <div class="nav-section-links">${links}</div>
    </details>`
  }).join('')
  const sidebar = document.createElement('aside')
  sidebar.className = 'admin-sidebar ops-sidebar'
  sidebar.innerHTML = `
    <a class="ops-brand" href="/admin"><img src="/assets/solid-dance-school-logo-dark.png" alt="Solid Dance School"></a>
    <div class="ops-sidebar-meta"><span class="ops-rail-label">${role==='admin'?word('Administration','Administration'):word('Gestion','Manager')}</span></div>
    <button type="button" class="desk-menu" aria-expanded="false" aria-controls="desk-nav">${word('Menu','Menu')}</button>
    <nav class="admin-nav" id="desk-nav" aria-label="${word('Navigation de l’administration','Admin navigation')}">${nav}</nav>
    <div class="ops-sidebar-footer"><a href="/">${word('Voir le site','View site')}</a><button type="button">${word('Déconnexion','Log out')}</button></div>`
  document.querySelector('.ops-root').prepend(sidebar)
  sidebar.querySelector('.ops-sidebar-footer button').onclick = ()=>window.solidCloud.logout()
  const menu = sidebar.querySelector('.desk-menu')
  menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',sidebar.classList.toggle('menu-open')))
  sidebar.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&sidebar.classList.contains('menu-open')){
      sidebar.classList.remove('menu-open')
      menu.setAttribute('aria-expanded','false')
      menu.focus()
    }
  })
  document.documentElement.lang = fr?'fr':'en'
  document.title = title + ' · Solid Dance School'
  if (active !== 'dashboard') {
    const header = document.createElement('header')
    header.className = 'desk-heading desk-page-heading'
    header.innerHTML = '<div><p class="desk-page-category"></p><h1 class="admin-title"></h1></div>'
    header.querySelector('h1').textContent = title
    header.querySelector('p').textContent = currentGroup
    if (guide[active]) {
      const description = document.createElement('p')
      description.className = 'desk-page-guide'
      description.textContent = guide[active]
      header.firstElementChild.append(description)
    }
    document.querySelector('.ops-content').prepend(header)
  }
}
