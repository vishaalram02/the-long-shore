// Crossings use a local clock. A positive pulse just after the catch
// accelerates the hull. It coasts while the crew reaches forward again.
// Each tuple is a time, x there, average speed, channel, scale, cadence.
const crossings=[
  [468.75,-266,64,449,.41,.92],
  [479.4,-42,79,487,.56,.842],
  [479.3,463,-55,431,-.295,.97],
  [480,103,92,586,1.18,.674],
  [491,329,-49,467,-.37,.841],
  [516,863,71,518,.64,.73]
]
function strokeClock(sec,id){
  const rate=crossings[id]?.[5]??.68
  return (sec-477)*rate+id*.19
}
function canoeMotion(v,id,sec){
  const rate=crossings[id]?.[5]??.68
  const phase=strokeClock(sec,id)
  return .15*v/(TAU*rate)*sin(TAU*(phase-.143))
}
function crossingPosition(id,sec){
  const [at,center,v]=crossings[id]
  return center+(sec-at)*v+canoeMotion(v,id,sec)
}
function estuary(boats){
  if(t>528)return
  for(let id=0;id<crossings.length;id++){
    const [,,v,y,s]=crossings[id]
    queueHull(boats,sec=>crossingPosition(id,sec),y,v,id,s,331,canoe)
  }
  if(t<502)estuaryFlock(boats)
}

function canoeSwell(x,water,sec){
  return swell(x+port,water,sec)*(.4+.8*step(411,541,water))
}
const catchFraction=.222
function paddleClock(id,front,sec){
  const rate=crossings[id]?.[5]??.68
  const delay=front?-.026:.034
  const beat=strokeClock(sec,id)-delay
  // Begin the cycle at entry. During recovery interpolate to the
  // next fixed catch, while keeping velocity continuous at each end.
  const u=loop(beat+catchFraction)-catchFraction
  const middle=sec-u/rate
  return {u,middle,rate}
}
const soloCrossing=id=>id===0||id===2||id===4
// Opposite sides of the canoe meet the water at different depths in
// this view. Keep the catch and the ripples in that same plane, even
// while the hull pitches. The bow paddler works the near side on the
// closest boat and in the matching field note.
function bladeLane(side){
  return side>0?9.27:-5.71
}
function bladeTrack(k,front,sec){
  const {id,position,s,water,velocity}=k
  const {u,middle,rate}=paddleClock(id,front,sec)
  const phase=TAU*u
  const seat=front?77:soloCrossing(id)?-31:-92
  const scale=abs(s)
  const nearBow=id===3||id===15
  const side=front===nearBow?1:-1
  const f=step(catchFraction,1-catchFraction,u)
  const next=middle+1/rate
  // Distant craft move with a faster tidal stream. The planted tip
  // remains in its parcel of water for the entire power stroke.
  const flow=Math.sign(s)*positive(abs(velocity)-rate*scale*123)
  const anchor=at=>position(at)+s*(seat+21.37)
  const start=anchor(middle)
  const tx=lerp(start+flow*(sec-middle),anchor(next)+flow*(sec-next),f)
  const draw=cos(phase)-cos(TAU*catchFraction)
  const lift=(side>0?11.92:4.43)*step(0,1.17,-draw)
  const depth=17.9*draw-lift
  const surface=water+canoeSwell(tx,water,sec)+bladeLane(side)*scale
  const ty=surface+depth*scale
  return {seat,front,phase,u,rate,middle,flow,start,tx,ty,surface,depth,side}
}
function paddlePose(k,front,sec=t){
  const {x,y,s,roll}=k
  const scale=abs(s)
  const track=bladeTrack(k,front,sec)
  const {tx,ty,depth,seat,side,phase}=track
  const tip=[((tx-x)*cos(roll)+(ty-y)*sin(roll))/s,((ty-y)*cos(roll)-(tx-x)*sin(roll))/scale]
  const out=step(.31,side>0?-30:-23,depth)
  // From the viewer's side the shaft shortens as it sweeps outwards.
  // The two hands stay on this line on both strokes.
  const lever=side>0?78.8-23.62*out:70.4-24.12*out
  const reach=tip[0]-seat
  const topX=seat+24.96+.131*(reach-20.6)+(side>0?10.46:7.93)*out
  const top=[topX,tip[1]-sqrt(positive(lever*lever-(tip[0]-topX)**2))]
  const grip=between(...top,...tip,.341)
  const lean=(front?.181:.12)-(front?.268:.257)*sin(phase+.55)+.048*cos(phase*2-.31)
  const hip=[seat,-17.34+1.02*cos(phase+.49)]
  const shoulder=[hip[0]+36.91*sin(lean),hip[1]-36.91*cos(lean)]
  const twist=3.51*sin(phase-.72)
  const arms=[top,grip].map((hand,i)=>{
    const sign=i?1:-1
    const root=[shoulder[0]-sign*twist*side,shoulder[1]+sign*1.7*side]
    const elbow=bendJoint(root,hand,19.41,18.76,i?-.91:side>0?-.29:-.73)
    return {root,elbow,hand}
  })
  const angle=atan2(tip[0]-top[0],tip[1]-top[1])
  return {...track,tip,out,lever,lean,hip,shoulder,arms,twist,top,grip,angle}
}
function canoeFrame(x,y,s,id){
  const {position,velocity,lift}=passage
  const phase=strokeClock(t,id)
  // The torsos shift their weight in phase with the power stroke.
  const roll=passage.roll+.0041*sin(TAU*phase+.51)+.0019*cos(t*1.73+id)
  const water=y-lift
  const frame={x,y,s,roll,water,velocity,position,id}
  const stern=paddlePose(frame,false)
  const bow=soloCrossing(id)?null:paddlePose(frame,true)
  return {...frame,stern,bow,near:stern.side>0?stern:bow,far:stern.side>0?bow:stern}
}

