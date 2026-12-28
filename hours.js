'use strict'
;(() => {
  const $=selector=>document.querySelector(selector)
  const methods=Array.from(document.querySelectorAll('.methods button'))
  const timer=$('#timer'), start=$('#toggle-clock'), reset=$('#reset-clock')
  const dose=$('#dose'), phase=$('#phase'), readout=$('#clock')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const pad=n=>String(n).padStart(2,'0')
  const clamp=n=>Math.min(1,Math.max(0,n))

  // Each cue starts at the given second. Use the weight selected in the guide.
  function plan(method,g){
    switch(method){
      case 1:return [
        [0,'Steep','Pour in '+g*15+' g of water, stir gently and leave the plunger up.'],
        [225,'Press','Lower the plunger slowly. Stop when it reaches the grounds.'],
        [240,'Ready','Pour the coffee into your cup or a carafe.']
      ]
      case 2:return [
        [0,'Extract','Start the shot and watch the scale. Aim for '+g*2+' g of espresso.'],
        [22,'Check yield','Stop the shot when it reaches '+g*2+' g. The weight matters more than the clock.'],
        [28,'Ready','Check your yield against '+g*2+' g. Stir once before tasting.']
      ]
      default:return [
        [0,'Bloom','Wet the grounds evenly with '+g*3+' g of water and wait for the bubbles to settle.'],
        [30,'First pour','Pour in circles from the centre out until the scale reads '+g*9+' g.'],
        [80,'Final pour','Pour slowly up to '+g*16+' g in total. Keep the stream clear of the paper.'],
        [125,'Drain','Let the last drops fall through the filter.'],
        [180,'Ready','Lift the dripper, swirl the coffee and serve.']
      ]
    }
  }

  let cues, key, total, startedAt, elapsed=0, job=0, lastSecond=-1, cue=-1
  function paint(){
    const seconds=elapsed+(job ? performance.now()-startedAt : 0)/1000
    const remaining=Math.max(0,Math.ceil(total-seconds))
    if(remaining!==lastSecond){
      readout.textContent=pad(Math.floor(remaining/60))+':'+pad(remaining%60)
      lastSecond=remaining
    }
    $('#sweep').style.strokeDashoffset=1-clamp(seconds/total)
    let index=0
    while(index+1<cues.length && seconds>=cues[index+1][0])index++
    if(index!==cue){
      cue=index
      phase.textContent=cues[index][1]
      $('#instruction').textContent=cues[index][2]
      if(!motion.matches)$('#instruction').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:480})
    }
    if(remaining===0 && job){
      clearInterval(job)
      job=0;elapsed=total
      start.textContent='Brew again'
    }
  }
  function rewind(){
    clearInterval(job)
    job=0;elapsed=0;cue=-1
    start.textContent='Start timer'
    reset.disabled=true
    paint()
  }
  function loadRecipe(){
    const method=methods.findIndex(button=>button.getAttribute('aria-pressed')==='true')
    const grams=Number(dose.value)
    if(key===method+'-'+grams)return
    key=method+'-'+grams
    cues=plan(method,grams)
    total=cues[cues.length-1][0]
    $('#method').textContent='Brew timer · '+grams+' g'
    $('#phase-index').textContent=methods[method].textContent
    rewind()
  }
  start.addEventListener('click',()=>{
    if(job){
      elapsed+=(performance.now()-startedAt)/1000
      clearInterval(job)
      job=0
      start.textContent=elapsed>=total?'Brew again':'Resume'
    }else{
      if(elapsed>=total)rewind()
      startedAt=performance.now()
      job=setInterval(paint,125)
      start.textContent='Pause'
      reset.disabled=false
    }
    paint()
  })
  reset.addEventListener('click',rewind)
  methods.forEach(button=>button.addEventListener('click',loadRecipe))
  dose.addEventListener('input',loadRecipe)
  document.addEventListener('visibilitychange',()=>{if(job)paint()})
  loadRecipe()

  // An engraved landscape, drawn in three independently moving planes.
  const curves=[
    'M-80 170 C310 238 450 30 770 123 S1250 110 1440 46 Q1575 9 1690 64',
    'M-80 72 C170 2 366 224 675 164 S1000 98 1210 181 Q1430 230 1690 112',
    'M-80 135 Q150 245 420 205 T920 216 C1220 292 1400 88 1690 125'
  ]
  const sky=$('.hills')
  sky.innerHTML=curves.map((d,i)=>{
    const lines=Array.from({length:24},(_,j)=>'<path d="'+d+'" transform="translate(0 '+(j*6.5+j*j*.22)+')"/>').join('')
    return '<g><path d="'+d+'V440H-80Z" fill="'+['#a54729','#84331c','#602617'][i]+'" stroke="none"/>'+lines+'</g>'
  }).join('')
  const layers=Array.from(sky.children)
  const story=$('#story'), light=$('.dust')
  light.innerHTML=Array.from({length:29},(_,i)=>'<i style="left:'+(8+i*37%61)+'%;top:'+(20+i*41%68)+'%;animation-delay:-'+(i*3.7)+'s;animation-duration:'+(6+(i%9))+'s"></i>').join('')
  let frame=0
  function animateScroll(){
    frame=0
    if(motion.matches)return
    const a=timer.getBoundingClientRect(),b=story.getBoundingClientRect()
    if(a.bottom>0&&a.top<innerHeight){
      const pct=clamp((innerHeight-a.top)/(innerHeight+a.height))
      const rise=1-Math.pow(1-clamp(pct*2.7),3)
      $('.sun-face').style.transform='translateY('+(52-52*rise)+'%) scale('+(1.04-.04*rise)+')'
      layers.forEach((g,i)=>g.setAttribute('transform','translate('+((pct-.5)*(i+1)*38)+' '+((1-rise)*(i+1)*22)+')'))
    }
    if(b.bottom>0&&b.top<innerHeight){
      const t=clamp((innerHeight-b.top)/(innerHeight+b.height))
      $('.story-photo img').style.transform='translateY('+(t*13-6.5)+'%) scale('+(1.24-t*.09)+')'
    }
  }
  function queue(){if(!frame)frame=requestAnimationFrame(animateScroll)}
  window.addEventListener('scroll',queue,{passive:true})
  window.addEventListener('resize',queue)
  motion.addEventListener('change',queue)
  queue()
  // All content is visible by default, including when scripting is unavailable.
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      const el=entry.target
      reveal.unobserve(el)
      if(motion.matches)continue
      if(el.classList.contains('story-photo')){
        el.animate([{clipPath:'inset(12% 18% 12% 18% round 50%)'},{clipPath:'inset(0% 0% 0% 0% round 0%)'}],{duration:1450,easing:'cubic-bezier(.15,.72,.22,1)'})
      }else{
        Array.from(el.children).forEach((child,i)=>{
          child.animate([{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],
            {duration:820,delay:80*i,easing:'cubic-bezier(.16,.74,.2,1)',fill:'backwards'})
        })
      }
    }
  },{threshold:.07})
  document.querySelectorAll('#guide>div,.time-copy,.story-copy,.story-photo').forEach(el=>reveal.observe(el))
})()
