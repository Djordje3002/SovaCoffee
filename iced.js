/* Iced drinks — selection follows the pointer or keyboard on large screens.
   On phones each photograph gets its own stretch of native scrolling. */
;(() => {
  const bar = document.getElementById('iced')
  const drinks = [
    {
      title:'Espresso', accent:'tonic', photo:'tonic', coffee:0, bean:'Guji Bloom',
      notes:'Orange peel · Tonic water', time:'3 min',
      ingredients:['120 ml chilled tonic water','36 g freshly pulled espresso','1 strip of orange peel','Ice cubes'],
      method:'Fill a tall glass with ice and pour in the tonic. Let the fizz settle. Pour the espresso slowly over a cube to hold the two layers apart. Twist the peel over the glass and tuck it into the rim.'
    },
    {
      title:'Vanilla', accent:'cloud', photo:'latte', coffee:1, bean:'Huila Cacao',
      notes:'Vanilla · Oat milk', time:'4 min',
      ingredients:['150 ml cold oat milk','10 ml vanilla syrup','36 g freshly pulled espresso','Ice cubes'],
      method:'Stir the vanilla into half the oat milk. Fill a tumbler with ice, then pour in the sweetened milk and the espresso. Froth the remaining cold milk and spoon the foam on top.'
    },
    {
      title:'Cherry', accent:'cold brew', photo:'cherry', coffee:2, bean:'Nyeri Ruby',
      notes:'Sour cherry · Cold brew', time:'2 min',
      ingredients:['45 ml tart cherry juice','120 ml ready-to-drink cold brew','2 fresh cherries','Ice cubes'],
      method:'Pour the cherry juice into a chilled glass. Pack the glass with ice and slowly add the cold brew over the back of a spoon. Finish with the cherries and stir just before drinking.'
    }
  ]
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const mobile = matchMedia('(max-width:760px), (max-aspect-ratio:4/5)')
  const arrow = '<svg aria-hidden="true"><use href="#arr"/></svg>'
  const title = d => d.title+' <em>'+d.accent+'</em>'
  bar.innerHTML = '<div class="ice-gallery">'+drinks.map((d,i)=>
    '<button type="button" class="ice-card" aria-haspopup="dialog" aria-label="Read the '+d.title+' '+d.accent+' recipe">'+
      '<img loading="lazy" decoding="async" alt="" src="assets/'+d.photo+'.jpg">'+
      '<span class="ice-index">0'+(i+1)+' &nbsp; / &nbsp; Iced drinks</span>'+
      '<span class="ice-caption"><span class="ice-title">'+title(d)+'</span>'+
      '<span class="ice-notes">'+d.notes+'</span></span>'+
      '<span class="ice-open"><span>View recipe</span>'+arrow+'</span>'+
    '</button>').join('')+'</div>'
  const cards = Array.from(bar.querySelectorAll('button'))
  const images = cards.map(card=>card.querySelector('img'))
  const dialog = document.createElement('dialog')
  dialog.id = 'ice-recipe'
  dialog.setAttribute('aria-labelledby','ice-name')
  document.body.append(dialog)
  let index = 0, override = false, frame = 0, visible = false
  function select(i){
    index=i
    cards.forEach((c,j)=>c.classList.toggle('ice-active',j===i))
  }
  function read(i){
    const d=drinks[i]
    select(i)
    dialog.innerHTML='<div class="ice-sheet">'+
      '<img class="ice-print" alt="" src="assets/'+d.photo+'.jpg">'+
      '<div class="ice-copy"><div class="label">1 serving &nbsp; · &nbsp; '+d.time+'</div>'+
      '<h2 id="ice-name">'+title(d)+'</h2>'+
      '<ul>'+d.ingredients.map(s=>'<li>'+s+'</li>').join('')+'</ul>'+
      '<p>'+d.method+'</p><button class="cta">Shop '+d.bean+arrow+'</button></div>'+
      '<button class="ice-close" aria-label="Close recipe" autofocus><svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19"/></svg></button></div>'
    dialog.querySelector('.ice-close').onclick=()=>dialog.close()
    dialog.querySelector('.cta').onclick=()=>{
      dialog.close()
      window.showCoffee(d.coffee)
    }
    dialog.showModal()
    dialog.scrollTop=0
  }
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  cards.forEach((card,i)=>{
    card.onclick=()=>read(i)
    card.onpointerenter=e=>{
      if(e.pointerType==='mouse'&&!mobile.matches){override=true;select(i)}
    }
    card.onfocus=()=>{override=true;select(i)}
    card.onkeydown=e=>{
      if(!['ArrowRight','ArrowLeft'].includes(e.key))return
      e.preventDefault()
      cards[(i+(e.key==='ArrowRight'?1:2))%3].focus()
    }
  })
  bar.onpointerleave=()=>{override=false}
  const clamp = n=>Math.max(-1,Math.min(1,n))
  function paint(){
    frame=0
    const vh=innerHeight
    const boxes=mobile.matches?cards.map(c=>c.getBoundingClientRect()):[bar.getBoundingClientRect()]
    const offset=box=>clamp((vh-box.height-2*box.top)/(vh+box.height))
    const p=offset(boxes[0])
    if(!mobile.matches&&!override&&!dialog.open&&!bar.contains(document.activeElement)){
      const next=p<-.22?0:p<.28?1:2
      if(next!==index)select(next)
    }
    images.forEach((img,i)=>{
      const t=mobile.matches?offset(boxes[i]):p
      img.style.translate='0 '+(motion.matches?0:t*6)+'%'
    })
  }
  function queue(){
    if(!frame&&visible&&!motion.matches)frame=requestAnimationFrame(paint)
  }
  select(0)
  if('IntersectionObserver'in window){
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      if(visible)bar.classList.add('in-view')
      queue()
    },{rootMargin:'80px'})
    observer.observe(bar)
    bar.classList.add('ice-intro')
  }else visible=true
  window.addEventListener('scroll',queue,{passive:true})
  window.addEventListener('resize',queue)
  motion.addEventListener('change',paint)
  queue()
})()

;(() => {
  const list=document.querySelector('.chapter-list')
  document.addEventListener('click',e=>{
    if(!list.contains(e.target)||e.target.closest('a'))list.open=false
  })
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&list.open){
      list.open=false
      list.querySelector('summary').focus()
    }
  })
  document.addEventListener('focusin',e=>{if(!list.contains(e.target))list.open=false})
})()
