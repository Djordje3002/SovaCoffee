// All motion is sampled from the scroll position and a clock. Reversing or
// jumping through the sequence never requires replaying a particle simulation.
window.createBrew = function createBrew(canvas, images) {
  const ctx = canvas.getContext('2d')
  const {sin, cos, PI, min, max, abs, sqrt} = Math
  const tau = PI * 2
  const mix = (a,b,t) => a + (b-a)*t
  const clamp = t => max(0,min(1,t))
  const ease = (a,b,v) => {
    const f = clamp((v-a)/(b-a))
    return f*f*(3-2*f)
  }
  let seed = 673
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296)
  const scatter = n => Array.from({length:n}, () => ({
    phase:rand(), spin:tau*rand(), power:rand(), size:rand(), tint:rand(),
    dx:(rand()+rand()+rand()-1.5)*.8, speed:.85+.27*rand()
  }))
  const powder = [scatter(780),scatter(780)]
  const droplets = scatter(60)
  const ellipse = (x,y,rx,ry,fill,angle=0) => {
    ctx.beginPath()
    ctx.ellipse(x,y,rx,ry,angle,0,tau)
    ctx.fillStyle = fill
    ctx.fill()
  }
  const gradient = (g,stops) => {
    stops.forEach(([at,color]) => g.addColorStop(at,color))
    return g
  }
  const groundColors = ['#261108','#371609','#4a2414','#613723','#9c6337','#b37c46']
  function shadow(x,y,r,opacity){
    if(opacity<=0) return
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(1,.094)
    ctx.globalAlpha = opacity
    const g = gradient(ctx.createRadialGradient(0,0,0,0,0,r),[
      [0,'#49240980'],[.32,'#57290b4a'],[.65,'#70390918'],[1,'#713b1100']
    ])
    ellipse(0,0,r,r,g)
    ctx.restore()
  }
  function place(img,x,y,size,angle=0,opacity=1) {
    if(opacity<=0) return
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.globalAlpha = opacity
    ctx.globalCompositeOperation = 'multiply'
    ctx.drawImage(img,-size/2,-size/2,size,size)
    ctx.restore()
  }
  // Tiny fragments break away from a rough edge, then accelerate into
  // the neck. The two branches merge before reaching the mouth of the pot.
  function grind(side,fromX,fromY,toX,toY,radius,amount,clock) {
    if(amount<=.001 || fromY>=toY) return
    const particles = powder[side===1?1:0]
    const count = Math.round(780*amount)
    ctx.save()
    for(let i=0;i<count;i++) {
      const z = particles[i]
      const f = (z.phase+clock*z.speed)%1
      const h = f*(.35+.65*f)
      const r = z.size**3
      const dust = z.power**4
      const d = ease(0,.79,h)
      const width = mix(radius,20,d)+dust*115*sin(PI*h)**.8
      const y = mix(fromY,toY,h)
      const x = mix(fromX,toX,d)+z.dx*width+
        (5+dust*10)*sin(z.spin+h*5+clock)+sin(clock*8-h*7)*4
      const size = (1+5*r+dust*5*r)*(.78+.22*sin(z.spin+clock*6))*(1-.27*h)
      ctx.globalAlpha = min(1,amount*4)*ease(0,.07,f)*ease(1,.94,f)*(.87+.11*z.size-.34*dust)
      const color = groundColors[Math.floor(z.tint*3 + 1.8*dust + .7*z.size)]
      if(size<2) {
        ctx.fillStyle = color
        ctx.fillRect(x,y,size,size)
      }else{
        const angle = z.spin + clock*z.speed*8
        ellipse(x,y,size*1.15,size*.76,color,angle)
        if(size>4) ellipse(x-size*.28,y-size*.26,size*.43,size*.19,'#dca56591',angle)
      }
    }
    ctx.restore()
  }
  function steam(x,y,rise,width,t,amount) {
    if(amount<=.001) return
    ctx.save()
    for(let j=0;j<5;j++) {
      const phase = t*1.3+j*2.1
      const start = x+(j-2)*width*.14
      const length = rise*(.86+.12*cos(phase))
      const g = gradient(ctx.createLinearGradient(0,y,0,y-length),[
        [0,'#c59c6e00'],[.22,'#926d5234'],[.52,'#896e5721'],[1,'#84655200']
      ])
      ctx.globalAlpha = (.8+.2*cos(phase))*amount
      ctx.fillStyle = g
      ctx.beginPath()
      for(const side of [1,-1]){
        for(let a=0;a<=40;a++){
          const v = side>0 ? a/40 : 1-a/40
          const offset = length*v*.17*sin(v*6-phase) + v*14*sin(phase+v*8)
          const w = (1+v*6)*(1+.4*cos(phase+v*7))
          ctx.lineTo(start+offset+side*w,y-v*length)
        }
      }
      ctx.fill()
    }
    ctx.restore()
  }
  // Follow a ballistic arc. A longitudinal wave distorts the edge and
  // specular streaks together so those details travel with the pour.
  function stream(x0,y0,x1,y1,t,flow,water=false) {
    if(flow<.001 || y1<=y0) return
    const reach = ease(0,.4,flow)
    const thickness = (water ? 6 : 21)*sqrt(flow)
    const n = water ? 38 : 65
    const points = []
    for(let i=0;i<=n;i++) {
      const f = (i/n)*reach
      const wave = f*14-t*8
      const x = mix(x0,x1,1-(1-f)**2)+(water ? 2 : 7)*sin(PI*f)*sin(wave*.61)
      const y = mix(y0,y1,f)
      const r = thickness*(1.04-.43*f+.13*sin(wave)+.06*sin(wave*2.17))
      points.push([x,y,r,wave])
    }
    function band(left,right,drift,color) {
      ctx.beginPath()
      for(const side of [left,right]){
        for(let i=0;i<=n;i++){
          const [x,y,r,wave] = points[side===left ? i : n-i]
          ctx.lineTo(x+r*(side+drift*sin(wave+.7)),y)
        }
      }
      ctx.fillStyle = color
      ctx.fill()
    }
    ctx.save()
    ctx.globalAlpha = flow
    band(-1,1,0,water?'#b8b9af84':'#bc531ddb')
    band(-.85,.77,.14,water?'#96999267':'#681e05e9')
    band(-.72,.25,.24,water?'#ffffff82':'#370e03ef')
    band(-.65,-.5,.2,water?'#ffffffdb':'#d88e5366')
    band(.4,.51,.43,water?'#ffffffde':'#ffdfb1ac')
    band(.81,.9,.07,water?'#6d7171a1':'#ffab5191')
    for(const d of droplets) {
      const f = (d.phase+t*d.speed*1.1)%1
      const [x,y,r] = points[Math.floor(n*f)]
      const k = (.7+d.size**4*3.7)*(water?.6:1)*flow
      const side = d.dx>0 ? 1 : -1
      const drift = side*r*(1.12+abs(d.dx)*3*sin(f*PI))
      ellipse(x+drift,y,k,k*(1.2+f),water?'#81756447':'#883716ad',-.22)
    }
    if(reach===1){
      const r = water?17:29
      ellipse(x1,y1,r*flow,r*.26*flow,water?'#ffeac983':'#702a0ed9')
      for(let i=0;i<3;i++) {
        const f = (t*1.17+i/3)%1
        ctx.globalAlpha = .57*flow*(1-f)
        ctx.strokeStyle = '#fff3d9'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.ellipse(x1,y1,r*(.7+2*f),r*(.16+.42*f),0,0,tau)
        ctx.stroke()
      }
    }
    ctx.restore()
  }
  // Coordinates in the source photograph, normalized to a 1000-unit plate.
  const jug = images.carafe
  const bean = images.bean
  const cup = images.cup
  // Restrict white cutouts to the silhouettes. The context itself is also
  // composed in multiply mode for the two beans where their margins overlap.
  const mound = scatter(1250)
  function carafe(x,y,size,angle,lower,heap,t,amount){
    if(amount<=0) return
    const angleMix = ease(.015,.20,angle)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.scale(size/1000,size/1000)
    ctx.globalAlpha = amount
    const strip = (a,b,c,d) => {
      ctx.drawImage(jug,0,jug.height*a/1000,jug.width,jug.height*(b-a)/1000,
        -500,c-500,1000,d-c)
    }
    // Stretch the clear section of glass and compress the dark section
    // around the meniscus. Keep the rim and base at their original height.
    ctx.save()
    ctx.globalCompositeOperation = 'multiply'
    if(lower>.2){
      strip(0,298,0,298)
      strip(298,362,297.7,362+lower)
      strip(362,810,361.7+lower,810)
      strip(810,1000,809.7,1000)
    } else ctx.drawImage(jug,-500,-500,1000,1000)
    ctx.restore()
    if(heap>0){
      ctx.save()
      ctx.globalAlpha *= heap
      ctx.translate(60,-42+lower)
      ctx.scale(.63+.37*heap,.73+.27*heap)
      ctx.beginPath()
      ctx.moveTo(-209,4)
      ctx.quadraticCurveTo(-110,-22,-41,-77)
      ctx.quadraticCurveTo(-5,-98,37,-77)
      ctx.quadraticCurveTo(118,-25,209,5)
      ctx.quadraticCurveTo(20,57,-209,4)
      ctx.fillStyle = gradient(ctx.createLinearGradient(-125,-30,125,10),[
        [0,'#411c0d'],[.34,'#6e3218'],[.67,'#33150a'],[1,'#200c06']
      ])
      ctx.fill()
      for(let i=0;i<mound.length;i++){
        const z = mound[i]
        const px = (z.phase-.5)*395
        const py = mix(-90*(1-abs(px)/205)**1.54,29*(1-(px/206)**2),z.power)
        const s = 1.2+z.size*5
        ctx.fillStyle = groundColors[Math.floor(z.tint*3.6+(px<0?1:0))]
        ctx.fillRect(px,py,s,s*.7)
      }
      ctx.restore()
    }
    if(angleMix>0){
      // As the glass tips, hold the free surface level in world space.
      // The brass handle and the curved lip remain photographic throughout.
      ctx.save()
      ctx.globalAlpha *= angleMix
      ctx.beginPath()
      ctx.moveTo(-226,-269)
      ctx.lineTo(-264,271)
      ctx.quadraticCurveTo(-261,386,62,387)
      ctx.quadraticCurveTo(385,385,385,275)
      ctx.lineTo(358,-144)
      ctx.quadraticCurveTo(356,-205,477,-267)
      ctx.quadraticCurveTo(398,-293,330,-267)
      ctx.quadraticCurveTo(60,-208,-226,-269)
      ctx.clip()
      const sides = gradient(ctx.createLinearGradient(-267,0,385,0),[
        [0,'#817069'],[.07,'#d3cec9'],[.16,'#eeeeeb'],[.65,'#f7f7f5'],
        [.88,'#e4e2df'],[.98,'#aaa29c'],[1,'#fdfcf6']
      ])
      ctx.fillStyle = sides
      ctx.fillRect(-300,-320,800,770)
      ctx.save()
      ctx.rotate(-angle)
      const lip = 474*sin(angle)-266*cos(angle)
      const level = max(-45+48*sin(angle),lip-17)
      ctx.fillStyle = gradient(ctx.createLinearGradient(0,level,0,level+365),[
        [0,'#ab551d'],[.06,'#5b1b06'],[.36,'#310902'],[.69,'#2a0803'],[1,'#7c2308']
      ])
      ctx.fillRect(-700,level,1400,930)
      ellipse(0,level,601,28,'#6a341b')
      for(const z of droplets) ellipse(z.dx*574,level+25+z.power*7,z.size*5,2,'#febc67b0')
      ctx.restore()
      ctx.fillStyle = gradient(ctx.createLinearGradient(-260,0,387,0),[
        [0,'#fffde978'],[.05,'#ff95222b'],[.17,'#ffffff00'],
        [.18,'#ffffff59'],[.29,'#ffffff38'],[.295,'#ffffff00'],
        [.7,'#ffffff00'],[.71,'#ffffff18'],[.87,'#ffffff20'],[.88,'#ffffff00'],[1,'#ffffff69']
      ])
      ctx.fillRect(-300,-330,800,740)
      ctx.restore()
    }else if(heap<.8){
      ctx.globalAlpha *= 1-heap
      for(const z of droplets){
        const a = z.spin+t*.19
        const k = (.55+.39*z.power)
        const s = 2+3.6*z.size*(1+.5*sin(t*3+z.spin))
        ellipse(60+294*k*cos(a),-46+lower+49*k*sin(a),s,.52*s,'#ffeac988')
      }
    }
    ctx.restore()
  }
  function seedToDust(side,p,t,toX,toY,still,arrival){
    const entrance=still?0:ease(1.7+(side>0?.2:0),0,t)*ease(.45,0,p)
    const stage = ease(0,1.43,p)
    const erosion = ease(.26,1.47,p+(side<0?.04:-.04))
    const fade = ease(1.63,1.22,p)
    if(!fade) return
    const size = mix(side===1?419:464,275,stage)*(1-.82*arrival)
    const angle = side*(.37+.053*sin(t*1.08+side)+stage*.24+entrance*.61+arrival*2.45)
    const x = side*(mix(183,116,stage)+entrance*35-arrival*143+4*cos(t+.8*side))
    const y = mix(248+side*15,181,stage)-entrance*24-arrival*216+7*sin(t*1.34+side)
    const edge = mix(.485,-.5,erosion)
    const dx = side*(.008-.02*erosion)
    const dy = min(.389,edge-.017)
    const fromX = x+size*(dx*cos(angle)-dy*sin(angle))
    const fromY = y+size*(dx*sin(angle)+dy*cos(angle))
    const burst = sin(PI*erosion)
    ctx.save()
    ctx.globalCompositeOperation = 'multiply'
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.scale(size,size)
    if(side===1) ctx.scale(-1,1)
    ctx.beginPath()
    ctx.moveTo(-.5,-.5)
    ctx.lineTo(.5,-.5)
    for(let i=0;i<=94;i++) {
      const jitter = sin(i*14.7)+.52*sin(i*5.6)+.4*sin(i*2.4)
      ctx.lineTo(.5-i/94,edge+.038*burst*jitter)
    }
    ctx.closePath()
    ctx.clip()
    ctx.drawImage(bean,-.5,-.5,1,1)
    ctx.restore()
    grind(side,fromX,fromY,toX,toY,61+burst*140,
      fade*(.74+.26*ease(0,.64,p)), t*(side<0?.96:1.04)+p*.44)
  }
  function mug(x,y,size,amount,crema,t){
    if(amount<=0) return
    place(cup,x,y,size,0,amount)
    if(crema<=0) return
    ctx.save()
    ctx.globalAlpha *= amount*crema
    ctx.translate(x,y-.245*size)
    ctx.scale(size/1000,size/1000)
    ctx.scale(1,.552)
    const foam = gradient(ctx.createRadialGradient(1,12,6,1,12,367),[
      [0,'#4a1604'],[.68,'#832e07'],[.82,'#c6792e'],[.94,'#e0a450'],[1,'#dd9f4800']
    ])
    ellipse(0,0,373,369,foam)
    // Spirals of pale crema open up just before the rosetta is revealed.
    const spiral=sin(PI*crema)
    if(spiral>.001){
      ctx.save()
      ctx.rotate(2.9*crema+.09*sin(t*2))
      for(let s=0;s<3;s++){
        ctx.rotate(tau/3)
        for(let j=0;j<4;j++){
          ctx.beginPath()
          ctx.moveTo(-12,3)
          ctx.bezierCurveTo(49+j*26,87+j*9,317,110-j*22,287-j*16,-120)
          ctx.bezierCurveTo(263-j*11,-68,230,75-j*31,10,4)
          ctx.fillStyle='rgba(255,228,175,'+(.42*spiral)+')'
          ctx.fill()
        }
      }
      ctx.restore()
    }
    for(const z of droplets){
      const f = z.spin+t*.38
      const r = 265+60*z.power
      const s = 1.3+z.size*3.6
      ellipse(r*cos(f),r*sin(f),s,s,'#ffe6b389')
    }
    ctx.restore()
  }
  return function drawBrew({progress,time,x,y,width,height,reduced,entrance=1}){
    const p = min(4,max(0,progress))
    const t = reduced ? 0 : time
    const scale = min(width/800,height/1000)
    if(!(scale>0)) return
    ctx.save()
    ctx.translate(x,y-height*0.5+(height-1000*scale)*.5)
    ctx.scale(scale,scale)
    // All rest positions share a common contact plane at 965.
    const grindIn = ease(0,1,p)
    const brew = ease(1.13,2,p)
    const lift = ease(2.02,2.87,p)
    const pour = ease(2.36,2.98,p)
    const exit = ease(3.18,3.94,p)
    const rise = ease(2.25,2.86,p)
    const finish = ease(3.27,4,p)
    const angle = pour*(1.05+.016*sin(t*1.37))-.57*exit
    const potSize = 423+96*grindIn+232*brew-326*lift-96*exit
    const potX = mix(-.058*potSize,-183,lift)-78*exit
    const arrival = reduced?0:1-ease(.36,.97,entrance)
    const potY = arrival*510+mix(965-.416*potSize,244,lift)-246*exit+lift*sin(t*1.84)*4
    const level = (191-76*grindIn)*(1-brew)
    const grounds = (.57+.43*grindIn)*(1-ease(1.25,1.94,p))
    const coffeeX = potX+.06*potSize
    const coffeeY = potY+potSize*(-.046+level*.001-.066*grounds)
    const cupSize = 430+382*finish+54*sin(PI*finish)
    const cupX = (1-finish)*(74+(1-rise)*90)
    const cupY = 965-cupSize*.467+(1-rise)*250
    const surface = cupY-cupSize*.245
    const spoutX = potX+potSize*(.467*cos(angle)+.268*sin(angle))
    const spoutY = potY+potSize*(.467*sin(angle)-.268*cos(angle))
    const fill = ease(2.69,2.98,p)*ease(3.58,3.23,p)
    const water = ease(1.43,1.88,p)*ease(2.32,2.04,p)
    shadow(coffeeX,962,potSize*.585,.78*(1-lift)*(1-arrival))
    shadow(cupX,964,cupSize*.47,rise*.84)
    carafe(potX,potY,potSize,angle,level,grounds,t,1-exit)
    seedToDust(-1,p,t,coffeeX,coffeeY,reduced,arrival)
    seedToDust(1,p,t,coffeeX,coffeeY,reduced,arrival)
    if(water){
      const origin = coffeeX+56*cos(t*1.32)
      const depth = coffeeY-28
      const amount = .3+.7*water
      stream(origin,depth*(1-amount),coffeeX+17*cos(t*1.32),coffeeY,t,water,true)
    }
    steam(coffeeX,potY-potSize*.28,265,188,t,brew*(1-lift))
    mug(cupX,cupY,cupSize,rise,1-ease(3.09,3.83,p),t)
    // Bridge the meniscus inside the tilted glass to the moving stream.
    if(fill>0){
      ctx.save()
      ctx.globalAlpha=fill*(1-exit)
      const top=potY+potSize*max(-.045+.048*sin(angle),.474*sin(angle)-.266*cos(angle)-.017)
      const start=spoutX-potSize*.151
      const reach=21*sqrt(fill)
      ctx.fillStyle=gradient(ctx.createLinearGradient(start,top,spoutX+reach,spoutY),[
        [0,'#69331a00'],[.34,'#683217d9'],[.7,'#531b04'],[1,'#aa4714']
      ])
      ctx.beginPath()
      ctx.moveTo(start,top)
      ctx.bezierCurveTo(spoutX-16,top-2,spoutX+reach*.86,top,spoutX+reach*.95,spoutY+2)
      ctx.lineTo(spoutX-reach*.9,spoutY+2)
      ctx.quadraticCurveTo(spoutX-reach*1.16,top+2,start,top+9)
      ctx.fill()
      ctx.restore()
    }
    stream(spoutX,spoutY,cupX,surface,t,fill)
    const drop = ease(3.51,3.87,p)
    if(drop>0 && drop<1){
      const radius = 7*sin(PI*drop)**.3
      const dropX = mix(spoutX,cupX,drop)
      const dropY = mix(spoutY,surface,drop*drop)
      ellipse(dropX,dropY,radius,radius*1.38,'#5c1f05')
      ellipse(dropX-radius*.31,dropY-radius*.54,radius*.3,radius*.41,'#eda35c')
    }
    steam(cupX,surface-12,231,180,t,finish)
    ctx.restore()
  }
}

