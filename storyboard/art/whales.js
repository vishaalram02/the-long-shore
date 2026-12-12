// A rorqual is built from a ring of skin at each vertebra, with a
// dorsoventral stroke travelling down its spine. All attachments share
// those frames, including the flukes as they turn away from us. The
// Miocene animals are illustrative. The calf's motion uses modern
// breaching kinematics as a reference (Segre et al., eLife 2020).
const pod=[
  {id:2,start:383.37,end:394,y:458,s:.411,base:7105,breath:386.41},
  {id:3,start:398.21,end:410,y:449,s:.321,base:7158,breath:401.02},
  {id:4,start:403.42,end:415,y:459,s:.397,base:7367,breath:406.79},
  {id:0,start:386.6,end:412,y:518,s:1.104,breath:391.2},
  {id:1,start:391.42,end:403,y:574,s:.626,calf:true}
]
const adultCourse=[
  [385,6732,938,.013,.04,0],[388.47,6938,725,-.161,.09,.01],
  [390.43,7082,594,-.145,.032,.026],[391.62,7168,538,-.081,-.063,.08],
  [393.26,7279,514,-.029,-.18,.1],[396.27,7457,565,.028,-.18,.07],
  [398.7,7596,575,.041,.063,.057],[400.36,7673,553,.096,.184,-.031],
  [401.91,7736,553,.21,.34,-.082],[403.51,7794,611,.49,.73,-.18],
  [404.86,7831,724,.89,1.08,-.19],[406.24,7852,888,1.06,1.26,-.04],
  [407.93,7877,1051,1.09,1.25,.14],[410,7930,1190,.91,1.16,.18]]
const whaleSection=[
 [0,1.4,2,4],[.006,12,15,17],[.019,19,22,28],[.044,24.6,32,37],
 [.089,33,49,49],[.183,51,66,63],[.236,62,72,68],[.31,69,75,72],
 [.411,72,75,74],[.502,71,69,72],[.61,62,59,61],[.741,44,44,43],
 [.83,29,32,29],[.93,18,23,18],[1,14,15,12]]
