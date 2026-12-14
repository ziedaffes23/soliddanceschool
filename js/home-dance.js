// Localised practice prompts and a silent eight-count metronome.
const homeDance = (() => {
  let timer, count = 0, move = 0
  const beats = document.getElementById('counts')
  const phrases = document.getElementById('phrases')
  const stops = matchMedia('(prefers-reduced-motion: reduce)')
  function stop(){
    clearInterval(timer)
    timer = null
    const button = beats.querySelector('button')
    if(button) button.textContent = '▶  ' + ui('Démarrer','Start','ابدأ')
    beats.classList.remove('running')
  }
  function mark(){
    beats.querySelectorAll('li').forEach((li,i)=>li.classList.toggle('now',i===count))
    beats.querySelector('output').textContent = count % 2 ? ui('Touche','Tap','لمسة') :
      count % 4 ? ui('À gauche','Step left','خطوة لليسار') : ui('À droite','Step right','خطوة لليمين')
  }
  function rhythm(){
    beats.innerHTML = `<div><p class="dance-tag">01 / ${ui('Musicalité','Musicality','الإيقاع')}</p>
      <h2>${ui('En huit temps.','Count to eight.','ثماني عدّات.')}</h2>
      <p>${ui('Un pas à droite, ramène le pied gauche et touche le sol. Inverse le mouvement et répète.','Step right, bring your left foot in and tap. Reverse the move and repeat.','اخطُ يمينًا وقرّب قدمك اليسرى لتلمس الأرض. اعكس الحركة وكرّرها.')}</p></div>
      <div class="counter"><output aria-live="off"></output>
      <ol dir="ltr">${Array.from({length:8},(_,i)=>'<li>'+(i+1)+'</li>').join('')}</ol>
      <div><button type="button"></button><select aria-label="${ui('Tempo','Tempo','السرعة')}">
      ${[72,96,120].map(n=>`<option value="${n}" ${n===96?'selected':''}>${n} BPM</option>`).join('')}</select></div></div>`
    const button = beats.querySelector('button')
    const tempo = beats.querySelector('select')
    function start(){
      stop()
      count = 0
      mark()
      beats.classList.add('running')
      button.textContent = 'Ⅱ  ' + ui('Arrêter','Stop','توقّف')
      timer = setInterval(()=>{count=(count+1)%8;mark()},60000/Number(tempo.value))
    }
    button.onclick = ()=>timer ? stop() : start()
    tempo.onchange = ()=>{if(timer) start()}
    stop()
    count = 0
    mark()
  }
  function phrase(){
    const items = [
      [ui('Vague','Wave','موجة'),ui('Fais voyager une vague du bout des doigts jusqu’à l’autre main, en passant par les épaules.','Send a wave from your fingertips through your shoulders and out to the other hand.','مرّر موجة من أطراف أصابعك عبر كتفيك وصولاً إلى اليد الأخرى.'),'M0 150 C130 -130 230 430 360 150 S590 430 720 150'],
      [ui('Rebond','Bounce','ارتداد'),ui('Sur chaque temps, plie légèrement les genoux. Laisse tes épaules suivre le rebond.','Soften your knees on each beat. Let your shoulders follow the bounce.','اثنِ ركبتيك قليلاً مع كلّ نبضة ودع كتفيك يتبعان الحركة.'),'M0 235 Q90 -135 180 235 Q270 -135 360 235 Q450 -135 540 235 Q630 -135 720 235'],
      [ui('Arrêt','Freeze','ثبات'),ui('Improvise pendant sept temps. Au huitième, fige ta pose et tiens-la jusqu’au prochain temps fort.','Freestyle for seven counts. Freeze on eight and hold until the next downbeat.','ارتجل لسبع عدّات. اثبت في العدّة الثامنة حتى بداية الجملة التالية.'),'M0 155 H115 L160 50 L208 245 L285 70 L346 212 L405 155 H720']
    ]
    const [name,copy,path]=items[move]
    phrases.innerHTML=`<div class="trace"><svg viewBox="0 0 720 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      ${Array.from({length:17},(_,i)=>`<path d="${path}" transform="translate(0 ${(i-8)*7})" pathLength="1" style="--i:${i}"/>`).join('')}</svg></div>
      <div class="move-copy"><p class="dance-tag">02 / ${ui('Improvisation','Improvisation','ارتجال')}</p>
      <div aria-live="polite"><h2>${name}.</h2><p>${copy}</p></div>
      <div class="move-controls" dir="ltr"><button aria-label="${ui('Précédent','Previous','السابق')}">←</button> 0${move+1} / 03 <button aria-label="${ui('Suivant','Next','التالي')}">→</button></div></div>`
    phrases.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
      move=(move+(i?1:2))%3
      phrase()
      phrases.querySelectorAll('button')[i].focus({preventScroll:true})
    })
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  window.addEventListener('pagehide',stop)
  const observer = new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(target===beats && !isIntersecting)stop()
      if(isIntersecting && !stops.matches)target.classList.add('onstage')
    }
  })
  observer.observe(beats)
  observer.observe(phrases)
  return h=>{
    stop()
    beats.hidden=h.showCounts===false
    phrases.hidden=h.showPhrases===false
    if(!beats.hidden)rhythm()
    if(!phrases.hidden)phrase()
  }
})()