// Long slivers cut along the grain of one trunk. The interior, the
// load and the opposite paddle all sit behind the near gunwale.
const hollowLog={
  shell:'M-176 -26 Q-169 -29 -134 -24 Q-41 -21 116 -24 Q150 -25 175 -32 L170 -18 Q166 -6 138 -2 Q115 4 16 4 L-116 4 Q-165 3 -173 -17Z',
  hollow:'M-166 -23 Q-56 -16 82 -21 L155 -26 L142 -9 Q14 -2 -139 -5 Z',
  flank:'M-176 -25 Q-160 -20 -145 -18 Q-27 -13 116 -18 Q148 -19 175 -31 Q170 -8 150 -2 Q113 6 54 7 L-119 6 Q-161 5 -172 -14Z',
  rail:'M-175 -25 Q-160 -20 -145 -18 Q-27 -13 116 -18 Q148 -19 175 -31'
}
let canoeCuts
function finishDugout(){
  if(canoeCuts)return canoeCuts
  const cut=[new Path2D(),new Path2D(),new Path2D()]
  field(156,7612,i=>{
    const x=rand(-178,171)
    const y=rand(-18,11)-11*(abs(x)/167)**4
    const w=rand(3.9,41.18)
    const drop=rand(-1.76,1.83)-.0083*x
    const path=cut[i%3]
    path.moveTo(x,y)
    path.quadraticCurveTo(x+w*.53,y+drop*.69+1,x+w,y+drop)
    path.lineTo(x+.3*w,y+drop*.39+rand(.21,1.1))
    path.closePath()
  })
  return canoeCuts={cut,shell:new Path2D(hollowLog.shell),hollow:new Path2D(hollowLog.hollow),
    flank:new Path2D(hollowLog.flank),rail:new Path2D(hollowLog.rail)}
}
function canoeCargo(id,detail){
  const bundles=id%3===0?3:2
  for(let i=0;i<bundles;i++){
    const x=-44+i*24
    place(x,-15,1,.073*sin(3*i+id),()=>{
      const w=i===0?14.5:12.4,h=i===0?21:14.9
      const basket=shape(across(-w,w,'#6d392d','#c68041','#88502f'),[-w,-h,-w*.7,7,w*.8,7,w,-h])
      if(detail)clip(basket,()=>{
        for(let j=0;j<9;j++)line('#5e382f9c',1.25,[-w,-h+j*3,0,-h+j*3+1.43,w,-h+j*3])
        for(let j=-3;j<=3;j++)line(j%2?'#412729a6':'#e09d54bb',1.21,[j*4,-h,j*3,5])
      })
      oval('#472834',0,-h,w,2.13)
      if(i===0)shape('#e1a054','M-13 -21 Q-12 -27 -5 -26 Q4 -32 9 -26 L13 -21Z')
      line('#f2b46d',1.71,[-w,-h,-.24*w,-h+1.41,.49*w,-h+1,w,-h])
      line('#42282a',1.66,[-w*.8,-h-1,-w*.7,-h+3,w*.5,-h+4,w*.79,-h-.53])
    })
  }
  const wrap=shape('#aa643b','M13 -11 Q11 -21 22 -29 Q37 -33 49 -20 L54 -11Z')
  if(detail)clip(wrap,()=>{
    for(let i=-1;i<9;i++){
      line('#613931',1.36,[8+i*4,-35,21+i*4,-9])
      line('#f3b775',.84,[14+i*6,-8,26+i*6,-36])
    }
  })
  line('#5d322b',2.76,[24,-28,42,-25,45,-14])
}
function riverCrew(p,detail,col){
  const {front,seat,phase,lean,hip,shoulder,twist}=p
  const {garment,seam,hair,flesh,warm,shade}=col
  const [x,y]=hip,[u,v]=shoulder
  // Bent legs are supported against the bottom of the dugout.
  shape(shade,[x-12,y+4,x-8,y-8,x+7,y-6,x+25,y-11,x+34,y-7,x+46,-11,x+32,-5,x+7,-8,x-11,-11])
  line(seam,1.67,[x+3,y-4,x+22,y-10,x+28,y-9,x+35,y+3])
  const coat=new Path2D()
  coat.moveTo(u-6,v-4)
  coat.quadraticCurveTo(u-13,v-1,x-10,y-10)
  coat.lineTo(x-15,y+6)
  coat.lineTo(x+18,y+7)
  coat.lineTo(x+10,y-6)
  coat.lineTo(u+9,v+6)
  coat.quadraticCurveTo(u+8,v-6,u-6,v-4)
  shape(garment,coat)
  clip(coat,()=>{
    shape(shade,[u-6,v,u+6,v+4,x+3,y-9,x+13,y+4,x-18,y+4,x-8,y-17])
    shape(seam+'a0',[u-5,v-1,u+1,v+3,x-4,y-4,x-9,y+1])
    shape(seam+'7a',[u+4,v+1,u+11,v+7,x+9,y-3])
    line(shade,3.4,[x-14,y-8,x+4,y-5,x+16,y-7])
    line(seam,1.12,[x-13,y-10,x+3,y-7,x+17,y-9])
    if(detail)line(garment,1.61,[u-6,v+3,x-6,y-14,x-3,y-17])
  })
  const aim=front?.19*peak(t,481.6,.71)-.08*peak(t,479.4,.63):.085
  const turn=sin(phase+.51)
  const hx=u+2.64+4.3*lean,hy=v-10.21+.83*turn
  line(flesh,7,[u+1,v,hx-1.76,hy+4])
  line(shade,3.7,[u+2,v+1,hx-2.33,hy+5])
  place(hx,hy,front?.95:1.045,.46*lean+.029*cos(t*2.47)+aim,()=>{
    const wind=2.3*sin(phase-.74)+1.26*sin(2.37*t)+twist*.54
    if(front){
      shape(hair,[-7,-6,-1,-8,1,2,-2,9,-4+wind*.44,14,-11+wind*.39,22,-18+wind,25,-13,15,-11,1])
      if(detail){
        line('#62403d',1.17,[-8,-3,-10,6,-12+wind*.44,14,-17+wind,20])
        line(hair,1.22,[-9,1,-13,8,-13+wind*.38,16,-21+wind,23])
      }
    }else{
      oval(hair,-8,-3.9,5.39,6.12,.31)
      oval('#3f3040',-9.29,-4.91,3.38,3.17,.28)
      shape(hair,[-9,-7,-6,0,-8,8,-13+wind*.67,14,-16+wind*.68,13,-13,6,-12,1])
      line('#c77c48',1.74,[-12.16,2.7,-7.86,3.68])
      if(detail)line('#59424a',.94,[-9,3,-10,6,-12+wind*.47,11])
    }
    oval(flesh,.76,-.31,8.13,10.2,.15)
    shape(flesh,[6.6,-4.7,8.47,-2.5,11.01,1.2,8.7,2.11,8.42,5.71,6.8,9,2.17,9.91,-2.31,6.74])
    shape(shade,[-5,-6,1,-6,-.63,1,.37,6,4.43,9,-2.1,7.7,-5.62,2.14])
    shape(hair,'M8 -5 Q6 -4 4 -7 L1 -3 L-2 1 L-4 0 L-5 6 L-10 8 Q-13 -5 -6 -10 Q3 -16 8 -5Z')
    oval(flesh,-2.01,1.71,2.29,2.93,-.27)
    if(detail){
      const blink=step(.972,.998,cos(t*2.06+seat))
      line(warm,.93,[7.26,-3.91,8,-1.23,10.39,1.17,8.52,1.91])
      line(hair,.8,[3.8,-3.18,5.24,-3.71,7.11,-3.27])
      oval('#2b1d27',5.43,-1.84,1,.88-.69*blink)
      line('#40202b',.79,[5.61,4.61,8.28,4.13])
      line(warm,1.37,[7.53,7.34,6.43,8.54,4.78,8.93])
      line(front?'#815448':'#76575a',1.13,[-7,-7,-1.8,-10.48,4,-9.3])
      if(!front){
        line('#9a7270',.71,[-11,-4,-7,-7,-3,-9])
        line('#763c35',.71,[2,-1,3.87,.47,5.14,.66])
      }
      line(warm,1.14,[-3,1.88,-3.06,.33,-1.46,.69])
      oval('#efc48a',-1.68,4.18,.87,.95)
    }
  })
}
function crewArm(p,i,col,detail){
  const {root,elbow,hand}=p.arms[i]
  const {garment,flesh,shade,warm}=col
  const tone=(p.side>0?i:!i)?flesh:mixInk(flesh,shade,.35)
  const wrist=mixInk(warm,tone,.57)
  oval(garment,...root,5.8,5.87)
  hideSeam(root,elbow,5.22,3.72,tone,.68,warm)
  oval(tone,...elbow,3.7,3.84)
  hideSeam(elbow,hand,3.87,2.34,tone,.67,warm)
  const cover=between(...root,...elbow,.35)
  hideSeam(root,cover,5.84,5.12,garment,.63,wrist)
  if(detail){
    line(shade+'94',1.05,[elbow[0]-1,elbow[1]+2.74,hand[0],hand[1]+1.6])
    oval(wrist,...hand,3.04,2.91)
  }
}
function paddleCrew(p,detail,id){
  const {front}=p
  const col=front?
    {garment:'#b16a3b',seam:'#f5bb76',flesh:'#a95636',warm:'#ec9357',shade:'#613332',hair:'#241d2b'}:
    {garment:'#5d3e42',seam:'#d89964',flesh:'#924a36',warm:'#ea9359',shade:'#3e2832',hair:'#201d2b'}
  if(id===1||id===5){
    col.garment=front?'#603d46':'#c5864f'
    col.seam=front?'#dc8b46':'#f5ba79'
  }else if(soloCrossing(id))col.garment=id===2?'#4e3a3c':'#8b492f'
  const nearArm=p.side>0?1:0
  crewArm(p,1-nearArm,col,detail)
  if(p.side<0)paddleHand(p,1-nearArm,detail,col)
  riverCrew(p,detail,col)
  crewArm(p,nearArm,col,detail)
  if(p.side<0)paddleHand(p,nearArm,detail,col)
  return col
}
function paddleShaft(p,detail){
  const {tip,out,lever,angle}=p
  place(...tip,1,-angle,()=>{
    const close=p.side>0
    line('#41222b',4.32,[0,-lever-2,0,-16])
    const w=5.17*(1-.67*out)
    shape(close?'#381f2b':'#542735',[-1.7,-28,-w,-23,-w*.91,-7,-w*.61,-2,.42,0,w*.71,-1,w,-9,w,-23,1.94,-28])
    shape(close?'#ba6634':'#803d2b',[-1.03,-27,-.81*w,-22,-w*.71,-8,-w*.4,-2,.2,-1,w*.49,-4,w*.76,-19,.3*w,-26])
    line(close?'#ffda87':'#e6a060',1.36,[.74,-lever-1,.71,-27,w*.77,-22,w*.67,-4,.51,-1.11])
    if(detail){
      line('#41212b',1.49,[-w*.54,-23,-.49,-3])
      line('#9d5837',2.13,[.71,-25,.29,-7])
    }
    line('#6e3d2a',3.74,[-2.17,-lever-2.2,2.63,-lever-2.2])
  })
}
function paddleHand(p,i,detail,col){
  place(...p.arms[i].hand,1,-p.angle,()=>{
    oval(col.flesh,0,0,3.53,3.06)
    line(col.warm,1.48,[-1,-2,1.31,-2.24,2.73,-1.14])
    if(detail)line(col.shade,1.02,[-1.51,.31,2.52,.52])
  })
}
function dugoutBody(k){
  const {shell,hollow,flank,rail,cut}=finishDugout()
  const detail=abs(k.s)>.48
  const span=k.bow?1:.74
  place(k.x,k.y,k.s,k.roll,()=>{
    // Paint the opposite blade first. The far gunwale, legs and cargo
    // hide it in that order. Its submerged end cannot show under the keel.
    if(k.far)clip([-187,-105,187,-105,187,-5,-187,-5],()=>paddleShaft(k.far,detail))
    c.save()
    c.scale(span,1)
    shape('#663535',shell)
    shape('#2f202c',hollow)
    line('#de995a',1.79,[-174,-25,-132,-24,32,-22.4,128,-24,174,-31])
    c.restore()
    if(k.far)paddleCrew(k.far,detail,k.id)
    k.coat=paddleCrew(k.near,detail,k.id)
    place(k.bow?0:54,0,1,0,()=>canoeCargo(k.id,detail))
    c.save()
    c.scale(span,1)
    const wood=wash(-25,6,'#df9558','#9e5735','#64312a','#3f232b')
    shape(wood,flank)
    clip(flank,()=>{
      shape('#51213580',[-178,-27,-158,-19,-134,-1,-76,3,137,-.1,170,-24,182,-4,167,10,-178,11])
      if(detail){
        shape('#371b2687',cut[0])
        shape('#e794505c',cut[1])
        shape('#56272c5c',cut[2])
        line('#fab46e70',1.31,'M-166 -18 Q-133 -3 -101 -8 C-75 -12 -73 -6 -42 -7 Q116 -3 154 -15')
        line('#54212e9f',1.51,'M-163 -20 Q-131 -7 -72 -12 Q14 -7 119 -12 L156 -18')
        for(const x of [-113,-65,-12,43,111]){
          line('#6b332a',3.71,[x,-19,x-1,-12])
          line('#f0b667',1.21,[x+.71,-18,x,-13])
        }
      }
    })
    line('#eeae63',2.31,rail)
    line('#69322d',1.21,'M-175 -27 Q-44 -6 136 -21 L172 -31')
    // A narrow cast shadow slides over the outboard face before the
    // paddle itself. There is no cut in the upper rail.
    if(detail){
      clip(flank,()=>{
        const {tip,top,out}=k.near
        const dx=(4.83+3.73*out)/span
        line('#2c132268',5.67,[(top[0]/span)+dx,top[1]-2,(tip[0]/span)+dx,tip[1]-2])
      })
    }
    c.restore()
  },abs(k.s))
}