const whaleSteps=Object.freeze([0,.005,.011,.019,.028,.042,.06,.082,...Array.from({length:46},(_,i)=>(i+5)/50)])
const whaleRings=whaleSteps.map(u=>[u,...travel(whaleSection,u)])
function seaLine(d,x,sec=t){
  return d.y+swell(x,d.y,sec)*(1.07+.53*step(395,406,sec))+.9*sin(x*.093+2.41*sec)
}
function whalePose(d,sec){
  const {s,id,calf}=d
  const far=id>1
  const clock=sec-d.start
  const emergence=during(0,3.04,5.42,8.52,clock)
  let x,y,pitch,yaw,roll
  if(calf){
    const dt=sec-397.13
    // The body follows a single ballistic arc once it leaves the water.
    // Ease onto the arc under water, and back to swimming after re-entry.
    const r=clamp(dt,-2.32,2.26)
    x=7322+109*dt
    y=384+115*r*r
    pitch=-1.09+.071*r+.68*step(-1.04,.69,r)+.69*step(.09,2.24,r)
    roll=.09+1.37*step(-2.02,1.81,r)
    yaw=-.27+.36*step(-1.4,1.54,r)
  }else if(far){
    x=d.base+clock*(28+3*id)
    y=d.y+(32+(1-emergence)*179)*s
    yaw=.27*cos(clock*.76)
    pitch=-.137*sin(clock*.72)
    roll=.031*sin(clock*.98)
  }else [x,y,pitch,yaw,roll]=travel(adultCourse,sec)
  const phase=sec*(calf?2.91:1.612)+.54*sin(.71*sec)+id*2.1
  const dive=!id?step(400.07,404.53,sec):0
  const arch=!id?during(399.05,403.71,405.57,409.73,sec):0
  const free=calf?during(-1.66,-.5,1.01,1.79,sec-397.13):0
  const strength=calf?.63-.51*free:far?.19:.31-.23*dive
  return {x,y,pitch,yaw,roll,s,arch,dive,phase,strength,free,far,id,sec,calf}
}
// Angles are positive nose down. Positive yaw is a turn away from us.
// e.x,e.y is a centreline point, e.F/e.U/e.S its three projected axes.
function vertebra(p,u){
  const swing=p.strength*sin(p.phase-u*6.47)*step(.49,1,u)
  const sweep=p.calf?.01:-.107*step(.36,.88,u)
  const drop=p.arch*(.48*step(.34,.84,u)-.08*step(.88,1,u))
  const pitch=p.pitch+swing+sweep+drop+.026*cos(p.phase-u*4.07)
  const yaw=p.yaw+(p.dive*.14-.046)*step(.51,1,u)+.041*sin(p.phase*.57-u*4.8)*u
  const twist=p.roll+.11*p.free*cos(.4+u*3.71)
  const ca=cos(pitch),sa=sin(pitch),ct=cos(yaw),st=sin(yaw),cr=cos(twist),sr=sin(twist)
  const F=[ca*ct,sa-.112*ca*st]
  const U=[sa*ct*cr-st*sr,(-ca-.112*sa*st)*cr-.112*ct*sr]
  const S=[-st*cr-sa*ct*sr,-.112*ct*cr+(ca+.112*sa*st)*sr]
  const n=hypot(...F)||1
  const ny=-F[0]/n,nx=F[1]/n
  const angle=atan2(nx*S[0]+ny*S[1],nx*U[0]+ny*U[1])
  return {x:0,y:0,F,U,S,angle,u,s:p.s}
}
function whaleRig(d,sec=t,p=whalePose(d,sec)){
  const line=whaleRings.map(([u,top,base,width])=>{
    const e=vertebra(p,u)
    e.top=top;e.base=base;e.width=width
    return e
  })
  const index=whaleSteps.indexOf(.42)
  const at=line[index]
  at.x=p.x;at.y=p.y
  const link=(a,b)=>{
    const len=(a.u-b.u)*591*p.s
    b.x=a.x+len*.5*(a.F[0]+b.F[0]);b.y=a.y+len*.5*(a.F[1]+b.F[1])
  }
  for(let i=index+1;i<line.length;i++)link(line[i-1],line[i])
  for(let i=index-1;i>=0;i--)link(line[i+1],line[i])
  const bone=u=>{
    let i=u>.1?min(line.length-2,3+floor(50*u)):0
    while(i<line.length-2&&line[i+1].u<u)i++
    const a=line[i],b=line[i+1]
    const q=limit((u-a.u)/(b.u-a.u))
    const e=vertebra(p,u)
    e.x=lerp(a.x,b.x,q);e.y=lerp(a.y,b.y,q)
    e.top=lerp(a.top,b.top,q);e.base=lerp(a.base,b.base,q);e.width=lerp(a.width,b.width,q)
    return e
  }
  return {p,line,bone,d}
}
function whalePoint(e,f,u,w){
  return [e.x+e.s*(e.F[0]*f+e.U[0]*u+e.S[0]*w),e.y+e.s*(e.F[1]*f+e.U[1]*u+e.S[1]*w)]
}
function wetSkin(e,a){
  const h=cos(a)
  return whalePoint(e,0,h*(h>0?e.top:e.base),sin(a)*e.width)
}
const skinEdge=(e,v)=>wetSkin(e,e.angle-v*PI)
function spoutPoint(rig){
  const e=rig.line[15]
  return whalePoint(e,0,e.top-.91,0)
}
function finTip(rig,side,u=1,edge=0){
  const p=rig.p,e=rig.line[22]
  const kick=sin(p.phase*.68-u*.96)
  const root=whalePoint(e,0,-11,side*e.width*.76)
  const chord=sin(PI*(.18+.82*u))**.71*26*(1-.31*u)
  const along=u*(152+19*p.free+21*kick)+19*u*u
  const up=u*(-73+24*kick-72*p.free)+u*u*13
  const depth=side*(u*(116+34*p.free)-32*u*u)
  // The chord cuts across the sweep of the flipper. As the calf rolls,
  // the leading edge feathers into the air and the underside comes into view.
  const pitch=.61+.21*sin(p.phase*.77-u*1.26+.83*p.free)
  const [x,y]=whalePoint(e,-along+edge*chord*.84,up-edge*chord*pitch,depth+edge*chord*side*(.5-.22*pitch))
  return [root[0]+x-e.x,root[1]+y-e.y]
}
function flukeEdge(rig,side,u,v){
  const e=rig.line.at(-1)
  const {arch,dive,phase}=rig.p
  const width=142*u+.21
  // The fork is set into the rear edge. The lobes have a convex leading
  // edge and are cupped back toward the surface during the recovery stroke.
  const wave=sin(phase-.59*u)
  const front=14-83*u**1.97
  const trailing=-44-11*sin(u*PI)-25*u**.57+24*exp(-19*u)
  const f=lerp(front,trailing,v)
  const flex=12*sin(PI*u)*cos(phase-.43*u)*(.91-.57*arch)
  const tip=9*wave*u-7*arch*u
  const angle=.15*wave+.18*arch
  const x=f*cos(angle)+v*1.51*sin(u*28)
  const h=f*sin(angle)+tip+flex
  return whalePoint(e,x,h,side*width)
}
function dorsal(rig){
  const b=rig.line[39]
  const [x,y]=wetSkin(b,0)
  const at=(f,h)=>{
    const p=whalePoint(b,f,h,0)
    return [p[0]+x-b.x,p[1]+y-b.y]
  }
  return [at(57,-15),at(15,1.21),at(-9,17),at(-23,31),at(-34,32.4),at(-24,17),at(-24,-4),at(-41,-17)]
}

