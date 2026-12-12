const $ = (id) => document.getElementById(id)
const two = (i) => String(i).padStart(2, '0')
const stamp = (sec) => two(floor(sec / 60)) + ':' + two(floor(sec % 60))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const svg = (id) => '<svg aria-hidden="true"><use href="#i-' + id + '"/></svg>'
const film = $('film'),
  grid = $('grid'),
  scrub = $('scrub')
const lastIndex = scenes.length - 1
const modal = () => document.querySelector('dialog[open]')
// Fast travel still goes through the same intervening dates, including
// all intermediate coastlines. The audio skips the compressed interval.
let rush=null,flight=null,returning=false
function advance(run,ms){
  const f=limit((ms-run.start)/run.duration)
  run.progress=f
  return lerp(run.from,run.to,f*f*(3-2*f))
}
function skipChapter(direction){
  const i=clamp((rush?.target??nowIndex)+direction,0,lastIndex)
  if(rush?.target===i)return
  mode(false)
  menu(false)
  const to=playing?scenes[i].start:center(i)
  if(reduced.matches||abs(to-sec)<.15){
    seek(to)
    return
  }
  score?.hush()
  follow=0;stopAfter=toTime()
  const duration=clamp(565+abs(to-sec)*13,590,1150)
  rush={start:performance.now(),from:sec,to,target:i,duration}
  queueFrame()

}
let sec = 0,
  nowIndex = -1,
  playing = false,
  rate = 1
let dragging=false, hover=null, dirty=true, hoverTime=0, stopAfter=600
let score=null, prevTick=performance.now(),quietTimer=0
let whole=false,returnToPlay=false,fromChapters=false
const stage=$('cinema')
const thumbs=[],planets=[]
function sizedCanvas(size) {
  const cn = document.createElement('canvas')
  cn.width = cn.height = size
  return cn
}
function chapterCards(){
if(thumbs.length)return
for (let i = 0; i < scenes.length; i++) {
  const d = scenes[i]
  const entry = document.createElement('article')
  entry.className = 'card'
  entry.innerHTML = `<button class="shot">
    <div class="cardArt"><canvas width="810" height="456"></canvas></div>
    <span class="meta"><span class="cardTitle">${d.title}</span><small>${d.age}</small></span>
    </button><button class="cardPlanet" aria-label="Explore Earth at ${d.age}" title="Explore Earth"></button>`
  grid.append(entry)
  const art = entry.querySelector('canvas')
  const planet = sizedCanvas(104)
  entry.querySelector('.cardPlanet').append(planet)
  entry.querySelector('.cardPlanet').onclick = () => openAtlas(i,true)
  const shot = entry.querySelector('.shot')
  shot.onpointerenter = (e) => {
    if (reduced.matches || e.pointerType === 'touch') return
    hover = i
    hoverTime = 0
    queueFrame()
  }
  shot.onpointerleave = () => {
    if(hover===i)stopHover()
  }
  thumbs.push(art)
  planets.push(planet)
  cardObserver.observe(entry)
}
}
function showChapters(){
  chapterCards()
  // At the end the entire card explores the chapter. During playback
  // the picture is still a shortcut to the film and the planet opens
  // the article. The same grid is reused after a replay.
  const explore=present
  for(const [i,canvas] of thumbs.entries()){
    const shot=canvas.closest('.shot')
    const planet=planets[i].closest('.cardPlanet')
    const d=scenes[i]
    shot.ariaLabel=(explore?'Explore ':'Play ')+d.title+', '+d.age
    shot.onclick=explore?planet.onclick:()=>{dismiss(false);goScene(i,true)}
    if(explore)shot.setAttribute('aria-haspopup','dialog')
    else shot.removeAttribute('aria-haspopup')
    planet.inert=explore
  }
  prepareDialog($('sequence'))
}
// IntersectionObserver can report a whole screen of chapters at once.
// Draw only one new scene per refresh, prioritising cards in view.
const cardQueue=new Set()
const previewFrame=document.createElement('canvas')
previewFrame.width=810
previewFrame.height=456
previewFrame.ariaHidden='true'
previewFrame.className='hoverFrame'
function stopHover(){
  hover=null
  previewFrame.remove()
}
const cardObserver=new IntersectionObserver(entries=>{
  for(const item of entries){
    const i=thumbs.indexOf(item.target.querySelector('canvas'))
    if(i<0)continue
    if(!item.isIntersecting)cardQueue.delete(i)
    else cardQueue.add(i)
  }
  if(cardQueue.size)queueFrame()
},{root:$('sequence'),rootMargin:'200px'})
function nextCard(){
  if(!cardQueue.size)return
  const area=$('sequence').getBoundingClientRect()
  let choice=-1,distance=Infinity
  for(const i of cardQueue){
    if(hover===i){choice=i;break}
    const box=thumbs[i].getBoundingClientRect()
    const offscreen=max(area.top-box.bottom,0,box.top-area.bottom)
    if(offscreen<distance){choice=i;distance=offscreen}
  }
  if(choice<0)return
  const canvas=thumbs[choice]
  cardQueue.delete(choice)
  cardObserver.unobserve(canvas.closest('article'))
  paint(canvas,choice)
  canvas.classList.add('ready')
  updateMap(planets[choice],center(choice),0,0,104,true)
}
function chapterTick(dt){
  nextCard()
  if(hover===null)return
  const still=thumbs[hover]
  if(!still.classList.contains('ready'))return
  hoverTime+=dt
  const time=center(hover)+hoverTime
  if(time>=scenes[hover].end)return
  journey(previewFrame,time)
  if(previewFrame.parentElement!==still.parentElement)still.after(previewFrame)
}
for(const [label,url] of Object.values(readings)){
  const a=document.createElement('a')
  a.href=url
  a.rel='noreferrer'
  a.target='_blank'
  a.textContent=label
  $('references').append(a)
}
const excerpt={from:365,to:425}
let previewing=false, archive=0, priorRate=1
const fromTime=()=>previewing?excerpt.from:0
const toTime=()=>previewing?excerpt.to:600
const runningTime=()=>toTime()-fromTime()
function ticks(){
  scrub.min=fromTime();scrub.max=toTime()
  $('cuts').replaceChildren()
  for(const d of scenes)if(d.start>fromTime()&&d.start<toTime()){
    const tick=document.createElement('i')
    tick.style.left=100*(d.start-fromTime())/runningTime()+'%'
    $('cuts').append(tick)
  }
}
function mode(short){
  if(short===previewing)return
  if(short){archive=sec;priorRate=rate}
  previewing=short
  rate=short?1:priorRate
  showRate()
  const button=$('preview')
  button.setAttribute('aria-pressed',String(short))
  button.querySelector('span').textContent=short?'Full film':'One-minute preview'
  button.title=short?'Return to the full film':'Watch a one-minute excerpt at normal speed'
  ticks()
  stopAfter=toTime()
}
function togglePreview(){
  dismiss(false)
  menu(false)
  const target=previewing?(archive>=600?0:archive):excerpt.from
  mode(!previewing)
  seek(target)
  setPlaying(true)
}
$('preview').onclick=togglePreview
const chart = [
  [0, 5, 'The young planet', '#ce653d'],
  [5, 9, 'From sea to forest', '#357f78'],
  [9, 12, 'Dinosaurs and flowers', '#8b914a'],
  [12, 14, 'Whales and ice', '#537194'],
  [14, 18, 'Estuary to skyline', '#ad6647']
]
for (const [start, end, label, col] of chart) {
  const duration = scenes[end - 1].end - scenes[start].start
  const beat = document.createElement('button')
  beat.className = 'beat mono'
  beat.innerHTML =
    '<span>' +
    label +
    '</span><i><b style="width:' +
    duration / 1.8 +
    '%;background:' +
    col +
    '"></b></i><span>' +
    stamp(duration) +
    '</span>'
  beat.onclick = () => {
    dismiss(false)
    goScene(start, true, true)
  }
  $('beats').append(beat)
}

