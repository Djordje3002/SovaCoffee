(() => {
  'use strict'
  const root = document.getElementById('dripper')
  if (!root) return
  root.setAttribute('aria-labelledby','dr-title')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const chapters = [
    ['Built to','brew.', 'A warm cup and a ceramic cone. A few simple pieces make up a pour-over.'],
    ['Layer by','layer.', 'Rinse the paper to seat it against the ribs. Add the grounds and gently level the bed.'],
    ['A steady','pour.', 'Start at the centre. Pour in small circles, keeping the stream away from the paper.']
  ]
  root.innerHTML = `
    <div class="dr-studio">
      <div class="dr-intro">
        <div class="label">Pour-over anatomy</div>
        <div aria-live="polite" aria-atomic="true">
          <h2 id="dr-title"></h2>
          <p></p>
        </div>
      </div>
      <div class="dr-view" role="img" aria-label="Ground coffee, a pleated filter and a fluted ceramic dripper stack above a stoneware cup.">
        <div class="dr-halo"></div>
        <div class="dr-shadow"></div>
        <div class="dr-object"></div>
        <div class="dr-labels" aria-hidden="true">
          <span>Grounds</span><span>Paper</span><span>Ceramic</span><span>Cup</span>
        </div>
      </div>
      <div class="dr-steps" role="group" aria-label="Pour-over views">
        <button><span>01</span>Set up</button>
        <button><span>02</span>Layers</button>
        <button><span>03</span>Pour</button>
      </div>
    </div>`
  const q = s => root.querySelector(s)
  const studio=q('.dr-studio'), view=q('.dr-view'), slot=q('.dr-object'), halo=q('.dr-halo')
  const head=q('h2'), copy=q('p'), shadow=q('.dr-shadow'), labels=q('.dr-labels')
  const steps = Array.from(root.querySelectorAll('.dr-steps button'))
  const {cos,sin,PI,max,min} = Math
  const clamp = x => max(0,min(1,x))
  const fade = (a,b,x) => {const f=clamp((x-a)/(b-a)); return f*f*(3-2*f)}
  const tau=2*PI

  function sculpture(T) {
    const canvas=document.createElement('canvas')
    const renderer=new T.WebGLRenderer({canvas, alpha:true, antialias:true})
    const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,60)
    const rig=new T.Group()
    scene.add(rig)
    const [cup,cone,paper,grounds] = Array.from({length:4},()=>new T.Group())
    rig.add(cup,cone,paper,grounds)
    let seed=129123
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

    // Thrown stoneware has a lightly mottled glaze, sharp rim and recessed foot.
    function glaze(colour,roughness,speckles) {
      const data=new Uint8Array(256*256*4)
      for(let i=0;i<data.length;i+=4){
        const l=254-random()*11-(random()<speckles?random()*120:0)
        data[i]=data[i+1]=data[i+2]=l;data[i+3]=255
      }
      const map=new T.DataTexture(data,256,256,T.RGBAFormat)
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.repeat.set(3,1)
      map.generateMipmaps=true
      map.minFilter=T.LinearMipMapLinearFilter
      map.needsUpdate=true
      return new T.MeshStandardMaterial({color:colour,roughness,map,bumpMap:map,bumpScale:.016})
    }
    const cream=glaze(0xffebcb,.26,.006)
    const amber=glaze(0xbf5326,.32,.038)
    const foot=glaze(0xdfb890,.87,.18)
    const linen=glaze(0xffd79e,.95,.016)
    linen.side=T.DoubleSide
    const gold=new T.MeshStandardMaterial({color:0xffc77a,metalness:.45,roughness:.22})
    const roast=glaze(0x472318,.94,.6)
    function mesh(group,geometry,material) {
      const object = new T.Mesh(geometry,material)
      group.add(object)
      return object
    }
    // Sweep a lathe profile and modulate selected rings into helical flutes.
    function lathe(group,points,mat,count=112,ribs=0,twist=0){
      const coords=points.map(([r,h])=>new T.Vector2(r,h))
      const geo = new T.LatheGeometry(coords,count)
      if(ribs){
        const pos = geo.attributes.position
        for(let i=0;i<pos.count;i++){
          const [r,h,amount=0] = points[i%points.length]
          const a=Math.floor(i/points.length)*tau/count
          const radius=r+amount*cos((a+twist*h)*ribs)
          pos.setXYZ(i,radius*sin(a),h,radius*cos(a))
        }
        geo.computeVertexNormals()
        const n=geo.attributes.normal
        for(let i=0;i<points.length;i++){
          const j=n.count-points.length+i
          const v=new T.Vector3().fromBufferAttribute(n,i).add(new T.Vector3().fromBufferAttribute(n,j)).normalize()
          n.setXYZ(i,v.x,v.y,v.z);n.setXYZ(j,v.x,v.y,v.z)
        }
      }
      return mesh(group,geo,mat)
    }
    function handle(parent,coords,mat,radius) {
      const curve=new T.CatmullRomCurve3(coords.map(([x,y])=>new T.Vector3(x,y,0)))
      mesh(parent,new T.TubeGeometry(curve,52,radius,16,false),mat)
    }
    function ring(parent,y,r,t,mat) {
      const obj=mesh(parent,new T.TorusGeometry(r,t,10,144),mat)
      obj.rotation.x=PI/2
      obj.position.y=y
    }
    lathe(cup,[[0,.06],[.72,.06],[.76,.014],[.8,.014],[.85,.04],[.913,.11],[.95,.22],
      [.965,.36],[1,1.36],[.996,1.393],[.98,1.414],[.956,1.42],[.934,1.413],[.919,1.39],
      [.907,1.35],[.872,.35],[.846,.27],[.79,.225],[0,.225]],amber)
    ring(cup,.038,.795,.036,foot)
    ring(cup,1.32,1,.006,gold)
    handle(cup,[[.94,1.17],[1.26,1.22],[1.51,1.12],[1.59,.91],[1.55,.66],[1.35,.44],[.92,.3]],amber,.093)
    const stamp=document.createElement('canvas')
    stamp.width=512;stamp.height=208
    const ink=stamp.getContext('2d')
    ink.fillStyle='#ffebc5'
    ink.font='168px "Times New Roman", serif'
    ink.textAlign='center'
    ink.fillText('Sova',256,154)
    const decal=new T.CanvasTexture(stamp)
    decal.colorSpace=T.SRGBColorSpace
    const badge=mesh(cup,new T.CylinderGeometry(.993,.981,.42,52,1,true,-.53,1.06),
      new T.MeshStandardMaterial({map:decal,transparent:true,depthWrite:false,roughness:.5}))
    badge.position.y=.795

    // The flange is seated on the rim with the drain open through the centre.
    lathe(cone,[[.205,.006],[1.056,.006],[1.115,.026],[1.13,.052],[1.115,.083],
      [1.065,.105],[.445,.105],[.395,.14],[.216,.16],[.205,.006]],cream)
    ring(cone,.048,1.129,.007,gold)
    const body=[[.207,.07],[.365,.085],[.396,.14]]
    for(let i=1;i<39;i++){
      const f=i/39
      body.push([.39+1.04*f,.14+1.49*f,.047*Math.pow(sin(PI*f),.52)])
    }
    body.push([1.433,1.63],[1.435,1.654],[1.414,1.685],[1.385,1.698],[1.346,1.689],[1.323,1.665])
    for(let i=39;i>=0;i--){
      const f=i/39
      body.push([.231+1.086*f,.13+1.506*f,.025*sin(PI*f)])
    }
    body.push([.207,.07])
    lathe(cone,body,cream,224,28,.31)
    handle(cone,[[-1.25,1.49],[-1.61,1.48],[-1.76,1.32],[-1.72,1.05],[-1.41,.772],[-.70,.592]],cream,.077)
    const folds=[]
    for(let i=0;i<=21;i++){
      const f=i/21
      folds.push([.14+1.143*f,1.69*f,.011+.044*f])
    }
    lathe(paper,folds,linen,192,48)
    lathe(grounds,[[0,0],[.125,0],[.676,.821],[.63,.873],[.38,.918],[.19,.981],[0,.992]],roast)

    // A single instanced draw adds the granular edge and loose particles.
    const count=1950, loose=125
    const grit=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1}),count)
    const pos=new T.Object3D(), tint=new T.Color()
    for(let i=0;i<count;i++){
      const a=tau*random(), t=random(), s=.011+random()*.028
      let r=.129+.545*t, y=.82*t
      if(i>count*.43){ r=.664*Math.sqrt(t); y=.988-.207*r+.02*sin(16*r) }
      if(i<loose){r=.75+random()*.6; y=.34+random()*.86}
      pos.position.set(r*sin(a),y,r*cos(a))
      pos.rotation.set(a,random()*tau,random()*tau)
      pos.scale.set(s*.83,s*.6,s)
      pos.updateMatrix()
      grit.setMatrixAt(i,pos.matrix)
      grit.setColorAt(i,tint.set([0x32180e,0x5b2915,0x9d5933,0x441d0d,0x67341c][i%5]))
    }
    grit.instanceMatrix.setUsage(T.DynamicDrawUsage)
    grounds.add(grit)
    // Loose grounds drift only while the brewer is separated.
    const outliers=grit.instanceMatrix.array.slice(0,loose*16)
    grit.frustumCulled=false
    const water=new T.Group()
    scene.add(water)
    const thread=mesh(water,new T.CylinderGeometry(.022,.045,1,16),new T.MeshStandardMaterial({
      color:0xfde2bc,metalness:.25,roughness:.12,transparent:true,opacity:.78
    }))
    thread.position.y=.5
    const shine=mesh(water,new T.CylinderGeometry(.005,.009,1,8),new T.MeshBasicMaterial({color:0xfff2dd}))
    shine.position.set(-.012,.5,.028)
    const foam=lathe(grounds,[[0,.97],[.32,.981],[.652,.986],[.724,1.021],[.714,1.03],[0,1.013]],glaze(0xba6e36,.29,.41))
    const ripples=Array.from({length:3},()=>{
      const o=mesh(grounds,new T.TorusGeometry(1,.014,5,56),new T.MeshStandardMaterial({color:0xffc283,roughness:.35}))
      o.rotation.x=PI/2
      return o
    })
    function sun(color,power,x,y,z){
      const l=new T.DirectionalLight(color,power)
      l.position.set(x,y,z);scene.add(l)
    }
    scene.add(new T.HemisphereLight(0xfff8f0,0xe59862,1.02))
    sun(0xfff4df,2.22,-4,5,3)
    sun(0xffc780,3.75,3,4,-4)
    sun(0xe6ecff,.61,5,2,3)
    slot.replaceChildren(canvas)
    canvas.addEventListener('webglcontextlost',useDrawing,{once:true})
    return {
      resize(w,h) {
        renderer.setPixelRatio(min(devicePixelRatio,2,Math.sqrt(1120000/(w*h))))
        renderer.setSize(w,h,false)
      },
      draw({h,w,zoom,centre,angle,y,open,pour,turn,time,drift}){
        const height=zoom/2, width=height*w/h
        Object.assign(camera,{left:-width,right:width,top:height,bottom:-height})
        camera.position.set(0,centre+14*sin(angle),14*cos(angle))
        camera.lookAt(0,centre,0)
        camera.updateProjectionMatrix()
        rig.rotation.y=turn
        rig.position.y=drift
        cone.position.y=y[1];paper.position.y=y[2];grounds.position.y=y[3]
        paper.rotation.y=.5*open
        grounds.rotation.y=.18*time
        for(let i=0;i<loose;i++){
          const k=i*16, data=grit.instanceMatrix.array
          data[k+12]=outliers[k+12]*open
          data[k+13]=outliers[k+13]*open+.045*open*sin(1.8*time+i)+.6*(1-open)
          data[k+14]=outliers[k+14]*open
        }
        grit.instanceMatrix.clearUpdateRanges()
        grit.instanceMatrix.addUpdateRange(0,loose*16)
        grit.instanceMatrix.needsUpdate=true
        const reach=5.7*pour
        water.visible=pour>.001
        water.position.set(.24*cos(time*1.94)*pour,y[3]+drift+1.013+5.7-reach,.24*sin(time*1.94)*pour)
        water.scale.y=reach
        const flowing=pour>.985
        foam.visible=flowing
        ripples.forEach((obj,i)=>{
          obj.visible=flowing
          const f=(time*1.08+i/3)%1
          obj.scale.setScalar(.49*f+.04)
          obj.position.set(.145*cos(time*1.76-f),1.021,.145*sin(time*1.76-f))
        })
        renderer.render(scene,camera)
      }
    }
  }

  // Flat engraved plates preserve both the story and the controls without WebGL.
  function drawing(){
    const rays=Array.from({length:27},(_,i)=>{
      const t=(i-13)/13
      return '<path d="M'+(32*t)+' 14 Q'+(112*t)+' 85 '+(140*t)+' 165" />'
    }).join('')
    slot.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="dr-glaze"><stop stop-color="#9d7454"/><stop offset=".28" stop-color="#fff9e5"/><stop offset=".65" stop-color="#eacaad"/><stop offset="1" stop-color="#966443"/></linearGradient>
          <linearGradient id="dr-clay"><stop stop-color="#72301b"/><stop offset=".3" stop-color="#eb965d"/><stop offset=".8" stop-color="#a04124"/><stop offset="1" stop-color="#5e2315"/></linearGradient>
        </defs>
        <g fill="url(#dr-clay)">
          <path fill="none" stroke="#be6134" stroke-width="16" d="M92 117C181 147 177 41 88 32"/>
          <path d="M-99 140L-94 25Q-94 -12 0 -12T94 25L99 140Z"/>
          <ellipse cy="140" rx="99" ry="19" fill="#642213" stroke="#f4ac70" stroke-width="6"/>
          <text text-anchor="middle" transform="scale(1,-1)" y="-49" fill="#ffedcb" font-family="Times New Roman" font-size="47">Sova</text>
        </g>
        <g fill="url(#dr-glaze)">
          <path d="M-127 149C-221 165 -168 62 -70 56" fill="none" stroke="#d9b68f" stroke-width="15"/>
          <ellipse cy="7" rx="114" ry="16"/>
          <path d="M-36 12L-144 166H144L36 12Q0 2 -36 12Z"/>
          <g stroke="#7d5134" opacity=".31" fill="none" stroke-width="2">${rays}</g>
          <ellipse cy="166" rx="142" ry="23" fill="#a37456" stroke="#fbe5c9" stroke-width="8"/>
        </g>
        <g fill="#fad8a7">
          <path d="M-12 0L-130 169H130L12 0Z"/>
          <g stroke="#b98755" stroke-width="2" fill="none" transform="scale(.9,1)">${rays}</g>
          <ellipse cy="169" rx="130" ry="21" fill="#bb8757" stroke="#fae2bf" stroke-width="4"/>
        </g>
        <g fill="#472314">
          <path d="M-14 0L-69 83Q0 110 69 83L14 0Z"/>
          <ellipse cy="83" rx="68" ry="16" fill="#713f24"/>
          ${Array.from({length:90},(_,i)=>'<circle fill="#ae6c3e" cx="'+(sin(i)*(.5+.5*cos(i*8))*88)+'" cy="'+(18+i%79)+'" r="2"/>').join('')}
        </g>
        <path fill="none" stroke="#fff1d2" stroke-width="5"/>
      </svg>`
    const svg=q('.dr-object svg')
    const parts=Array.from(svg.children).slice(1,5)
    return {resize(){},draw({w,h,zoom,centre,y,pour,drift}){
      const k=100*zoom/2
      svg.setAttribute('viewBox',[-k*w/h,-k,2*k*w/h,2*k].join(' '))
      parts.forEach((g,i)=>g.setAttribute('transform','translate(0 '+100*(centre-drift-y[i])+') scale(1 -1)'))
      svg.lastElementChild.setAttribute('d',pour?'M0 -'+k+'L0 '+(100*(centre-drift-y[3]-1)-540*(1-pour)):'')
    }}
  }

  let model,frame=0,last=0,time=0,width=0,height=0,chapter=-1
  let active=false,progress=0,target=0,tilt=0,pointer=0,span=0
  function useDrawing(){
    model=drawing()
    request()
  }
  function request(){
    if(active && !document.hidden && !frame)frame=requestAnimationFrame(animate)
  }
  function story(i){
    if(chapter===i)return
    chapter=i
    const [a,b,c]=chapters[i]
    head.innerHTML=a+' <em>'+b+'</em>'
    copy.textContent=c
    steps.forEach((step,n)=>step.setAttribute('aria-pressed',n===i))
    if(!reduced.matches){
      ;[head,copy].forEach((el,j)=>{
        el.getAnimations().forEach(a=>a.cancel())
        el.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],
          {duration:620,delay:85*j,fill:'backwards',easing:'cubic-bezier(.16,.8,.2,1)'})
      })
    }
  }
  function animate(now){
    frame=0
    if(!active||document.hidden||!width||!height)return
    const dt=min(.064,(now-last)/1000)
    last=now
    const still=reduced.matches
    if(!still)time+=dt
    progress=still?target:progress+(target-progress)*(1-Math.exp(-dt*8))
    if(Math.abs(progress-target)<.0005)progress=target
    tilt=still?0:tilt+(pointer-tilt)*(1-Math.exp(-dt*4))
    const p=progress
    story(p<.22?0:p<.76?1:2)
    const split=(delay)=>fade(.03+delay,.35+delay,p)*(1-fade(.55+delay,.82+delay,p))
    // Stagger from the top on opening, then nest the cone first on return.
    const base=split(.057)
    const filter=fade(.06,.39,p)*(1-fade(.61,.88,p))
    const open=fade(.02,.36,p)*(1-fade(.65,.92,p))
    const pour=fade(.91,.987,p)
    const angle=.255-.115*open+.285*fade(.73,1,p)
    const y=[0,1.42+.6*base,1.65+2.44*filter,1.68+4.35*open]
    const drift=.026*sin(time*1.46)
    const extent=max(y[2]+1.69+1.31*sin(angle),y[3]+1.07+.73*sin(angle))
    const centre=extent/2-.08
    const zoom=max(extent+1.42,4.32*height/width)
    const turn=-.26+(.83*open)-.09*pour+.11*sin(time*.66)+tilt*.35
    const data={w:width,h:height,zoom,centre,angle,y,open,pour,turn,time,drift}
    if(!model){
      try{model=window.THREE?sculpture(window.THREE):drawing()}
      catch{useDrawing()}
      model.resize(width,height)
    }
    try{model.draw(data)}catch{useDrawing();model.draw(data)}
    const screenY=v=>50+100*(centre-drift-v)*cos(angle)/zoom
    shadow.style.top=screenY(0)+'%'
    shadow.style.transform='scale('+(4.68/zoom)+')'
    halo.style.transform='rotate('+(p*84+time*.95)+'deg) scale('+(1-.16*open)+')'
    labels.style.opacity=fade(.65,.98,filter)
    const levels=[y[3]+.66,y[2]+1.02,y[1]+.83,.74]
    levels.forEach((n,i)=>labels.children[i].style.top=screenY(n)+'%')
    if(!still)request()
  }
  function position(){
    if(!span||!active)return
    target=clamp((studio.getBoundingClientRect().top-root.getBoundingClientRect().top)/span)
    request()
  }
  function size(){
    width=view.clientWidth
    height=view.clientHeight
    span=max(0,root.offsetHeight-studio.offsetHeight)
    if(width&&height)model?.resize(width,height)
    position()
    request()
  }
  function watch(visible){
    if(active===visible)return
    active=visible
    if(active){
      size()
      progress=target
      request()
    }
  }
  steps.forEach((button,i)=>button.addEventListener('click',()=>{
    const next=[0,.5,1][i]
    if(span){
      const anchor=parseFloat(getComputedStyle(studio).top)||0
      window.scrollTo({top:scrollY+root.getBoundingClientRect().top-anchor+next*span,behavior:'smooth'})
    }else{
      target=next
      request()
    }
  }))
  studio.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse')pointer=e.clientX/innerWidth*2-1
  })
  studio.addEventListener('pointerleave',()=>{pointer=0})
  window.addEventListener('scroll',position,{passive:true})
  window.addEventListener('resize',size)
  document.addEventListener('visibilitychange',request)
  reduced.addEventListener('change',size)
  if('ResizeObserver' in window)new ResizeObserver(size).observe(view)
  story(0)
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>watch(entry.isIntersecting),{rootMargin:'90px 0px'}).observe(root)
  }else watch(true)
})()
