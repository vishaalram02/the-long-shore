// The current map always has priority over thumbnails. Keep a single
// request in flight so dragging or seeking can never build up a queue
// of old positions. For browsers without worker canvases the same
// renderer runs synchronously on the page.
function renderInOrbit(){
  const {drawEarth,prepareEarth}=planetEngine(()=>new OffscreenCanvas(1,1))
  prepareEarth()
  const frame=new OffscreenCanvas(2,2)
  self.onmessage=({data})=>{
    const {diameter,height,time,yaw,tilt}=data
    if(frame.width!==diameter)frame.width=diameter
    if(frame.height!==height)frame.height=height
    drawEarth(frame,time,yaw,tilt)
    const bitmap=frame.transferToImageBitmap()
    self.postMessage(bitmap,[bitmap])
  }
}
function mapStudio(){
  let worker,bootLink,active=null,next=null
  const cards=[]
  function start(){
    if(!worker||active)return
    active=next??cards.shift()
    next=null
    if(active)worker.postMessage(active.request)
  }
  function freeLink(){
    if(bootLink)URL.revokeObjectURL(bootLink)
    bootLink=null
  }
  function sizeTarget(target,{diameter,height}){
    if(target.width!==diameter)target.width=diameter
    if(target.height!==height)target.height=height
  }
  function submit(job){
    const {target,request,background}=job
    if(target.id==='titleOrbit'&&!welcoming)return
    if(!worker){
      sizeTarget(target,request)
      drawEarth(target,request.time,request.yaw,request.tilt)
    }else{
      if(background)cards.push(job)
      else next=job
      start()
    }
  }
  function fallback(){
    freeLink()
    worker?.terminate()
    worker=null
    const backlog=[active,next,...cards].filter(Boolean)
    next=active=null
    cards.length=0
    backlog.forEach(submit)
  }
  if(window.Worker&&window.OffscreenCanvas?.prototype.transferToImageBitmap){
    try{
      const js=["'use strict';\n",planetEngine.toString(),'\n(',renderInOrbit.toString(),')()']
      bootLink=URL.createObjectURL(new Blob(js,{type:'text/javascript'}))
      worker=new Worker(bootLink)
      worker.onerror=fallback
      worker.onmessage=({data:bitmap})=>{
        freeLink()
        const {target,request,background}=active
        const {time}=request
        // A large seek replaces an out-of-date globe immediately. Free
        // rotation, on the other hand, presents every completed frame.
        const visible=target.id!=='titleOrbit'||welcoming
        if(visible&&(background||!next||target!==next.target||abs(next.request.time-time)<1||(active.travelling&&next.travelling))){
          sizeTarget(target,request)
          const pen=target.getContext('2d')
          pen.globalCompositeOperation='copy'
          pen.drawImage(bitmap,0,0)
        }
        bitmap.close()
        active=null
        start()
      }
    }catch{fallback()}
  }
  return (target,time,yaw,tilt,diameter,background=false,travelling=false,height=diameter)=>
    submit({target,request:{time,yaw,tilt,diameter,height},background,travelling})
}
const updateMap=mapStudio()