// The original camera is wide. On tall screens an additional, gentle
// horizontal track keeps the current action in the crop. A finger can
// look either way, and Fit restores the uncut panorama.
const framing=[
  [0,790,320],[6.73,615,355],[16,726,376],[29,674,338],[42,614,325],
  [52,397,319],[62,650,375],[68,692,377],[73,582,412],[82,433,389],
  [94,443,304],[104,594,320],[113,865,334],[123,704,358],[133,534,333],
  [145,620,339],[159,557,309],[170,655,367],[179,663,356],[188,588,356],
  [207,432,390],[217,609,351],[225,650,312],[236,590,302],[245,644,307],
  [257,605,316],[264,616,364],[274,589,398],[291,642,332],[302,761,361],
  [314,609,343],[325,637,288],[338,589,322],[345,579,315],[354,605,253],
  [361,615,294],[372,577,377],[380,608,327],[389,624,330],[401,659,345],
  [412,613,334],[428,567,366],[438,655,390],[442,781,405],[446.38,833,437],[451,754,424],[457,724,420],[461,583,405],
  [467,458,340],[480,623,393],[488,576,358],[505,598,341],[518,660,326],
  [530,696,306],[539,765,309],[548,699,331],[562,548,315],[579,329,359],[588,641,360],[594,696,360],[600,587,360]
]
let ratio=16/9,follow=0,cameraHand=null,smallDiameter=192
function resizePlayer(){
  const w0=film.clientWidth,h0=film.clientHeight
  ratio=w0/max(1,h0)
  smallDiameter=clamp(Math.round($('smallGlobe').clientWidth*min(1.56,devicePixelRatio)*.5)*2,146,240)
  const targetWidth=whole?min(w0,h0*16/9):max(w0,h0*16/9)
  const w=clamp(Math.round(targetWidth*min(2,devicePixelRatio)/16)*16,672,1920)
  if(w!==film.width){film.width=w;film.height=w/16*9}
  follow=0;dirty=true;planetDirty=true
  queueFrame()
}
new ResizeObserver(resizePlayer).observe(film)
let lastCrop=''
function setCrop(position){
  if(position===lastCrop)return
  film.style.objectPosition=lastCrop=position
}
function cropFractions(){
  if(whole||ratio>=1.67&&ratio<=1.79&&!follow)return [.5,.5]
  const [x,y]=travel(framing,sec)
  const cut=max(0,W-H*ratio)
  const cutY=max(0,H-W/ratio)
  const left=cut?limit(.5+((x-600)*step(1.67,.66,ratio)+follow)/cut):.5
  const top=cutY?limit(.5+((y-337)*step(1.79,2.66,ratio))/cutY):.5
  return [left,top]
}
function crop(){
  const [left,top]=cropFractions()
  setCrop(left===.5&&top===.5?'center':100*left+'% '+100*top+'%')
  // A full panorama is always available for stills and exploration.
  // Leave a little extra film on both sides for reflections and drags.
  if(!playing||whole||ratio>=1.39)return
  const span=H*ratio
  return [(W-span)*left-64,span+128]
}
function textOf(id,str){
  const el=$(id)
  if(el.textContent!==str)el.textContent=str
}
// Only the changing columns move. When the clock is faster than the
// eye can follow, keep the least significant places at full contrast.
let clockLabel='',clockDigits='',clockUnit='',clockEnd=''
function clockText(label,end,move){
  if(label===clockLabel&&end===clockEnd)return
  const number=$('ageNumber'),units=$('ageUnit')
  const [digits,unit='']=label.split(/(?= )/)
  const eraChange=clockUnit!==unit||end!==clockEnd||digits.length!==clockDigits.length
  const changing=move&&Boolean(clockLabel)
  const numeric=digits!=='Present'
  function placeAt(v,i,turn){
    const slot=document.createElement('span')
    slot.className=v==='.'||v===','?'point':'place'
    if(turn){
      slot.classList.add('carry')
      if(turn===2)slot.classList.add('unhurried')
      slot.dataset.gone=clockDigits[i]
      const incoming=document.createElement('span')
      incoming.textContent=v
      slot.append(incoming)
    }else slot.textContent=v
    return slot
  }
  if(eraChange){
    const slide=changing&&end===clockEnd
    const previous=slide?units.getBoundingClientRect().left:0
    units.getAnimations().forEach(a=>a.cancel())
    if(numeric)number.replaceChildren(...Array.from(digits,(v,i)=>placeAt(v,i,false)),unit)
    else number.textContent=digits
    units.textContent=end
    if(slide){
      const shift=previous-units.getBoundingClientRect().left
      if(abs(shift)>.4)units.animate([{transform:'translateX('+shift+'px)'},{transform:'none'}],
        {duration:Math.min(345,340/rate),easing:'cubic-bezier(.24,.66,.22,1)'})
    }
  }else if(numeric){
    const ahead=changing?ageWords(min(600,sec+rate*.235))[0]:''
    const later=changing?ageWords(min(600,sec+rate*.59))[0]:''
    for(let i=0;i<digits.length;i++){
      if(digits[i]===clockDigits[i])continue
      const turn=ahead.slice(0,i+1)===digits.slice(0,i+1)&&/\d/.test(clockDigits[i])&&/\d/.test(digits[i])
      if(turn||number.children[i].classList.contains('carry'))
        number.children[i].replaceWith(placeAt(digits[i],i,!turn?0:later.slice(0,i+1)===digits.slice(0,i+1)?2:1))
      else number.children[i].textContent=digits[i]
    }
  }
  clockLabel=label;clockDigits=digits;clockUnit=unit;clockEnd=end
}
function setInk(node,opacity,offset){
  const ink=opacity.toFixed(3)
  const shift=abs(offset)<.0001?'':'translateY('+offset.toFixed(4)+'em)'
  const key=ink+shift
  if(node.lastInk===key)return
  node.style.opacity=ink
  node.style.transform=shift
  node.lastInk=key
}
const sentenceParts=[]
let lastCue=-1,lastSpoken='',shownEra=''
function showWords(j){
  lastCue=j
  const words=cues[j][1].split(' ')
  sentenceParts.length=0
  // Keep spaces in the text nodes for copying and screen readers.
  // Inline spans let the browser balance a narrow line normally.
  for(let i=0;i<3;i++){
    const part=document.createElement('span')
    part.textContent=words.slice(Math.round(i*words.length/3),Math.round((i+1)*words.length/3)).join(' ')+(i<2?' ':'')
    sentenceParts.push(part)
  }
  $('currentTitle').replaceChildren(...sentenceParts)
}
function showEra(era){
  shownEra=era
  const [broad,period]=era.split('  ·  ')
  textOf('currentEon',broad)
  textOf('currentPeriod',period?'  ·  '+period:'')
}
function captionTransition(animate,pace){
  // A fast chapter move passes over several cues. Give the departure
  // and destination a single exchange, keeping the date live between.
  const travel=rush?.progress??0
  const frame=rush?(travel<.5?rush.from:rush.to):sec
  const era=eraAt(frame)
  if(shownEra!==era)showEra(era)
  const j=cueAt(frame)
  if(j!==lastCue)showWords(j)
  const [ink,dy,dateInk,dateY,held,endChange]=animate?titleInk(sec,pace):[1,0,1,0]
  const exchange=rush?1-during(0,.26,.74,1,travel):1
  setInk($('currentEra'),held?1:ink*exchange,held?0:dy)
  setInk($('currentPeriod'),held?ink:1,held?dy:0)
  setInk($('ageNumber'),dateInk,dateY)
  setInk($('ageUnit'),endChange?dateInk:1,endChange?dateY:0)
  const phrase=$('currentTitle')
  if(!animate){
    setInk(phrase,exchange,0)
    for(const part of sentenceParts)setInk(part,1,0)
  }else{
    const [ink,offset]=captionInk(sec,j,pace)
    setInk(phrase,1,offset)
    const resting=ink>=1&&sec-cues[j][0]>pace*.71&&((cues[j+1]?.[0]??620)-sec)>pace*.5
    for(let i=0;i<3;i++){
      const alpha=resting?1:captionInk(sec,j,pace,.5*i)[0]
      setInk(sentenceParts[i],alpha,0)
    }
  }
}
function updateCaption(jump=false){
  const i=nearest(sec),d=scenes[i]
  if(i!==nowIndex){
    nowIndex=i
    $('previous').disabled=i===0
    $('next').disabled=i===lastIndex
    film.setAttribute('aria-label',d.age+'. '+d.action)
    $('planet').ariaLabel='Turn Earth or open the atlas. '+d.age
  }
  const [date,suffix]=ageWords(sec)
  const animate=!reduced.matches&&!jump&&playing&&!dragging&&!rush
  clockText(date,suffix,animate)
  captionTransition(animate,clamp(rate,.76,2))
  const caption=stamp(sec-fromTime())
  scrub.value=String(sec)
  if(lastSpoken!==caption||jump){
    lastSpoken=caption
    scrub.setAttribute('aria-valuetext',date+' '+suffix+', '+eraAt(sec)+', '+caption+' of '+stamp(runningTime()))
  }
  // Move only the two marks. An inherited property on the rail would
  // invalidate the style of every chapter tick on every frame.
  const elapsed=(sec-fromTime())/runningTime()
  $('spent').style.transform='scaleX('+elapsed+')'
  $('position').style.transform='translateX('+elapsed*100+'%)'
  const over=!playing&&sec>=toTime()
  closeFilm(over&&!previewing)
  if($('end').hidden===(over&&previewing))$('end').hidden=!(over&&previewing)
  if(over&&previewing)textOf('end','Watch the full film')
  if(!playing){
    const label=over?(previewing?'Play full film':'Replay'):'Play'
    if($('play').ariaLabel!==label){
      $('play').ariaLabel=label
      $('play').innerHTML=svg(over&&!previewing?'replay':'play')
    }
  }
}
function redraw(){
  const aperture=crop()
  updateCaption(dirty)
  journey(film,sec,present?eveningTime():sec,aperture)
  dirty=false
}
// A still film, settled planet and idle article do not poll the display.
// All input paths share one pending frame. The first frame after a
// long rest gets a fresh clock, so no unmoving time enters a gesture.
let queued=false
function queueFrame(){
  if(queued||welcoming||document.hidden)return
  prevTick=performance.now()
  queued=true
  requestAnimationFrame(tick)
}
function needsFrame(){
  if(welcoming||document.hidden)return false
  const inertia=!atlasHand&&abs(spin.vx)+abs(spin.vy)>.025
  const mapPending=at=>planetDirty||inertia||(!atlasHand&&lastPlanet!==at)
  if($('detail').open)return returning||flight||mapPending(orbitAt)||
    needsStudy()
  if($('sequence').open)return cardQueue.size||
    (hover!==null&&center(hover)+hoverTime<scenes[hover].end)
  if($('about').open)return false
  return rush||dirty||playing&&!dragging||mapPending(sec)||
    !cameraHand&&abs(follow)>.02||present&&!dragging&&!reduced.matches&&afterglow<27
}
function tick(ms){
  const dt=clamp((ms-prevTick)/1000,0,.15)
  prevTick=ms
  if(!document.hidden&&!welcoming)animateFrame(ms,dt)
  queued=Boolean(needsFrame())
  if(queued)requestAnimationFrame(tick)
}
function animateFrame(ms,dt){
  // Start the next frame under the departing globe. Keep the large
  // canvas in charge of the planet until it reaches the small one.
  const returningToFilm=returning&&playing&&$('detail').open
  if($('detail').open&&!returningToFilm){
    planetTick(ms,dt,true)
    studyTick(dt)
    return
  }
  if($('sequence').open){
    chapterTick(dt)
    return
  }
  if(!returningToFilm&&modal())return
  if(rush){
    sec=advance(rush,ms)
    if(rush.progress>=1){rush=null;score?.seek()}
    dirty=true
  }else if(playing&&!dragging){
    sec=min(stopAfter,sec+dt*rate)
    if(sec>=stopAfter){
      setPlaying(false)
      stopAfter=toTime()
    }
  }
  if(!cameraHand&&abs(follow)>.02){
    follow*=Math.exp(-1.43*dt)
    if(abs(follow)<.02)follow=0
    if(!(dirty||playing&&!dragging))crop()
  }
  if(dirty||playing&&!dragging)redraw()
  else if(present&&!rush)evening(ms,dt)
  if(returningToFilm){
    if(flight)flight.to=sec
    else orbitAt=sec
  }
  planetTick(ms,dt,returningToFilm)
  if(score&&!dragging&&!rush)score.step(sec,rate,playing)
}
function setPlaying(on){
  if(on&&sec>=toTime()){
    mode(false)
    seek(0)
  }
  playing=on
  $('play').innerHTML=svg(on?'pause':'play')
  $('play').ariaLabel=on?'Pause':'Play'
  updateCaption(true)
  if(on)score?.start()
  else score?.hush()
  dirty=true
  prevTick=performance.now()
  queueFrame()
  reveal()
}
function toggle(){
  if(!playing&&stopAfter<=sec)stopAfter=toTime()
  setPlaying(!playing)
}
function seek(to){
  rush=null
  sec=clamp(to,fromTime(),toTime())
  follow=0
  stopAfter=toTime()
  if(score)score.seek()
  dirty=true
  updateCaption(true)
  planetDirty=true
  queueFrame()
}
function goScene(i,continuePlay=playing){
  i=clamp(i,0,lastIndex)
  mode(false)
  menu(false)
  seek(continuePlay?scenes[i].start:center(i))
  setPlaying(continuePlay)
}
$('begin').onclick=beginFilm
$('play').onclick=$('end').onclick=$('again').onclick=toggle
$('browse').onclick=showChapters
$('previous').onclick=()=>skipChapter(-1)
$('next').onclick=()=>skipChapter(1)
function showRate(){
  for(const choice of $('speed').children){
    choice.setAttribute('aria-pressed',String(Number(choice.value)===rate))
    choice.disabled=previewing
  }
}
for(const button of $('speed').children)button.onclick=()=>{
  rate=Number(button.value)
  showRate()
  score?.seek()
}
film.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  film.setPointerCapture(e.pointerId)
  cameraHand={x:e.clientX,y:e.clientY,from:follow,moved:false}
}
film.onpointermove=e=>{
  if(!cameraHand||!e.isPrimary)return
  const dx=e.clientX-cameraHand.x
  if(hypot(dx,e.clientY-cameraHand.y)>=8)cameraHand.moved=true
  if(whole||ratio>=1.65||!cameraHand.moved)return
  const cut=W-H*ratio
  follow=clamp(cameraHand.from-dx*H/film.clientHeight,-cut,cut)
  if(!playing)crop()
}
film.onpointerup=e=>{
  if(!cameraHand||!e.isPrimary)return
  const tap=!cameraHand.moved&&hypot(e.clientX-cameraHand.x,e.clientY-cameraHand.y)<8
  cameraHand=null
  if(!tap){queueFrame();return}
  if(!$('options').hidden)menu(false)
  else toggle()
}
film.onpointercancel=film.onlostpointercapture=()=>{
  if(cameraHand){cameraHand=null;queueFrame()}
}
function peek(e){
  const bounds=$('timing').getBoundingClientRect()
  const px=clamp(e.clientX-bounds.left,0,bounds.width)
  const s=fromTime()+px/bounds.width*runningTime()
  const element=$('peek')
  textOf('peekDate',ageText(s))
  textOf('peekEra',eraAt(s)+' · '+stamp(s-fromTime()))
  element.hidden=false
  const margin=element.offsetWidth*.5+4
  element.style.left=clamp(px,margin-min(bounds.left-8,42),bounds.width-margin+min(bounds.left-8,42))+'px'
}
scrub.onpointerdown=e=>{
  rush=null;dragging=true;menu(false);score?.hush()
  peek(e)
}
function finishDrag(e){
  if(!dragging)return
  dragging=false
  queueFrame()
  if(e.pointerType!=='mouse'||!scrub.matches(':hover'))$('peek').hidden=true
  prevTick=performance.now()
  reveal()
}
window.addEventListener('pointerup',finishDrag)
window.addEventListener('pointercancel',finishDrag)
scrub.oninput=()=>seek(+scrub.value)
scrub.onpointermove=peek
scrub.onpointerleave=()=>{if(!dragging)$('peek').hidden=true}
scrub.onblur=()=>$('peek').hidden=true
function reveal(){
  clearTimeout(quietTimer)
  stage.classList.remove('rest')
  if(playing&&!modal()&&$('options').hidden)
    quietTimer=setTimeout(()=>{if(!dragging&&!cameraHand&&!modal())stage.classList.add('rest')},2250)
}
function menu(open){
  $('settings').setAttribute('aria-expanded',String(open))
  $('options').hidden=!open
  if(open)$('peek').hidden=true
  reveal()
}
$('settings').onclick=()=>menu($('options').hidden)
$('closeMenu').onclick=()=>{menu(false);$('settings').focus()}
stage.onpointermove=reveal
stage.onfocusin=reveal
stage.onpointerdown=reveal
$('fit').onclick=()=>{
  whole=!whole
  stage.classList.toggle('entire',whole)
  $('fit').innerHTML=svg(whole?'fill':'fit')
  $('fit').title=$('fit').ariaLabel=whole?'Fill window':'Fit full scene'
  resizePlayer()
}
const full=()=>Boolean(document.fullscreenElement||document.webkitFullscreenElement)
function refreshFull(){
  $('focus').innerHTML=svg(full()?'shrink':'zoom')
  $('focus').title=$('focus').ariaLabel=full()?'Exit full screen':'Full screen'
}
function focusMode(){
  menu(false)
  const el=document.documentElement
  const op=full()?document.exitFullscreen||document.webkitExitFullscreen:el.requestFullscreen||el.webkitRequestFullscreen
  if(op)Promise.resolve(op.call(full()?document:el)).catch(refreshFull)
}
$('focus').onclick=focusMode
if(!(document.fullscreenEnabled||document.webkitFullscreenEnabled))$('focus').hidden=true
document.addEventListener('fullscreenchange',refreshFull)
document.addEventListener('webkitfullscreenchange',refreshFull)


