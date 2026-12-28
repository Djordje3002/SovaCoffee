;(() => {
  'use strict'
  const section = document.getElementById('origins')
  const places = [
    ['Guji', 'Ethiopia', 'Guji Bloom', 'Mandarin, jasmine, wild honey'],
    ['Huila', 'Colombia', 'Huila Cacao', 'Cherry, dark chocolate, almond'],
    ['Nyeri', 'Kenya', 'Nyeri Ruby', 'Blackcurrant, grapefruit, cane sugar']
  ]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#arr"/></svg>'
  section.setAttribute('aria-label','Coffee origins')
  section.setAttribute('aria-roledescription','carousel')
  section.innerHTML = `
    <div class="or-land" aria-hidden="true">
      ${places.map(([name],i) => `
        <div class="or-slide"${i===0?' data-front':''}>
          <img src="assets/${name.toLowerCase()}.jpg" alt="" loading="lazy" decoding="async">
        </div>`).join('')}
    </div>
    <div class="or-top">
      <span class="or-kicker">At origin</span>
      <div class="or-index" role="group" aria-label="Choose a region">
        <span class="or-current" aria-hidden="true">01</span>
        ${places.map(([name,country])=>`<button type="button" aria-label="${name}, ${country}"></button>`).join('')}
        <span aria-hidden="true">03</span>
      </div>
    </div>
    <div class="or-body" aria-live="polite" aria-atomic="true">
      <h2><span class="or-name"></span><span class="or-country"></span></h2>
      <p class="or-notes"></p>
    </div>
    <div class="or-actions">
      <button type="button" class="or-open" aria-haspopup="dialog"><span></span>${arrow}</button>
      <div class="or-buttons">
        <button type="button" aria-label="Previous origin">${arrow}</button>
        <button type="button" aria-label="Next origin">${arrow}</button>
      </div>
    </div>`
  const all = selector => [...section.querySelectorAll(selector)]
  const slides = all('.or-slide')
  const steps = all('.or-index button')
  const [previous,next] = all('.or-buttons button')
  const opener = section.querySelector('.or-open')
  const current = section.querySelector('.or-current')
  const [name,country,notes] = all('.or-body span,.or-notes')
  const elements = [name,country,notes,opener.querySelector('span')]
  let index = 0
  function reveal(){
    if(reduced.matches) return
    elements.forEach((el,i)=>{
      el.getAnimations().forEach(anim => anim.cancel())
      el.animate([
        {opacity:0,transform:'translateY(24px)',clipPath:'inset(-16% -12% 100% -15%)'},
        {opacity:1,transform:'translateY(0)',clipPath:'inset(-16% -12% -35% -15%)'}
      ], {duration:840,delay:i*65,easing:'cubic-bezier(.18,.88,.22,1)',fill:'backwards'})
    })
  }
  function select(n,initial=false){
    const target = (n+places.length)%places.length
    if(!initial && index===target) return
    const dir = n>index ? 1 : -1
    const incoming = slides[target]
    const outgoing = slides[index]
    for(const slide of slides){
      slide.getAnimations().forEach(a => a.cancel())
      slide.toggleAttribute('data-front',slide===incoming)
      slide.toggleAttribute('data-back',slide===outgoing && !initial)
    }
    index = target
    const [region,origin,product,tastes] = places[index]
    name.textContent = region
    country.textContent = origin
    notes.textContent = tastes
    elements[3].textContent = 'Explore '+product
    current.textContent = '0'+(index+1)
    steps.forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)))
    if(!initial && !reduced.matches){
      const timing = {duration:1000,easing:'cubic-bezier(.65,0,.15,1)'}
      incoming.animate([
        {clipPath:dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',transform:'scale(1.1)'},
        {clipPath:'inset(0 0 0 0)',transform:'scale(1)'}
      ],timing)
      outgoing.animate([{transform:'scale(1)'},{transform:'scale(1.055)'}],timing)
      reveal()
    }
  }
  select(0,true)
  previous.onclick = ()=>select(index-1)
  next.onclick = ()=>select(index+1)
  opener.onclick = ()=>window.showCoffee(index)
  steps.forEach((button,i)=>button.onclick=()=>select(i))
  section.addEventListener('keydown', event=>{
    if(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if(event.key==='ArrowLeft' || event.key==='ArrowRight'){
      event.preventDefault()
      select(index+(event.key==='ArrowLeft'?-1:1))
      if(steps.includes(event.target)) steps[index].focus({preventScroll:true})
    }
  })

  let touch
  section.addEventListener('touchstart',event=>{
    touch = event.touches.length===1 && !event.target.closest('button') ? event.touches[0] : null
  },{passive:true})
  section.addEventListener('touchcancel',()=>{touch=null},{passive:true})
  section.addEventListener('touchend',event=>{
    if(!touch || event.touches.length) return
    const dx=event.changedTouches[0].clientX-touch.clientX
    const dy=event.changedTouches[0].clientY-touch.clientY
    touch=null
    if(Math.abs(dx)>Math.max(42,Math.abs(dy)*1.6)) select(index+(dx<0?1:-1))
  },{passive:true})

  // Move only the landscape. Navigation stays in the normal scroll flow.
  const land = section.querySelector('.or-land')
  let frame = 0, visible = false, entered = false
  function sync(){
    if(frame || !visible) return
    frame = requestAnimationFrame(()=>{
      frame = 0
      const rect = section.getBoundingClientRect()
      const offset = (innerHeight-rect.height-2*rect.top)/(innerHeight+rect.height)
      const shift = Math.min(1,Math.max(-1,offset))*rect.height*.09
      land.style.transform = reduced.matches ? 'none' : 'translateY('+shift+'px)'
    })
  }
  function watch(show){
    visible = show
    if(show && !entered){
      entered = true
      reveal()
    }
    sync()
  }
  if('IntersectionObserver' in window){
    const observer = new IntersectionObserver(([entry])=>watch(entry.isIntersecting))
    observer.observe(section)
  }else watch(true)
  window.addEventListener('scroll',sync,{passive:true})
  window.addEventListener('resize',sync)
  reduced.addEventListener('change',sync)
})()
