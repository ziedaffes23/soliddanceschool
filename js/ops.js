/* Solid Dance School Operations Desk
   One browser-persistent canonical registration record powers every derived view. */
(() => {
  const PACK_DEFAULTS = [
    {id:'pack1', name:'Pack 1', classesPerWeek:'1 course / week', classPrice:600, insurance:20, showFee:180, description:'Assurance + one course per week + year-end show fee.', active:true},
    {id:'pack2', name:'Pack 2', classesPerWeek:'2 courses + 3rd free / week', classPrice:1100, insurance:20, showFee:180, description:'Assurance + two courses with a third free + year-end show fee.', active:true}
  ];

  const money=n=>`${Number(n||0).toLocaleString('fr-FR')} DT`;
  const esc=(s='')=>String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  const date=s=>s?new Date(s).toLocaleDateString('fr-FR'):'—';
  const isoToday=()=>new Date().toISOString().slice(0,10);
  const slug=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
  const id=prefix=>prefix+Date.now().toString().slice(-7);
  const clone=o=>JSON.parse(JSON.stringify(o));
  function rawData(){try{return window.solidCloud.read()||{}}catch{return {}}}
  function normalize(r){
    const row=Object.assign({id:id('R'),name:'',dob:'',phone:'',email:'',parentName:'',parentPhone:'',address:'',classId:'',className:'',danceStyle:'',ageGroup:'',level:'',trial:'',registrationDate:'',interestStatus:'',studentStatus:'lead',paymentMethod:'',paymentStatus:'unpaid',packId:'',notes:'',paymentPlan:{total:0,insurance:0,classPrice:0,showFee:0,payments:[]},audit:[]},r||{});
    row.paymentPlan=Object.assign({total:0,insurance:0,classPrice:0,showFee:0,payments:[]},row.paymentPlan||{}); row.paymentPlan.payments=Array.isArray(row.paymentPlan.payments)?row.paymentPlan.payments:[];
    row.audit=Array.isArray(row.audit)?row.audit:[];if(!row.registrationDate&&row.date)row.registrationDate=row.date;if(!row.className&&row.class)row.className=row.class;
    if(row.status==='Interested'&&!row.interestStatus)row.interestStatus='interested';
    if(row.status==='Not Interested'&&!row.interestStatus)row.interestStatus='not_interested';
    if(!row.interestStatus)row.interestStatus='pending';
    return row;
  }
  function data(){
    const d=rawData(); d.registrations=(d.registrations||[]).map(normalize); d.packs=Array.isArray(d.packs)&&d.packs.length?d.packs:clone(PACK_DEFAULTS); d.classes=d.classes||[]; d.paymentMethods=Array.isArray(d.paymentMethods)&&d.paymentMethods.length?d.paymentMethods:['Cash','Bank card','Cheque','Other']; d.teachers=d.teachers||[]; d.schedules=d.schedules||[]; d.notifications=Array.isArray(d.notifications)?d.notifications:[]; d.opsVersion=2;
    for(const r of d.registrations){
      restoreFiche(r)
      if(r.paymentPlan.payments.length||r.paymentPlan.facilityPlan)syncPaymentStatus(d,r)
    } return d;
  }
  let activePage
  function save(d){window.solidCloud?.save(d)}
  function record(d,r,action,detail=''){const at=new Date().toISOString(),actor=sessionStorage.getItem('solidAdminUser')||sessionStorage.getItem('solidAdminRole')||'system';r.audit.unshift({id:id('A'),at,action,detail,actor});d.notifications=d.notifications||[];d.notifications.unshift({id:id('N'),at,actor,action,detail,studentId:r.id,studentName:r.name||'Unnamed',paymentStatus:r.paymentStatus||''});d.notifications=d.notifications.slice(0,200);}
  function packFor(d,r){return d.packs.find(p=>p.id===r.packId)||null}
  function totalFor(d,r){const p=packFor(d,r); if(p){r.paymentPlan.classPrice=Number(p.classPrice)||0;r.paymentPlan.insurance=Number(p.insurance)||0;r.paymentPlan.showFee=Number(p.showFee)||0;r.paymentPlan.total=r.paymentPlan.classPrice+r.paymentPlan.insurance+r.paymentPlan.showFee} return Number(r.paymentPlan.total)||0}
  function paidFor(r){return Math.round(100*(r.paymentPlan.payments||[]).filter(p=>p.status==='paid').reduce((n,p)=>n+(Number(p.amount)||0),0))/100}
  function remainingFor(d,r){return Math.max(0,totalFor(d,r)-paidFor(r))}
  function syncPaymentStatus(d,r){const total=totalFor(d,r),paid=paidFor(r);r.paymentStatus=paid<=0?'unpaid':paid>=total&&total>0?'fully_paid':'partially_paid';if(paid>=total&&total>0)r.studentStatus='confirmed'}
  function statusLabel(v){return ({pending:'PENDING',interested:'INTERESTED',not_interested:'NOT INTERESTED',unpaid:'UNPAID',partially_paid:'PARTIALLY PAID',fully_paid:'FULLY PAID',comptant:'COMPTANT',facilite:'FACILITÉ',confirmed:'CONFIRMED'})[v]||String(v||'—').toUpperCase()}
  function status(v){return `<span class="ops-status ops-${slug(v)}">${statusLabel(v)}</span>`}
  function notify(msg){const t=document.querySelector('.toast');if(t){t.textContent=msg;translateAdminDOM(document);t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}}
  const MANAGER_ACCESS=['dashboard','registrations','leads','students','payments'];
  function adminLang(){return localStorage.getItem('solidAdminLang')==='en'?'en':'fr'}
  const ADMIN_FR={'DASHBOARD':'Tableau de bord','REGISTRATIONS':'Inscriptions','LEADS / INTERESTED':'Prospects intéressés','STUDENTS / CLASSES':'Élèves / Classes','PAYMENTS':'Paiements','PAYMENTS / FACILITÉ':'Paiements / Facilité','PACKS & PRICING':'Forfaits & tarifs','CLASSES':'Cours','SCHEDULES':'Horaires','TEACHERS':'Professeurs','EVENTS':'Événements','NEWS':'Actualités','VIDEOS':'Vidéos','GALLERY':'Galerie','HERO / HOMEPAGE':'Accueil / page d’accueil','HOMEPAGE':'Accueil','PAGE CONTENT':'Contenu des pages','SETTINGS':'Paramètres','FRONT DESK':'ACCUEIL','FINANCE':'FINANCES','STUDIO':'STUDIO','CONTENT':'CONTENU','SITE':'SITE','LIVE OPERATIONS':'Opérations en direct','SOLID / OPERATIONS':'SOLID / OPÉRATIONS','RECENT REGISTRATIONS':'Inscriptions récentes','NOTIFICATIONS & ACTIVITY':'Notifications & activité','SHARED ACCOUNT FEED':'FIL D’ACTIVITÉ PARTAGÉ','PAYMENT, REGISTRATION, STUDENT, CLASS, AND ACCOUNT ACTIVITY APPEARS HERE FOR BOTH ADMIN ACCOUNTS.':'Les paiements, inscriptions, élèves, classes et actions de compte apparaissent ici pour les deux comptes administrateur.','QUICK WORKFLOW':'Actions rapides','VIEW REGISTRATIONS':'Voir les inscriptions','VIEW PAYMENTS':'Voir les paiements','VIEW STUDENTS':'Voir les élèves','NO ACTIVITY YET. NEW REGISTRATIONS AND PAYMENT ACTIONS WILL APPEAR HERE.':'Aucune activité. Les nouvelles inscriptions et actions de paiement apparaîtront ici.','NO REGISTRATIONS YET.':'Aucune inscription pour le moment.','NAME':'Nom','REGISTERED':'Inscrit le','INTEREST':'Intérêt','PAYMENT':'Paiement','ACTION':'Action','ACTIONS':'Actions','OPEN':'Ouvrir','PROFILE':'Profil','PHONE':'Téléphone','EMAIL':'E-mail','PARENT':'Parent','ADDRESS':'Adresse','CLASS':'Classe','TEACHER':'Professeur','PACK':'Forfait','NOTES':'Notes','HISTORY':'Historique','SAVE NOTES':'Enregistrer les notes','TOTAL':'Total','PAID':'Payé','REMAINING':'Reste à payer','NEXT PAYMENT':'Prochain paiement','PENDING':'En attente','INTERESTED':'Intéressé','NOT INTERESTED':'Pas intéressé','UNPAID':'Non payé','PARTIALLY PAID':'Partiellement payé','FULLY PAID':'Payé intégralement','CONFIRMED':'Confirmé','UNASSIGNED':'Non affecté','STUDENT ASSIGNMENT':'Affectation de l’élève','ASSIGN CLASS':'Affecter une classe','CLEAR ASSIGNMENT':'Supprimer l’affectation','ADD STUDENT':'Ajouter un élève','CREATE STUDENT':'Créer un élève','SAVE STUDENT':'Enregistrer l’élève','CANCEL':'Annuler','SAVE':'Enregistrer','EDIT':'Modifier','DELETE':'Supprimer','REMOVE':'Retirer','CLOSE':'Fermer','PRINT':'Imprimer','EXPORT CSV':'Exporter CSV','PAYMENT SAVED':'Paiement enregistré','PAYMENT METHODS SAVED':'Modes de paiement enregistrés','PACK SAVED':'Forfait enregistré','ACTIVITY FEED CLEARED':'Fil d’activité effacé','NO HISTORY YET.':'Aucun historique pour le moment.','PUBLIC REGISTRATION':'Inscription publique','LEADS':'Prospects','STUDENTS':'Élèves','FACILITÉ PLANS':'Plans de facilité','ALL INCOMING RECORDS':'Toutes les demandes reçues','ACTIVE STUDENTS':'Élèves actifs','TO COLLECT':'À encaisser','PAYMENT AGREEMENTS':'Accords de paiement','COMPTANT':'Comptant','FACILITÉ':'Facilité','LEAD':'Prospect','SYSTEM':'Système','ACCOUNT':'Compte','YOU':'Vous','NEW REGISTRATION RECEIVED':'Nouvelle inscription reçue','DUPLICATE REGISTRATION PREVENTED':'Doublon d’inscription évité','REGISTRATION CREATED':'Inscription créée','PUBLIC REGISTRATION SUBMITTED':'Inscription publique envoyée','INTEREST MARKED INTERESTED':'Intérêt marqué : intéressé','INTEREST MARKED NOT INTERESTED':'Intérêt marqué : pas intéressé','COMPTANT PAYMENT CONFIRMED':'Paiement comptant confirmé','FACILITÉ PAYMENT PLAN UPDATED':'Plan de paiement facilité mis à jour','STUDENT CREATED MANUALLY':'Élève créé manuellement','EXISTING RECORD CONFIRMED':'Dossier existant confirmé','STUDENT REMOVED':'Élève retiré','STUDENT ASSIGNED TO':'Élève affecté à','NO CLASS ASSIGNED':'Aucune classe affectée','CANONICAL REGISTRATION RETAINED':'Inscription d’origine conservée','PAYMENT PLAN':'Plan de paiement','PAYMENT DATE':'Date de paiement','PAYMENT METHOD':'Mode de paiement','AMOUNT':'Montant','MONTH':'Mois','NOTE':'Note','SAVE PAYMENT':'Enregistrer le paiement','CONFIRM PAYMENT':'Confirmer le paiement','ADD PAYMENT':'Ajouter un paiement','EDIT PAYMENT':'Modifier le paiement','DELETE PAYMENT':'Supprimer le paiement','RUNTIME SETTINGS':'Paramètres d’exécution','PUBLIC IMAGE TREATMENT':'Apparence des images publiques','PHOTO APPEARANCE':'Apparence des photos','BLACK & WHITE / EDITORIAL':'Noir et blanc / éditorial','ORIGINAL COLOR':'Couleur originale','SAVE IMAGE PREFERENCE':'Enregistrer la préférence d’image','ADMIN LANGUAGE / LANGUE ADMIN':'Langue de l’administration','CHOOSE THE LANGUAGE FOR THE ADMIN NAVIGATION AND MAIN CONTROLS. YOUR PREFERENCE IS SAVED ON THIS BROWSER.':'Choisissez la langue de la navigation et des commandes principales. Votre préférence est enregistrée dans ce navigateur.','INTERFACE LANGUAGE':'Langue de l’interface','SAVE LANGUAGE / ENREGISTRER':'Enregistrer la langue','ADMIN USERS':'Utilisateurs administrateur','CREATE ACCOUNTS FOR TRUSTED STAFF. PASSWORDS ARE STORED AS ONE-WAY HASHES; THEY ARE NEVER DISPLAYED OR SAVED IN PLAIN TEXT.':'Créez des comptes pour les membres de confiance. Les mots de passe sont enregistrés sous forme de hachages et ne sont jamais affichés ni sauvegardés en clair.','ADD A USER':'Ajouter un utilisateur','EDIT USER':'Modifier l’utilisateur','USERNAME':'Nom d’utilisateur','ROLE':'Rôle','PASSWORD':'Mot de passe','TEMPORARY PASSWORD':'Mot de passe temporaire','MANAGER — REGISTRATIONS & PAYMENTS':'Manager — inscriptions et paiements','ADMIN — FULL ACCESS':'Administrateur — accès complet','ADD USER':'Ajouter l’utilisateur','UPDATE USER':'Mettre à jour l’utilisateur','CANCEL EDIT':'Annuler la modification','FULL ADMINISTRATOR':'Administrateur complet','OPERATIONS MANAGER':'Manager opérationnel','USER ADDED':'Utilisateur ajouté','USER UPDATED':'Utilisateur mis à jour','USER REMOVED':'Utilisateur supprimé','LANGUAGE SAVED: ENGLISH':'Langue enregistrée : anglais','LANGUE ENREGISTRÉE : FRANÇAIS':'Langue enregistrée : français','IMAGE MODE: ORIGINAL COLOR':'Mode image : couleur originale','IMAGE MODE: BLACK & WHITE':'Mode image : noir et blanc','SAME EMAIL OR PHONE':'Même e-mail ou téléphone','NO ADDITIONAL DETAILS':'Aucun détail supplémentaire'};
installAdminLanguage(ADMIN_FR)
function adminText(en){return adminLang()==='fr'?(ADMIN_FR[String(en).toUpperCase()]||en):en}
function translateAdminDOM(root=document){if(adminLang()!=='fr')return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;return !p||p.closest('script,style,input,textarea,select,option')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);nodes.forEach(n=>{const raw=n.nodeValue||'',trim=raw.trim(),translated=ADMIN_FR[trim.toUpperCase()];if(translated&&translated!==trim){const lead=raw.match(/^\s*/)?.[0]||'',trail=raw.match(/\s*$/)?.[0]||'';n.nodeValue=lead+translated+trail}})}
function role(){return sessionStorage.getItem('solidAdminRole')||'manager'}
  function allowed(section){return role()==='admin'||MANAGER_ACCESS.includes(section)}
  function auth(active){if(sessionStorage.getItem('solidAdmin')!=='true'){location.href='/admin/login';return false}if(active&&!allowed(active)){location.href='/admin';return false}return true}
  function shell(active){if(!auth(active))return false;const root=document.querySelector('.ops-root');mountDesk(active,allowed,role());root.insertAdjacentHTML('beforeend','<div class="toast"></div><div class="ops-modal" id="opsModal"></div>');return true}
  function panel(title,body,cls=''){return `<section class="admin-panel ops-panel ${cls}"><div class="ops-panel-head"><h2>${title}</h2></div>${body}</section>`}
  function action(label,fn,cls='admin-btn'){return `<button type="button" class="${cls}" ${deskAction("click",fn)}>${label}</button>`}
  function profile(idValue) {
    const d = data()
    const r = d.registrations.find(student => student.id === idValue)
    if (!r) return
    const name = r.name || [r.firstName, r.lastName].filter(Boolean).join(' ') || '—'
    const label = (en, fr) => adminLang() === 'fr' ? fr : en
    const hasPlan = r.paymentMethod === 'facilite' || facilityPlan(r).months > 0
    const details = [
      ['Phone', r.phone || r.parentPhone || r.fatherPhone || r.motherPhone],
      ['Email', r.email || r.fatherEmail],
      ['Parent', r.parentName || r.fatherName || r.motherName],
      ['Address', r.address || r.fatherAddress],
      ['Class', classNameFor(d, r) || adminText('Unassigned')],
      ['Teacher', d.teachers.find(t => t.id === r.teacherId)?.name || r.teacher],
      ['Pack', packFor(d, r)?.name],
    ]
    const history = r.audit.slice(0,12).filter(Boolean).map(entry =>
      `<li><time>${date(entry.at)}</time><strong>${esc(entry.action || '—')}</strong>${entry.detail ? `<span>${esc(entry.detail)}</span>` : ''}</li>`
    ).join('')
    openModal(`
      <header class="student-profile-header">
        <div>
          <p class="ops-kicker">${label('Student profile', 'Fiche élève')} · ${esc(r.id)}</p>
          <h2 id="student-profile-title" class="profile-name" tabindex="-1">${esc(name)}</h2>
        </div>
        <button type="button" class="modal-close" ${deskAction("click", ['closeModal'])} aria-label="${adminText('Close')}">×</button>
      </header>
      <div class="student-profile-body">
        <div class="profile-grid">
          <section aria-labelledby="student-details-title">
            <h3 id="student-details-title">${label('Student information', 'Informations élève')}</h3>
            <div class="profile-statuses">${status(r.studentStatus)} ${status(r.interestStatus)}</div>
            <dl class="ops-details">${details.map(([key,value]) => `<dt>${adminText(key)}</dt><dd>${esc(value || '—')}</dd>`).join('')}</dl>
            ${action('Assign class', ['openAssignClass', r.id], 'admin-btn secondary')}
          </section>
          <section aria-labelledby="student-payments-title">
            <h3 id="student-payments-title">${label('Payments', 'Paiements')}</h3>
            ${paymentSummary(d, r)}
            <div class="profile-payment-actions">
              ${action(label('Record a payment', 'Enregistrer un paiement'), ['openAddInstallment', r.id], 'admin-btn ops-positive')}
              ${action(hasPlan ? label('Open payment plan', 'Voir l’échéancier') : label('Set payment plan', 'Créer un échéancier'),
                hasPlan ? ['openInstallments', r.id] : ['openFacilityFiche', r.id], 'admin-btn secondary')}
            </div>
          </section>
        </div>
        <section class="student-profile-notes">
          <label for="profileNotes">${adminText('Notes')}</label>
          <textarea id="profileNotes" class="ops-notes">${esc(r.notes || '')}</textarea>
          ${action('Save notes', ['saveNotes', r.id], 'admin-btn secondary')}
        </section>
        <section class="student-profile-history">
          <h3>${adminText('History')}</h3>
          ${history ? `<ul>${history}</ul>` : '<p>No history yet.</p>'}
        </section>
      </div>`, 'profile')
  }
  function paymentSummary(d, r) {
    const paid = paidFor(r)
    const total = totalFor(d, r)
    const remaining = remainingFor(d, r)
    const progress = total > 0 ? Math.min(100, Math.round(paid / total * 100)) : 0
    const plan = facilityPlan(r)
    const installments = plan.months > 0
      ? facilityRows(plan).filter(row => row.amount > row.paidAmount).map(row => row.dueDate)
      : r.paymentPlan.payments.filter(entry => entry?.status === 'pending' && Number(entry.amount) > 0)
        .map(entry => entry.dueDate || entry.date)
    const next = remaining > 0 ? installments.filter(value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)).sort()[0] : ''
    return `<div class="pay-summary">
      <div><small>Total</small><strong>${total > 0 ? money(total) : '—'}</strong></div>
      <div><small>Paid</small><strong>${money(paid)}</strong></div>
      <div><small>Remaining</small><strong>${total > 0 ? money(remaining) : '—'}</strong></div>
      <div><small>Next payment</small><strong>${next ? date(next) : '—'}</strong></div>
      <div class="progress" aria-hidden="true"><span style="width:${progress}%"></span></div>
      <p>${status(r.paymentStatus)} ${total > 0 ? `<span>${progress} %</span>` : ''}</p>
    </div>`
  }
  let modalOpener
  function openModal(html, cls = '') {
    const modal = document.querySelector('#opsModal')
    if (!modal) return
    if (!modal.classList.contains('open')) modalOpener = document.activeElement
    modal.className = `ops-modal open ${cls}`
    modal.innerHTML = `<div class="ops-modal-card" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`
    const card = modal.firstElementChild
    const heading = card.querySelector('#student-profile-title')
    if (heading) card.setAttribute('aria-labelledby', heading.id)
    else card.setAttribute('aria-label', card.querySelector('.ops-modal-head .ops-kicker')?.textContent || adminText('Profile'))
    translateAdminDOM(modal)
    modal.scrollTop = 0
    ;(heading || card.querySelector('.modal-close') || card).focus({preventScroll:true})
    modal.onkeydown = event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeModal()
      }
      if (event.key !== 'Tab') return
      const controls = [...card.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled)')]
        .filter(element => element.getClientRects().length)
      const first = controls[0], last = controls.at(-1)
      if (!first) {
        event.preventDefault()
      } else if (event.shiftKey && (document.activeElement === first || !controls.includes(document.activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
  }
  function closeModal() {
    const modal = document.querySelector('#opsModal')
    if (!modal) return
    modal.className = 'ops-modal'
    modal.replaceChildren()
    if (modalOpener?.isConnected) modalOpener.focus({preventScroll:true})
    modalOpener = null
  }
  window.closeModal=closeModal;window.openModal=openModal;window.viewProfile=profile;
  window.saveNotes=function(idValue){const d=data(),r=d.registrations.find(x=>x.id===idValue);if(!r)return;r.notes=document.querySelector('#profileNotes').value;record(d,r,'Notes updated');save(d);closeModal();notify('Notes saved');};
  function registrationRows(list,view='all'){return list.map(r=>`<tr><td><button class="link-button" ${deskAction("click", ['viewProfile', r.id])}>${esc(r.name||'Unnamed')}</button><small>${esc(r.id)}</small></td><td>${esc(r.phone||'—')}</td><td>${esc(classNameFor(rawData(),r)||'—')}</td><td>${esc(r.level||'—')}</td><td>${date(r.registrationDate)}</td><td>${status(r.interestStatus)}</td><td>${status(r.paymentStatus)}</td><td class="ops-actions">${view!=='not_interested'?action('✓ INTERESTED',['setInterest', r.id, 'interested'],'admin-btn ops-positive'):''}${action('✕ NOT INTERESTED',['setInterest', r.id, 'not_interested'],'admin-btn secondary')}${action('PROFILE',['viewProfile', r.id],'admin-btn secondary')}${action('REMOVE',['removeStudent', r.id],'admin-btn secondary')}</td></tr>`).join('')||'<tr><td colspan="8"><div class="notice">No records match this view.</div></td></tr>'}
  window.setInterest=function(idValue,next){const d=data(),r=d.registrations.find(x=>x.id===idValue);if(!r)return;r.interestStatus=next;record(d,r,next==='interested'?'Interest marked INTERESTED':'Interest marked NOT INTERESTED');save(d);renderPage('registrations')};
  function registrationPage(){const d=data();return `<div class="ops-toolbar ops-filters"><input id="regSearch" class="ops-search" placeholder="Search name, phone, email, ID, class" ${deskAction("input", ['filterRegistrations'])}><select id="regFilter" ${deskAction("change", ['filterRegistrations'])}><option value="all">All interest</option><option value="pending">Pending</option><option value="interested">Interested</option><option value="not_interested">Not Interested</option></select><select id="regPayment" ${deskAction("change", ['filterRegistrations'])}><option value="all">All payment status</option><option value="unpaid">Unpaid</option><option value="partially_paid">Partially paid</option><option value="fully_paid">Fully paid</option></select><select id="regClass" ${deskAction("change", ['filterRegistrations'])}><option value="all">All classes</option>${data().classes.map(c=>`<option value="${esc(c.id)}">${esc(classLabel(c))}</option>`).join('')}</select><select id="regPack" ${deskAction("change", ['filterRegistrations'])}><option value="all">All packs</option>${data().packs.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select><input id="regMonth" type="month" ${deskAction("change", ['filterRegistrations'])}></div>${panel('Registration pipeline',`<div class="table-wrap"><table class="data-table ops-table"><thead><tr><th>Name / ID</th><th>Phone</th><th>Class</th><th>Level</th><th>Registered</th><th>Interest</th><th>Payment</th><th>Actions</th></tr></thead><tbody id="registrationRows">${registrationRows(d.registrations)}</tbody></table></div>`)}<div class="ops-footnote">Records are never deleted by status changes. Every transition remains attached to the original registration ID.</div>`}
  window.filterRegistrations=function(){const d=data(),q=(document.querySelector('#regSearch')?.value||'').toLowerCase(),f=document.querySelector('#regFilter')?.value||'all',pay=document.querySelector('#regPayment')?.value||'all',cls=document.querySelector('#regClass')?.value||'all',pack=document.querySelector('#regPack')?.value||'all',month=document.querySelector('#regMonth')?.value||'';const rows=d.registrations.filter(r=>(f==='all'||r.interestStatus===f)&&(pay==='all'||r.paymentStatus===pay)&&(cls==='all'||classKey(r)===cls)&&(pack==='all'||r.packId===pack)&&(!month||String(r.registrationDate||'').startsWith(month))&&[r.name,r.phone,r.email,r.id,r.className].some(v=>String(v||'').toLowerCase().includes(q)));document.querySelector('#registrationRows').innerHTML=registrationRows(rows,f)};
  function leadsPage(){const d=data(),rows=d.registrations.filter(r=>r.interestStatus==='interested');return panel('Interested leads',`<div class="ops-toolbar"><input class="ops-search" placeholder="Search interested leads" ${deskAction("input", ['filterLeads'])}></div><div class="table-wrap"><table class="data-table ops-table"><thead><tr><th>Name</th><th>Phone</th><th>Class</th><th>Level</th><th>Registration date</th><th>Interest</th><th>Payment</th><th>Action</th></tr></thead><tbody id="leadRows">${leadRows(rows)}</tbody></table></div>`)}
  function leadRows(rows){return rows.map(r=>`<tr><td><button class="link-button" ${deskAction("click", ['viewProfile', r.id])}>${esc(r.name)}</button></td><td>${esc(r.phone||'—')}</td><td>${esc(classNameFor(rawData(),r)||'—')}</td><td>${esc(r.level||'—')}</td><td>${date(r.registrationDate)}</td><td>${status(r.interestStatus)}</td><td>${status(r.paymentMethod||'unpaid')} ${status(r.paymentStatus)}</td><td class="ops-actions">${action('COMPTANT',['openCash', r.id],'admin-btn ops-positive')}${action('FACILITÉ',['openInstallments', r.id],'admin-btn')}${action('PROFILE',['viewProfile', r.id],'admin-btn secondary')}</td></tr>`).join('')||'<tr><td colspan="8"><div class="notice">No interested leads yet.</div></td></tr>'}
  window.filterLeads=function(){const q=(document.querySelector('.ops-search')?.value||'').toLowerCase();const d=data();document.querySelector('#leadRows').innerHTML=leadRows(d.registrations.filter(r=>r.interestStatus==='interested'&&[r.name,r.phone,r.email,r.className].some(v=>String(v||'').toLowerCase().includes(q))))};
  function paymentForm(r,kind){const d=data(),p=packFor(d,r),methodOptions=d.paymentMethods.map(m=>`<option>${esc(m)}</option>`).join(''),packOptions=d.packs.filter(x=>x.active!==false).map(x=>`<option value="${esc(x.id)}" data-total="${(Number(x.classPrice)||0)+(Number(x.insurance)||0)+(Number(x.showFee)||0)}" ${x.id===r.packId?'selected':''}>${esc(x.name)} · ${money((Number(x.classPrice)||0)+(Number(x.insurance)||0)+(Number(x.showFee)||0))}</option>`).join('');return `<div class="ops-modal-head"><span class="ops-kicker">${kind==='cash'?'COMPTANT':'FACILITÉ'} / ${esc(r.name)}</span><button class="modal-close" ${deskAction("click", ['closeModal'])}>×</button></div><p class="modal-context">${esc(classNameFor(rawData(),r)||'No class')} · ${esc(p?.name||'Select a pack')} · Calculated total: <strong id="paymentTotal">${money(totalFor(d,r))}</strong></p><form ${deskAction("submit", ['confirmPayment', r.id, kind])} class="form-grid ops-form"><div class="field full"><label>Pack / pricing</label><select name="packId" ${deskAction("change", ['updatePaymentTotal'])} required><option value="">Select pack</option>${packOptions}</select></div><div class="field"><label>Amount ${kind==='cash'?'paid':'/ installment'}</label><input name="amount" type="number" min="0" step="0.01" value="${kind==='cash'&&p?remainingFor(d,r):''}" required></div><div class="field"><label>Date of payment</label><input name="date" type="date" value="${isoToday()}" required></div><div class="field"><label>Payment method</label><select name="method">${methodOptions}</select></div>${kind==='installment'?'<div class="field"><label>Payment status</label><select name="status"><option value="paid" selected>Paid now</option><option value="pending">Pending / due later</option></select></div>':''}<div class="field full"><label>Note</label><textarea name="note" placeholder="Payment note"></textarea></div><div class="field full ops-modal-actions">${action('Confirm payment',['confirmPayment', r.id, kind],'admin-btn ops-positive')}${action('Cancel',['closeModal'],'admin-btn secondary')}</div></form>`}
  window.updatePaymentTotal=function(el){const opt=el.options[el.selectedIndex],out=document.querySelector('#paymentTotal');if(out)out.textContent=money(Number(opt?.dataset.total)||0)};
  window.openCash=function(idValue){const d=data(),r=d.registrations.find(x=>x.id===idValue);if(r)openModal(paymentForm(r,'cash'),'payment-modal')};
  function facilityPlan(r){return Object.assign({months:0,paymentDay:'',startDate:'',monthlyAmount:0,total:0,packId:r.packId||'',note:'',agreedAt:'',rows:[],payments:r.paymentPlan?.payments||[]},r.paymentPlan?.facilityPlan||{})}
  function facilityRows(plan) {
    const count = Math.min(12, Math.max(0, Math.trunc(plan.months) || 0))
    const fixed = Math.round((plan.monthlyAmount || plan.rows?.[0]?.amount || 0)*100)
    const total = Math.round(plan.total*100) || count*fixed
    const rows = Array.from({length:count}, (_,i)=>{
      const old = plan.rows?.[i] || {}
      const amount = i===count-1 ? Math.max(0,total-fixed*i) : fixed
      const row = {month:i+1,label:old.label||'Mois '+(i+1),dueDate:old.dueDate||'',amount:amount/100,
        note:old.note||'',paidDate:'',paidAmount:0,status:'unpaid'}
      const dt = new Date(plan.startDate+'T12:00:00Z')
      if(Number.isFinite(dt.getTime())){
        dt.setUTCMonth(dt.getUTCMonth()+i,1)
        const last = new Date(Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()+1,0)).getUTCDate()
        dt.setUTCDate(Math.min(last,Number(plan.paymentDay)||1))
        row.dueDate = dt.toISOString().slice(0,10)
        row.label = dt.toLocaleDateString('fr-FR',{month:'long',year:'numeric',timeZone:'UTC'})
      }
      return row
    })
    const payments = (plan.payments||[]).filter(p=>p.status==='paid')
      .sort((a,b)=>Number(!!b.ficheMonth)-Number(!!a.ficheMonth)||String(a.date).localeCompare(String(b.date)))
    for(const p of payments){
      let cents = Math.round(p.amount*100)
      const target = rows[p.ficheMonth-1]
      for(const row of target ? [target,...rows.filter(r=>r!==target)] : rows){
        if(!(cents>0)) break
        const credit = Math.min(cents,Math.round((row.amount-row.paidAmount)*100))
        if(credit<=0) continue
        cents-=credit
        row.paidAmount=(Math.round(row.paidAmount*100)+credit)/100
        row.paidDate=p.paidAt||p.date||''
        row.status=row.paidAmount===row.amount?'paid':'partially_paid'
        if(!p.ficheMonth) row.external=true
      }
    }
    return rows
  }
  function fichePayment(row){
    return {id:id('P'),ficheMonth:row.month,amount:row.amount,date:row.paidDate||isoToday(),
      status:'paid',method:'Facilité',kind:'installment',note:row.note||''}
  }
  function restoreFiche(r){
    const plan=r.paymentPlan.facilityPlan
    if(!plan||plan.ledgerVersion) return
    if(!r.paymentPlan.payments.length){
      for(const [i,row] of (plan.rows||[]).entries()){
        if(row.status==='paid' && row.amount>0) r.paymentPlan.payments.push(fichePayment({...row,month:i+1}))
      }
    }
    plan.ledgerVersion=1
  }
  function facilityStatus(row){return row.status}
  function ficheTable(plan,editable=false){const rows=facilityRows(plan);return rows.length?`<div class="fiche-table-note">Les versements sont répartis par échéance.</div><table class="fiche-table ${editable?'fiche-table-editable':''}" ${editable?'id="facilityFicheTable"':''}><thead><tr><th>Mois</th><th>Montant mensuel</th><th>Montant payé</th><th>Date d’échéance</th><th>État du paiement</th><th>Date de paiement</th><th>Note</th></tr></thead><tbody>${rows.map((row,i)=>{const state=facilityStatus(row);return `<tr><td>${esc(row.label||`Mois ${i+1}`)}</td><td>${money(row.amount)}</td><td>${row.paidAmount?money(row.paidAmount):'—'}</td><td>${esc(row.dueDate||'')}</td><td>${editable?`<select data-facility-status="${i}" ${deskAction("change", ['syncFacilityPaidDate', i])}><option value="unpaid" ${state==='unpaid'?'selected':''}>Impayé</option>${state==="partially_paid"?'<option value="partially_paid" selected>Partiel</option>':""}<option value="paid" ${state==='paid'?'selected':''}>Payé</option></select>`:`<span class="fiche-status ${state}">${state==='paid'?'Payé':state==='partially_paid'?'Partiel':'Impayé'}</span>`}</td><td>${editable?`<input data-facility-paid-date="${i}" type="date" value="${esc(row.paidDate||'')}">`:esc(row.paidDate||'')}</td><td>${editable?`<input data-facility-note="${i}" type="text" value="${esc(row.note||'')}" placeholder="Note for this month">`:esc(row.note||'')}</td></tr>`}).join('')}</tbody></table>`:'<div class="notice">Save the facility plan to generate the monthly table.</div>'}
  window.syncFacilityPaidDate=function(index,state){const el=document.querySelector(`[data-facility-paid-date="${index}"]`);if(!el)return;if(state==='paid'&&!el.value)el.value=isoToday();if(state!=='paid')el.value=''};
  window.openFacilityFiche=function(idValue){const d=data(),r=d.registrations.find(x=>x.id===idValue);if(!r)return;const plan=facilityPlan(r),packOptions=d.packs.filter(x=>x.active!==false).map(p=>{const total=(Number(p.classPrice)||0)+(Number(p.insurance)||0)+(Number(p.showFee)||0);return `<option value="${esc(p.id)}" data-total="${total}" ${p.id===(plan.packId||r.packId)?'selected':''}>${esc(p.name)} · ${money(total)} / year</option>`}).join('');openModal(`<div class="ops-modal-head"><span class="ops-kicker">FICHE DE PAIEMENT / FACILITÉ</span><button class="modal-close" ${deskAction("click", ['closeModal'])}>×</button></div><div class="fiche-preview-head"><strong>2026–2027</strong><span>${esc(r.name||'Parent / student')}</span></div><p class="modal-context">Choose the pack and agreement length. The total is divided automatically into equal monthly payments.</p><form id="facilityFicheForm" data-registration-id="${r.id}" ${deskAction("submit", ['saveFacilityFiche', r.id])} class="form-grid ops-form"><div class="field full"><label>Pack / annual price</label><select name="packId" ${deskAction("change", ['previewFacilityFiche'])} required><option value="">Select pack</option>${packOptions}</select></div><div class="field"><label>Number of months</label><input name="months" type="number" min="1" max="12" value="${plan.months||''}" ${deskAction("input", ['previewFacilityFiche'])} required></div><div class="field"><label>Payment day of month</label><input name="paymentDay" type="number" min="1" max="31" value="${plan.paymentDay||''}" placeholder="Example: 25" ${deskAction("input", ['previewFacilityFiche'])} required></div><div class="field"><label>First payment date</label><input name="startDate" type="date" value="${esc(plan.startDate||'')}" ${deskAction("input", ['previewFacilityFiche'])} required></div><div class="field"><label>Annual total</label><output id="facilityTotal">${money(plan.total||0)}</output></div><div class="field"><label>Automatic monthly amount</label><output id="facilityMonthly">${money(plan.monthlyAmount||0)}</output></div><div class="field full"><label>Parent discussion / note</label><textarea name="note" placeholder="Agreed with parent, exceptions, reminders...">${esc(plan.note||'')}</textarea></div><div class="field full ops-modal-actions">${action('Save fiche',['saveFacilityFiche', r.id],'admin-btn ops-positive')}${action('Print fiche',['printFacilityFiche', r.id],'admin-btn')}${action('Cancel',['closeModal'],'admin-btn secondary')}</div></form><div class="fiche-print-area"><div class="fiche-print-title"><span>● SOLID +</span><h2>fiche de paiement</h2><strong>${esc(r.name||'')}</strong></div>${ficheTable(plan,true)}</div>`,'fiche-modal');previewFacilityFiche()}
  window.previewFacilityFiche=function(){const form=document.querySelector('#facilityFicheForm');if(!form)return;const d=data(),pack=d.packs.find(p=>p.id===form.elements.packId.value),total=pack?(Number(pack.classPrice)||0)+(Number(pack.insurance)||0)+(Number(pack.showFee)||0):0,months=Math.max(1,Math.min(12,Number(form.elements.months.value)||1)),day=Math.max(1,Math.min(31,Number(form.elements.paymentDay.value)||1)),monthly=months?Math.round((total/months)*100)/100:0;const totalEl=document.querySelector('#facilityTotal'),monthlyEl=document.querySelector('#facilityMonthly');if(totalEl)totalEl.textContent=money(total);if(monthlyEl)monthlyEl.textContent=money(monthly);const existing=facilityPlan(d.registrations.find(x=>x.id===form.dataset.registrationId)||{}),plan={months,paymentDay:day,startDate:form.elements.startDate.value,monthlyAmount:monthly,total,payments:existing.payments,rows:facilityRows({months,paymentDay:day,startDate:form.elements.startDate.value,monthlyAmount:monthly,total,rows:existing.rows||[],payments:existing.payments||[]})};const area=document.querySelector('.fiche-print-area');if(area){const title=area.querySelector('.fiche-print-title')?.outerHTML||'';area.innerHTML=title+ficheTable(plan,true)}}
  window.saveFacilityFiche=function(ev,idValue){
    ev.preventDefault()
    const form=ev.target.closest('form')
    if(!form.reportValidity())return
    const fd=new FormData(form),d=data(),r=d.registrations.find(x=>x.id===idValue)
    if(!r)return
    const pack=d.packs.find(p=>p.id===fd.get('packId'))
    if(!pack)return
    r.packId=pack.id
    const total=totalFor(d,r),months=Number(fd.get('months'))
    const plan={ledgerVersion:1,months,total,packId:pack.id,monthlyAmount:Math.round(total*100/months)/100,
      paymentDay:Number(fd.get('paymentDay')),startDate:fd.get('startDate'),note:fd.get('note'),agreedAt:new Date().toISOString()}
    const payments=r.paymentPlan.payments
    const rows=facilityRows({...plan,payments})
    for(const [i,row] of rows.entries()){
      const field=name=>document.querySelector('[data-facility-'+name+'="'+i+'"]')
      row.note=field('note').value
      const state=field('status').value
      const date=field('paid-date').value||isoToday()
      const index=payments.findIndex(p=>p.ficheMonth===row.month&&p.status==='paid')
      if(state==='paid' && row.status!=='paid'){
        payments.push(fichePayment({...row,amount:Math.round((row.amount-row.paidAmount)*100)/100,paidDate:date}))
      }else if(state==='unpaid' && row.status==='paid'){
        if(row.external||index<0){alert('Modifiez le versement dans la liste des paiements.');return}
        payments.splice(index,1)
      }else if(index>=0 && !row.external){
        payments[index].date=date
        payments[index].note=row.note
      }
    }
    plan.rows=facilityRows({...plan,rows,payments})
    r.paymentMethod='facilite'
    r.paymentPlan.facilityPlan=plan
    syncPaymentStatus(d,r)
    if(paidFor(r)>0)r.studentStatus='confirmed'
    record(d,r,'Fiche de paiement enregistrée',pack.name+' · '+months+' mois')
    save(d)
    openInstallments(idValue)
    notify('Fiche de paiement enregistrée')
  }
  window.printFacilityFiche=function(idValue){const d=data(),r=d.registrations.find(x=>x.id===idValue);if(!r)return;const plan=facilityPlan(r),w=window.open('', '_blank');if(!w)return;w.document.write(`<html><head><title>Fiche de paiement - ${esc(r.name||'')}</title><style>body{font-family:Arial,sans-serif;color:#111;padding:28px}h1{font-size:30px;margin:8px 0}header{display:flex;justify-content:space-between;align-items:end;border-bottom:2px solid #111;padding-bottom:14px}header strong{border:1px solid #111;padding:12px 28px}small{color:#555}.meta{display:flex;gap:28px;margin:24px 0;font-size:14px}.meta b{display:block;font-size:11px;text-transform:uppercase;margin-bottom:5px}table{width:100%;border-collapse:collapse;margin-top:20px}th{background:#333;color:#fff;text-align:left}th,td{border:1px solid #777;padding:12px}footer{margin-top:22px;border-top:1px solid #999;padding-top:12px;font-size:12px}@media print{body{padding:8px}}</style></head><body><header><div><small>SOLID DANCE SCHOOL</small><h1>fiche de paiement</h1></div><strong>${esc(r.name||'Nom / prénom')}</strong></header><div class="meta"><div><b>Année</b>2026–2027</div><div><b>Total annuel</b>${money(plan.total||0)}</div><div><b>Mois</b>${plan.months||'—'}</div><div><b>Jour de paiement</b>${plan.paymentDay||'—'}</div><div><b>Montant mensuel</b>${money(plan.monthlyAmount)}</div></div>${ficheTable(plan)}<footer><b>Note / accord avec le parent:</b><br>${esc(plan.note||'')}<br><br>Signature parent: ____________________ &nbsp;&nbsp; Signature école: ____________________</footer></body></html>`);w.document.close();setTimeout(()=>{try{w.focus();w.print()}catch(e){}},250)}
  window.openInstallments=function(idValue){if(activePage)renderPage(activePage);const d=data(),r=d.registrations.find(x=>x.id===idValue);if(!r)return;openModal(`<div class="ops-modal-head"><span class="ops-kicker">FACILITÉ / ${esc(r.name)}</span><button class="modal-close" ${deskAction("click", ['closeModal'])}>×</button></div>${paymentSummary(d,r)}<div class="installment-list">${(r.paymentPlan.payments||[]).map((p,i)=>`<div class="installment-row"><div><strong>${money(p.amount)}</strong><span>${date(p.date)} · ${esc(p.method||'—')}</span></div>${status(p.status)}<span>${esc(p.note||'')}</span><div class="ops-actions">${p.status!=='paid'?action('MARK PAID',['markPaymentPaid', r.id, i],'admin-btn ops-positive'):''}${action('EDIT',['editPayment', r.id, i],'admin-btn secondary')}${action('DELETE',['deletePayment', r.id, i],'admin-btn secondary')}</div></div>`).join('')||'<p class="notice">No installments recorded yet.</p>'}</div>${facilityPlan(r).months?`<div class="payment-schedule-web"><div class="ops-kicker">MONTHLY SCHEDULE</div>${ficheTable(facilityPlan(r))}</div>`:''}${action('FICHE DE PAIEMENT',['openFacilityFiche', r.id],'admin-btn ops-positive')}${action('ADD PAYMENT',['openAddInstallment', r.id],'admin-btn')}${action('Close',['closeModal'],'admin-btn secondary')}`,'payment-modal')};
  window.openAddInstallment=function(idValue){const d=data(),r=d.registrations.find(x=>x.id===idValue);if(r)openModal(paymentForm(r,'installment'),'payment-modal')};
  window.confirmPayment=function(ev,idValue,kind){ev.preventDefault();const form=ev.target.closest('form'),fd=new FormData(form),d=data(),r=d.registrations.find(x=>x.id===idValue);if(!r)return;if(fd.get('packId'))r.packId=fd.get('packId');totalFor(d,r);const amount=Number(fd.get('amount'))||0;if(kind==='cash'&&amount<remainingFor(d,r)){alert(`Le paiement comptant doit couvrir le solde de ${money(remainingFor(d,r))}.`);return}r.paymentMethod=kind==='cash'?'comptant':'facilite';const paymentStatus=kind==='cash'||fd.get('status')==='paid'?'paid':'pending';if(kind==='cash')r.paymentPlan.payments.push({id:id('P'),amount,date:fd.get('date'),method:fd.get('method'),status:'paid',note:fd.get('note')||'',kind:'comptant'});else r.paymentPlan.payments.push({id:id('P'),amount:Number(fd.get('amount'))||0,date:fd.get('date'),method:fd.get('method'),status:paymentStatus,note:fd.get('note')||'',kind:'installment'});syncPaymentStatus(d,r);if(paymentStatus==='paid' || r.paymentStatus==='fully_paid')r.studentStatus='confirmed';record(d,r,paymentStatus==='paid'?'Payment marked paid':'Facilité payment scheduled',`${money(Number(fd.get('amount'))||0)} · ${fd.get('method')||''}`);save(d);closeModal();renderPage(activePage);profile(idValue);notify(paymentStatus==='paid'?'Payment recorded as paid':'Payment saved as pending')};
  window.markPaymentPaid=function(idValue,index){const d=data(),r=d.registrations.find(x=>x.id===idValue),p=r?.paymentPlan.payments[index];if(!p)return;p.status='paid';p.paidAt=isoToday();syncPaymentStatus(d,r);record(d,r,'Payment marked paid',money(p.amount));save(d);openInstallments(idValue)};
  window.deletePayment=function(idValue,index){const d=data(),r=d.registrations.find(x=>x.id===idValue);if(!r)return;const removed=clone(r.paymentPlan.payments[index]);r.paymentPlan.payments.splice(index,1);syncPaymentStatus(d,r);record(d,r,'Payment deleted',`${money(removed.amount)} · ${removed.date||''} · ${removed.method||''}`);save(d);openInstallments(idValue)};
  window.editPayment=function(idValue,index){const d=data(),r=d.registrations.find(x=>x.id===idValue),p=r?.paymentPlan.payments[index];if(!p)return;openModal(`<div class="ops-modal-head"><span class="ops-kicker">EDIT PAYMENT</span><button class="modal-close" ${deskAction("click", ['closeModal'])}>×</button></div><form ${deskAction("submit", ['savePaymentEdit', idValue, index])} class="form-grid ops-form"><div class="field"><label>Amount</label><input name="amount" type="number" step="0.01" value="${p.amount}" required></div><div class="field"><label>Date</label><input name="date" type="date" value="${p.date||''}" required></div><div class="field"><label>Method</label><input name="method" value="${esc(p.method||'')}"></div><div class="field"><label>Status</label><select name="status"><option value="paid" ${p.status==='paid'?'selected':''}>Paid</option><option value="pending" ${p.status!=='paid'?'selected':''}>Pending</option></select></div><div class="field full"><label>Note</label><textarea name="note">${esc(p.note||'')}</textarea></div><div class="field full">${action('Save payment',['savePaymentEdit', idValue, index],'admin-btn ops-positive')}</div></form>`,'payment-modal')};
  window.savePaymentEdit=function(ev,idValue,index){ev.preventDefault();const fd=new FormData(ev.target.closest('form')),d=data(),r=d.registrations.find(x=>x.id===idValue),p=r?.paymentPlan.payments[index];if(!p)return;const before=clone(p);['amount','date','method','status','note'].forEach(k=>{p[k]=k==='amount'?Number(fd.get(k))||0:fd.get(k)});syncPaymentStatus(d,r);record(d,r,'Payment edited',`${money(before.amount)} → ${money(p.amount)} · ${before.status} → ${p.status}`);save(d);openInstallments(idValue)};
  function classLabel(c){
    const level=adminText(c.level||'')
    return [c.name,adminText(c.age||''),level,c.schedule,c.teacher].filter(v=>v&&!String(v).startsWith('[')).join(' · ')
  }
  function classKey(row,d=rawData()){
    const classes=d.classes||[]
    if(row.classId)return classes.find(c=>c.id===row.classId)?.id||''
    const matches=classes.filter(c=>c.name===row.className&&(!row.ageGroup||c.age===row.ageGroup))
    return matches.length===1?matches[0].id:''
  }
  function classNameFor(d,row){
    const key=classKey(row,d)
    const course=(d.classes||[]).find(c=>c.id===key)
    return course?classLabel(course):''
  }
  function studentRows(rows){const d=rawData();return rows.map(r=>`<tr><td><button class="link-button" ${deskAction("click", ['viewProfile', r.id])}>${esc(r.name||'Unnamed')}</button><small>${esc(r.id)}</small></td><td>${esc(classNameFor(d,r)||'Unassigned')}</td><td>${date(r.registrationDate)}</td><td>${status(r.paymentStatus)}</td><td>${esc(r.phone||'—')}</td><td class="ops-actions">${action('RECORD PAYMENT',['openAddInstallment', r.id],'admin-btn ops-positive')}${action('ASSIGN CLASS',['openAssignClass', r.id],'admin-btn')}${action('PROFILE',['viewProfile', r.id],'admin-btn secondary')}</td></tr>`).join('')||'<tr><td colspan="6"><div class="notice">No students match this view.</div></td></tr>'}
  function classListTable(d,rows,classId){return rows.map(r=>`<tr><td><button class="link-button" ${deskAction("click", ['viewProfile', r.id])}>${esc(r.name||'Unnamed')}</button><small>${esc(r.id)}</small></td><td>${date(r.registrationDate)}</td><td>${status(r.paymentStatus)}</td><td>${esc(r.phone||'—')}</td><td>${action('ASSIGN CLASS',['openAssignClass', r.id],'admin-btn secondary')}</td></tr>`).join('')||'<tr><td colspan="5"><div class="notice">No students assigned to this class.</div></td></tr>'}
  function classListPanels(d,students){
    const classes=d.classes||[], panels=classes.map(c=>{const rows=students.filter(r=>classKey(r,d)===c.id);return `<section class="class-list" data-class-panel data-class-id="${esc(c.id)}" data-class-name="${esc(classLabel(c))}"><div><span class="ops-kicker">CLASS</span><h3>${esc(classLabel(c))}</h3><p>${esc(c.teacher||'Teacher')} · ${esc(c.schedule||'Schedule')}</p>${action('EXPORT CLASS CSV',['exportClassCsv', c.id],'admin-btn ops-positive')}</div><div class="table-wrap"><table class="data-table"><thead><tr><th>Name / ID</th><th>Registration date</th><th>Payment</th><th>Phone</th><th>Action</th></tr></thead><tbody data-class-rows>${classListTable(d,rows,c.id)}</tbody></table></div></section>`}).join('');
    const unassigned=students.filter(r=>!classKey(r,d));
    return `${panels}${unassigned.length?`<section class="class-list" data-class-panel data-class-id="__unassigned__" data-class-name="Unassigned"><div><span class="ops-kicker">CLASS</span><h3>Unassigned</h3><p>Assign these students to a class to complete their records.</p>${action('EXPORT UNASSIGNED CSV',['exportClassCsv', '__unassigned__'],'admin-btn secondary')}</div><div class="table-wrap"><table class="data-table"><thead><tr><th>Name / ID</th><th>Registration date</th><th>Payment</th><th>Phone</th><th>Action</th></tr></thead><tbody data-class-rows>${classListTable(d,unassigned,'__unassigned__')}</tbody></table></div></section>`:''}`||'<div class="notice">Create classes from the Classes page first.</div>';
  }
  function studentsPage(){const d=data(),students=d.registrations.filter(r=>r.studentStatus==='confirmed'),classes=d.classes||[];return `${panel('All students',`<div class="ops-toolbar ops-filters"><input class="ops-search" id="studentSearch" placeholder="Search students" ${deskAction("input", ['filterStudents'])}><select id="studentClassFilter" ${deskAction("change", ['filterStudents'])}><option value="all">All classes</option>${classes.map(c=>`<option value="${esc(c.id)}">${esc(classLabel(c))}</option>`).join('')}<option value="__unassigned__">Unassigned</option></select>${action('EXPORT FILTERED CSV',['exportFilteredStudents'],'admin-btn')}${action('ADD STUDENT',['openAddStudent'],'admin-btn ops-positive')}</div><div class="table-wrap"><table class="data-table ops-table"><thead><tr><th>Student / ID</th><th>Class</th><th>Registration date</th><th>Payment</th><th>Phone</th><th>Actions</th></tr></thead><tbody id="studentRows">${studentRows(students)}</tbody></table></div>`)}${panel('Class lists',`<p class="ops-footnote">Each class has its own live table and CSV export. Use Assign class to move a student without duplicating the record.</p><div id="classListPanels">${classListPanels(d,students)}</div>`)}${students.length?'':panel('Getting started','<div class="notice">No confirmed students yet. Confirm a registration or add a student manually.</div>')}`}
  function filterMatchStudent(r,q,filter,d){const name=[r.name,r.phone,r.email,r.id,classNameFor(d,r)].some(v=>String(v||'').toLowerCase().includes(q));const key=classKey(r);return name&& (filter==='all'||(filter==='__unassigned__'?!key:key===filter))}
  window.filterStudents=function(){const d=data(),q=(document.querySelector('#studentSearch')?.value||'').toLowerCase(),filter=document.querySelector('#studentClassFilter')?.value||'all',students=d.registrations.filter(r=>r.studentStatus==='confirmed');const rows=students.filter(r=>filterMatchStudent(r,q,filter,d));const body=document.querySelector('#studentRows');if(body)body.innerHTML=studentRows(rows);document.querySelectorAll('[data-class-panel]').forEach(panel=>{const panelId=panel.dataset.classId,visible=filter==='all'||filter===panelId;panel.hidden=!visible;const classRows=panelId==='__unassigned__'?students.filter(r=>!classKey(r,d)):students.filter(r=>classKey(r,d)===panelId);const tableRows=classRows.filter(r=>[r.name,r.phone,r.email,r.id].some(v=>String(v||'').toLowerCase().includes(q)));const target=panel.querySelector('[data-class-rows]');if(target)target.innerHTML=classListTable(d,tableRows,panelId)})}
  window.openAssignClass=function(idValue){const d=data(),r=d.registrations.find(x=>x.id===idValue);if(!r)return;const current=classKey(r);openModal(`<div class="ops-modal-head"><span class="ops-kicker">ASSIGN CLASS / ${esc(r.name||r.id)}</span><button class="modal-close" ${deskAction("click", ['closeModal'])}>×</button></div><p class="modal-context">Choose the single class that should own this student record. The student will appear in that class table immediately.</p><form ${deskAction("submit", ['assignStudentClass', r.id])} class="form-grid ops-form"><div class="field full"><label for="assignClass">Class</label><select id="assignClass" name="classId"><option value="__unassigned__">Unassigned</option>${(d.classes||[]).map(c=>`<option value="${esc(c.id)}" ${current===c.id?'selected':''}>${esc(classLabel(c))}</option>`).join('')}</select></div><div class="field full ops-modal-actions">${action('Save assignment',['assignStudentClass', r.id],'admin-btn ops-positive')}${action('Cancel',['closeModal'],'admin-btn secondary')}</div></form>`,'assignment-modal')}
  window.assignStudentClass=function(ev,idValue){ev.preventDefault();const d=data(),r=d.registrations.find(x=>x.id===idValue);if(!r)return;const classId=new FormData(ev.target.closest('form')).get('classId');const c=(d.classes||[]).find(x=>x.id===classId);const before=classNameFor(d,r);r.classId=c?.id||'';r.className=c?.name||'';r.class=r.className;r.ageGroup=c?.age||'';record(d,r,c?`Student assigned to ${classLabel(c)}`:'Student class assignment cleared',`${before||'Unassigned'} → ${c?classLabel(c):'Unassigned'}`);save(d);closeModal();renderPage(activePage);notify(c?`Assigned to ${classLabel(c)}`:'Class assignment cleared')}
  function csvCell(value) {
    const text = String(value ?? '')
    const prefix = typeof value === 'string' && /^\s*[=+\-@\uFF1D\uFF0B\uFF0D\uFF20]/.test(text) ? "'" : ''
    return '"' + (prefix + text).replace(/"/g,'""') + '"'
  }
  function csvDownload(filename,header,rows){const csv=[header,...rows].map(row=>row.map(csvCell).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
  function studentCsvRows(rows,d){return rows.map(r=>[r.name||'',r.id||'',classNameFor(d,r)||'Unassigned',r.phone||'',r.email||'',r.registrationDate||'',r.paymentStatus||'',r.level||''])}
  window.exportClassCsv=function(classId){const d=data(),students=d.registrations.filter(r=>r.studentStatus==='confirmed'),rows=classId==='__unassigned__'?students.filter(r=>!classKey(r,d)):students.filter(r=>classKey(r,d)===classId);const label=classId==='__unassigned__'?'unassigned':((d.classes||[]).find(c=>c.id===classId)||{}).name||'class';csvDownload(`solid-${label.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-students.csv`,['Student','ID','Class','Phone','Email','Registration date','Payment status','Level'],studentCsvRows(rows,d));notify(`${rows.length} student${rows.length===1?'':'s'} exported`)}
  window.exportFilteredStudents=function(){const d=data(),q=(document.querySelector('#studentSearch')?.value||'').toLowerCase(),filter=document.querySelector('#studentClassFilter')?.value||'all',rows=d.registrations.filter(r=>r.studentStatus==='confirmed'&&filterMatchStudent(r,q,filter,d));csvDownload('solid-filtered-students.csv',['Student','ID','Class','Phone','Email','Registration date','Payment status','Level'],studentCsvRows(rows,d));notify(`${rows.length} student${rows.length===1?'':'s'} exported`)}
  window.removeStudent=function(idValue){const d=data(),r=d.registrations.find(x=>x.id===idValue);if(!r)return;if(!confirm(adminText('Remove this student from the active student list? The registration record will remain.')))return;r.studentStatus='lead';record(d,r,'Student removed','Canonical registration retained');save(d);renderPage('students')};
  window.openAddStudent=function(){const d=data();openModal(`<div class="ops-modal-head"><span class="ops-kicker">ADD CONFIRMED STUDENT</span><button class="modal-close" ${deskAction("click", ['closeModal'])}>×</button></div><form ${deskAction("submit", ['saveNewStudent'])} class="form-grid ops-form"><div class="field"><label>Full name</label><input name="name" required></div><div class="field"><label>Phone</label><input name="phone"></div><div class="field"><label>Email</label><input name="email" type="email"></div><div class="field"><label>Class</label><select name="classId"><option value="">Unassigned</option>${(d.classes||[]).map(c=>`<option value="${esc(c.id)}">${esc(classLabel(c))}</option>`).join('')}</select></div><div class="field"><label>Level</label><input name="level"></div><div class="field"><label>Notes</label><input name="notes"></div><div class="field full">${action('Create student',['saveNewStudent'],'admin-btn ops-positive')}</div></form>`,'assignment-modal')};
  window.saveNewStudent=function(ev){ev.preventDefault();const fd=new FormData(ev.target.closest('form')),d=data(),c=d.classes.find(x=>x.id===fd.get('classId')),existing=d.registrations.find(x=>(fd.get('email')&&x.email===fd.get('email'))||(fd.get('phone')&&x.phone===fd.get('phone')&&fd.get('phone')));if(existing){existing.studentStatus='confirmed';existing.interestStatus='interested';existing.classId=c?.id||'';existing.className=c?.name||'';existing.class=existing.className;existing.ageGroup=c?.age||'';existing.level=fd.get('level')||existing.level;existing.notes=fd.get('notes')||existing.notes;record(d,existing,'Existing record confirmed',c?`Assigned to ${c.name}`:'No class assigned');save(d);closeModal();renderPage('students');return}const r=normalize({id:id('R'),name:fd.get('name'),phone:fd.get('phone'),email:fd.get('email'),classId:c?.id||'',className:c?.name||'',level:fd.get('level'),notes:fd.get('notes'),interestStatus:'interested',studentStatus:'confirmed',registrationDate:new Date().toISOString(),audit:[]});record(d,r,'Student created manually',c?`Assigned to ${c.name}`:'No class assigned');d.registrations.push(r);save(d);closeModal();renderPage('students')};
  function paymentRows(rows){return rows.map(x=>`<tr><td><button class="link-button" ${deskAction("click", ['viewProfile', x.r.id])}>${esc(x.r.name)}</button></td><td>${esc(classNameFor(rawData(),x.r)||'—')}</td><td>${date(x.p.date)}</td><td>${money(x.p.amount)}</td><td>${esc(x.p.method||'—')}</td><td>${status(x.p.status)}</td><td>${esc(x.p.note||'')}</td></tr>`).join('')||'<tr><td colspan="7"><div class="notice">No payments match these filters.</div></td></tr>'}
  function allPayments(d){return d.registrations.flatMap(r=>(r.paymentPlan.payments||[]).map(p=>({r,p})));}
  function outstandingPayments(d){const rows=allPayments(d);return rows.concat(d.registrations.filter(r=>remainingFor(d,r)>0&&!rows.some(x=>x.r.id===r.id&&x.p.kind==='balance')).map(r=>({r,p:{id:'B'+r.id,amount:remainingFor(d,r),date:'',method:'—',status:'pending',note:'Outstanding balance',kind:'balance'}})))}
  function paymentAccounts(d){return d.registrations.map(r=>{const plan=facilityPlan(r),rows=facilityRows(plan),paid=paidFor(r),total=totalFor(d,r),remaining=Math.max(total-paid,0),next=rows.find(x=>x.status!=='paid')||null;return {r,plan,rows,paid,total,remaining,next}}).filter(x=>x.total>0||x.plan.months>0||x.r.paymentStatus!=='fully_paid')}
  function paymentAccountCards(list){return list.map(x=>{const {r,plan,rows,paid,total,remaining,next}=x,pct=total?Math.min(100,Math.round(paid/total*100)):0,paidMonths=rows.filter(y=>y.status==='paid').length;return `<article class="payment-account-card"><div class="payment-account-head"><div><button class="link-button payment-account-name" ${deskAction("click", ['viewProfile', r.id])}>${esc(r.name||'Unnamed')}</button><small>${esc(classNameFor(rawData(),r)||'No class')} · ${esc(r.phone||r.email||r.id)}</small></div>${status(r.paymentStatus)}</div><div class="payment-account-numbers"><div><span>Remaining</span><strong>${money(remaining)}</strong></div><div><span>Paid</span><strong>${money(paid)}</strong></div><div><span>Next due</span><strong>${next?.dueDate?date(next.dueDate):'—'}</strong></div></div>${plan.months?`<div class="payment-account-plan"><span>Facilité: ${plan.months} months · day ${plan.paymentDay||'—'} · ${money(plan.monthlyAmount)}/month</span><span>${paidMonths}/${rows.length} months paid</span></div>`:''}<div class="payment-progress"><span style="width:${pct}%"></span></div><div class="payment-account-actions">${r.paymentMethod==='facilite'||plan.months?action('Open plan',['openInstallments', r.id],'admin-btn ops-positive'):action('Set payment plan',['openFacilityFiche', r.id],'admin-btn ops-positive')}${remaining>0?action('RECORD PAYMENT',['openAddInstallment', r.id],'admin-btn ops-positive'):action('PAYMENT COMPLETE',['viewProfile', r.id],'admin-btn secondary')}${action('Profile',['viewProfile', r.id],'admin-btn secondary')}</div></article>`}).join('')||'<div class="notice">No accounts need payment action.</div>'}
  function paymentsPage(){const d=data(),accounts=paymentAccounts(d),outstanding=accounts.filter(x=>x.remaining>0).reduce((n,x)=>n+x.remaining,0),plans=accounts.filter(x=>x.plan.months>0).length,due=accounts.filter(x=>x.next?.dueDate&&x.next.dueDate<=isoToday()).length;window.currentFilteredPayments=allPayments(d);return `<div class="payment-command"><div class="payment-command-copy"><span class="ops-kicker">FINANCE / QUICK WORKFLOW</span><h2>Who needs a payment action?</h2><p>Open an account, set the parent’s plan, record money received, or mark the next month paid.</p></div><div class="payment-command-stats"><div><strong>${money(outstanding)}</strong><span>To collect</span></div><div><strong>${plans}</strong><span>Active plans</span></div><div><strong>${due}</strong><span>Due today / overdue</span></div></div></div>${panel('Payment accounts',`<div class="payment-queue-toolbar"><input id="paymentAccountSearch" class="ops-search" placeholder="Search student, phone, class" ${deskAction("input", ['filterPaymentAccounts'])}><select id="paymentAccountView" ${deskAction("change", ['filterPaymentAccounts'])}><option value="action">Needs action</option><option value="all">All payment accounts</option><option value="overdue">Due / overdue</option><option value="plans">Facilité plans</option></select></div><div class="payment-account-grid" id="paymentAccountRows">${paymentAccountCards(accounts.filter(x=>x.remaining>0||x.plan.months>0))}</div>`)}${panel('Detailed payments & export',`<div class="ops-toolbar ops-filters"><input id="paySearch" class="ops-search" placeholder="Student, class, phone" ${deskAction("input", ['filterPayments'])}><input id="payMonth" type="month" ${deskAction("change", ['filterPayments'])}><select id="payView" ${deskAction("change", ['filterPayments'])}><option value="all">All payments</option><option value="outstanding">Outstanding</option><option value="installments">Installments</option></select><select id="payStatus" ${deskAction("change", ['filterPayments'])}><option value="all">All status</option><option value="paid">Paid</option><option value="pending">Pending</option></select>${action('EXPORT CSV',['exportPayments'],'admin-btn')}${action('PRINT',['printPayments'],'admin-btn secondary')}</div><div class="table-wrap"><table class="data-table ops-table" id="paymentTable"><thead><tr><th>Student</th><th>Class</th><th>Payment date</th><th>Amount</th><th>Method</th><th>Status</th><th>Note</th></tr></thead><tbody id="paymentRows">${paymentRows(allPayments(d))}</tbody></table></div>`)} )}`}
  window.filterPaymentAccounts=function(){const d=data(),q=(document.querySelector('#paymentAccountSearch')?.value||'').toLowerCase(),view=document.querySelector('#paymentAccountView')?.value||'action',rows=paymentAccounts(d).filter(x=>(!q||[x.r.name,x.r.phone,x.r.email,x.r.className,x.r.id].some(v=>String(v||'').toLowerCase().includes(q)))&&(view==='all'||(view==='action'&&(x.remaining>0||x.plan.months>0))||(view==='overdue'&&x.remaining>0&&x.next?.dueDate&&x.next.dueDate<=isoToday())||(view==='plans'&&x.plan.months>0)));document.querySelector('#paymentAccountRows').innerHTML=paymentAccountCards(rows)};
  window.filterPayments=function(){const d=data(),q=(document.querySelector('#paySearch')?.value||'').toLowerCase(),month=document.querySelector('#payMonth')?.value||'',view=document.querySelector('#payView')?.value||'all',st=document.querySelector('#payStatus')?.value||'all',method=document.querySelector('#payMethod')?.value||'all',cls=document.querySelector('#payClass')?.value||'all',teacher=document.querySelector('#payTeacher')?.value||'all',pack=document.querySelector('#payPack')?.value||'all';const source=view==='outstanding'?outstandingPayments(d):allPayments(d);const rows=source.filter(x=>(!q||[x.r.name,x.r.phone,x.r.email,x.r.id,x.r.className].some(v=>String(v||'').toLowerCase().includes(q)))&&(!month||String(x.p.date||'').startsWith(month))&&(view==='all'||(view==='outstanding'&&x.p.status!=='paid')||(view==='installments'&&x.p.kind==='installment'))&&(st==='all'||x.p.status===st)&&(method==='all'||x.p.method===method)&&(cls==='all'||x.r.className===cls)&&(teacher==='all'||String(x.r.teacherId||x.r.teacher||'')===teacher)&&(pack==='all'||x.r.packId===pack));window.currentFilteredPayments=rows;document.querySelector('#paymentRows').innerHTML=paymentRows(rows)};
  window.exportPayments=function(){const rows=window.currentFilteredPayments||allPayments(data()),csv=[['Student','Class','Payment Date','Amount','Method','Status','Note'],...rows.map(x=>[x.r.name,x.r.className,x.p.date,x.p.amount,x.p.method,x.p.status,x.p.note])].map(r=>r.map(csvCell).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=`solid-payments-${isoToday()}.csv`;a.click();URL.revokeObjectURL(a.href)};
  window.printPayments=function(){window.print()};
  function packsPage(){const d=data();return `${panel('Packs & pricing',`<div class="ops-toolbar">${action('NEW PACK',['openPackForm'],'admin-btn ops-positive')}</div><div class="pack-grid">${d.packs.map(p=>`<article class="pack-card"><div class="ops-kicker">${p.active?'ACTIVE':'INACTIVE'}</div><h3>${esc(p.name)}</h3><p>${esc(p.classesPerWeek||'')}</p><dl><dt>Classes</dt><dd>${money(p.classPrice)}</dd><dt>Insurance</dt><dd>${money(p.insurance)}</dd><dt>Show fee</dt><dd>${money(p.showFee)}</dd><dt>Total</dt><dd><strong>${money((Number(p.classPrice)||0)+(Number(p.insurance)||0)+(Number(p.showFee)||0))}</strong></dd></dl><p>${esc(p.description||'')}</p>${action('EDIT',['openPackForm', p.id],'admin-btn secondary')}</article>`).join('')}</div>`)}${panel('Payment methods',`<form class="ops-toolbar" ${deskAction("submit", ['saveMethods'])}><input id="paymentMethods" class="ops-search" value="${esc(d.paymentMethods.join(', '))}" placeholder="Cash, Bank card, Cheque, Other"><button class="admin-btn ops-positive" type="submit">Save methods</button></form>`)} `}
  window.saveMethods=function(ev){ev.preventDefault();const d=data();d.paymentMethods=document.querySelector('#paymentMethods').value.split(',').map(x=>x.trim()).filter(Boolean);save(d);renderPage('packs');notify('Payment methods saved')};
  window.openPackForm=function(packId){const d=data(),p=d.packs.find(x=>x.id===packId)||{id:'',name:'',classesPerWeek:'',classPrice:0,insurance:20,showFee:180,description:'',active:true};openModal(`<div class="ops-modal-head"><span class="ops-kicker">${packId?'EDIT PACK':'NEW PACK'}</span><button class="modal-close" ${deskAction("click", ['closeModal'])}>×</button></div><form ${deskAction("submit", ['savePack', packId||''])} class="form-grid ops-form"><div class="field"><label>Pack name</label><input name="name" value="${esc(p.name)}" required></div><div class="field"><label>Classes</label><input name="classesPerWeek" value="${esc(p.classesPerWeek)}"></div><div class="field"><label>Annual insurance</label><input name="insurance" type="number" value="${p.insurance}"></div><div class="field"><label>Annual class price</label><input name="classPrice" type="number" value="${p.classPrice}"></div><div class="field"><label>Show / event fee</label><input name="showFee" type="number" value="${p.showFee}"></div><div class="field"><label><input name="active" type="checkbox" ${p.active?'checked':''}> Active</label></div><div class="field full"><label>Description</label><textarea name="description">${esc(p.description)}</textarea></div><div class="field full">${action('Save pack',['savePack', packId||''],'admin-btn ops-positive')}</div></form>`,'payment-modal')};
  window.savePack=function(ev,packId){ev.preventDefault();const fd=new FormData(ev.target.closest('form')),d=data(),p=packId?d.packs.find(x=>x.id===packId):{id:id('PK')};Object.assign(p,{name:fd.get('name'),classesPerWeek:fd.get('classesPerWeek'),insurance:Number(fd.get('insurance'))||0,classPrice:Number(fd.get('classPrice'))||0,showFee:Number(fd.get('showFee'))||0,active:fd.get('active')==='on',description:fd.get('description')||''});if(!packId)d.packs.push(p);save(d);closeModal();renderPage('packs');notify('Pack saved')};
  function notificationLabel(n){return `${esc(n.action||'Activity')} · ${esc(n.studentName||'Account')}`}
  function notificationsPanel(d){const rows=(d.notifications||[]).slice(0,30);return panel('Notifications & activity',`<div class="notification-intro"><span class="ops-kicker">SHARED ACCOUNT FEED</span><p>Payment, registration, student, class, and account activity appears here for both admin accounts.</p></div><div class="notification-list">${rows.map(n=>`<article class="notification-item"><div class="notification-mark">${n.paymentStatus==='fully_paid'?'$':'•'}</div><div><strong>${notificationLabel(n)}</strong><p>${esc(n.detail||'No additional details')}</p><small>${esc(n.actor||'system')} · ${date(n.at)}</small></div></article>`).join('')||'<div class="notice">No activity yet. New registrations and payment actions will appear here.</div>'}</div>`)}
  window.clearNotifications=function(){const d=data();d.notifications=[];save(d);renderPage('dashboard');notify('Activity feed cleared')}
  function dashboardPage(){
    const d=data()
    const fr=adminLang()==='fr'
    const word=(french,english)=>fr?french:english
    const students=d.registrations.filter(r=>r.studentStatus==='confirmed')
    const pending=d.registrations.filter(r=>r.interestStatus==='pending')
    const unassigned=students.filter(r=>!classKey(r,d))
    const accounts=paymentAccounts(d).filter(account=>account.remaining>0)
    const today=isoToday()
    const overdue=accounts.filter(account=>account.next?.dueDate&&account.next.dueDate<=today)
    const outstanding=accounts.reduce((sum,account)=>sum+account.remaining,0)
    const followUp=[
      ['/admin/payments?view=overdue',word('Échéances à vérifier','Installments to review'),word('Aujourd’hui ou en retard','Due today or overdue'),overdue.length],
      ['/admin/students?class=unassigned',word('Élèves sans groupe','Students without a group'),word('Affecter un cours','Assign a class'),unassigned.length]
    ]
    const stats=[
      ['/admin/registrations',word('Demandes reçues','Registration requests'),d.registrations.length],
      ['/admin/students',word('Élèves confirmés','Confirmed students'),students.length],
      ['/admin/payments',word('Solde à encaisser','Outstanding balance'),money(outstanding)]
    ]
    const recent=[...d.registrations].sort((a,b)=>String(b.registrationDate||'').localeCompare(String(a.registrationDate||''))).slice(0,5)
    const activity=[...d.notifications].sort((a,b)=>String(b.at||'').localeCompare(String(a.at||''))).slice(0,4)
    const displayDate=new Date().toLocaleDateString(fr?'fr-FR':'en-GB',{dateStyle:'full',timeZone:'Africa/Tunis'})
    const queueTitle=pending.length===1?word('Une inscription à examiner','One registration to review'):
      pending.length>1?word(`${pending.length} inscriptions à examiner`,`${pending.length} registrations to review`):
      word('Les inscriptions sont à jour','Registrations are up to date')
    const reviewLink=pending.length?'/admin/registrations?view=pending':'/admin/registrations'
    return `<div class="desk-overview">
      <header class="desk-heading desk-overview-heading">
        <div><h1 class="admin-title">${word('Tableau de bord','Dashboard')}</h1></div>
        <time datetime="${today}">${displayDate}</time>
      </header>
      <div class="desk-priority-grid">
        <section class="desk-priority" aria-labelledby="desk-queue-title">
          <p class="desk-section-label">${word('Inscriptions','Registrations')}</p>
          <h2 id="desk-queue-title">${queueTitle}</h2>
          <a class="desk-primary-action" href="${reviewLink}">${pending.length?word('Examiner les demandes','Review requests'):word('Voir les inscriptions','View registrations')}<span aria-hidden="true">↗</span></a>
        </section>
        <section class="desk-summary-card desk-follow-up" aria-labelledby="desk-follow-title">
          <h2 id="desk-follow-title">${word('À suivre','Follow-up')}</h2>
          ${followUp.map(([href,label,hint,n])=>`<a href="${href}" class="desk-follow-link">
            <span><strong>${label}</strong><small>${hint}</small></span>
            <span class="desk-count${n?' has-items':''}">${n}</span><span class="desk-arrow" aria-hidden="true">→</span>
          </a>`).join('')}
        </section>
      </div>
      <div class="desk-overview-stats" aria-label="${word('Chiffres clés','Key figures')}">
        ${stats.map(([href,label,value])=>`<a href="${href}"><span>${label}</span><strong>${value}</strong><span class="desk-arrow" aria-hidden="true">↗</span></a>`).join('')}
      </div>
      <div class="desk-detail-grid">
        <section class="desk-summary-card" aria-labelledby="desk-recent-title">
          <div class="desk-card-heading"><h2 id="desk-recent-title">${word('Dernières inscriptions','Recent registrations')}</h2>
            <a href="/admin/registrations">${word('Tout voir','View all')} <span aria-hidden="true">↗</span></a>
          </div>
          ${recent.length?`<ul class="desk-record-list">${recent.map(r=>`<li>
            <button class="desk-registration-link" type="button" ${deskAction("click", ['viewProfile', r.id])}>
              <span><strong>${esc(r.name||r.id)}</strong><small>${esc(classNameFor(d,r)||r.danceStyle||word('Cours à définir','Class to be selected'))} · ${date(r.registrationDate)}</small></span>
              ${status(r.studentStatus==='confirmed'?'confirmed':r.interestStatus)}
              <span class="desk-arrow" aria-hidden="true">→</span>
            </button>
          </li>`).join('')}</ul>`:`<p class="desk-empty">${word('Aucune inscription pour le moment.','No registrations yet.')}</p>`}
        </section>
        <section class="desk-summary-card" aria-labelledby="desk-activity-title">
          <div class="desk-card-heading"><h2 id="desk-activity-title">${word('Activité récente','Recent activity')}</h2></div>
          ${activity.length?`<ul class="desk-activity-list">${activity.map(n=>`<li>
            <div><strong>${esc(adminText(n.action||word('Activité','Activity')))}</strong>
              <span>${esc(n.studentName||n.actor||'')}</span></div><time>${date(n.at)}</time>
          </li>`).join('')}</ul>`:`<p class="desk-empty">${word('Aucune activité pour le moment.','No recent activity.')}</p>`}
        </section>
      </div>
    </div>`
  }
  function applyDeskFilters(page) {
    const query=new URLSearchParams(location.search)
    if(page==='registrations'&&query.get('view')==='pending'){
      document.querySelector('#regFilter').value='pending'
      window.filterRegistrations()
    }
    if(page==='students'&&query.get('class')==='unassigned'){
      document.querySelector('#studentClassFilter').value='__unassigned__'
      window.filterStudents()
    }
    if(page==='payments'&&query.get('view')==='overdue'){
      document.querySelector('#paymentAccountView').value='overdue'
      window.filterPaymentAccounts()
    }
  }
  function renderPage(page){const root=document.querySelector('.ops-content');if(!root)return;if(page==='dashboard'){root.innerHTML=dashboardPage();translateAdminDOM(root);return}const heading=root.querySelector('.desk-heading');root.innerHTML=`${page==='registrations'?registrationPage():page==='leads'?leadsPage():page==='students'?studentsPage():page==='payments'?paymentsPage():page==='packs'?packsPage():''}`;if(heading)root.prepend(heading);translateAdminDOM(root)}
  window.renderPage=renderPage;
  window.opsInit=function(page){activePage=page;if(!shell(page))return;renderPage(page);applyDeskFilters(page)};
})();
