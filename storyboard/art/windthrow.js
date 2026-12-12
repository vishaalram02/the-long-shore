// A break is a pair of matching cuts in one drawing. Below the hinge
// the roots keep their original position. The top accelerates into a
// fall, tears free and comes to rest against the lower brush. The small
// recoil at first contact is proportional to the length of free wood.
function treeBreak(h,cut,angle,dir,elapsed,duration){
  const u=ramp(0,duration,elapsed)
  const lever=h-cut
  const fly=ramp(.57,1,u)
  const after=max(0,elapsed-duration)
  const ring=exp(-7.91*after)*sin(23.8*after)
  const bounce=ring*ring
  const rest=1.51+.056*step(.33,.03,cut/h)
  const swing=(dir*rest-angle)*(.037*u+.963*u**2.63)
  const tip=swing-dir*.067*ring
  const x=cut*sin(angle),y=-cut*cos(angle)
  // The end is released only after the hinge has taken the weight.
  const travel=dir*lever*.085*fly
  const drop=(-y-2.9)*fly*fly-min(5,.027*h)*bounce
  return {u,x,y,travel,drop,tip,ring,after}
}
function windthrow(x,y,h,inclination,cut,dir,start,duration,id,wood,draw){
  const elapsed=playhead-start
  if(elapsed<=0)return draw()
  const {u,x:ox,y:oy,travel,drop,tip,after}=treeBreak(h,cut,inclination,dir,elapsed,duration)
  const px=x+ox,py=y+oy
  const s=h*.023
  const seam=[-h,0,-s*3,0,-s*1.36,s*.22,-s*.97,-s*.84,-s*.52,s*.61,
    s*.34,-s*(.49+habit(id+7)),s*.52,0,s*.76,-s*.44,2*s,s*.12,h,0]
  const part=above=>{
    c.save()
    c.translate(px+(above?travel:0),py+(above?drop:0))
    c.rotate(inclination+(above?tip:0))
    const bound=(above?-1.76:1.24)*h
    c.clip(outline([...seam,h,bound,-h,bound],true))
    c.rotate(-inclination)
    c.translate(-px,-py)
    draw()
    c.restore()
  }
  part(false)
  // The broken end leaves a pale torn surface and a few shreds of bark.
  const visible=step(.24,.8,u)
  if(visible>.01)place(px,py,s,inclination,()=>{
    const amber=mixInk(wood,bay.orb,.37)
    fade(visible,()=>{
      shape(wood,[-1,1,-.77,-1.6,-.26,-.13,.47,-.87,.88,.7])
      line(amber,.36,[-.78,-1.4,-.51,.11,.23,-.42])
      line(wood,.35,[.71,-.21,.95,.84,1.76,1.97,1.48,3.91])
    })
  })
  const burial=step(1.31,4.11+habit(id+431)*6.5,after)
  if(burial<1)fade(1-burial,()=>part(true))
  if(after>.002&&after<2.83){
    const reach=h-cut
    const tx=px+travel+dir*reach*.82
    const size=min(1.36,h/224)
    const impulse=step(0,.16,after)*step(2.83,.24,after)
    field(8,7941+id,j=>{
      const age=after-rand(0,.19)
      if(age<0)return
      const drift=dir*(1-exp(-age*3))*rand(12,64)
      const a=tx+size*(rand(-66,11)*dir+drift)+age*19
      const b=y-size*(age*rand(13,49)+3)
      const w=(age*36+31)*size
      glow(a,b,w,w*.53,j%2?bay.stone:bay.haze,.24*impulse)
      const v=age/(.23+.74*habit(id+j*113))
      if(v<1)oval(wood,a,y-78*v*(1-v)*size,2.7*size,.93*size,v*11+j)
    })
  }
}

