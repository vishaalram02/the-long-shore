// The cover waits on its own clock. Its only moving parts are a slow
// change in the dawn glow and an occasional shooting star. Even the
// largest illustration needs one map request, independent of idle time.
let welcoming=true,coverObserver,titleResize
function drawSky(){
  if(!welcoming)return
  const page=$('welcome'),sky=$('sky')
  const w=page.clientWidth,h=page.clientHeight
  if(!w||!h)return
  const scale=min(2048/max(w,h),devicePixelRatio)
  const width=Math.round(w*scale),height=Math.round(h*scale)
  if(sky.width===width&&sky.height===height)return
  sky.width=width;sky.height=height
  const ctx=sky.getContext('2d',{alpha:false})
  ctx.scale(scale,scale)
  const span=max(w,1.28*h)
  // Paint only the part of the arc visible in this window. A phone
  // still sees the whole sequence, from incandescent rock to city lights.
  const factor=min(1860/span,devicePixelRatio)
  const widthPx=Math.round(factor*w),arc=Math.round(factor*span/3)
  const horizon=$('titleOrbit')
  const redrawArc=()=>updateMap(horizon,580,39+8*(1-w/span),-46,widthPx,true,false,arc===widthPx?arc+1:arc)
  clearTimeout(titleResize)
  if(!coverObserver)redrawArc()
  else if(abs(arc/widthPx-horizon.height/horizon.width)>.0015||widthPx>horizon.width*1.22)
    titleResize=setTimeout(redrawArc,144)
  const rim=h*(w<h?.629:.644)
  const r=.84*span,x=w*.5,y=rim+r
  const sx=x-.135*span,sy=y-sqrt(r*r-(x-sx)**2)
  page.style.setProperty('--rim',rim+'px')
  page.style.setProperty('--span',span+'px')
  dawn(ctx,w,h,span,scale,rim,r,sx,sy+.0108*span,.024*span)
  ctx.resetTransform()
  ctx.fillStyle=paperPattern(ctx)
  ctx.globalAlpha=.72
  ctx.fillRect(0,0,sky.width,sky.height)
}
function dawn(ctx,w,h,span,scale,rim,r,sx,sy,sunRadius){
  const x=w*.5,y=rim+r
  const skyInk=ctx.createLinearGradient(0,0,0,rim*1.32)
  for(const [p,ink] of [[0,'#080f24'],[.26,'#101d37'],[.51,'#1a3051'],
    [.71,'#334f72'],[.85,'#78667a'],[1,'#de916b']])skyInk.addColorStop(p,ink)
  ctx.fillStyle=skyInk;ctx.fillRect(0,0,w,h)
  function pool(px,py,a,b,ink){
    ctx.save()
    ctx.translate(px,py);ctx.scale(a,b)
    const g=ctx.createRadialGradient(0,0,0,0,0,1)
    for(let j=0;j<ink.length;j++)g.addColorStop(j/(ink.length-1),ink[j])
    g.addColorStop(1,ink.at(-1).slice(0,7)+'00')
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  const dice=mulberry32(902)
  // Faint bands of starlight concentrate on one side of the sky.
  pool(w*.24,h*.41,w*.61,h*.74,['#65649437','#c0807700'])
  pool(w*.91,h*.17,w*.51,h*.73,['#2855784a','#193b7000'])
  const count=clamp(w*h/2190,145,1784)
  for(let j=0;j<count;j++){
    const a=dice()*w,b=dice()*h*(w<h?.629:.644)*1.24
    const bright=dice()**6
    const size=.29+.73*bright
    const falloff=step(1.14,.57,b/rim)
    const mask=1-.68*peak(a,x,w*.34)*peak(b,h*.33,h*.16)
    const k=falloff*mask*(.16+.72*bright)
    if(k<.012)continue
    const tint=j%5===0?'#ffd99c':j%5===1?'#d1eaff':'#fff6dd'
    ctx.fillStyle=tint+alphaHex(k)
    ctx.beginPath()
    ctx.arc(a,b,size,0,TAU)
    ctx.fill()
    if(bright>.91){
      pool(a,b,size*6,size*6,[tint+alphaHex(k*.36),tint+'00'])
      ctx.fillStyle=tint+alphaHex(.46*k)
      ctx.fillRect(a-.28,b-size*2.57,.56,size*5.14)
      ctx.fillRect(a-size*2.13,b-.3,size*4.26,.6)
    }
  }
  const wash=ctx.createRadialGradient(x,y,r,x,y,r+.21*span)
  for(const [f,col] of [[0,'#d2f1ff'],[.019,'#6cbdef'],[.086,'#438cdab3'],[.29,'#509ae45a'],[1,'#3a83cd00']])wash.addColorStop(f,col)
  ctx.fillStyle=wash;ctx.fillRect(0,0,w,h)
  // The thin atmosphere along the hot edge catches the lava's glow.
  ctx.save()
  ctx.beginPath()
  const start=-PI*.5-Math.asin(.5*w/r),end=-PI*.5-Math.asin(.21*w/r)
  ctx.arc(x,y,r,start-.08,end+.1)
  const ember=ctx.createLinearGradient(0,0,w*.31,0)
  ember.addColorStop(0,'#ffa54e')
  ember.addColorStop(.57,'#ff9352c7')
  ember.addColorStop(1,'#ff904300')
  ctx.strokeStyle=ember
  ctx.shadowColor='#ff5b2cbb'
  ctx.shadowBlur=.029*span*scale
  ctx.lineWidth=span*.0016
  ctx.stroke()
  ctx.shadowBlur=0
  for(let j=1;j<=28;j++){
    ctx.globalAlpha=.032+.17*(1-j/28)**4
    ctx.lineWidth=span*(.001+.00012*j*j)
    ctx.stroke()
  }
  ctx.restore()
  sy-=.0108*span
  pool(sx,sy,span*.44,span*.22,['#ff945bea','#ff995e45','#ff774000'])
  pool(sx,sy,span*.27,span*.076,['#ffd27fff','#ff984d92','#ff995f00'])
  pool(sx,sy,.097*span,.076*span,['#ffefb8ff','#ffde8761','#ff9e4800'])
  ctx.fillStyle='#fff6c9'
  ctx.beginPath();ctx.arc(sx,sy+.0108*span,sunRadius,0,TAU);ctx.fill()
  const shade=ctx.createLinearGradient(0,rim,0,h)
  shade.addColorStop(0,'#345073')
  shade.addColorStop(.38,'#162b48')
  shade.addColorStop(1,'#0a142a')
  ctx.fillStyle=shade;ctx.beginPath();ctx.arc(x,y,r-2.1,0,TAU);ctx.fill()
}
function coverArt(){
  drawSky()
  coverObserver=new ResizeObserver(drawSky)
  coverObserver.observe($('welcome'))
}
// Start the landscape on the same click. The light on the rim
// dissolves into the light on the lava while the film is already live.
function enterShore(animated=true){
  if(!welcoming)return
  welcoming=false
  const page=$('welcome')
  coverObserver?.disconnect()
  clearTimeout(titleResize)
  page.inert=true
  stage.inert=false
  queueFrame()
  const clear=()=>{
    page.hidden=true
    page.classList.remove('depart')
    for(const id of ['titleOrbit','sky'])$(id).width=$(id).height=1
  }
  if(!animated||reduced.matches){clear();return}
  page.classList.add('depart')
  stage.classList.add('entering')
  const ready=()=>stage.classList.remove('entering')
  Promise.allSettled(page.getAnimations().map(a=>a.finished)).then(clear)
  Promise.allSettled($('hud').getAnimations().map(a=>a.finished)).then(ready)
}
function beginFilm(){
  if(!welcoming)return
  enterShore()
  setPlaying(true)
}

// The geological clock comes to rest at the present. The water and
// evening traffic use the same motion clock they had on approach.
let present=false,afterglow=0,harborFrame=0
function closeFilm(complete){
  if(present===complete)return
  present=complete
  afterglow=0
  harborFrame=0
  stage.classList.toggle('finished',complete)
  $('today').hidden=!complete
  $('hud').inert=complete
}
const eveningTime=()=>600+13.5*(1-(1-afterglow/27)**2)
function evening(ms,dt){
  if(!present||dragging||reduced.matches||afterglow>=27)return
  afterglow=min(27,afterglow+dt)
  if(ms-harborFrame<31&&afterglow<27)return
  harborFrame=ms
  // Coast to a still frame so a finished film never holds the GPU.
  journey(film,600,eveningTime())
}
