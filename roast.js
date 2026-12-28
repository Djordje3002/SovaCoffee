;(() => {
  const root = document.querySelector('#roast')
  if (!root) return
  const profiles = [
    {name:'Light', notes:'Citrus & jasmine', text:'A shorter roast keeps the bright, floral notes in the foreground.', body:2, brightness:5},
    {name:'Medium', notes:'Caramel & cherry', text:'A little longer in the drum draws out sweetness while keeping a touch of fruit.', body:3, brightness:3},
    {name:'Dark', notes:'Cocoa & spice', text:'Deeper roasting softens the acidity and brings a bittersweet finish.', body:5, brightness:1}
  ]
  const marks = Array.from({length:73}, (_,i) =>
    '<path d="M120 8v'+(i%36===0?10:i%6===0?7:3)+'" transform="rotate('+(i-36)*3+' 120 120)"/>').join('')
  const flecks = Array.from({length:23}, (_,i) => {
    const distance=35+(i*13)%24
    const angle=i*2.4
    const x=50+Math.cos(angle)*distance, y=50+Math.sin(angle)*distance
    return '<i style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%;width:'+(0.6+i%5*.24)+'%;animation-delay:-'+(i*1.21).toFixed(2)+'s;animation-duration:'+(4+i%5)+'s"></i>'
  }).join('')
  root.setAttribute('aria-labelledby','roast-heading')
  root.innerHTML = `
    <div class="rs-frame">
      <div class="rs-intro">
        <h2 id="roast-heading" class="label">Roast study</h2>
        <div class="rs-title" aria-hidden="true"><span>Light</span> <em>roast.</em></div>
      </div>
      <div class="rs-choices" role="group" aria-label="Choose roast level">
        ${profiles.map(p=>'<button type="button" aria-pressed="false"><i></i>'+p.name+'</button>').join('')}
      </div>
      <div class="rs-dial" aria-hidden="true">
        <svg viewBox="0 0 240 240" fill="none" stroke="currentColor">
          <circle cx="120" cy="120" r="98" stroke-width=".35" opacity=".18"/>
          <g stroke-width=".55" opacity=".48">${marks}</g>
          <path class="rs-arc" d="M8.73 156.16 A117 117 0 1 1 231.27 156.16" pathLength="1"/>
          <circle class="rs-needle" cx="120" cy="3" r="2.3" fill="var(--rust)" stroke="none"/>
        </svg>
        <div class="rs-grain"><img loading="lazy" alt="" src="assets/bean.jpg" width="724" height="724"></div>
        <div class="rs-chaff">${flecks}</div>
      </div>
      <div class="rs-profile" aria-live="polite" aria-atomic="true">
        <div class="rs-sense"><span class="rs-access"></span>In the cup</div>
        <h3></h3><p></p>
        <dl>
          <div><dt>Body</dt><dd><i></i></dd></div>
          <div><dt>Brightness</dt><dd><i></i></dd></div>
        </dl>
      </div>
    </div>`
  const find = selector => root.querySelector(selector)
  const frame=find('.rs-frame'), img=find('.rs-grain img'), grain=find('.rs-grain')
  const needle=find('.rs-needle'), arc=find('.rs-arc'), chaff=find('.rs-chaff')
  const choices=Array.from(root.querySelectorAll('button'))
  const scales=Array.from(root.querySelectorAll('dd'))
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = t => Math.max(0,Math.min(1,t))
  let position=0, goal=0, current=-1, last=0, raf=0, manual=null
  function profile(i){
    if(i===current)return
    current=i
    const p=profiles[i]
    choices.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))
    find('.rs-title span').textContent=p.name
    find('.rs-access').textContent=p.name+' roast. '
    find('h3').textContent=p.notes
    find('p').textContent=p.text
    scales.forEach((item,j)=>{
      const value=j?p.brightness:p.body
      item.setAttribute('aria-label',value+' out of 5')
      item.firstElementChild.style.transform='scaleX('+value/5+')'
    })
    if(!reduce.matches){
      for(const node of [find('.rs-title span'),find('h3'),find('p')]){
        node.getAnimations().forEach(a=>a.cancel())
        node.animate([{opacity:.15,transform:'translateY(.18em)'},{opacity:1,transform:'none'}],
          {duration:440,easing:'cubic-bezier(.16,.74,.2,1)'})
      }
    }
  }
  function draw(now){
    raf=0
    const dt=Math.min((now-last)*.001,.065)
    last=now
    position+= (goal-position)*(1-Math.exp(-dt*8))
    if(reduce.matches || Math.abs(position-goal)<.0006)position=goal
    const t=position
    frame.style.setProperty('--rs-heat',t.toFixed(4))
    // Preserve the white point of the cutout while deepening its midtones.
    img.style.filter='saturate(' +(.89-.47*t)+') brightness('+(1.49-.62*t)+') contrast('+(1.02+Math.max(0,t-.5)*.91)+')'
    grain.style.transform='rotate('+(-41+92*t)+'deg) scale('+(1+.078*Math.sin(t*Math.PI))+')'
    needle.style.transform='rotate('+(-108+216*t)+'deg)'
    arc.style.strokeDashoffset=String(1-t)
    chaff.style.transform='rotate('+(-18+80*t)+'deg)'
    if(manual===null)profile(Math.round(2*t))
    if(position!==goal)request()
  }
  function request(){
    if(!raf&&!document.hidden)raf=requestAnimationFrame(draw)
  }
  function track(){
    const box=root.getBoundingClientRect()
    const showing=box.top<innerHeight&&box.bottom>0
    frame.classList.toggle('rs-visible',showing)
    if(!showing){manual=null;return}
    if(manual!==null && Math.abs(scrollY-manual)>56)manual=null
    if(manual!==null || reduce.matches)return
    const span=box.height-frame.offsetHeight
    goal=span>1 ? clamp((frame.offsetTop/span-.09)/.82) : clamp((innerHeight*.82-box.top)/(box.height+innerHeight*.5))
    request()
  }
  choices.forEach((button,i)=>button.addEventListener('click',()=>{
    manual=scrollY
    goal=i/2
    profile(i)
    request()
  }))
  window.addEventListener('scroll',track,{passive:true})
  window.addEventListener('resize',track)
  document.addEventListener('visibilitychange',track)
  reduce.addEventListener('change',()=>{manual=null;track();request()})
  profile(0)
  track()
  request()
})()
