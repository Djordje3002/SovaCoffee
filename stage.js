'use strict'
window.createStage = function({select, schedule, stop, reduce}) {
  const $ = s => document.querySelector(s)
  const root = $('#launch'), screen = $('.screen'), film = $('.film')
  const title = $('.feature'), seal = $('.seal'), field = $('.terrain')
  const product = $('.product'), contact = $('.contact'), canvas = $('#packet')
  const orbit = $('.orbit'), garnish = $('.garnish'), photo = $('.print')
  const coffees = window.sovaCoffees
  const clamp = x => Math.max(0,Math.min(1,x))
  const ease = x => {x=clamp(x);return x*x*(3-2*x)}
  const tau = 2*Math.PI
  let index = 0, previous = 0, transition = 1, direction = 1
  let pointer, speed = 0, yaw = 0, target = 0, spin = 1, start = 0
  let width = 0, age = 0, lastProgress = -1, size = 1
  let camera, scene, renderer, pouch
  const shapes = ['mandarin','jasmine','cherry','chocolate','grapefruit','currant']
  const layers = []
  const fruits = []
  // Two families of engraved ridgelines repeat the little sunrise on the pack.
  let paths = ''
  for(let j=0;j<26;j++){
    paths += '<path d="M-120 '+(175+8*j)+'C240 '+(85+18*j)+' 500 '+(550+3*j)+' 990 '+(242+9*j)+' S1400 '+(38+8*j)+' 1650 '+(105+6*j)+'"/>'
    paths += '<path d="M520 '+(480+6*j)+'Q920 '+(90+11*j)+' 1220 '+(209+8*j)+'T1680 '+(212+10*j)+'"/>'
  }
  field.innerHTML = paths
  function layer(el,x,y,r,a,d,front){
    el.style.cssText = 'left:'+x+'%;top:'+y+'%;width:'+r+'%;'
    ;(front ? garnish : orbit).append(el)
    layers.push({el,x,y,a,d})
  }
  for(const [x,y,r,a,d,blur] of [
    [20,28,7,-42,.45,0],[75,14,4,39,.72,.6],[89,58,6,57,.62,0],
    [20,72,10,29,1.2,1.6],[75,78,5,-59,.26,0],[10,43,3,31,.25,.9],
    [83,33,3,-24,.32,.6],[36,84,3.8,74,.35,0]
  ]){
    const el = new Image()
    el.src='assets/bean.jpg'
    el.alt=''
    layer(el,x,y,r,a,d,d>.9)
    if(blur)el.style.filter='blur('+blur+'px)'
  }
  for(let i=0;i<2;i++){
    const el = document.createElement('div')
    el.className='botanical'
    layer(el,...(i ? [78,66,24,10,1.1,true] : [22,49,22,-14,.9,true]))
    fruits.push(el)
  }
  // The detail photographs share one atlas. On slow connections, the tasting
  // room illustrations stand in until the six crops have been decoded.
  let tiles
  function decorate(){
    fruits.forEach((el,i)=>{
      const k = 2*index+i
      if(tiles)el.replaceChildren(tiles[k])
      else el.innerHTML=window.sovaBotanical?.(shapes[k])||''
    })
  }
  const atlas=new Image()
  atlas.onload=()=>{
    const crops=shapes.map((_,k)=>{
      const tile=document.createElement('canvas')
      const w=tile.width=tile.height=512
      const ctx=tile.getContext('2d')
      ctx.drawImage(atlas,k%3*w,Math.floor(k/3)*w,w,w,0,0,w,w)
      const pixels=ctx.getImageData(0,0,w,w), d=pixels.data
      // Mask the contiguous white background, retaining the white flower.
      const queue=new Uint32Array(w*w)
      let head=0,tail=0
      const seen=new Uint8Array(w*w)
      function mark(i){
        if(i<0||i>=w*w||seen[i])return
        seen[i]=1
        const p=4*i, light=Math.min(d[p],d[p+1],d[p+2])
        if(light<230)return
        d[p+3]=255*clamp((250-light)/20)
        if(light>242)queue[tail++]=i
      }
      mark(0)
      while(head<tail){
        const i=queue[head++]
        mark(i-1);mark(i+1);mark(i-w);mark(i+w)
      }
      ctx.putImageData(pixels,0,0)
      return tile
    })
    tiles=crops
    decorate()
  }
  atlas.src='assets/flavours.png'
  decorate()
  function setup(T){
    if(!T || !window.makePouch || !canvas.getContext('webgl2',{alpha:true,antialias:true}))return
    const r = new T.WebGLRenderer({canvas,alpha:true,antialias:true})
    r.setClearColor(0,0)
    scene = new T.Scene()
    camera = new T.PerspectiveCamera(31,1,.1,30)
    camera.position.set(0,0,5.98)
    const light = (color,intensity,x,y,z) => {
      const lamp=new T.DirectionalLight(color,intensity)
      lamp.position.set(x,y,z)
      scene.add(lamp)
    }
    scene.add(new T.HemisphereLight(0xfff9ef,0xe1b79d,1.24))
    light(0xfffaf2,2.25,-4,5,5)
    light(0xffefcd,3.25,3,3,-3)
    light(0xfffffe,.44,3,-1,2)
    // Broad luminous strips sweep across the wrinkles as the bag rotates.
    const data=new Uint16Array(256*128*4)
    for(let y=0;y<128;y++)for(let x=0;x<256;x++){
      const u=x/256, v=y/128
      const box=(cx,cy,w,h)=>Math.max(0,Math.min(1,6*(1-Math.max(Math.abs(u-cx)/w,Math.abs(v-cy)/h))))
      const l=.06+box(.85,.6,.055,.33)*3.5+box(.62,.68,.06,.22)*2.25+box(.25,.5,.15,.32)*1.75
      const off=4*(y*256+x)
      data[off]=data[off+1]=data[off+2]=T.DataUtils.toHalfFloat(l)
      data[off+3]=T.DataUtils.toHalfFloat(1)
    }
    scene.environment=new T.DataTexture(data,256,128,T.RGBAFormat,T.HalfFloatType)
    scene.environment.mapping=T.EquirectangularReflectionMapping
    scene.environment.needsUpdate=true
    scene.environmentIntensity=.63
    pouch=window.makePouch(T)
    scene.add(pouch.group)
    canvas.addEventListener('webglcontextlost',()=>{root.classList.remove('ready');renderer=null})
    canvas.addEventListener('webglcontextrestored',()=>{renderer=r;width=0;schedule()})
    r.debug.onShaderError=()=>{renderer=null;root.classList.remove('ready')}
    renderer=r
  }
  try{setup(window.THREE)}catch(error){console.warn('Using the product photograph',error)}
  function change(step){
    stop()
    previous=index
    index=(index+step+coffees.length)%coffees.length
    direction=step
    transition=reduce.matches?1:0
    speed=yaw=target=0
    spin=1
    const c=coffees[index], [first,last]=c.name.split(' ')
    root.dataset.index=index
    $('.feature .label').textContent=c.origin+' · '+c.roast+' roast'
    $('.feature h2').innerHTML=first+' <em>'+last+'.</em>'
    $('.feature p').textContent=c.notes
    $('#buy span').textContent='Shop '+first+' · €'+c.price
    $('#edition').textContent='0'+(index+1)
    photo.src='assets/'+c.origin.toLowerCase()+'.jpg'
    decorate()
    select(index)
    if(!reduce.matches)Array.from(title.children).forEach((el,i)=>{
      el.getAnimations().filter(a=>a.animationName===undefined&&!a.transitionProperty).forEach(a=>a.cancel())
      el.animate([{opacity:0,transform:'translateY('+step*22+'px)'},{opacity:1,transform:'none'}],
        {duration:660,delay:55*i,fill:'backwards',easing:'cubic-bezier(.15,.82,.28,1)'})
    })
    schedule()
  }
  $('#next-bean').onclick=()=>change(1)
  $('#prev-bean').onclick=()=>change(-1)
  $('#buy').onclick=()=>{stop();window.showCoffee(index)}
  function turn(){
    stop()
    if(reduce.matches){target=yaw=Math.abs(yaw)>1?0:Math.PI}
    else {start=yaw;spin=0}
    speed=0
    schedule()
  }
  $('#turn').onclick=turn
  product.onpointerdown=e=>{
    if(e.button!==0||!renderer)return
    stop()
    spin=1
    speed=0
    target=yaw
    pointer={id:e.pointerId,x:e.clientX,then:e.timeStamp,distance:0}
    product.setPointerCapture(e.pointerId)
  }
  product.onpointermove=e=>{
    if(pointer?.id!==e.pointerId)return
    const dx=e.clientX-pointer.x, delta=dx/size*8
    speed=Math.max(-7,Math.min(7,delta*1000/Math.max(10,e.timeStamp-pointer.then)))
    pointer.distance+=Math.abs(dx)
    target+=delta
    pointer.x=e.clientX;pointer.then=e.timeStamp
    schedule()
  }
  product.onpointerup=product.onpointercancel=product.onlostpointercapture=e=>{
    if(pointer?.id!==e.pointerId)return
    const tap=pointer.distance<5&&e.type==='pointerup'
    if(e.timeStamp-pointer.then>85 || reduce.matches)speed=0
    pointer=null
    if(tap)turn()
    schedule()
  }
  function resize(){
    size=product.clientWidth||1
    if(!renderer)return
    const resolution=Math.min(1440,Math.round(size*Math.min(2,devicePixelRatio)))
    if(width!==resolution){width=resolution;renderer.setSize(width,width,false)}
  }
  function draw(p,dt,time,px,py){
    const still=reduce.matches
    const t=still?0:time
    const out=ease((p-.4)/.56), textOut=ease(p/.49)
    if(p!==lastProgress){
      lastProgress=p
      const brewing=p>=.51
      root.inert=brewing
      film.inert=!brewing
      screen.classList.toggle('brewing',brewing)
      root.style.visibility=p>=1?'hidden':'visible'
      film.style.visibility=p<=.35?'hidden':'visible'
      film.style.opacity=ease((p-.35)/.44)
      root.style.opacity=1-out
      title.style.opacity=seal.style.opacity=1-textOut
      title.style.transform='translateX('+(-18*textOut)+'%)'
      seal.style.transform='translateY('+(-65*textOut)+'%) rotate('+textOut*48+'deg)'
      field.style.transform='translateY('+p*30+'%)'
      $('#turn').style.opacity=1-textOut
    }
    if(p>=1)return
    if(still){px=py=0;spin=1;transition=1}
    age=still?2:age+dt
    const enter=1-ease(age/1.25)
    transition=Math.min(1,transition+dt/.99)
    const flip=ease(transition), pulse=Math.sin(Math.PI*flip)
    const drift=Math.sin(t*1.42)
    contact.style.opacity=(.94-.13*drift)*(1-p)
    contact.style.scale=(1-.034*drift-.28*p)+' 1'
    if(!pointer){
      target+=speed*dt
      speed*=Math.exp(-dt*5)
    }
    if(spin<1){
      spin=Math.min(1,spin+dt/1.28)
      target=yaw=start+(tau-start%tau)*ease(spin)
      if(spin===1)target=yaw=0
    }else yaw+=(target-yaw)*(still?1:1-Math.exp(-dt*21))
    const roll=-.125+Math.sin(t*.87)*.034-.18*pulse+.94*ease(p/.84)
    product.style.transform='translate3d('+(px*1.65-9*p*p)+'%,'+(-drift*.95+py*.8-63*p*p+7*enter)+'%,0)'
    product.style.opacity=1-ease((p-.54)/.35)
    if(renderer){
      const g=pouch.group
      g.rotation.set(.06+py*.12+.23*p,-.28+px*.24+Math.sin(t*.69)*.08+yaw+direction*flip*tau+1.95*p-.76*enter,roll,'ZXY')
      g.scale.setScalar(1-.11*pulse-.16*enter-.12*p)
      pouch.setBlend(previous,index,ease((flip-.24)/.46))
      try{
        renderer.render(scene,camera)
        if(renderer&&!root.classList.contains('ready'))root.classList.add('ready')
      }catch(error){
        renderer=null
        root.classList.remove('ready')
        console.warn('Using the product photograph',error)
      }
    }else photo.style.transform='rotate('+(-roll*57.3)+'deg) scale('+(1-.11*pulse)+')'
    layers.forEach(({el,x,y,a,d},i)=>{
      const float=t*(.78+d*.38)+i*1.7
      const scatter=p*p*2.3+.17*pulse+.28*enter
      const dx=(x-50)*scatter+d*(px*3+Math.sin(float)*1.4)
      const dy=(y-50)*scatter+d*(py*2+Math.cos(float)*1.65)-p*12
      const r=a+9*Math.sin(float)+direction*100*pulse+155*p
      const fruit=i>=8
      const zoom=(1+.04*Math.sin(float*1.4)+p*d*.55)*(fruit?(.1+.9*ease(transition/.65)):1)
      el.style.transform='translate3d('+dx*size/100+'px,'+dy*size/100+'px,0) rotate('+r+'deg) scale('+zoom+')'
    })
  }
  select(0)
  return {draw,resize,change}
}
