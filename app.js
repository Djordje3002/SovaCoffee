'use strict'
;(() => {
  const $ = s => document.querySelector(s)
  const $$ = s => Array.from(document.querySelectorAll(s))
  const chapters = [
    ['Specialty coffee roasters','From bean','to <em>cup.</em>','Three single origins, roasted in small batches in Belgrade.','Shop coffee','#shop'],
    ['The grind','Freshly','<em>ground.</em>','Grind just before brewing. A medium grind lets the water carry the sweetness through.','Brew guide','#guide'],
    ['The bloom','Let it','<em>bloom.</em>','Wet the grounds and wait thirty seconds. Those tiny bubbles are trapped gas escaping.','Set your ratio','#guide'],
    ['The pour','Slow and','<em>steady.</em>','Our pick for a milk coffee is Huila Cacao. Its dark chocolate finish comes through in every sip.','Meet Huila Cacao','#shop'],
    ['The first sip','Take your','<em>time.</em>','As the cup cools, the fruit comes forward. Look for a little cherry behind the chocolate.','Find your coffee','#shop']
  ]
  const canvas = $('#ritual'), ctx = canvas.getContext('2d'), home=$('#home')
  const play=$('#play'), next=$('#next'), menu=$('#menu'), copy=$('.editorial')
  const steps=$$('.steps button'), reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const portrait=matchMedia('((max-width:760px) or (max-aspect-ratio:4/5)) and (not ((max-height:530px) and (orientation:landscape)))')
  const clamp = (x,a=0,b=1) => Math.min(b,Math.max(a,x))
  const smooth = x => {const f=clamp(x);return f*f*(3-2*f)}
  let w,h,limit,unit,scale,draw,visible=true,active=-1,raf=0,last=0,time=0
  let progress=0,playing=false,elapsed=0,dx=0,dy=0,px=0,py=0
  function updateChapter(index){
    active=index
    const [sub,first,second,detail,cta,href]=chapters[index]
    $('#sub').textContent=sub
    $('h1 span').textContent=first
    $('h1 span+span').innerHTML=second
    $('#detail').textContent=detail
    $('#discover span').textContent=cta
    $('#discover').href=href
    $('#number').textContent='0'+(index+1)
    $('#next span').textContent=index===4?'See the roasts':'Scroll to brew'
    steps.forEach((b,i)=>i===index?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))
    if(!reduce.matches){
      for(const [i,el] of $$('#sub,h1 span,#detail,#discover,#number').entries()){
        el.getAnimations().forEach(a=>a.cancel())
        el.animate([{opacity:0,transform:'translateY(14px)',filter:'blur(3px)'},{opacity:1,transform:'none',filter:'none'}],
          {fill:'backwards',duration:540,delay:i*53,easing:'cubic-bezier(.16,.8,.2,1)'})
      }
    }
  }
  function schedule(){if(!raf && !document.hidden)raf=requestAnimationFrame(render)}
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight
    scale=Math.min(devicePixelRatio,2,Math.sqrt(2700000/(w*h)))
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
    ctx.setTransform(scale,0,0,scale,0,0)
    limit=home.offsetHeight-h
    unit=limit/4.38
    if(!playing)progress=clamp(scrollY/unit,0,4)
    schedule()
  }
  // Keep film playback and native scrolling on the same timeline so either
  // can take over mid-pour without moving to the nearest chapter.
  function stop(){
    if(!playing)return
    playing=false
    play.classList.remove('running')
    $('#play span').textContent='Play film'
    $('#play circle').style.strokeDashoffset=100
    schedule()
  }
  function go(i){
    stop()
    if(i>4){$('#shop').scrollIntoView();return}
    window.scrollTo({top:Math.max(i,0)*unit,behavior:reduce.matches?'instant':'smooth'})
  }
  function filmEase(f){return .36*f+.64*smooth((f-.11)/.78)}
  function filmOffset(progress){
    if(progress===0)return 0
    let a=0,b=1
    for(let i=0;i<15;i++){
      const m=(a+b)/2
      if(filmEase(m)<progress%1)a=m
      else b=m
    }
    return 1.3+(Math.floor(progress)+a)*4.4
  }
  play.onclick=()=>{
    if(playing){stop();return}
    if(progress>3.96)progress=time=0
    elapsed=filmOffset(progress)
    playing=true
    play.classList.add('running')
    $('#play span').textContent='Stop film'
    schedule()
  }
  next.onclick=()=>go(active+1)
  steps.forEach((el,i)=>el.onclick=()=>go(i))
  $('#discover').onclick=e=>{stop();if(active===3){e.preventDefault();window.showCoffee(1)}}
  function render(now){
    raf=0
    const dt=clamp((now-last)/1000,0,.055)
    last=now
    if(!visible||document.hidden)return
    const still=reduce.matches
    if(draw)time+=dt
    if(playing){
      elapsed+=dt
      const n=clamp((elapsed-1.3)/4.4,0,4),f=n%1
      progress=Math.floor(n)+filmEase(f)
      window.scrollTo({top:progress*unit,behavior:'instant'})
      $('#play circle').style.strokeDashoffset=100*(1-clamp(elapsed/21.6))
      if(elapsed>=21.6)stop()
    }else{
      const target=clamp(scrollY/unit,0,4)
      progress=still?Math.round(target):progress+(target-progress)*(1-Math.exp(-dt*8.6))
      if(Math.abs(target-progress)<.0005)progress=target
    }
    const index=Math.round(progress)
    if(index!==active)updateChapter(index)
    const strength=smooth((Math.abs(progress-index)-.26)/.24)
    copy.style.opacity=1-strength*.16
    const notes=smooth((progress-3.64)/.36)
    $('#notes').style.opacity=notes
    if(notes>0){
      $$('#notes span').forEach((tag,j)=>{
        const f=smooth((notes-j*.14)/.72)
        tag.style.opacity=f
        tag.style.translate=(1-f)*(90-j*10)+'px '+(1-f)*(j-1)*75+'px'
        tag.style.rotate=(1-f)*(j%2?23:-18)+'deg'
      })
    }
    px+=(dx-px)*(1-Math.exp(-dt*4));py+=(dy-py)*(1-Math.exp(-dt*4))
    const mobile=portrait.matches
    const x=w*(mobile?.5:.573)+(still?0:px*9)
    const y=h*(mobile?.597:.51)+(still?0:py*6)
    const width=w*(mobile?.93:.462)
    const height=h*(mobile?.562:.793)
    ctx.clearRect(0,0,w,h)
    if(draw)draw({progress,time,x,y,width,height,reduced:still})
    if(!still && draw && !document.querySelector('dialog[open]'))schedule()
  }
  const closeMenu=()=>menu.setAttribute('aria-expanded','false')
  menu.onclick=()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'))
  document.addEventListener('click',e=>{
    if(!menu.contains(e.target))closeMenu()
    if(e.target.closest('a,#menu,#bag,.sv-open'))stop()
  })
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'){closeMenu();stop()}
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||$('dialog[open]')||e.target.matches('input,textarea,select'))return
    if(['PageUp','PageDown','Home','End'].includes(e.key)||(e.key===' '&&!e.target.closest('button')))stop()
    if(scrollY<=limit+1 && e.key.startsWith('Arrow')){
      e.preventDefault()
      go(active+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1))
    }
  })
  for(const event of ['wheel','touchmove'])window.addEventListener(event,stop,{passive:true})
  function locate(){
    $('.top').classList.toggle('solid',scrollY>limit-2)
    visible=scrollY<limit+h
    if(visible)schedule()
  }
  window.addEventListener('scroll',locate,{passive:true})
  window.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'){dx=2*e.clientX/w-1;dy=2*e.clientY/h-1}
  })
  window.addEventListener('resize',resize)
  document.addEventListener('visibilitychange',schedule)
  document.addEventListener('close',schedule,true)
  reduce.addEventListener('change',()=>{stop();schedule()})
  resize()
  locate()
  const images={}
  Promise.all(['bean','cup','carafe'].map(name=>{
    const img=images[name]=new Image()
    img.src='assets/'+name+'.jpg'
    return img.decode()
  })).then(()=>{draw=createBrew(canvas,images);schedule()}).catch(()=>{
    canvas.style.background='center 62% / auto 45% no-repeat url(assets/cup.jpg)'
  })

  const methods=$$('.methods button'),dose=$('#dose')
  let selected=0
  function recipe(){
    const g=Number(dose.value)
    const [ratio,grind,minutes,tip]=[
      [16,'Medium','3 min','Wet the grounds with '+3*g+' g of water. Wait 30 seconds, then pour the rest in slow circles.'],
      [15,'Coarse','4 min','Add the water, stir once and let the grounds settle. Press slowly and decant the coffee.'],
      [2,'Fine','28 sec','Weigh the espresso in your cup. Stop the shot when the scale reaches '+2*g+' g.']
    ][selected]
    $('#liquid').textContent=selected===2?'Yield':'Water'
    $('#weight').textContent=g+' g'
    dose.setAttribute('aria-valuetext',g+' grams')
    $('#water').textContent=ratio*g+' g'
    $('#grind').textContent=grind
    $('#minutes').textContent=minutes
    $('#tip').textContent=tip
  }
  methods.forEach((button,i)=>button.onclick=()=>{
    selected=i
    methods.forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
    dose.max=i===2?'22':'50'
    recipe()
  })
  dose.oninput=recipe
  recipe()
})()
