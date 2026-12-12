// Prepare the numeric history once, off the playback thread. The drawing
// functions use the same history when a user rewinds or visits a chapter.
// Only two solver states are kept in addition to the bounded seek cache.
function computeWater({data}){
  const {spillways,outflow,mounds,waves}=data
  if(outflow){
    const lava=makeLavaApron(spillways,(gate,sec)=>flowSample(outflow[gate.k],sec))
    const frames=lava.cache()
    self.postMessage({frames},frames.map(a=>a.buffer))
  }
  const surf=makeShoalSurf(mounds,waves).cache()
  self.postMessage({surf},[...surf.keys.flat(),...surf.tracks].map(a=>a.buffer))
  // The first hoof entering the ford or a whale breaking the surface
  // must not hold up playback while we locate all subsequent crossings.
  const {officeHabits:randoms,herd,pod}=data
  officeHabits=randoms
  const tracks=herd.map(stepRecord)
  const wakes=pod.map(d=>[d.id,emergence(d)])
  self.postMessage({tracks,wakes})
  self.close()
}
function warmCoast(start){
  if(!window.Worker)return
  let w,src
  function close(){
    w?.terminate()
    if(src)URL.revokeObjectURL(src)
    w=null;src=null
  }
  try{
    // Construct a worker from the actual equations used by the renderer.
    // A browser that blocks workers can still compute any instant directly.
    const funcs={hash:birds.hash,noise,clamp,lerp,smooth,step,peak,positive,limit,
      flowSample,makeLavaApron,makeShoalSurf,
      ramp,during,travel,airAt,swell,habit,stepRecord,stridingFoot,footOffset,giantWater,
      whalePose,vertebra,whaleRig,whalePoint,wetSkin,skinEdge,finTip,flukeEdge,seaLine,contactSites,emergence}
    const constants={flowRate,limbPhase,landRatio,cyclePhase,whaleSteps,whaleRings,adultCourse}
    const code=[
      "'use strict'; const {sin,cos,abs,sqrt,min,max,exp,floor,hypot,atan2,PI}=Math;\n",
      'const TAU=2*PI,waterContacts=new Map(); let officeHabits;\n',
      ...Object.entries(constants).map(([key,item])=>'const '+key+'='+JSON.stringify(item)+';\n'),
      ...Object.entries(funcs).map(([key,fn])=>'const '+key+'='+fn.toString()+';\n'),
      'self.onmessage='+computeWater.toString()+';'
    ]
    src=URL.createObjectURL(new Blob(code,{type:'text/javascript'}))
    w=new Worker(src)
    w.onmessage=({data})=>{
      if(data.frames)lavaApron.accept(data.frames)
      if(data.surf)shoalSurf.accept(data.surf)
      if(data.tracks){
        data.tracks.forEach((track,i)=>{crossing[i].steps??=track})
        for(const [id,contacts] of data.wakes)if(!waterContacts.has(id))waterContacts.set(id,contacts)
        close()
      }
    }
    w.onerror=close
    w.postMessage({spillways,outflow:start>=36&&start<47?null:channelsHot[3].Q,
      mounds,waves,pod,herd:crossing,officeHabits})
  }catch{close()}
}