// The ring belongs to a contact in river coordinates. Reconstruct it
// from the stroke clock so the wake also works while scrubbing backwards.
function paddleWater(k,p){
  const {flow,rate,side,front,middle,depth}=p
  const {water,position,s}=k
  const scale=abs(s)
  const shade=bay.deep
  const surfaceAt=x=>water+canoeSwell(x,water,t)+bladeLane(side)*scale
  for(let stroke=0;stroke<=1;stroke++){
    const mid=middle-stroke/rate
    for(const sign of [-1,1]){
      const at=mid+sign*catchFraction/rate
      const age=t-at
      const life=sign>0?1.67:1.99
      if(age<0||age>life)continue
      const offset=position(mid)+s*(p.seat+21.37)
      const x=offset+flow*(t-mid)
      const surface=surfaceAt(x)
      const f=age/life
      const w=(3.91+53*(1-(1-f)**1.39))*scale
      const intensity=step(0,.09,age)*step(1,.29,f)
      const bright='#fff3c9'+alphaHex(.86*intensity)
      const cool=shade+alphaHex(.54*intensity)
      if(scale>.52){
        ring(cool,1.6*scale,x,surface+.86,w*.97,w*.163,.08,PI-.26)
        ring(bright,1.17*scale,x,surface,w,w*.169,.22,PI-.51)
        ring(bright,1.02*scale,x,surface,w*.82,w*.134,3.46,6.27)
      }else oval(bright,x,surface+1,w*.51,1.81*scale)
      // The blade trails three drops as the paddler feathers it.
      // Remember each actual point of release in river coordinates.
      if(sign>0&&age<.85&&side>0&&scale>.53){
        for(let j=0;j<3;j++){
          const release=at+(.042+.066*j+.013*habit(j+331*k.id))/rate
          const elapsed=t-release
          if(elapsed<0||elapsed>.52)continue
          const blade=bladeTrack(k,front,release)
          const before=bladeTrack(k,front,release-.014)
          const vx=(blade.tx-before.tx)*22
          const vy=(blade.ty-before.ty)*16
          const dx=blade.tx+vx*elapsed
          const dy=blade.ty+(vy+331*scale*elapsed)*elapsed
          const h=surfaceAt(dx)
          const a=step(0,.036,elapsed)*step(h+.5*scale,h-3*scale,dy)
          if(a>.001)oval('#fff0c6'+alphaHex(.89*a),dx,dy,scale*.76,scale*(1.18+elapsed*2.46),-.1)
        }
      }
      if(age<.57){
        for(let j=0;j<9;j++){
          const n=129*(k.id+2)+j*187+(front?121:3)
          const air=age-habit(n+37)*.091
          const flight=.13+habit(n+19)*.28
          if(air<=0||air>=flight)continue
          const u=air/flight
          const dx=(habit(n)-.72)*(sign>0?43:34)*u
          const dy=324*air*(air-flight)
          const r=(.63+habit(n+73)*1.06)*scale*sin(PI*u)**.51
          oval('#fff6d9c1',x+s*dx,surface+scale*dy,r*.66,r*1.62,dx*.042)
        }
      }
    }
  }
  if(depth>0){
    // Pitch the shaft into world space before intersecting it with
    // the rippled surface. It leans forward on entry and aft on exit.
    const slope=Math.tan(Math.sign(s)*p.angle-k.roll)
    let x=p.tx
    for(let i=0;i<3;i++)x=p.tx-(p.ty-surfaceAt(x))*slope
    const surface=surfaceAt(x)
    const w=7.67*scale*step(0,3.2,depth)
    oval(shade+'82',x,surface+1.61,w*1.62,scale*1.57)
    ring('#fff3d8d1',1.1*scale,x,surface,w,w*.21,.23,PI-.12)
  }
}
function canoe(x,y,s,id){
  const scale=abs(s)
  const screen=x-(bay.left-port)*.82
  const margin=193*scale+18
  if(screen<-margin||screen>1200+margin){
    wake(x,y,s,soloCrossing(id)?244.94:331,.72)
    return
  }
  const k=canoeFrame(x,y,s,id)
  const surface=u=>k.water+canoeSwell(u,k.water,t)+1.72*scale
  const span=k.bow?1:.74
  if(scale<.5)boatReflection(x,y,s,310*span,61,'#994831')
  wake(x,y,s,331*span,.72)
  if(k.far)paddleWater(k,k.far)
  if(scale<.5)dugoutBody(k)
  else atSurface(x-188*scale,y,376*scale,103*scale,36*scale,surface,.44,.57,.29,()=>dugoutBody(k))
  const edge=rim(surface,x-143*scale*span,x+143*scale*span,6)
  line(bay.shadow+'7e',1.69*scale,edge)
  const white='#ffecb7'
  const foam=1.42+.54*cos(TAU*strokeClock(t,id))
  line(white+'a6',scale*foam,edge.slice(0,2*floor(edge.length/8)))
  line(white+'a7',scale*foam,edge.slice(-2*floor(edge.length/10)))
  // The close paddle sits outside the hull. Give it its own waterline
  // instead of cutting it off at the hull's reflection.
  const close=k.near
  const lane=bladeLane(close.side)*scale
  const draw=()=>place(k.x,k.y,k.s,k.roll,()=>{
    paddleShaft(close,scale>.48)
    paddleHand(close,0,scale>.48,k.coat)
    paddleHand(close,1,scale>.48,k.coat)
  },scale)
  const paddleSurface=u=>k.water+canoeSwell(u,k.water,t)+lane
  atSurface(close.tx-57*scale,k.water+lane,114*scale,116*scale,31*scale,paddleSurface,.36,.49,.43,draw)
  paddleWater(k,close)
}
