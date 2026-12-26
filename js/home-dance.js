function homeDance(h){
  const words=document.querySelector('#dance-words')
  words.hidden=h.showStyleWall===false
  const copy=ui(['Rythme','Énergie','Liberté'],['Rhythm','Energy','Freedom'],['إيقاع','طاقة','حرية'])
  words.querySelectorAll('span').forEach((line,i)=>line.textContent=copy[i])
  const teachers=publicPublished(getData().teachers)
  const key=name=>String(name||'').trim().toLowerCase()
  const photo=person=>cleanField(person?.imageurl)||cleanField(person?.imageUrl)
  const story=document.querySelector('#school-story')
  const founder=teachers.find(t=>/^tar[ae]k bouzid$/i.test(t.name?.trim()))
  story.hidden=h.showStory===false||!founder||!photo(founder)
  if(story.hidden){story.replaceChildren();return}
  story.innerHTML=`<div class="archive-photo">
      <img loading="lazy" src="${escapeHTML(photo(founder))}" alt="Tarek Bouzid">
      <span aria-hidden="true">2019</span></div>
    <div class="archive-copy">
      <p class="archive-label">${ui('L’école','The school','المدرسة')} &nbsp; / &nbsp; SFAX · TN</p>
      <h2>${ui('Tout a commencé','It started','البداية كانت')} <em>${ui('à Sfax.','in Sfax.','في صفاقس.')}</em></h2>
      <p>${ui('En 2019, le danseur et chorégraphe Tarek Bouzid fonde Solid Dance School à Sfax. Du breaking à la danse contemporaine, ses créations mêlent la danse, le théâtre et les arts visuels.','Dancer and choreographer Tarek Bouzid founded Solid Dance School in Sfax in 2019. His work brings breaking and contemporary dance into conversation with theatre and visual art.','أسّس الراقص ومصمّم الرقصات طارق بوزيد مدرسة سوليد في صفاقس سنة 2019. تجمع أعماله بين البريكينغ والرقص المعاصر والمسرح والفنون البصرية.')}</p>
      <button type="button" aria-haspopup="dialog">${ui('Découvrir Tarek Bouzid','Meet Tarek Bouzid','تعرّف على طارق بوزيد')} ↗</button>
    </div>`
  story.querySelector('img').onerror=()=>story.hidden=true
  story.querySelector('button').onclick=()=>{
    const card=[...document.querySelectorAll('.team-card')].find(c=>key(c.querySelector('.team-name').textContent)===key(founder.name))
    card?.click()
  }
}