function paintFlipper(rig,side,near){
  const a=[],b=[],fringe=[]
  const {p}=rig
  const {s}=p
  for(let i=0;i<=18;i++){
    const u=i/18
    const w=1+.075*sin(i*2.42)
    a.push(...finTip(rig,side,u,-w))
    b.unshift(...finTip(rig,side,u,w))
    fringe.push(...finTip(rig,side,u,-.51))
  }
  const color=near?'#20446a':'#142c4c'
  const sun=near?'#e2edcc':'#64929f'
  const flipper=shape(color,a.concat(b))
  clip(flipper,()=>{
    const k=p.free*.74
    shape(mixInk('#368398','#91ced0',k),fringe.concat(b))
    line(sun,s*6,a)
    line('#adbfb5',s*2.72,b)
    if(!p.far)for(let i=0;i<21;i++){
      const at=finTip(rig,side,.23+habit(i*631)*.67,habit(i*551)*1.7-.92)
      oval(sun+'bc',at[0],at[1],s*(1.38+habit(i*72)),s*.91,.39)
    }
  })
}
function paintFlukes(rig,side){
  const {p}=rig
  const {s}=p
  const at=(u,v)=>flukeEdge(rig,side,u,v)
  const a=[],b=[],c0=[]
  for(let j=0;j<=31;j++){
    const u=j/31
    a.push(...at(u,0));b.unshift(...at(u,1))
    const v=.23+.073*sin(u*21)+.091*sin(u*31)+.034*sin(46*u)
    c0.push(...at(u,v))
  }
  const [x,y]=at(0,0)
  const [X,Y]=at(1,1)
  const body=shape(stops(c.createLinearGradient(x,y,X,Y),
    ['#113354','#214f69','#316b7e','#102949']),a.concat(b))
  line('#123354',s*3.39,body)
  clip(body,()=>{
    shape('#c3dbd0',c0.concat(b))
    line('#123756',s*15.7,b)
    line('#77abae',s*7.2,a)
    line('#0e2646',s*10.2,[...at(.04,0),...at(.11,.43),...at(.13,1)])
    const freckles=new Path2D()
    if(!p.far)for(let i=0;i<61;i++){
      const [xx,yy]=at(.96*habit(i*23+14*side),habit(i*51+17*side))
      const width=(.53+3.84*habit(i*811+337))*s
      freckles.moveTo(xx+width,yy);freckles.ellipse(xx,yy,width,.67*width,side*.77,0,TAU)
    }
    shape('#183456a0',freckles)
  })
  line('#fde5ae',1.18*s,b)
  line('#a7e4d7',s*1.74,a)
}
function whaleSkin(rig){
  const {p,d,line:rings,bone}=rig
  const {s,far,calf}=p
  const bottom=rings.map(e=>skinEdge(e,1)).reverse().flat()
  const top=rings.map(e=>skinEdge(e,0)).flat()
  const axis=rings[22]
  const high=skinEdge(axis,0),low=skinEdge(axis,1)
  const paint=stops(c.createLinearGradient(...high,...low),['#52979d','#275c78','#18395d','#112648','#122540'])
  const seal=shape(paint,top.concat(bottom))
  const a0=u=>.431+.16*sin(4*u)+.31*step(.21,.65,u)+.09*step(.44,1,u)
  const trace=(e,f)=>wetSkin(e,min(e.angle,max(e.angle-PI,-PI*f)))
  const lips=rings.map(e=>trace(e,a0(e.u)-.11*step(.33,.05,e.u)))
  clip(seal,()=>{
    // Light grazes the ridges of the back while the throat pleats turn
    // toward the viewer. The seam lies on the skin, not the silhouette.
    const shade=stops(c.createLinearGradient(...high,...low),
      ['#d1e1cf','#fff0cc','#acd2cc','#5991a4'])
    const seam=rings.map(e=>trace(e,a0(e.u)+.046*sin(31*e.u)))
    shape(shade,seam.flat().concat(bottom))
    const shadeSide=rings.map(e=>skinEdge(e,.84)).flat()
    shape('#102f552c',shadeSide.concat(bottom))
    const lipEdge=lips.slice(0,20).flat()
    const pleats=far?6:12
    for(let k=0;k<pleats;k++){
      const a=k/pleats
      const stripe=[]
      for(let j=1;j<=31;j++){
        const u=j/31
        const e=bone(.023+.22*a+.397*u)
        const v=lerp(a0(e.u)-.092+.009*k,1.09+.03*a,u**.74)
        stripe.push(...trace(e,v))
      }
      line('#21456eaa',s*1.19,stripe)
    }
    line('#9ac7c4',s*4,lipEdge)
    line('#142a49',s*2.34,lipEdge)
    line('#b5d7ca77',5.42*s,top)
    const pattern=new Path2D(),dots=new Path2D()
    for(let i=0;i<(far?39:213);i++){
      const u=.017+habit(i*433+16)*.91
      const e=rings[4+floor(u*(rings.length-5))]
      const v=habit(i*81+83)*.58
      const [x,y]=trace(e,v)
      const size=s*(.84+4.54*habit(i*69)*habit(i*79))
      const ink=i%4===0?dots:pattern
      ink.moveTo(x+size,y);ink.ellipse(x,y,size,size*.58,-.21+p.pitch,0,TAU)
    }
    shape('#bbf3d344',pattern);shape('#17385273',dots)
    if(!far){
      for(let k=0;k<6;k++){
        const scars=[]
        for(let n=0;n<12;n++){
          const e=bone(.65+.14*habit(146*k)+.031*n/12)
          scars.push(...trace(e,.097+.023*k+.114*n/12))
        }
        line('#ecf7ca76',s*.77,scars)
      }
      const eye=bone(.319)
      const [x,y]=wetSkin(eye,-1.63)
      const blink=peak(p.sec,397.86,.17)+peak(p.sec,393.44,.22)
      const a=1-blink*.92
      place(x,y,s,p.pitch,()=>{
        line('#87b4ad',1.83,'M-24 -5 Q-5 -12 10 -6 Q17 -5 29 -8')
        oval('#142b43',-1,0,10,6.41*a,.051)
        oval('#102238',0,0,6,5*a)
        oval('#ffedac',1.31,-1.34*a,1.97,1.77*a)
        line('#718e98',1.47,'M-15 3 Q-3 10 17 4')
      })
    }
  })
  const arc=top.slice(0,78)
  line('#d5ebd0',1.57*s,arc)
  const [px,py]=spoutPoint(rig)
  const a=p.pitch,opened=p.calf?0:during(d.breath-.18,d.breath+.16,d.breath+.77,d.breath+1.31,p.sec)
  place(px,py,s,a,()=>{
    oval('#307084',0,0,17,3.11)
    oval('#122745',0,0,11,1.16+2.71*opened)
    line('#bce3c9',1.13,'M-15 0 Q-6 -5 4 -2.6')
  })
}
function whaleInSea(rig){
  const {p}=rig
  const fin=dorsal(rig)
  drawRounded('#32657c',fin)
  line('#a4dcd3',p.s*1.61,fin.slice(0,5).flat())
  paintFlipper(rig,1,false)
  paintFlukes(rig,1)
  whaleSkin(rig)
  paintFlukes(rig,-1)
  paintFlipper(rig,-1,true)
}

function whalePass(){
  baitfish(false)
  for(const d of pod){
    if(t<d.start||t>d.end)continue
    const rig=whaleRig(d),{p}=rig
    if(!onScreen(p.x,514*p.s))continue
    const w=547*p.s
    const surface=x=>seaLine(d,x)
    const seen=during(d.start,d.start+1.92,d.end-1.83,d.end)
    const depth=step(307,57,p.y-d.y)
    seaImpact(rig,true)
    broadImpact(rig,false)
    if(seen>.002)fade(seen,()=>atSurface(p.x-w,d.y,w*2,d.calf?496:395*p.s+10,197*p.s,
      surface,.203*depth,.53,.83,()=>whaleInSea(rig)))
    drainFlukes(rig)
    breathCloud(d)
    whaleWater(rig)
    broadImpact(rig,true)
    seaImpact(rig,false)
  }
  baitfish(true)
}
