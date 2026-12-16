// Standalone private Apps Script. The spreadsheet is a read-only mirror of the school.
const OWNER=Session.getEffectiveUser().getEmail()
const SITE='https://soliddance.com'
const SERVER='https://solid-dance-school.ziedaffes678.workers.dev'
const ZONE='Africa/Tunis'
function owner_(){
  const canon=s=>s.trim().toLowerCase().replace(/\./g,'')
  if(Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,canon(OWNER)))!=="lR9Hyy0p3bt1rlKpFhruOMsjJRzeCyv5RgVWlKx4GAM=")throw Error('Connectez le compte Google de Solid Dance School.')
}
function installSolid(){
  owner_()
  syncSolid()
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='syncSolid').forEach(t=>ScriptApp.deleteTrigger(t))
  ScriptApp.newTrigger('syncSolid').timeBased().everyMinutes(5).create()
}
function snapshot_(props){
  function request(path,options){
    return UrlFetchApp.fetch(SERVER+path,Object.assign({muteHttpExceptions:true,followRedirects:false},options))
  }
  function load(cookie){return request('/api/data?scope=admin',{headers:{Cookie:cookie}})}
  let cookie=props.getProperty('SESSION')
  let response=cookie?load(cookie):null
  if(!response||[401,403].includes(response.getResponseCode())){
    const username=props.getProperty('SCHOOL_USER'),password=props.getProperty('SCHOOL_PASSWORD')
    if(!username||!password)throw Error('Compte de synchronisation à configurer.')
    const login=request('/api/login',{method:'post',contentType:'application/json',payload:JSON.stringify({username,password})})
    if(login.getResponseCode()!==200){
      if(login.getResponseCode()===401)props.deleteProperty('SCHOOL_PASSWORD')
      throw Error('Vérifiez le compte de synchronisation avant de relancer.')
    }
    const headers=login.getAllHeaders()
    cookie=String(headers['Set-Cookie']||headers['set-cookie']||'').split(';')[0]
    if(!cookie||JSON.parse(login.getContentText()).user?.mustChange)throw Error('Connexion non disponible.')
    props.setProperty('SESSION',cookie)
    response=load(cookie)
  }
  if(response.getResponseCode()!==200)throw Error('Lecture impossible. Données du classeur conservées.')
  const result=JSON.parse(response.getContentText())
  if(!result.ok||!Array.isArray(result.data?.registrations)||result.role!=='manager')throw Error('Un compte gestionnaire dédié est requis.')
  return result
}
function money_(x){return Math.round((Number(x)||0)*100)/100}
function state_(s){
  const names={paid:'Payé',pending:'En attente',confirmed:'Confirmé',lead:'Prospect',unpaid:'Impayé',partially_paid:'Partiel',fully_paid:'Soldé',interested:'Intéressé',not_interested:'Non intéressé'}
  return Object.prototype.hasOwnProperty.call(names,s)?names[s]:s||''
}
function emailDate_(value){
  const text=String(value||'')
  const date=text.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/)
  return date ? [date[3],date[2],date[1]].join('/') : text
}
function amountLabel_(amount){
  return money_(amount).toFixed(2).replace('.',',')+' DT'
}
function escapeEmail_(value){
  const entities={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}
  return String(value).replace(/[&<>"']/g,char=>entities[char])
}
function formattedMail_(to,subject,eyebrow,description,details,action,secondary){
  const escape=escapeEmail_
  const rows=details.filter(([,value])=>value!=null&&String(value).trim()!=='')
  const body=[subject,description,'',...rows.map(([label,value])=>label+' : '+value),'',action.label+' : '+action.url,
    ...(secondary?[secondary.label+' : '+secondary.url]:[])].join('\n')
  const table=rows.length?`<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:23px 0 0">${rows.map(([label,value])=>
    `<tr><th scope="row" align="left" width="46%" style="padding:12px 12px 12px 0;border-top:1px solid #e4e3dc;color:#4e5148;font-size:14px;font-weight:normal">${escape(label)}</th>
    <td align="right" style="padding:12px 0;border-top:1px solid #e4e3dc;color:#161912;font-size:15px;font-weight:bold;overflow-wrap:anywhere">${escape(value)}</td></tr>`).join('')}</table>`:''
  const htmlBody=`<!doctype html><html lang="fr"><body style="margin:0;background:#f0efe9;font-family:Arial,sans-serif;color:#161912">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f0efe9"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="max-width:560px">
<tr><td bgcolor="#161912" style="padding:18px 24px;background:#161912;color:#ffffff">
<strong style="font-size:20px;letter-spacing:1px">SOLID DANCE</strong><span style="font-size:12px;color:#d4d7ce"> &nbsp;·&nbsp; Sfax</span></td></tr>
<tr><td bgcolor="#c8ff33" height="5" style="font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:24px">
<p style="margin:0 0 11px;color:#5c6550;font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:1px">${escape(eyebrow)}</p>
<h1 style="margin:0 0 14px;font-size:30px;line-height:1.14;letter-spacing:-.6px">${escape(subject)}</h1>
<p style="margin:0;color:#42463c;font-size:16px;line-height:1.6">${escape(description)}</p>
${table}
<p style="margin:24px 0 0"><a href="${escape(action.url)}" style="display:inline-block;background:#161912;color:#fff;padding:13px 18px;text-decoration:none;border-radius:5px;font-size:14px;font-weight:bold">${escape(action.label)}</a></p>
${secondary?`<p style="margin:14px 0 0"><a href="${escape(secondary.url)}" style="color:#394532;font-size:14px">${escape(secondary.label)}</a></p>`:''}
</td></tr>
<tr><td bgcolor="#f8f8f2" style="padding:15px 24px;border-top:1px solid #e4e3dc;color:#5c6550;font-size:12px">Solid Dance School · Sfax · Tunisie</td></tr>
</table></td></tr></table></body></html>`
  return {to,replyTo:OWNER,name:'Solid Dance School',subject:'Solid Dance School · '+subject,body,htmlBody}
}
function emailMessage_(event,bookUrl){
  return formattedMail_(OWNER,event.subject,'Administration',event.description,event.details,
    {label:'Ouvrir le tableau de bord',url:SITE+'/admin/'+event.page},
    {label:'Ouvrir le suivi Google Sheets',url:bookUrl})
}
function clientMessage_(to,subject,category,description,details=[]){
  return formattedMail_(to,subject,category,description,details,{label:'Contacter Solid Dance',url:SITE+'/contact'})
}
function registrationReceipt_(to){
  return clientMessage_(to,'Préinscription reçue','Préinscription',
    'Nous avons bien reçu votre demande de préinscription. Notre équipe vous contactera pour vous indiquer les prochaines étapes.')
}
function clientAddress_(record){
  const to=String(record.email||record.fatherEmail||'').trim()
  return /^[^\s@<>,;"']+@[^\s@<>,;"']+\.[^\s@<>,;"']+$/.test(to)?to:''
}
function registrationReceipts_(registrations,since){
  return registrations.flatMap(record=>{
    const to=clientAddress_(record)
    const acceptedAt=Date.parse(record.registrationDate)
    if(record.registrationChannel!=='website'||!record.id||
       !Number.isFinite(acceptedAt)||acceptedAt<since||!to)return []
    return [['receipt:'+record.id,to]]
  })
}
function mailDiagnostics(){
  owner_()
  const props=PropertiesService.getScriptProperties()
  const {data}=snapshot_(props)
  const book=SpreadsheetApp.openById(props.getProperty('BOOK_ID'))
  const journal=book.getSheetByName('_Journal')
  const entries=journal?.getLastRow()?journal.getRange(1,1,journal.getLastRow(),2).getValues():[]
  const latest=data.registrations.filter(record=>record.id).sort((a,b)=>Date.parse(b.registrationDate)-Date.parse(a.registrationDate))[0]
  const sent=latest&&entries.find(([key])=>key==='registration:'+latest.id)
  console.log(JSON.stringify({registrationFound:!!latest,ownerAlertJournalTime:sent?.[1]||null,remainingDailyRecipients:MailApp.getRemainingDailyQuota()}))
}
function buildReport_(data,today,tomorrow,inTwoDays){
  const people=[],payments=[],dues=[],events=[],clientEvents=[]
  for(const r of data.registrations){
    if(!r.id)throw Error('Inscription sans identifiant.')
    const name=r.name||[r.firstName,r.lastName].filter(Boolean).join(' ')
    const course=(data.classes||[]).find(c=>c.id&&c.id===r.classId)
    const group=course?.name||r.className||r.danceStyle||''
    const plan=r.paymentPlan||{},facility=plan.facilityPlan||{}
    const pack=(data.packs||[]).find(p=>p.id&&p.id===r.packId)
    const list=[...(plan.payments||[])]
    if(!facility.ledgerVersion&&!list.length)(facility.rows||[]).forEach((row,i)=>{
      if(row.status==='paid'&&row.amount>0)list.push({id:'legacy-'+i,ficheMonth:i+1,amount:row.amount,date:row.paidDate,status:'paid',method:'Facilité'})
    })
    const total=money_(pack?(Number(pack.classPrice)||0)+(Number(pack.insurance)||0)+(Number(pack.showFee)||0):plan.total||facility.total||facility.months*facility.monthlyAmount)
    const paid=money_(list.filter(p=>p.status==='paid').reduce((sum,p)=>sum+Number(p.amount||0),0))
    const balance=money_(Math.max(0,total-paid))
    const settled=(total>0&&balance===0)||(!total&&r.paymentStatus==='fully_paid')
    const status=settled?'fully_paid':paid>0?'partially_paid':'unpaid'
    people.push([r.id,name,r.registrationDate||r.date,r.birthInfo||r.dob,r.danceStyle,group,course?.age||r.ageGroup,r.level||course?.level,course?.teacher||r.teacher,r.fatherName||r.parentName,r.fatherPhone||r.parentPhone||r.phone,r.fatherEmail||r.email,r.fatherAddress||r.address,r.motherName,r.motherPhone,state_(r.interestStatus),state_(r.studentStatus),pack?.name||r.packId,r.paymentMethod,total,paid,balance,state_(status)])
    const student=[['Élève',name],['Référence',r.id],['Cours / groupe',group]]
    const packName=pack?.name||r.packId
    const client=clientAddress_(r)
    events.push(['registration:'+r.id,'Nouvelle inscription','Une inscription a été enregistrée.','registrations',[
      ...student,['Date d’inscription',emailDate_(r.registrationDate||r.date)],['Tranche d’âge',course?.age||r.ageGroup],['Niveau',r.level||course?.level],
      ['Professeur',course?.teacher||r.teacher],
      ['Formule',packName],['Statut',state_(r.studentStatus)]
    ]])
    function due(id,date,amount,credit,note){
      const remaining=money_(Math.max(0,amount-credit))
      dues.push([r.id,name,date,amount,credit,remaining,remaining?'À régler':'Payé',note])
      if(!remaining||settled||!date)return
      if(client&&date===inTwoDays){
        clientEvents.push([['client-due',r.id,id,date].join(':'),client,'Paiement dans deux jours','Rappel d’échéance',
          'Votre prochaine échéance Solid Dance School approche. Si vous avez déjà réglé ce montant, vous pouvez répondre à cet e-mail pour nous le signaler.',
          [['Date d’échéance',emailDate_(date)],['Reste à régler',amountLabel_(remaining)]]])
      }
      if(![today,tomorrow].includes(date))return
      const when=date===today?'aujourd’hui':'demain'
      events.push([['due',r.id,id,date,today].join(':'),'Échéance '+when,amountLabel_(remaining)+' à régler le '+emailDate_(date),'payments',[
        ...student,['Formule',packName],['Date d’échéance',emailDate_(date)],['Montant prévu',amountLabel_(amount)],
        ['Déjà réglé pour cette échéance',amountLabel_(credit)],['Reste à régler pour cette échéance',amountLabel_(remaining)]
      ]])
    }
    list.forEach((p,i)=>{
      const id=p.id||[p.date,p.amount,i].join('-')
      const amount=money_(p.amount)
      payments.push([r.id,name,id,p.date,p.paidAt,p.method,amount,state_(p.status),p.ficheMonth,p.kind,p.note])
      if(p.status==='paid'&&amount>0){
        events.push(['payment:'+r.id+':'+id,'Paiement reçu',amountLabel_(amount)+' encaissés','payments',[
          ...student,['Référence du paiement',id],['Formule',packName],['Date de paiement',emailDate_(p.paidAt||p.date)],
          ['Mode de paiement',p.method||r.paymentMethod],['Montant encaissé',amountLabel_(amount)],['Total réglé',amountLabel_(paid)],
          ['Solde de la formule',total>0?amountLabel_(balance):''],['État du paiement',state_(status)]
        ]])
        if(client){
          clientEvents.push(['client-payment:'+r.id+':'+id,client,'Paiement reçu','Reçu de paiement',
            'Nous avons bien enregistré votre paiement. Merci.',
            [['Montant reçu',amountLabel_(amount)],['Date de paiement',emailDate_(p.paidAt||p.date)],
              ['Solde restant',total>0?amountLabel_(balance):'']]])
        }
      }
      if(!facility.months&&p.status==='pending'&&amount>0)due(id,p.dueDate||p.date,amount,0,p.note)
    })
    for(const row of facilityRows({...facility,payments:list}))due(row.month,row.dueDate,row.amount,row.paidAmount,row.note)
  }
  return {people,payments,dues,events,clientEvents}
}
function facilityRows(plan) {
    const count = Math.min(12, Math.max(0, Math.trunc(plan.months) || 0))
    const fixed = Math.round((plan.monthlyAmount || plan.rows?.[0]?.amount || 0)*100)
    const total = Math.round(plan.total*100) || count*fixed
    const rows = Array.from({length:count}, (_,i)=>{
      const old = plan.rows?.[i] || {}
      const amount = i===count-1 ? Math.max(0,total-fixed*i) : fixed
      const row = {month:i+1,label:old.label||'Mois '+(i+1),dueDate:old.dueDate||'',amount:amount/100,
        note:old.note||'',paidDate:'',paidAmount:0,status:'unpaid'}
      if(plan.startDate){
        const dt = new Date(plan.startDate+'T12:00:00Z')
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
function safeCell_(v){
  if(typeof v==='number')return v
  const s=String(v??'')
  return /^[\s]*[=+@-]/.test(s)?"'"+s:s
}
function sheet_(book,name,columns,rows){
  const tab=book.getSheetByName(name)||book.insertSheet(name)
  const count=rows.length+1
  if(count>tab.getMaxRows())tab.insertRowsAfter(tab.getMaxRows(),count-tab.getMaxRows())
  const last=tab.getLastRow()
  const range=tab.getRange(1,1,count,columns.length)
  range.setValues([columns,...rows.map(r=>r.map(safeCell_))])
  if(last>count)tab.getRange(count+1,1,last-count,columns.length).clearContent()
  if(!last){
    tab.setFrozenRows(1)
    tab.setFrozenColumns(2)
    tab.setColumnWidths(1,columns.length,155)
    tab.setColumnWidth(2,220)
    tab.setRowHeight(1,42)
    tab.getRange(1,1,1,columns.length).setBackground('#161813').setFontColor('#ceff46').setFontWeight('bold')
    tab.setTabColor('#91b333')
  }
}
function publish_(book,report){
  sheet_(book,'Inscriptions',['Référence','Élève','Inscription','Naissance','Style demandé','Cours','Âge','Niveau','Professeur','Père / parent','Téléphone','E-mail','Adresse','Mère','Téléphone mère','Intérêt','Statut','Pack','Formule','Total DT','Payé DT','Solde DT','Paiement'],report.people)
  sheet_(book,'Paiements',['Référence','Élève','N° paiement','Date','Encaissé le','Mode','Montant DT','Statut','Mensualité','Type','Note'],report.payments)
  sheet_(book,'Échéances',['Référence','Élève','Échéance','Montant DT','Réglé DT','Reste DT','Statut','Note'],report.dues)
  const summary=book.getSheetByName('Suivi')
  summary.getRange('A1:B6').setValues([['SOLID DANCE SCHOOL','Suivi des inscriptions'],['Dernière mise à jour',Utilities.formatDate(new Date(),ZONE,'dd/MM/yyyy HH:mm')],['Inscriptions',report.people.length],['Encaissements (DT)',money_(report.people.reduce((s,r)=>s+r[20],0))],['Solde (DT)',money_(report.people.reduce((s,r)=>s+r[21],0))],['Échéances ouvertes',report.dues.filter(r=>r[5]>0).length]])
  summary.setColumnWidths(1,2,250).setRowHeights(1,6,36)
  summary.getRange('A1:B1').setBackground('#ceff46').setFontWeight('bold')
  summary.getRange('A2:A6').setBackground('#161813').setFontColor('#ffffff')
  SpreadsheetApp.flush()
}
function syncSolid(){
  owner_()
  const lock=LockService.getScriptLock()
  if(!lock.tryLock(1000))return
  try{
    const props=PropertiesService.getScriptProperties()
    const now=new Date()
    const fmt=d=>Utilities.formatDate(d,ZONE,'yyyy-MM-dd')
    const today=fmt(now),tomorrow=fmt(new Date(now.getTime()+86400000)),inTwoDays=fmt(new Date(now.getTime()+2*86400000))
    const remind=Number(Utilities.formatDate(now,ZONE,'H'))>=8
    const result=snapshot_(props)
    if(!props.getProperty('RECEIPTS_SINCE'))props.setProperty('RECEIPTS_SINCE',String(now.getTime()))
    const signature=JSON.stringify([result.rev,today,remind,'client-payment-emails-v1'])
    if(result.rev!=null&&props.getProperty('LAST')===signature)return
    const report=buildReport_(result.data,today,tomorrow,inTwoDays)
    let id=props.getProperty('BOOK_ID')
    if(!id){
      const fresh=SpreadsheetApp.create('Solid Dance School · Inscriptions et paiements')
      fresh.setSpreadsheetTimeZone(ZONE)
      fresh.getSheets()[0].setName('Suivi')
      id=fresh.getId()
      props.setProperty('BOOK_ID',id)
    }
    const book=SpreadsheetApp.openById(id)
    publish_(book,report)
    const log=book.getSheetByName('_Journal')||book.insertSheet('_Journal')
    if(!log.isSheetHidden())log.hideSheet()
    const seen=new Set(log.getLastRow()?log.getRange(1,1,log.getLastRow(),1).getValues().flat():[])
    const baseline=!props.getProperty('INITIALIZED')
    const initial=[]
    const pending=new Map()
    for(const [key,subject,description,page,details] of report.events){
      if(seen.has(key)||pending.has(key))continue
      if(key.startsWith('due:')){
        if(!remind)continue
      }else if(baseline){initial.push([key,now]);continue}
      pending.set(key,{subject,description,page,details})
    }
    if(!props.getProperty('CLIENT_PAYMENT_EMAILS_INITIALIZED')){
      for(const [ownerKey] of report.events){
        const key='client-'+ownerKey
        if(ownerKey.startsWith('payment:')&&!seen.has(key)){
          initial.push([key,now])
          seen.add(key)
        }
      }
    }
    if(initial.length){
      const first=log.getLastRow()+1
      const extra=first+initial.length-1-log.getMaxRows()
      if(extra>0)log.insertRowsAfter(log.getMaxRows(),extra)
      log.getRange(first,1,initial.length,2).setValues(initial)
      SpreadsheetApp.flush()
    }
    props.setProperty('INITIALIZED','yes')
    props.setProperty('CLIENT_PAYMENT_EMAILS_INITIALIZED','yes')
    for(const [key,event] of pending){
      if(MailApp.getRemainingDailyQuota()<1)return
      MailApp.sendEmail(emailMessage_(event,book.getUrl()))
      log.appendRow([key,new Date()])
      SpreadsheetApp.flush()
    }
    const clientMessages=registrationReceipts_(result.data.registrations,Number(props.getProperty('RECEIPTS_SINCE')))
      .filter(([key])=>!seen.has(key)).map(([key,to])=>[key,registrationReceipt_(to)])
    for(const [key,to,subject,category,description,details] of report.clientEvents){
      if(seen.has(key)||(key.startsWith('client-due:')&&!remind))continue
      clientMessages.push([key,clientMessage_(to,subject,category,description,details)])
    }
    let failed=0
    for(const [key,message] of clientMessages){
      if(seen.has(key))continue
      if(MailApp.getRemainingDailyQuota()<1)return
      try{MailApp.sendEmail(message)}catch{failed++;continue}
      log.appendRow([key,new Date()])
      SpreadsheetApp.flush()
      seen.add(key)
    }
    if(failed)throw Error(failed+' e-mail(s) client à réessayer.')
    props.setProperty('LAST',signature)
  }finally{lock.releaseLock()}
}
