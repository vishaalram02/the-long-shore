// One shot. No chapter or scene index enters the render path. The drawing
// contains no prerendered frames, transition masks or opacity mixers.
function journey(canvas,seconds,windTime=seconds,aperture){
  playhead=clamp(seconds,0,600)
  if(orchard&&(playhead<447||playhead>547))releaseOrchard()
  t=windTime
  r=mulberry32(340)
  bay=environment()
  c=canvas.getContext('2d',{alpha:false})
  c.save()
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  if(aperture){
    // The same aperture in the main landscape's coordinates for
    // detailed objects whose complete silhouettes are out of view.
    bay.aperture=aperture
    const [x,half]=viewSpan(1)
    bay.frameX=x
    bay.frameHalf=half
    c.beginPath()
    c.rect(aperture[0],-2,aperture[1],H+4)
    c.clip()
  }
  c.lineJoin='round'
  c.lineCap='round'
  depth(0,()=>{
    // Once the camera is fully submerged even the reflection source
    // is out of frame. Nothing above the waterline can contribute.
    if(bay.down<bay.horizon+4){
      atmosphere()
      mountains()
    }
    water()
    if(playhead>370&&playhead<415)distantShore()
    if(playhead>470)depth(.29,wharves,8940,0)
  })
  if(playhead>435)harbor()
  if(playhead>173&&playhead<433&&bay.down<489)depth(.67,riverMargin,4300)
  const bottom=337.5+bay.down+337.5/bay.zoom
  if(bottom>675&&playhead>106&&playhead<213)depth(reefDepth,distantReef,reefOrigin)
  depth(1,()=>{
    if(playhead<162){
      crust()
      if(playhead<38)bombs()
      cliff()
      intertidal()
      cataract()
    }
    if(playhead>104&&playhead<215)seabed()
    if(t>113&&t<174)turbidityCurrent()
    if(t>141&&t<181)jellyDrift(false)
    if(t>149&&t<189)shrimpCloud(false)
    shallowBar()
    hunt()
    escapee()
    fins()
    if(playhead>186&&playhead<227)inlet()
    if(playhead>264&&playhead<348)giants()
    pterosaurPass()
    if(t>381&&t<424)overBait()
    if(playhead>369&&playhead<425)whalePass()
    if(playhead>372&&playhead<526)frozenStrait()
    shoreLip()
    if(playhead<76)riftFront()
    if(playhead>104&&playhead<242)reefShelf()
    if(t>141&&t<181)jellyDrift(true)
    if(t>149&&t<189)shrimpCloud(true)
  })
  if(playhead>182&&playhead<408)forestSection()
  if(playhead>348)recovery()
  onset()
  climate()
  if(playhead>350&&playhead<362)shockLight()
  c.resetTransform()
  c.fillStyle=paperPattern(c)
  c.fillRect(0,0,canvas.width,canvas.height)
  c.restore()
}