// One shared orientation for the on-screen planet and its loupe.
const spin={x:0,y:0,vx:0,vy:0}
let planetDirty=true,atlasHand=null,atlasTime=0,planetFrame=-1,selection=0
let lastPlanet=-1,orbitAt=0,originIndex=0,savedSpin=null
function resetSpin(){
  Object.assign(spin,{x:0,y:0,vx:0,vy:0})
  planetDirty=true
  queueFrame()
}
$('bigGlobe').ondblclick=resetSpin
function planetTick(ms,dt,big){
  if(big&&flight){
    orbitAt=advance(flight,ms)
    if(flight.home){
      const u=1-smooth(0,1,flight.progress)
      spin.vx=spin.vy=0
      spin.x=u*flight.home[0]
      spin.y=u*flight.home[1]
    }
    if(flight.progress>=1){flight=null;planetDirty=true}
  }
  const time=big?orbitAt:sec
  const turning=atlasHand||abs(spin.vx)+abs(spin.vy)>.025
  const moving=turning||(big?flight||returning:rush)
  if(!atlasHand&&turning){
    const resistance=exp(-3.23*dt)
    spin.x=loop(spin.x+spin.vx*(1-resistance)/3.23,360)
    spin.y=clamp(spin.y+spin.vy*(1-resistance)/3.23,-126,126)
    spin.vx*=resistance;spin.vy*=resistance
  }
  if(!planetDirty&&!moving&&lastPlanet===time)return
  if(!planetDirty&&ms-planetFrame<(moving?9:26))return
  const sphere=big?$('bigGlobe'):$('smallGlobe')
  const q=big?(moving?254:616):smallDiameter
  updateMap(sphere,time,spin.x,spin.y,q,false,Boolean(big?flight:rush))
  if(big){
    const degrees=Math.round(loop(spin.x,360))%360
    sphere.setAttribute('aria-valuenow',degrees)
    sphere.setAttribute('aria-valuetext',degrees+'° longitude offset, '+Math.round(spin.y)+'° tilt')
  }
  lastPlanet=moving?-1:time
  planetDirty=false;planetFrame=ms
}
function turnable(el){
  let blockClick=false
  el.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    menu(false)
    blockClick=false
    spin.vx=spin.vy=0
    el.setPointerCapture(e.pointerId)
    atlasHand={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,stamp:e.timeStamp,source:el}
  }
  el.onpointermove=e=>{
    const h=atlasHand
    if(h?.source!==el||!e.isPrimary)return
    const d=hypot(e.clientX-h.x,e.clientY-h.y)
    if(!blockClick&&d<4)return
    blockClick=true
    const k=139/el.clientWidth
    const dx=(h.px-e.clientX)*k,dy=(e.clientY-h.py)*k
    const dt=max(4,e.timeStamp-h.stamp)/1000
    spin.x=loop(spin.x+dx,360)
    spin.y=clamp(spin.y+dy,-126,126)
    spin.vx=clamp(lerp(spin.vx,dx/dt,.49),-335,335)
    spin.vy=clamp(lerp(spin.vy,dy/dt,.47),-144,144)
    Object.assign(h,{px:e.clientX,py:e.clientY,stamp:e.timeStamp})
    planetDirty=true
    queueFrame()
  }
  const release=e=>{
    if(atlasHand?.source!==el)return
    if(e.timeStamp-atlasHand.stamp>93||reduced.matches||e.type==='pointercancel')spin.vx=spin.vy=0
    atlasHand=null
    planetDirty=true
    queueFrame()
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=release
  el.onkeydown=e=>{
    const k=e.key
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(k))return
    e.preventDefault();e.stopPropagation()
    if(k==='Home')resetSpin()
    spin.vx=spin.vy=0
    spin.x=loop(spin.x+(k==='ArrowLeft'?-12:k==='ArrowRight'?12:0),360)
    spin.y=clamp(spin.y+(k==='ArrowUp'?10:k==='ArrowDown'?-10:0),-126,126)
    planetDirty=true
    queueFrame()
  }
  if(el===$('planet'))el.onclick=e=>{
    if(!blockClick||!e.detail)openAtlas(nowIndex)
    blockClick=false
  }
}
turnable($('planet'))
turnable($('bigGlobe'))
function prepareDialog(el){
  rush=null
  menu(false)
  returnToPlay=playing
  if(playing)setPlaying(false)
  el.showModal()
  el.scrollTop=0
}
function dismiss(resume=true){
  if(!resume)returnToPlay=false
  fromChapters=false
  modal()?.close()
}
for(const el of document.querySelectorAll('dialog')){
  const close=()=>el===$('detail')?landGlobe(false):el.close()
  el.querySelector('.close').onclick=close
  el.addEventListener('cancel',e=>{
    if(el===$('detail')||returning){
      e.preventDefault()
      if(!returning)close()
    }
  })
  el.addEventListener('close',()=>{
    dirty=planetDirty=true
    queueFrame()
    if(el===$('detail')){
      flight=null
      el.classList.remove('landing','reading')
      pageTurn=null
      studyVisible=false
    }
    if(el===$('detail')&&fromChapters){
      fromChapters=false
      return
    }
    if(modal())return
    stopHover()
    if(returnToPlay){returnToPlay=false;setPlaying(true)}
  })
  el.addEventListener('click',e=>{
    if(e.target!==el)return
    if(el===$('detail')){close();return}
    const box=el.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)el.close()
  })
}
function updateAtlas(idx,at){
  if(returning)return
  const prior=selection
  selection=clamp(idx,0,lastIndex)
  const showing=$('detail').open
  const direction=Math.sign(selection-prior)
  if(showing&&!direction)return
  fillStory(selection,showing&&$('readerPages').scrollTop>$('story').offsetTop*.6?direction:0)
  atlasTime=at??center(selection)
  if(showing&&!reduced.matches){
    flight={from:orbitAt,to:atlasTime,start:performance.now(),duration:clamp(535+abs(orbitAt-atlasTime)*7,562,945)}
  }else{
    orbitAt=atlasTime
    flight=null
  }
  const [date,unit]=ageWords(atlasTime)
  textOf('detailEra',eraAt(atlasTime))
  textOf('detailDate',date)
  textOf('detailUnit',unit)
  textOf('earthNote',orbitalNote(atlasTime))
  $('lastPlanet').disabled=selection===0
  $('nextPlanet').disabled=selection===lastIndex
  planetDirty=true
  queueFrame()
  if(showing&&!reduced.matches){
    for(const [j,id] of ['detailEra','detailTitle','earthNote'].entries()){
      $(id).getAnimations().forEach(a=>a.cancel())
      $(id).animate([
        {opacity:0,transform:'translateX('+direction*23+'px)'},{opacity:1,transform:'none'}
      ],{duration:414,delay:22+40*j,easing:'cubic-bezier(.24,.74,.21,1)',fill:'backwards'})
    }
  }
}
function openAtlas(i,chapter=false){
  if(returning||$('detail').open)return
  fromChapters=chapter
  originIndex=i
  savedSpin={...spin,vx:0,vy:0}
  if(chapter)resetSpin()
  updateAtlas(i,chapter?center(i):sec)
  if(chapter){
    stopHover()
    $('detail').showModal()
  }else prepareDialog($('detail'))
  $('readerPages').scrollTop=0
  freezeBackdrop()
  placeReader()
  // The small planet is available immediately on opening the atlas.
  // Keep it visible while the detailed hemisphere finishes drawing.
  const origin=chapter?planets[i]:$('smallGlobe')
  if(chapter)origin.style.visibility='hidden'
  const canvas=$('bigGlobe')
  const ctx=canvas.getContext('2d')
  ctx.globalCompositeOperation='copy'
  ctx.drawImage(origin,0,0,canvas.width,canvas.height)
  if(!reduced.matches){
    const start=origin.getBoundingClientRect(),end=canvas.getBoundingClientRect()
    const dx=start.x+start.width/2-end.x-end.width/2
    const dy=start.y+start.height/2-end.y-end.height/2
    const z=start.width/max(1,end.width)
    canvas.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+z+')'},{transform:'none'}],
      {duration:485,easing:'cubic-bezier(.22,.78,.23,1)'})
    $('details').animate([{opacity:0},{opacity:1}],{duration:380,delay:96,easing:'ease',fill:'backwards'})
  }
}
$('lastPlanet').onclick=()=>updateAtlas(selection-1)
$('nextPlanet').onclick=()=>updateAtlas(selection+1)
async function landGlobe(play=true){
  const dialog=$('detail'),canvas=$('bigGlobe')
  if(returning||!dialog.open)return
  returning=true
  queueFrame()
  pageTurn=null
  if($('readerPages').scrollTop>0)await readerScroll(false,312,false)
  const gridAndBack=fromChapters&&!play
  const destination=gridAndBack?planets[originIndex]:$('smallGlobe')
  if(play){
    returnToPlay=fromChapters=false
    $('sequence').close()
    mode(false)
    seek(atlasTime===600?scenes[selection].start:atlasTime)
    redraw()
  }
  if(!gridAndBack&&(play||returnToPlay)){
    returnToPlay=false
    setPlaying(true)
  }
  const target=gridAndBack?center(originIndex):sec
  if(!reduced.matches){
    // A close returns to the original date, while Play carries the
    // selected date to the film. Both can interrupt an ongoing turn.
    if(flight||target!==orbitAt||gridAndBack)flight={
      from:orbitAt,to:target,start:performance.now(),duration:393,
      home:gridAndBack?[loop(spin.x+180,360)-180,spin.y]:null
    }
    const a=canvas.getBoundingClientRect()
    canvas.getAnimations().forEach(item=>item.cancel())
    $('details').getAnimations().forEach(item=>item.cancel())
    const b=destination.getBoundingClientRect(),base=canvas.getBoundingClientRect()
    const frame=rect=>{
      const dx=rect.left+rect.width/2-base.left-base.width/2
      const dy=rect.top+rect.height/2-base.top-base.height/2
      return {transform:'translate('+dx+'px,'+dy+'px) scale('+rect.width/base.width+')'}
    }
    dialog.classList.add('landing')
    const end=canvas.animate([frame(a),frame(b)],{duration:535,easing:'cubic-bezier(.42,.02,.16,1)',fill:'forwards'})
    try{await end.finished}catch{}
    if(!gridAndBack){
      const pen=destination.getContext('2d')
      pen.globalCompositeOperation='copy'
      pen.drawImage(canvas,0,0,destination.width,destination.height)
    }
    end.cancel()
  }
  if(planets[originIndex])planets[originIndex].style.visibility=''
  if(gridAndBack)Object.assign(spin,savedSpin)
  returning=false
  dialog.close()
  // The browser restores focus to the globe button after close. Return
  // keyboard shortcuts to the film when the viewer has left the globe.
  if(!gridAndBack&&document.activeElement===$('planet'))$('planet').blur()
  dialog.classList.remove('landing')
  planetDirty=true
  queueFrame()
  reveal()
}
$('jump').onclick=()=>landGlobe(true)
$('notes').onclick=()=>prepareDialog($('about'))
$('boards').onclick=showChapters
window.onkeydown=e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
  if(welcoming){
    if(e.code==='Space'||e.key==='Enter'){
      e.preventDefault()
      if(!e.repeat)beginFilm()
    }
    return
  }
  if(returning){e.preventDefault();return}
  if($('detail').open&&$('readerPages').scrollTop<=1&&e.code==='Space'&&!e.target.closest('button')){
    landGlobe()
    e.preventDefault()
    return
  }
  if($('detail').open&&['ArrowLeft','ArrowRight'].includes(e.key)){
    updateAtlas(selection+(e.key==='ArrowRight'?1:-1))
    e.preventDefault()
    return
  }
  if(modal())return
  if(e.key==='Escape'){
    if(!$('options').hidden)menu(false)
    return
  }
  if(e.target.tagName==='SELECT')return
  const k=e.key.toLowerCase()
  if((k===','||k==='.')&&!e.repeat){
    setPlaying(false)
    seek(sec+(k===','?-1:1)/60)
    e.preventDefault()
    return
  }
  if(e.code==='Space'&&(!e.target.closest('button')||e.target===$('play'))){
    if(!e.repeat)toggle()
    e.preventDefault()
  }else if(e.target!==scrub&&['ArrowLeft','ArrowRight'].includes(e.key)){
    skipChapter(e.key==='ArrowRight'?1:-1)
    e.preventDefault()
  }else if(k==='f')focusMode()
  else if(k==='m'&&!e.repeat)$('audio').click()
  else if(k==='c')$('boards').click()
  else if(k==='g')openAtlas(nowIndex)
}
scrub.onkeydown=e=>{
  const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:-5,ArrowUp:5,PageDown:-30,PageUp:30}[e.key]
  if(!d)return
  e.preventDefault()
  seek(sec+d)
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)score?.hush()
  // Browsers suspend animation frames in background tabs. Resume at
  // the exact frame without changing the viewer's play/pause choice.
  prevTick=performance.now()
  if(!document.hidden){
    if(playing)score?.start()
    queueFrame()
  }
})
reduced.addEventListener('change',()=>{
  if(reduced.matches)setPlaying(false)
})
function deepLink(){
  const tag=new URLSearchParams(location.hash.slice(1))
  const value=tag.get('t')
  if(value?.trim()&&Number.isFinite(+value)){
    const opening=welcoming
    if(opening)enterShore(false)
    mode(false)
    seek(+value)
    if(opening)setPlaying(!reduced.matches&&sec<600)
  }
}
window.addEventListener('hashchange',deepLink)
if(window.AudioContext){
  const button=$('audio')
  button.hidden=false
  score=soundControl(enabled=>{
    button.setAttribute('aria-pressed',String(enabled))
    button.innerHTML=svg(enabled?'sound':'mute')
    button.title=button.ariaLabel=enabled?'Mute sound':'Enable sound'
  })
  button.onclick=()=>{
    if(score.toggle()&&!playing)toggle()
  }
}
readerControls()
ticks()
deepLink()
if(welcoming)coverArt()
warmCoast(sec)
resizePlayer()
redraw()
planetTick(performance.now(),0,false)
