// Sova — folded foil pouch. Coordinates are in half-bag heights, +Z towards the reader.
window.makePouch = function makePouch(T) {
  const {sin, cos, abs, PI, exp, pow, sqrt} = Math;
  const mix = (a,b,t) => a + (b-a)*t;
  const sat = x => Math.max(0, Math.min(1,x));
  const smooth = (a,b,x) => { const t=sat((x-a)/(b-a)); return t*t*(3-2*t); };
  const bell = (x,w) => abs(x)>3*w ? 0 : exp(-x*x/(w*w));
  const group = new T.Group();
  group.name = 'Sova • 250 g';

  // Each crease propagates from a stress point, broadens, and then fades out.
  // A sunken valley and a gentler raised lip on one side catch the studio lights.
  const folds = [
    // shoulder and zipper
    [-.94,.86,-.54,.62,.040,.024],
    [-.97,.83,-.76,.53,.021,.016],
    [-.87,.84,-.27,.77,.034,.008],
    [-.64,.84,-.36,.63,.051,.012],
    [ .91,.85, .51,.56,.037,.025],
    [ .93,.84, .31,.72,.030,.012],
    [ .74,.86, .44,.67,.025,.012],
    [ .96,.78, .78,.49,.021,.010],
    // bottom corners
    [-.97,.01,-.56,.24,.039,.026],
    [-.97,.03,-.38,.10,.024,.015],
    [-.94,.06,-.70,.32,.037,.018],
    [-.78,.02,-.21,.22,.023,.008],
    [ .91,.01, .70,.24,.032,.024],
    [ .95,.02, .28,.12,.030,.017],
    [ .90,.09, .50,.30,.044,.015],
    [ .65,.01, .45,.13,.026,.010],
    // mild dents in the front panel
    [ .97,.34, .61,.42,.037,.012],
    [-.93,.46,-.53,.31,.022,.006],
    [-.82,.51,-.74,.69,.035,.008],
  ].map(([a,b,c,d,w,h],k) => {
    const dx=(c-a)*.65, dy=(d-b)*2, len=sqrt(dx*dx+dy*dy);
    const minU=Math.min(a,c)-4*w, maxU=Math.max(a,c)+4*w;
    const minV=Math.min(b,d)-w, maxV=Math.max(b,d)+w;
    return (u,v) => {
      if(v<minV || v>maxV || u<minU || u>maxU) return 0;
      const x=(u-a)*.65, y=(v-b)*2;
      const t=(x*dx+y*dy)/(len*len);
      if(t<0 || t>1) return 0;
      const dist=(y*dx-x*dy)/len;
      if(abs(dist)>w*4) return 0;
      const r=dist/(w*(.56+t))+.46*sin(k+4.9*t)+.12*sin(k*4+11*t);
      return h*smooth(0,.20,t)*smooth(1,.14,t)*(.46*bell(r-1.48,1.44)-bell(r,.79));
    };
  });

  // From the floor to the top seal, a nearly rectangular body flattens into
  // two layers of film. The shared edge function also locates each gusset.
  const corners=new Map();
  function panel(u,v,side) {
    // Each pleat row reuses the same two boundary vertices.
    if(abs(u)!==1 && v!==0 && v!==1) return sculpt(u,v,side);
    const key=side*12+(abs(u)===1 ? 2*u+v : 5+v*3+u);
    if(!corners.has(key)) corners.set(key,sculpt(u,v,side));
    return corners.get(key);
  }
  function sculpt(u,v,side) {
    const a=abs(u), phase=u<0 ? 2 : 0;
    const free=smooth(.0,.08,v)*smooth(.86,.69,v);
    const fill=smooth(.842,.47,v);
    const shoulder=bell(v-.73,.115);
    const floor=bell(v,.059);
    const edge=smooth(.74,1,a);
    const zip=v-.880+.0014*sin(u*6)+.0017*u;
    const rim=bell(a-.975,.013);
    const pinch=bell(a-.900,.018);
    const wave=.0055*sin(7*v+phase)+.0036*cos(21*v+phase)+.0014*sin(71*v+phase);
    const nick=.023*bell(v-.916,.0056);
    const corner=.081*(1-sqrt(1-sat((v-.96)/.04)**2));
    const width=.598+.012*floor+.069*smooth(.29,.86,v)+wave-(nick+corner)*smooth(.68,1,a);
    const x=u*width+.004*sin(9*v)*free;
    const y=2*v-1 + (1-v)*.012*floor*(1-a*a) + smooth(.90,1,v)*(.002*sin(9*u)+.003*sin(4*u)-.005);
    const curl=.012*sin(5*u+2*v)+.004*cos(13*u-4*v)+.007*u;
    const bend=mix(.005*sin(4*v+u),curl,smooth(.60,.90,v));
    let d=.004+(.249-.029*floor)*fill*(1-.122*a*a-.070*pow(a,6)-.048*pow(a,15));
    d+=.024*shoulder*(1-a*a)*smooth(.85,.72,v);
    const weld=smooth(0,.008,zip+.030)*smooth(.030,.023,zip);
    const track=.013*bell(zip,.005)+.005*bell(zip-.010,.003)+.002*bell(zip,.017);
    d+=(track+.002*weld)*smooth(.93,.87,a)+.004*weld*bell(a-.877,.013);
    d+=.0019*bell(zip+.030,.0035)+.002*bell(zip-.028,.0035);
    d+=.0018*bell(v-.955,.003)+.0013*bell(v-.992,.003);
    d+=.005*bell(v-.017,.006)*fill;
    d+=fill*(.002*rim-.008*pinch+.006*bell(a-.867,.032)-.010*smooth(.87,.925,a));
    d+=smooth(.75,.88,v)*(.002*rim-.0018*pinch);
    const f=side===1 ? u : -u+.035*sin(v*9);
    let crease=0;
    if(v<.86 && abs(f)>.13 && a<1) for(const fold of folds) crease+=fold(f,v);
    d+=crease*smooth(1,.91,a)*smooth(.85,.78,v);
    d+=free*(.005*sin(u*6+v*9+side)+.003*sin(u*14-v*13)
      +.002*sin(23*u+v*24)*cos(15*v)
      +edge*(.006*sin(18*u+15*v)+.002*cos(30*v+35*u)+.0015*sin(59*v+44*u)));
    let ao=1-.14*pinch*(.5+.5*fill)-.09*smooth(.88,.93,a)-.075*weld-.105*bell(zip+.009,.005)-.064*bell(zip-.006,.0026)
      -.08*bell(zip+.034,.004)-.045*bell(v-.951,.004)-.105*bell(v-.010,.005)-.07*floor+.045*rim;
    ao+=Math.min(0,crease)*4;
    return [x,y,bend+side*d,ao];
  }

  function gusset(side,v,t) {
    const back=panel(side,v,-1), front=panel(side,v,1);
    const r=2*t-1, a=abs(r), span=front[2]-back[2];
    const seam=1-smooth(.84,1,a);
    const pleat=bell(r,.073);
    const inset=.21+.76*smooth(.32,.76,v)+.42*bell(v,.10);
    const roll=.028*sin(v*11+side)+.021*cos(23*v+4*r);
    const fold=(1-a)*inset*(.88+.12*pleat)+roll*(1-r*r);
    const x=front[0]-side*span*(.40*fold+.038*seam);
    const z=mix(back[2],front[2],t);
    const y=front[1]+.019*bell(v,.048)*(1-r*r);
    const ao=mix(back[3],front[3],t)*(1-.33*fold-.17*pleat-.12*seam);
    return [x,y,z,ao];
  }

  function end(u,v,t) {
    const back=panel(u,v,-1), front=panel(u,v,1);
    const face=gusset(u<0 ? -1 : 1,v,t);
    const edge=panel(u<0 ? -1 : 1,v,1);
    const x=front[0]+abs(u)*(face[0]-edge[0]);
    const y=front[1]+(v===0 ? (1-(2*t-1)**2)*mix(.038,.019,u*u) : 0);
    return [x,y,mix(back[2],front[2],t),v===0 ? .62 : 1];
  }

  const positions=[], colors=[], uvs=[], indices=[];
  const steps=(n,fn) => Array.from({length:n+1},(_,i)=>fn(i/n));
  const across=steps(106,t=>mix(t*2-1,-cos(PI*t),.58));
  const depth=steps(26,t=>t);
  const rows=steps(12,t=>t*.05).concat(
    steps(102,t=>.05+t*.75).slice(1),steps(42,t=>.8+t*.125).slice(1),
    steps(22,t=>.925+.075*(1-(1-t)**1.65)).slice(1));
  function patch(xs,ys,point,uv,flip) {
    for(let j=0;j<ys.length;j++) for(let i=0;i<xs.length;i++) {
      const u=xs[i], v=ys[j];
      const [x,y,z,ao]=point(u,v);
      positions.push(x,y,z);
      colors.push(ao,ao,ao);
      uvs.push(...uv(u,v));
      if(!i || !j) continue;
      const d=positions.length/3-1, c=d-1, b=d-xs.length, a=b-1;
      if(flip) indices.push(a,c,b,b,c,d);
      else indices.push(a,b,c,b,d,c);
    }
  }
  for(const s of [1,-1]) {
    patch(across,rows,(u,v)=>panel(u,v,s),(u,v)=>[(1+u*s)*.25+(s<0 ? .5 : 0),v],s<0);
    patch(depth,rows,(t,v)=>gusset(s,v,t),(t,v)=>[.47+.06*t,v],s>0);
  }
  for(const v of [0,1]) patch(across,depth,(u,t)=>end(u,v,t),(u,t)=>[(u+1)*.25,.01+.02*t],!!v);
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.center();
  geom.scale(1,2/(geom.boundingBox.max.y-geom.boundingBox.min.y),1);

  // One print plate per origin packed into the three channels of one atlas.
  // Front and back occupy opposite halves. The brand lettering is outlined
  // so the wordmark retains the same shapes on all platforms.
  const plate=document.createElement('canvas');
  plate.width=2048;
  plate.height=1536;
  const ctx=plate.getContext('2d');
  ctx.scale(1024/400,1536/615);
  ctx.translate(-120,-73);
  ctx.fillStyle='black';
  ctx.fillRect(120,73,800,615);
  ctx.fillStyle=ctx.strokeStyle='white';
  function logo(x,y,k) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(k,k);
    ctx.translate(-325,-303);
    ctx.fill(new Path2D(
      'M262 261L263 282H261C257 269 249 260 236 260C225 260 219 266 219 275C219 286 230 291 244 298C260 306 268 312 268 325C268 339 256 348 239 348C225 348 214 341 210 344L209 321H211C216 338 227 346 240 346C252 346 259 338 259 329C259 318 250 313 232 305C218 299 210 291 210 280C210 267 220 258 236 258C247 258 256 264 262 261Z'+
      'M304 289C321 289 334 302 334 318C334 335 321 348 304 348C287 348 274 335 274 318C274 302 287 289 304 289Z'+
      'M302 291C289 291 285 303 286 318C287 335 294 346 306 346C319 346 323 333 322 319C321 303 314 291 302 291Z'+
      'M328 290H354V292Q346 293 350 301L364 333L377 302Q381 293 372 292V290H391V292Q384 293 380 303L361 348H359L336 298Q333 292 328 292Z'+
      'M444 341Q440 348 433 348Q424 348 423 338Q414 348 402 348C393 348 387 342 387 334C387 321 400 318 423 312V303C423 296 419 291 412 291C404 291 400 295 401 302C402 309 390 311 390 303C390 294 402 289 413 289C428 289 434 295 434 306V337Q434 348 443 340Z'+
      'M423 315C404 320 399 324 399 332C399 345 413 346 423 335Z'
    ),'evenodd');
    ctx.restore();
  }
  function sunrise(x,y,k) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(k,k);
    ctx.translate(-323,-426);
    ctx.lineWidth=2.3;
    ctx.beginPath();
    ctx.arc(324,437,31.5,PI*1.06,PI*1.99);
    ctx.stroke();
    ctx.lineWidth=1.8;
    for(let i=-3;i<=3;i++){
      const angle=i*.39, length=i===0?55:abs(i)%2===1?53:50;
      ctx.beginPath();
      ctx.moveTo(324+sin(angle)*37,437-cos(angle)*37);
      ctx.lineTo(324+sin(angle)*length,437-cos(angle)*length);
      ctx.stroke();
    }
    ctx.fill(new Path2D('M235 439Q277 413 328 447Q370 423 411 454Q410 455 405 453Q369 430 328 449Q277 419 235 439ZM252 463C310 428 324 457 372 470C329 466 324 431 252 463Z'));
    ctx.restore();
  }
  function type(str,x,y,font,tracking=0) {
    ctx.font=font;
    const widths=[...str].map(c=>ctx.measureText(c).width);
    let left=x-(widths.reduce((a,b)=>a+b,0)+tracking*(str.length-1))/2;
    [...str].forEach((c,i)=>{ctx.fillText(c,left,y);left+=widths[i]+tracking;});
  }
  logo(320,303,1);
  sunrise(320,426,1);
  logo(720,264,.63);
  sunrise(720,553,.62);
  const sans='px Arial, sans-serif';
  const serif='px "Times New Roman", serif';
  type('SPECIALTY COFFEE ROASTERS',720,321,'bold 8'+sans,1.95);
  type('250 g    /    Belgrade, Serbia',720,615,'11'+sans,.5);
  ctx.fillRect(595,349,250,.85);
  ctx.fillRect(595,493,250,.85);
  const print=[
    ['ETHIOPIA','Guji Bloom','Light roast    /    Washed','Mandarin, jasmine, wild honey'],
    ['COLOMBIA','Huila Cacao','Medium roast    /    Natural','Cherry, dark chocolate, almond'],
    ['KENYA','Nyeri Ruby','Light roast    /    Washed','Blackcurrant, grapefruit, cane sugar']
  ];
  ctx.globalCompositeOperation='lighter';
  print.forEach(([country,name,process,notes],i)=>{
    ctx.fillStyle=['#f00','#0f0','#00f'][i];
    type(country,320,515,'bold 25'+serif,6.2);
    type(name,720,403,'34'+serif);
    type(process,720,432,'bold 10'+sans,1.15);
    type(notes,720,460,'italic 15'+serif);
  });
  const map=new T.CanvasTexture(plate);
  map.anisotropy=4;

  // Fine grain on the soft-touch laminate. A separate channel changes the
  // roughness without shifting the ink colour or turning highlights metallic.
  let seed=28491;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const size=256, grain=new Uint8Array(size*size*4);
  for(let i=0;i<grain.length;i+=4) {
    const n=(random()+random())*.5;
    grain[i]=n*255;
    grain[i+1]=193+n*60;
    grain[i+2]=0;
    grain[i+3]=255;
  }
  const foil=new T.DataTexture(grain,size,size);
  foil.wrapS=foil.wrapT=T.RepeatWrapping;
  foil.repeat.set(7,5.5);
  foil.generateMipmaps=true;
  foil.magFilter=T.LinearFilter;
  foil.minFilter=T.LinearMipmapLinearFilter;
  foil.needsUpdate=true;

  const paper=['#e28d55','#542f22','#7c8049'].map(x=>new T.Color(x));
  const ink=['#1e110c','#fff0cf','#fff0cf'].map(x=>new T.Color(x));
  const plates=[new T.Vector3(1,0,0),new T.Vector3(0,1,0),new T.Vector3(0,0,1)];
  const uniforms={
    filmColor:{value:new T.Color()},
    inkColor:{value:new T.Color()},
    printPlate:{value:new T.Vector3()}
  };
  const material=new T.MeshStandardMaterial({
    map,vertexColors:true,metalness:.055,roughness:.56,
    roughnessMap:foil,bumpMap:foil,bumpScale:.21
  });
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,uniforms);
    shader.fragmentShader='uniform vec3 filmColor, inkColor, printPlate;\n'+
      shader.fragmentShader.replace('#include <map_fragment>',[
        'float imprint = dot(texture2D(map, vMapUv).rgb, printPlate);',
        'float fibre = texture2D(bumpMap, vBumpMapUv).r - 0.5;',
        'diffuseColor.rgb *= mix(filmColor, inkColor, imprint) * (1.0 + 0.18 * fibre);'
      ].join('\n'));
  };
  const mesh=new T.Mesh(geom,material);
  mesh.castShadow=true;
  mesh.receiveShadow=true;
  mesh.name='Folded laminate';
  group.add(mesh);
  function setBlend(fromIndex,toIndex,t) {
    const k=sat(t);
    uniforms.filmColor.value.lerpColors(paper[fromIndex],paper[toIndex],k);
    uniforms.inkColor.value.lerpColors(ink[fromIndex],ink[toIndex],k);
    uniforms.printPlate.value.lerpVectors(plates[fromIndex],plates[toIndex],k);
  }
  setBlend(0,0,0);
  return {group,setBlend};
};
