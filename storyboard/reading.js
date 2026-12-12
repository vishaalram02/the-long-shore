// The reader has its own clock. It shares drawing functions with the film,
// but scrolling and turning pages never seek the film.
let studySeconds=0, studyVisible=false, studyDirty=false
let pageTurn=null
// One snapshot instead of a live blur of every pixel behind a scrolling
// dialog. Downsample first, then soften with a small separable kernel.
// The only layer that changes during reading is the illustration.
function freezeBackdrop(){
  const glass=$('atlasGlass')
  const w=glass.width=max(16,Math.round(film.clientWidth/8))
  const h=glass.height=max(16,Math.round(film.clientHeight/8))
  const g=glass.getContext('2d',{alpha:false,willReadFrequently:true})
  const k=(whole?min:max)(w/film.width,h/film.height)
  const [x,y]=getComputedStyle(film).objectPosition.split(' ').map(v=>parseFloat(v)/100)
  const sw=film.width*k,sh=film.height*k
  g.fillStyle='#0e1828'
  g.fillRect(0,0,w,h)
  g.imageSmoothingQuality='high'
  g.drawImage(film,(w-sw)*x,(h-sh)*y,sw,sh)
  const image=g.getImageData(0,0,w,h),dest=image.data
  const temp=new Uint8ClampedArray(dest.length)
  const blend=(src,out,n,rows,dx,dy)=>{
    const r=3,d=2*r+1
    for(let j=0;j<rows;j++){
      for(let c=0;c<3;c++){
        const offset=j*dy+c
        let sum=(r+1)*src[offset]
        for(let i=1;i<=r;i++)sum+=src[offset+i*dx]
        for(let i=0;i<n;i++){
          out[offset+i*dx]=sum/d
          sum+=src[offset+min(i+r+1,n-1)*dx]-src[offset+max(i-r,0)*dx]
        }
      }
    }
  }
  for(let j=0;j<3;j++){
    blend(dest,temp,w,h,4,4*w)
    blend(temp,dest,h,w,4*w,4)
  }
  g.putImageData(image,0,0)
  g.fillStyle='#060f21cd'
  g.fillRect(0,0,w,h)
}
const studyBuffer=document.createElement('canvas')
let lastStudy=-1
function presentStudy(){
  const front=$('studyArt')
  if(lastStudy!==selection){
    const dpr=clamp(devicePixelRatio,1.3,2)
    const w=clamp(Math.round(front.clientWidth*dpr),510,1274)
    if(w!==studyBuffer.width){
      studyBuffer.width=w
      studyBuffer.height=Math.round(w*studyH/studyW)
    }
  }
  // Complete all transparency, cutouts and paper grain off screen. The
  // visible canvas receives one opaque image and is never cleared.
  paintStudy(studyBuffer,selection,studySeconds)
  const g=studyBuffer.getContext('2d')
  g.save()
  g.globalCompositeOperation='destination-over'
  g.fillStyle='#f6f1e6'
  g.fillRect(0,0,studyBuffer.width,studyBuffer.height)
  g.restore()
  const pen=front.getContext('2d',{alpha:false})
  if(front.width!==studyBuffer.width){
    front.width=studyBuffer.width
    front.height=studyBuffer.height
  }
  pen.drawImage(studyBuffer,0,0)
  lastStudy=selection
}

function needsStudy(){
  return studyVisible&&(studyDirty||!reduced.matches)
}
function studyTick(dt) {
  if(!needsStudy())return
  if(!studyDirty)studySeconds+=dt
  presentStudy()
  studyDirty=false
}
function placeReader(){
  const el=$('readerPages')
  if(!$('detail').open)return
  const cutoff=$('story').offsetTop-$('detail').querySelector('.close').offsetTop-22
  $('detail').classList.toggle('reading',el.scrollTop>=cutoff)
  const box=$('studyArt').parentElement.getBoundingClientRect()
  studyVisible=box.bottom>=-36&&box.top<=el.clientHeight+36
  if(needsStudy())queueFrame()
}
// A new destination supersedes a pending scroll, for example when
// Escape is pressed while the first paragraph is coming into view.
async function readerScroll(into,duration=542,focus=true){
  const el=$('readerPages'),token={}
  pageTurn=token
  const start=performance.now(),from=el.scrollTop,to=into?$('story').offsetTop:0
  if(duration>0&&!reduced.matches&&abs(to-from)>3){
    while($('detail').open&&token===pageTurn){
      const ms=await new Promise(requestAnimationFrame)
      if(token!==pageTurn||!$('detail').open)return
      const u=limit((ms-start)/duration)
      el.scrollTop=lerp(from,to,u*u*(3-2*u))
      if(u>=1)break
    }
  }
  if(token!==pageTurn||!$('detail').open)return
  pageTurn=null
  el.scrollTop=to
  placeReader()
  if(focus)$(into?'storyTitle':'detailTitle').focus({preventScroll:true})
}
function fillStory(index,turn){
  const s=scenes[index],entry=stories[s.source]
  textOf('storyTitle',entry.title)
  textOf('storyTime',entry.time)
  textOf('studyLabel',entry.caption)
  $('story').dataset.subject=s.source
  $('storyCopy').replaceChildren(...entry.body.map(content=>{
    const p=document.createElement('p')
    p.textContent=content
    return p
  }))
  $('storySources').replaceChildren(...entry.links.map(([label,url])=>{
    const a=document.createElement('a')
    a.target='_blank'
    a.rel='noopener noreferrer'
    a.href=url
    a.innerHTML=label+svg('rise')
    return a
  }))
  for(const [id,i] of [['previousStory',index-1],['nextStory',index+1]]){
    const b=$(id),name=scenes[i]&&stories[scenes[i].source].title
    b.disabled=!name
    b.querySelector('span').textContent=name||''
    b.setAttribute('aria-label',(i<index?'Earlier':'Later')+(name?', '+name:''))
  }
  studySeconds=0
  studyDirty=true
  if(turn){
    readerScroll(true,0)
    studyTick(0)
    if(!reduced.matches){
      const el=$('storyBody')
      el.getAnimations().forEach(item=>item.cancel())
      el.animate([{opacity:0,transform:'translateX('+turn*14+'px)'},{opacity:1,transform:'none'}],
        {duration:360,easing:'cubic-bezier(.22,.76,.3,1)'})
    }
  }
}
function readerControls(){
  const dialog=$('detail')
  $('readerPages').addEventListener('scroll',placeReader,{passive:true})
  window.addEventListener('resize',()=>{
    if(!dialog.open)return
    lastStudy=-1
    studyDirty=true
    placeReader()
  })
  for(const name of ['wheel','touchstart','pointerdown']){
    dialog.addEventListener(name,()=>{if(!returning)pageTurn=null},{passive:true})
  }
  $('readStory').onclick=()=>readerScroll(true)
  $('backToGlobe').onclick=()=>readerScroll(false)
  $('previousStory').onclick=()=>updateAtlas(selection-1)
  $('nextStory').onclick=()=>updateAtlas(selection+1)
  reduced.addEventListener('change',()=>{if(dialog.open)placeReader()})
}