// Foliage, wood and atmospheric visibility change at different rates.
// The timing follows local exposure along the ridge, with neighbouring
// stands sharing the same wind front. Only a fraction are windthrown.
function groveTree(x,y,h,lean,id,age,wood,tip,conifer,impact,row=-1){
  if(h<1||age<.0005)return
  const remote=row>=0
  const key=id*79+(row+2)*597+19
  const kind=habit(key)
  const exposure=noise(x/177,row+16)
  const shock=strikeTime+.1+abs(x-(remote?611:1063))/(remote?406:517)+.19*(row+1)
  const loss=impact?shock+.25*habit(key+19):
    241.4+(remote?1.31*row:1.37)+9.77*exposure+4.69*habit(key+19)
  const drought=impact?step(loss,loss+.81+1.93*habit(key+53)):
    step(loss-6,loss+3.24+4.7*habit(key+53))
  const struck=impact?peak(playhead,shock+.043,.45):0
  const lash=impact?sin(7.71*(t-shock))*exp(-2.27*positive(t-shock))*step(shock,shock+.12):0
  const affected=impact?step(loss,loss+3.7):step(loss,loss+7.11)
  const tension=impact?struck*.125*habit(key+142)+lash*.044:.037*affected*habit(key+223)
  const angle=lean+tension
  const collapse=kind<(remote?.106:impact?.36:.283)
  const start=impact?shock+.18+2.57*habit(key+74):loss+1.61+6.2*habit(key+74)
  const duration=(impact?.82:1.04)+.78*sqrt(h/316)+.29*habit(key+87)
  const cut=h*(.048+.49*habit(key+481)**1.65)
  const dir=impact||habit(key+713)>.33?1:-1
  const margin=h*(collapse&&playhead>start?1.52:.52)
  const view=(bay.left-4300)*(remote?.235:.67)
  if(x<view-margin-84||x>view+1284+margin)return
  // Standing deadwood is progressively obscured in a deep smoky stand.
  // The nearest snags remain visible behind the new generation.
  let visible=1
  if(remote){
    const startHaze=impact?shock+.93+2.28*habit(key+26):loss+1.61+1.83*habit(key+82)
    const haze=step(startHaze,startHaze+(impact?5.06:8.8))
    const deep=step(startHaze+3.19,startHaze+(impact?12.29:19.71))
    visible=(1-haze*(.76+.13*habit(key+52)))*(1-deep)
  }else{
    const fadeAt=impact?shock+4.31+5.91*habit(key+82):loss+6.27+3.91*habit(key+216)
    const m=step(fadeAt,fadeAt+(impact?8.34:10.3))
    const clearance=step(fadeAt+7.64,fadeAt+(impact?19.7:27.12))
    const keep=collapse?.87:kind>.873?.71:.14+.31*exposure
    visible=(1-m*(1-keep))*(1-clearance)
  }
  if(visible<.003)return
  const base=mixInk(wood,bay.shadow,(remote?.26:.58)*affected)
  const color=mixInk(base,bay.haze,remote?.21*drought:.08*drought)
  const edge=mixInk(tip,base,.91*drought)
  const leaf=1-drought*(.91+.09*habit(key+7))
  const dry=(playhead-loss)/(impact?1.49:5.29)
  const draw=()=>conifer?araucaria(x,y,h,angle,color,edge,key,leaf,age,dry,remote):
    fossilCrown(x,y,h,angle,color,key,leaf,age,dry)
  const stand=()=>collapse?windthrow(x,y,h,angle,cut,dir,start,duration,key,color,draw):draw()
  if(visible>.999)stand()
  else fade(visible,stand)
}
function forestSmoke(row,base,impact){
  const time=playhead
  const lost=impact?during(355.44,361.41,365,382):during(243,257,264,281)
  if(lost<.003)return
  const {haze,hill,stone,shadow}=bay
  const back=mixInk(stone,haze,row<1?.68:.39)
  const ash=mixInk(back,shadow,.26*step(355,365))
  const left=(bay.left-4300)*.235
  const span=1562
  field(14,1497+row*1031,i=>{
    const x=left-151+loop(rand(0,span)+time*rand(6,13)-left,span)
    const y=base-rand(39,264)+29*cos(.54*t+i)
    const r=rand(126,326)
    const f=step(left-151,left,x)*step(left+1411,left+1190,x)
    const alpha=lost*f*(.17+.079*noise(x/441,t*.59))
    glow(x,y,r,r*rand(.29,.51),i%3?ash:back,alpha)
  })
}
