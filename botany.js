/* A living coffee plate. Its stem, engraved leaves, petals and cherries are
   drawn at print scale once. Only the pose and pigments respond to scroll. */
;(() => {
  'use strict'
  const root = document.getElementById('botany')
  if (!root) return
  const seasons = [
    ['White', 'blossom.', 'After rain, small white flowers open along the branch. Their scent is close to jasmine.'],
    ['Green', 'fruit.', 'The petals fall. Each green cherry swells around a pair of seeds, the future coffee beans.'],
    ['Ripe', 'cherry.', 'Months later, the skin turns deep red. Pickers return to the same branch as each cherry ripens.']
  ]
  root.setAttribute('aria-labelledby','bot-heading')
  root.innerHTML = `
    <div class="bot-page">
      <div class="bot-copy">
        <div class="bot-caption">
          <span class="label">The coffee plant</span>
          <div aria-live="polite" aria-atomic="true"><h2 id="bot-heading"></h2><p></p></div>
        </div>
        <div class="bot-steps" role="group" aria-label="Stages of coffee growth">
          <button type="button">Blossom</button>
          <button type="button">Fruit</button>
          <button type="button">Harvest</button>
        </div>
      </div>
      <div class="bot-plate">
        <canvas role="img" aria-label="Coffee branch with glossy leaves"></canvas>
        <span class="bot-key"><b>FIG. 01</b>Coffea arabica</span>
        <button class="bot-inspect" type="button" aria-label="Magnify the coffee branch" aria-pressed="false">
          <svg viewBox="0 0 26 26" stroke="currentColor" stroke-width="1.4" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7.7"/><path d="M16.5 16.5 23 23M7.5 11h7"/><path d="M11 7.5v7"/>
          </svg>
        </button>
      </div>
    </div>`
  const $ = selector => root.querySelector(selector)
  const canvas=$('canvas'), ctx=canvas.getContext('2d')
  const page=$('.bot-page'), bar=$('.bot-steps'), inspect=$('.bot-inspect')
  const controls=Array.from(bar.children)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const {sin,cos,PI,abs,round,min,max}=Math, tau=2*PI
  const clamp = v => min(1,max(0,v))
  const mix = (a,b,t) => a+(b-a)*t
  function smooth(a,b,v) {
    const u=clamp((v-a)/(b-a))
    return u*u*(3-2*u)
  }
  let seed=1072
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function surface(w,h) {
    const tile=document.createElement('canvas')
    tile.width=w;tile.height=h
    return tile.getContext('2d')
  }
  function ramp(gradient,colors) {
    colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c))
    return gradient
  }
  function dot(c,x,y,w,h,fill,a=0) {
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=fill;c.fill()
  }
  function line(c,x,y,X,Y,color,w=1) {
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
  }
  function stipple(c,w,h,count) {
    for(let i=0;i<count;i++){
      c.fillStyle=random()<.49?'#ffffc227':'#2b1b0628'
      c.fillRect(random()*w,random()*h,.4+1.85*random(),.4+1.2*random())
    }
  }

  // Irregular margins, paired secondary veins and hundreds of fine hatch marks.
  function leaf(phase,tone) {
    const c=surface(800,420)
    const y=x=>204+25*sin(x*PI+phase)*sin(PI*x)-29*x*x
    const edge=(x,side)=>y(x)+side*Math.pow(max(0,sin(x*PI)),.79)*
      (149+23*sin(4*x+phase+side)+5*sin(x*45+phase*6)+3*cos(x*72-side))
    const X=x=>21+x*756
    const shades=[
      ['#334823','#728344','#9a9c4d','#233f26','#415b29','#1b3823'],
      ['#172f23','#3c633a','#6d8344','#1b3526','#355833','#142f23'],
      ['#677329','#a3a451','#bbac55','#465e26','#748434','#3f5927']
    ][tone]
    c.beginPath();c.moveTo(21,204)
    for (let i=1;i<=180;i++)c.lineTo(X(i/180),edge(i/180,-1))
    for (let i=180;i>=0;i--)c.lineTo(X(i/180),edge(i/180,1))
    c.closePath()
    c.fillStyle=ramp(c.createLinearGradient(0,24,24,372),shades)
    c.fill()
    c.strokeStyle='#253c20';c.lineWidth=2;c.stroke()
    c.clip()
    for(const side of [-1,1]){
      for(let i=0;i<220;i++){
        const x=i/220, end=x+.19*(1-x)+.025*sin(x*10+phase)
        c.beginPath()
        c.moveTo(X(x),y(x))
        c.quadraticCurveTo(X(x+.1*(1-x)),mix(y(x),edge(end,side),.77),X(end),edge(end,side))
        c.strokeStyle=i%3===0?'#ffefa22f':'#13271828'
        c.lineWidth=.7+random()*1.6;c.stroke()
      }
      for(let i=0;i<10;i++){
        const x=.027+i*.091+(side===1?.02:0), end=x+.18*(1-x)+.017
        const from=X(x), to=X(end), high=edge(end,side)
        c.beginPath()
        c.moveTo(from,y(x))
        c.bezierCurveTo(from+26,y(x)+side*19,from+(to-from)*.48,high-side*17,to+8,high)
        c.strokeStyle='#1c331b50';c.lineWidth=6;c.stroke()
        c.strokeStyle='#efe08396';c.lineWidth=2;c.stroke()
        for(let n=1;n<8;n++){
          const u=n/9
          const tx=mix(from,to,u*.8), ty=mix(y(x),high,u)
          line(c,tx,ty,tx+18+28*(1-x),ty-side*14,'#e0d17950',1.1)
        }
      }
    }
    for(let i=0;i<120;i++){
      const x=i/120
      line(c,X(x),y(x),X(x+1/120),y(x+1/120),'#192e15a1',13*(1-x)+2)
      line(c,X(x),y(x)-2,X(x+1/120),y(x+1/120)-2,'#ddd483',7*(1-x)+1.1)
    }
    c.fillStyle=ramp(c.createLinearGradient(0,0,745,0),['#161e0fea','#151f1234','#ffeb9a05','#e3c74b28'])
    c.fillRect(0,0,800,420)
    stipple(c,800,420,13600)
    return c.canvas
  }
  function fruit(progress) {
    const c=surface(188,228)
    const colors=[
      ['#d5d253','#a7b742','#648729','#32511a','#213412'],
      ['#ffdc70','#e8b432','#c56819','#973216','#552915'],
      ['#ff9050','#dc3421','#b41114','#780e11','#390e0b']
    ]
    const stop=progress<.5?0:1
    const shades=colors[stop].map((hex,i)=>{
      const next=colors[stop+1][i]
      const rgb=[1,3,5].map(k=>round(mix(parseInt(hex.slice(k,k+2),16),parseInt(next.slice(k,k+2),16),progress*2-stop)))
      return 'rgb('+rgb.join(',')+')'
    })
    c.beginPath()
    c.moveTo(90,12)
    c.bezierCurveTo(193,5,213,188,110,214)
    c.bezierCurveTo(16,235,-16,82,35,37)
    c.quadraticCurveTo(59,10,90,12)
    c.fillStyle=ramp(c.createRadialGradient(57,57,5,87,87,130),shades)
    c.fill()
    c.strokeStyle='#321f0c96';c.lineWidth=2;c.stroke();c.clip()
    // Rounded shoulders, a reflected edge and a stippled waxy skin.
    for(let i=0;i<46;i++){
      c.beginPath()
      c.moveTo(56+random()*69,10)
      c.quadraticCurveTo((i-23)*7+105,112,94+random()*26,214)
      c.strokeStyle='#3516060e';c.lineWidth=1+2*random();c.stroke()
    }
    c.beginPath()
    c.moveTo(155,55);c.bezierCurveTo(211,172,106,242,61,202)
    c.bezierCurveTo(111,213,185,172,155,55)
    c.fillStyle='#ffab5059';c.fill()
    dot(c,53,67,32,47,'#fff9bc2a',.62)
    dot(c,56,58,12,26,'#fff7d37c',.65)
    dot(c,54,51,6,12,'#fffef1cb',.72)
    dot(c,75,42,4,6,'#fff7d3a8',.7)
    dot(c,40,84,4,7,'#fff7d39a',.35)
    dot(c,102,187,13,7,'#ffd48055',-.18)
    dot(c,100,184,10,6,'#2d1e11bc',-.18)
    for(let i=0;i<5;i++){
      const a=i*tau/5
      line(c,100,184,100+12*cos(a),184+8*sin(a),'#5d331a',2)
    }
    stipple(c,188,228,3800)
    return c.canvas
  }
  function petal(){
    const c=surface(100,184)
    c.beginPath()
    c.moveTo(50,178)
    c.bezierCurveTo(17,155,-17,42,38,10)
    c.bezierCurveTo(61,-7,77,32,87,71)
    c.bezierCurveTo(97,120,74,151,50,178)
    c.fillStyle=ramp(c.createLinearGradient(0,30,88,15),['#b39655','#ead9ac','#fff9df','#ffffff','#fffdf5'])
    c.fill()
    c.lineWidth=1.6;c.strokeStyle='#8a753b';c.stroke()
    c.clip()
    for(let i=0;i<25;i++){
      c.beginPath()
      c.moveTo(50,174)
      c.quadraticCurveTo(i*5-12,80,37+random()*10,8+random()*30)
      c.lineWidth=.65;c.strokeStyle='#a9955a47';c.stroke()
    }
    c.fillStyle=ramp(c.createLinearGradient(0,95,0,178),['#fffef100','#fffada5a','#e4bf43','#a5750e'])
    c.fillRect(0,0,100,184)
    stipple(c,100,184,850)
    return c.canvas
  }
  function stamens(){
    const c=surface(150,150)
    dot(c,75,75,29,29,'#ad6515')
    for(let n=0;n<12;n++){
      const a=n*tau/12, r=38+random()*20
      line(c,75,75,75+r*cos(a),75+r*sin(a),'#fff6ba',4)
      dot(c,75+r*cos(a),75+r*sin(a),10,5,'#bd7621',a)
      dot(c,73+r*cos(a),73+r*sin(a),8,3,'#ffcf48',a)
    }
    dot(c,75,75,9,9,'#fcf4b7')
    return c.canvas
  }
  const branch=t=>[280+350*t+20*sin(6*t),948-750*t]
  const foliage=[
    [.325,164,340,0],[.325,34,431,1],[.34,204,354,1],
    [.535,13,470,0],[.55,226,465,1],[.55,185,380,0],
    [.753,-15,436,1],[.779,-122,330,0],
    [.885,-31,321,2],[.91,-66,238,0],[.935,-114,197,2]
  ]
  const clusters=[
    [.89,.54], [.743,.76], [.536,1], [.325,.88]
  ].map(([t,s],i)=>({
    t,s,angle:(i%2?-.17:.14),
    members:[[-68,-46,43],[42,-65,42],[95,-10,46],[-100,16,43],
      [-53,78,46],[53,75,44],[-26,-12,48],[42,5,48],[-4,58,46]]
      .map(([x,y,r],j)=>({x:x+random()*10-5,y:y+random()*10-5,r:r+random()*4,
        tilt:-.5+random(),twist:random()*tau,delay:random()*.105,flower:j!==1&&j!==3}))
  }))
  let leaves,fruits,petals,center
  function prepare(){
    if(leaves)return
    leaves=[leaf(1,0),leaf(2,1),leaf(4,2),leaf(5,0),leaf(3,1)]
    fruits=Array.from({length:11},(_,i)=>fruit(i/10))
    petals=petal()
    center=stamens()
  }
  function plate(){
    ctx.save()
    ctx.translate(500,500)
    ctx.beginPath()
    ctx.arc(0,0,387,0,tau)
    ctx.lineWidth=1;ctx.strokeStyle='#735c323d';ctx.stroke()
    for(let i=0;i<144;i++){
      const a=tau*i/144, r=i%12===0?404:392
      line(ctx,387*cos(a),387*sin(a),r*cos(a),r*sin(a),'#80632c78',1.2)
    }
    ctx.restore()
  }
  function stem(){
    ctx.lineCap='round'
    for(let j=0;j<4;j++){
      for(let i=0;i<96;i++){
        const t=i/96, [x,y]=branch(t), [X,Y]=branch(t+1/96)
        const w=21-15*t, offset=w*[0,-.07,-.23,.25][j]
        line(ctx,x+offset,y,X+offset,Y,['#442d12','#755029','#c29b54','#603918'][j],w*[1,.8,.2,.12][j])
      }
    }
  }
  function cluster(b,p){
    const [x,y]=branch(b.t)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(b.angle)
    ctx.scale(b.s,b.s)
    for(const f of b.members)line(ctx,0,0,f.x,f.y,'#56562b',7)
    for(const f of b.members){
      const expand=smooth(.12+f.delay,.48+f.delay,p)
      const mature=smooth(.555+f.delay,.84+f.delay,p)
      const scale=f.r*(.16+.64*expand+.2*mature)
      const pigment=mature*10, k=Math.floor(pigment)
      ctx.save()
      ctx.translate(f.x,f.y)
      ctx.rotate(-f.x*.005+f.tilt)
      dot(ctx,4,5,scale,scale*1.19,'#251a104f')
      ctx.drawImage(fruits[k],-scale,-scale*1.2,2*scale,2.4*scale)
      if(k<10){
        ctx.globalAlpha=pigment-k
        ctx.drawImage(fruits[k+1],-scale,-scale*1.2,2*scale,2.4*scale)
      }
      ctx.restore()
    }
    if(p<.57)for(const f of b.members){
      if(!f.flower)continue
      ctx.save()
      ctx.translate(f.x,f.y);ctx.rotate(f.tilt)
      const r=f.r*1.35
      for(let n=0;n<5;n++){
        const angle=n*tau/5+f.twist
        const drop=smooth(.09+f.delay+n*.015,.39+f.delay+n*.015,p)
        if(drop>=1)continue
        ctx.save()
        ctx.globalAlpha=1-smooth(.22,1,drop)
        ctx.translate(drop*(115*cos(angle)+50*sin(drop*5)),drop*drop*275+drop*85*sin(angle))
        ctx.rotate(angle+drop*(2+cos(angle)))
        const spread=.84+.16*smooth(-.17+f.delay,.08+f.delay,p)
        ctx.scale(spread,spread)
        ctx.drawImage(petals,-.29*r,-r,.58*r,1.07*r)
        ctx.restore()
      }
      ctx.globalAlpha=1-smooth(.1+f.delay,.29+f.delay,p)
      ctx.drawImage(center,-r*.345,-r*.345,r*.69,r*.69)
      ctx.restore()
    }
    ctx.restore()
  }

  function plant(p,dx,dy){
    const zoom=.93+.095*smooth(0,1,p)
    ctx.save()
    ctx.translate(500+dx*8,500+dy*7)
    ctx.scale(zoom,zoom)
    ctx.rotate(.065*(p-.5)+dx*.015)
    ctx.translate(-500,-500)
    stem()
    foliage.forEach(([t,a,len,tone],i)=>{
      const [x,y]=branch(t)
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(a*PI/180+.042*sin(i+p*4)+.032*dx*cos(i)+.022*dy)
      const spread=.8+.2*smooth(-.3+.12*t,.035+t*.19,p)
      const tile=leaves[i%2===0&&tone<2?tone+3:tone]
      ctx.scale(1,(i%3===0?-.89:1)*spread)
      ctx.drawImage(tile,-len*.025,-len*.255,len,len*.525)
      ctx.restore()
    })
    for(const b of clusters)cluster(b,p)
    ctx.restore()
  }
  let lens=false
  function draw(p,dx,dy,m){
    if(!ctx)return
    prepare()
    const unit=canvas.width/1000
    ctx.setTransform(unit,0,0,unit,0,0)
    ctx.clearRect(0,0,1000,1000)
    plate()
    plant(p,dx,dy)
    if(m<.005)return
    // Redraw the specimen at a higher scale inside the lens, keeping the
    // veins and stippling sharp rather than enlarging a raster crop.
    const x=500+dx*295,y=500+dy*295,r=174*m
    ctx.save()
    ctx.beginPath();ctx.arc(x,y,r,0,tau)
    ctx.shadowColor='#381f1152';ctx.shadowBlur=24*unit;ctx.shadowOffsetY=13*unit
    ctx.fillStyle='#fff7e1';ctx.fill()
    ctx.shadowColor='transparent'
    ctx.strokeStyle='#634c2a';ctx.lineWidth=7;ctx.stroke()
    ctx.clip()
    ctx.translate(x,y);ctx.scale(1+.92*m,1+.92*m);ctx.translate(-x,-y)
    plant(p,dx,dy)
    ctx.restore()
    ctx.beginPath();ctx.arc(x,y,max(.1,r-5),0,tau)
    ctx.strokeStyle='#fffaedc9';ctx.lineWidth=3;ctx.stroke()
  }

  let active=-1,frame=0,visible=false,goal=0,current=0,x=0,y=0,dx=0,dy=0,mag=0,last=0
  function describe(index){
    if(index===active)return
    const [first,lastWord,text]=seasons[index]
    root.dataset.season=index
    $('#bot-heading').innerHTML=first+' <em>'+lastWord+'</em>'
    $('.bot-caption p').textContent=text
    $('.bot-key b').textContent='FIG. 0'+(index+1)
    canvas.setAttribute('aria-label','Coffea arabica branch, '+['white flowers','green cherries','ripe red coffee cherries'][index])
    controls.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
    if(active!==-1&&!reduced.matches){
      const copy=$('.bot-caption [aria-live]')
      copy.getAnimations().forEach(anim=>anim.cancel())
      copy.animate([{opacity:.2,transform:'translateY(14px)'},{opacity:1,transform:'none'}],
        {duration:540,easing:'cubic-bezier(.19,.75,.23,1)'})
    }
    active=index
  }
  function render(now){
    frame=0
    if(!visible||document.hidden)return
    const dt=min(.065,(now-last)*.001)
    last=now
    const approach=(a,b,k)=>reduced.matches||abs(b-a)<.001?b:mix(a,b,1-Math.exp(-k*dt))
    current=approach(current,goal,14)
    dx=approach(dx,x,12);dy=approach(dy,y,12)
    mag=approach(mag,lens?1:0,14)
    describe(current<.315?0:current<.725?1:2)
    bar.style.setProperty('--bot-time',clamp(current).toFixed(4))
    draw(current,dx,dy,mag)
    if(dx!==x||dy!==y||current!==goal||mag!==Number(lens))request()
  }
  function request(){
    if(visible&&!frame&&!document.hidden)frame=requestAnimationFrame(render)
  }
  function progress(){
    if(!visible||reduced.matches)return
    const start=parseFloat(getComputedStyle(page).top)||0
    goal=max(-.33,min(1,(start-root.getBoundingClientRect().top)/max(1,root.offsetHeight-page.offsetHeight)))
    request()
  }
  function resize(){
    const w=min(1740,round(canvas.clientWidth*min(2.5,max(1.5,devicePixelRatio))))
    if(canvas.width!==w||canvas.height!==w)canvas.width=canvas.height=w
    progress()
    request()
  }
  function show(value){
    visible=value
    if(!visible)return
    resize()
    current=goal
  }
  controls.forEach((btn,i)=>btn.onclick=()=>{
    if(reduced.matches){
      goal=i/2
      request()
      return
    }
    const top=scrollY+root.getBoundingClientRect().top-parseFloat(getComputedStyle(page).top)
    window.scrollTo({top:top+(root.offsetHeight-page.offsetHeight)*i/2,behavior:'smooth'})
  })
  inspect.onclick=()=>{
    lens=!lens
    inspect.setAttribute('aria-pressed',String(lens))
    x=y=0
    request()
  }
  canvas.addEventListener('pointermove',event=>{
    if(!lens&&(event.pointerType!=='mouse'||reduced.matches))return
    const b=canvas.getBoundingClientRect()
    const factor=lens?1.69:1
    x=clamp((event.clientX-b.left)/b.width)*2-1
    y=clamp((event.clientY-b.top)/b.height)*2-1
    x=min(1,max(-1,x*factor));y=min(1,max(-1,y*factor))
    request()
  })
  canvas.addEventListener('pointerleave',()=>{
    if(!lens){x=y=0;request()}
  })
  window.addEventListener('scroll',progress,{passive:true})
  window.addEventListener('resize',resize)
  document.addEventListener('visibilitychange',request)
  reduced.addEventListener('change',()=>{goal=0;x=y=0;resize()})
  describe(0)
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([entry])=>show(entry.isIntersecting),{rootMargin:'20% 0px'})
    observer.observe(root)
  }else show(true)
})()
