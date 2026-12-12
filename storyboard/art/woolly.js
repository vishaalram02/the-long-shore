// A lateral-sequence walk with paired hind and fore footfalls, based
// on elephant kinematics (Hutchinson et al., J Exp Biol, 2006). The
// tracks also serve as the independent clock for the coat and ears.
const caravan=[
 {id:1,y:493,s:.36,step:153,rest:7022,phase:.73,
  path:[[409,5801],[419,6985],[432,7908],[446,8861],[458,9649]],
  coat:['#764151','#472c3f','#d78f59','#ffd99c']},
 {id:2,y:504,s:.221,step:155,rest:7069,phase:.47,young:true,
  path:[[409,5724],[419,6897],[431,7756],[435,8011],[446,8814],[458,9514]],
  coat:['#a55832','#552b38','#e9934e','#ffe394']},
 {id:3,y:514,s:.461,step:157,rest:6277,phase:.19,
  path:[[406,4924],[419,6049],[430,6968],[438,7731],[451,8618],[463,9474]],
  coat:['#5e3446','#302238','#a86246','#f5c896']},
 {id:4,y:555,s:.882,step:143,rest:8071,phase:.704,
  path:[[407,6111],[420,6929],[426,7344],[433.31,7851],[436.17,8001],[438.13,8071],
        [440.07,8071],[442.21,8181],[446.33,8508],[452.8,9058],[461,9693]],
  coat:['#693339','#2b1e34','#bd6439','#ffd384']},
 {id:5,y:580,s:.47,step:149,rest:8010,young:true,phase:.704,
  path:[[412,6271],[422,6846],[427,7177],[430.22,7356],[432.15,7449],[436.8,7907],
    [438.9,8010],[440.64,8010],[442.16,8078],[447.5,8452],[450.17,8664],[455.4,9183],[462,9812]],
  coat:['#9b4935','#432231','#da7034','#ffd574']}
]
function woollyPose(d,sec=t,feed=sec){
  const x=travel(d.path,sec)[0]
  const ahead=travel(d.path,sec+.073)[0],behind=travel(d.path,sec-.073)[0]
  const speed=(ahead-behind)/.146
  const gait=step(.23,42,speed)
  const id=d.id
  const phase=(x-d.rest)/(d.s*d.step)+d.phase
  const angle=phase*TAU
  const slow=sin(sec*1.37+id*.61)
  const jostle=(d.young?.93:1)*gait
  const gather=id===4?during(435.43,438.45,439.37,441,feed):0
  const nibble=id===4?during(439.18,440.92,441.89,444.24,feed):0
  const reach=id===5?during(435.71,438.83,440.9,442.29,sec):0
  const listen=peak(sec,421.39+id*.95,1.24)+peak(sec,441.2+id*.41,.92)
  const breathe=sin(sec*1.93+1.1*id)
  const lean=3.2*sin(angle+.74)*jostle+2.13*breathe+5*gather
  const hip=jostle*(2.86*cos(angle*2)+1.48*sin(angle))+.94*breathe
  const shoulder=jostle*(3.73*cos(angle*2-1.62)-1.51*sin(angle-.76))+6.41*gather+1.94*breathe
  const hx=111+lean+2.16*slow
  const hy=-206+shoulder+1.92*cos(angle*2-2.19)*jostle+1.6*slow+11*gather-13.7*sin(gather*PI)-12*reach-7*listen-8*nibble
  const nod=.02+.039*slow+.036*cos(angle-1.21)*gait+.133*gather-.11*listen-.147*nibble-.19*reach
  const gust=airAt(x,d.y-126*d.s,.06,sec)
  return {x,phase,angle,gait,speed,gather,nibble,reach,listen,breathe,lean,hip,shoulder,hx,hy,nod,gust}
}
const mammothTurns=[0,.173,.5,.673]
// At a walk a little over half the stride is spent on the ground.
// The grazing pair transfer their weight onto all four feet as they
// slow down. Change the duration about the *middle* of each stance so
// this longer contact can never drag a print through the snow.
const stanceCenter=.367
function snowSupport(d,x){
  const moving=d.young?.61:.636
  if(d.id<4)return moving
  const remaining=abs(x-d.rest)/(d.s*d.step)
  return lerp(moving,2*stanceCenter,step(1.81,.31,remaining))
}
function woollyLeg(d,p,i){
  const near=i>1,fore=!!(i%2)
  const stride=d.s*d.step
  const duty=snowSupport(d,p.x)
  const zero=d.rest+(cyclePhase-d.phase+stanceCenter-.5*duty)*stride
  const foot=stridingFoot(p.x,zero,stride,mammothTurns[i],duty)
  const mount=(fore?76:-94)+(near?-5:5)
  const ground=near?0:-8.4
  const toe=foot.roll
  const tx=(foot.x-p.x)/d.s+mount,ty=ground+foot.y/d.s*.86
  const sx=(fore?69:-83)+p.lean+(near?-1:1)*(8+4.52*p.gait*cos(p.angle-.19))
  const sy=(fore?-145+p.shoulder:-141+p.hip)
  const ax=tx+(fore?-2:3)+toe*8,ay=ty-19
  const r=hypot(ax-sx,ay-sy)
  const upper=fore?68:67,lower=fore?61:64
  const adj=(upper*upper-lower*lower+r*r)/(2*r)
  // Tendon flex smooths the approach to a completely straight leg.
  const gap=upper*upper-adj*adj
  const bend=(fore?-1:1)*.53*sqrt(.5*(gap+sqrt(gap*gap+625)))
  const kx=sx+((ax-sx)*adj+(ay-sy)*bend)/r
  const ky=sy+((ay-sy)*adj-(ax-sx)*bend)/r
  return {near,fore,foot,mount,ground,tx,ty,toe,kx,ky,ax,ay,sx,sy}
}
const hayBed=[8258,552]
// A fixed-length polygonal arc, with a soft approach to full extension.
// Near a straight trunk, even a tiny change of chord would otherwise
// cause the joints to jump as the subtended angle leaves zero.
function mammothTrunkArc(chord,length,n){
  const shortfall=positive(16-abs(length-chord))
  chord=min(length,chord)-shortfall**3/(6*16*16)
  let a=0,b=5.7
  if(chord>=length)return 0
  for(let i=0;i<18;i++){
    const u=(a+b)*.5
    if(length/n*sin(.5*u)/sin(.5*u/n)>chord)a=u
    else b=u
  }
  return .5*(a+b)
}
// The calf briefly brushes the adult while they stand side by side.
// Refer the target to the adult's bent foreleg, then to the calf's head.
function nuzzle(p,d,sec){
  const mother=caravan[3],a=woollyPose(mother,sec)
  const arm=woollyLeg(mother,a,3)
  const h=.33+.33*step(438.61,439.91,sec)+.037*sin(4.61*sec)
  const y=lerp(arm.ky,arm.sy,h)
  const x=lerp(arm.kx,arm.sx,h)-12.6
  return [(a.x+mother.s*x-p.x)/d.s,(mother.y+mother.s*y-d.y)/d.s]
}
function woollySnout(d,p,sec=t){
  const {hx,hy,angle,listen,nod,gather,nibble,reach}=p
  const n=38,length=d.young?181:218,stepLength=length/n
  const [rx,ry]=[hx+50*cos(nod)+14*sin(nod),hy+50*sin(nod)-14*cos(nod)]
  const base=1.55+.15*sin(sec*1.52+d.id)-.15*listen
  const curl=1.87+.45*cos(sec*1.94+.79*d.id)+.17*sin(angle-.08)*p.gait
  const draw=d.id===5?peak(sec,431.02,1.36):0
  const touch=d.id===5?during(437.53,438.74,440.37,441.64,sec):0
  let arc=0,aim=0
  if(touch>0||gather>0&&nibble<1){
    const hover=4*gather*(1-gather)*(1-nibble)
    const [x,y]=touch?nuzzle(p,d,sec):[(hayBed[0]-p.x)/d.s,-12-23*hover]
    aim=atan2(y-ry,x-rx)
    arc=mammothTrunkArc(hypot(x-rx,y-ry),length,n)*(touch?-1:1)
  }
  const lift=4*nibble*(1-nibble)
  const path=[]
  let x=rx,y=ry
  const sway=.18*sin(angle-.63)*p.gait+.12*cos(sec*.98+d.id)
  for(let i=0;i<=n;i++){
    const u=i/n,v=(i+.5)/n
    const pendulum=base-.68*exp(-9*v)+.19*sin(4*v)+sway*sin(PI*v)
    const rest=pendulum-(curl+.43*listen)*step(.61,1,v)+.084*cos(sec*2.63-4*v)
    const sniff=.83-.61*v-1.63*step(.38,.92,v)+.14*sin(7*v+sec*2.41)
    const rub=lerp(rest,sniff,max(draw*.77,reach))
    const chew=nod+.97+3.6525*step(.28,.94,v)+.037*sin(sec*3.1+v*3.7)*(1-nibble)
    const probe=aim+(v-.5)*arc
    const grazing=lerp(rub,probe,touch||gather)
    // Roll a bend through the trunk as the tip curls inward. Without
    // this reach the tuft cuts straight through the planted foreleg.
    const theta=lerp(grazing,chew,nibble)-.437*lift*(1-.28*v)
    const nx=-sin(theta),ny=cos(theta)
    const width=6.84+13.17*(1-u)**2.1+1.08*sin(u*PI)+.54*cos(u*53)+2.12*step(.91,1,u)
    path.push({x,y,theta,u,nx,ny,width})
    if(i<n){x+=ny*stepLength;y-=nx*stepLength}
  }
  return {path,x,y}
}

// Tufts share their roots with the coat. The tips are carried by the
// wind and follow the body's roll a fraction of a step later.
function guardHair(x,y,length,radius,lean,lag,q,ink){
  const h=length
  const dx=lean+.49*lag
  const tail=lean+lag
  const loop=q*h*.13
  ink.moveTo(x-radius,y)
  ink.bezierCurveTo(x-radius+loop,y+h*.41,x-radius+dx-loop,y+h*.64,x+tail,y+h)
  ink.bezierCurveTo(x+dx+radius*.41-loop,y+h*.57,x+radius+loop,y+h*.37,x+radius,y)
  ink.closePath()
}
// Hair follicles are attached to the hide. Retain their locations and
// natural bends, and solve only the wind and gait response at draw time.
const woolPatterns=new Map()
function woolPattern(id,fine){
  if(woolPatterns.has(id))return woolPatterns.get(id)
  const hairs=[],edge=[],ruff=[]
  field(fine?659:171,3149+id*57,i=>{
    const x=rand(-136,106)
    const m=limit((107-abs(x+13))/97)
    const top=-91-35*peak(x,36,52)+31*peak(x,-141,26)+33*peak(x,105,21)
    const bottom=44+23*m+11*noise(x*.117,id)
    const y=lerp(top,bottom-17,rand())
    const len=min(rand(13,82),bottom-y+7)
    const r=rand(.49,3.62)
    const b=(rand(-9,6)+.127*x)*len/78
    hairs.push({x,y,len,r,b,q:rand(-1,1)})
  })
  field(fine?163:71,8324+id*867,i=>{
    const x=rand(-107,86),w=1-abs(x+10)*.009
    const y=rand(13,39),len=48-y+rand(12,33)+11*w
    edge.push({x,y,len,lean:rand(-8,8),r:rand(1.1,5.61),q:rand(-1,1)})
  })
  if(fine)field(49,id*773+7,i=>{
    const x=rand(-112,64)
    const y=-88-37*peak(x,37,51)+12*peak(x,-143,36)
    ruff.push({x,y,len:-rand(1.3,9.1),lean:rand(-7,4),q:rand(-1,1)})
  })
  const legs=[[],[]]
  if(fine)for(let fore=0;fore<2;fore++){
    field(127,8414+(fore?72:14)+151*id,i=>{
      legs[fore].push({u:rand(.05,.98),v:rand(-1,1),l:rand(11,39),r:rand(.8,2.31),q:rand(-1,1),ink:i%3})
    })
  }
  const coat={hairs,edge,ruff,legs}
  woolPatterns.set(id,coat)
  return coat
}
function winterCoat(d,p,col){
  const {angle,gust,gait,hip,shoulder,lean,breathe}=p
  const [body,shade,light,rim]=col
  const fine=d.s>.43
  const tilt=(shoulder-hip)/174
  const skin=1+.013*breathe
  const variant=d.id*.043
  const shift=4.1*gust+3.74*cos(angle-1.3)*gait
  place(lean,(hip+shoulder)*.5-148,1,tilt,()=>{
    const border='M-139 8 C-149 -47 -120 -83 -74 -90 Q-35 -96 -14 -113 C24 -146 73 -128 98 -81 Q119 -46 106 5 Q102 60 35 68 Q-25 78 -87 64 Q-133 60 -139 8'
    const back=wash(-132,68,light,mixInk(light,body,.62),body,shade)
    const flank=shape(back,border)
    clip(flank,()=>{
      shape(shade+'85','M-126 14 Q-107 -47 -59 -21 Q-41 6 -70 23 L-50 67 L-156 61Z')
      shape(shade+'51','M25 63 Q39 -21 114 -91 L129 46 L81 77Z')
      line(light+'8e',7,'M-146 -4 Q-142 -84 -67 -93 Q-27 -98 -14 -112 Q46 -159 97 -86')
      if(fine){
        const section=new Path2D()
        for(let j=0;j<15;j++){
          const x=-69+7*j
          section.moveTo(x,-39+breathe)
          section.quadraticCurveTo(x+3,-16,x-5+shift,51+5*sin(j*4.1))
        }
        line(shade+'40',6.4,section)
      }
    })
    const lines=Array.from({length:5},()=>new Path2D())
    const {hairs,edge,ruff}=woolPattern(d.id,fine)
    for(let i=0;i<hairs.length;i++){
      const {x,y,len,r,b,q}=hairs[i]
      const lag=(shift+3.62*cos(i+2.86*t))*(len/49)
      guardHair(x,y,len,r,b,lag,q,lines[i%5])
    }
    clip(flank,()=>{
      for(const [i,color] of [shade+'88',body+'7a',light+'5b',light+'47',shade+'47'].entries())shape(color,lines[i])
      // Backlit hairs pick up a narrow edge of the setting sun.
      line(rim+'75',2.63,'M-141 -18 Q-128 -81 -74 -90 Q-38 -94 -13 -113 C26 -147 71 -128 91 -97')
    })
    const fringe=[new Path2D(),new Path2D(),new Path2D()]
    for(let i=0;i<edge.length;i++){
      const {x,y,len,r,lean,q}=edge[i]
      guardHair(x,y,len,r,lean,shift+3.72*cos(3*t+i),q,fringe[i%3])
    }
    shape(shade,fringe[0])
    shape(body+'cf',fringe[1])
    shape(shade+'e8',fringe[2])
    if(fine){
      const tufts=new Path2D()
      for(const {x,y,len,lean,q} of ruff)guardHair(x,y,len,1.72,lean,gust*4,q,tufts)
      shape(rim+'ac',tufts)
    }
  },skin)
}
function mammothLeg(d,p,limb,col){
  const {near,fore,foot,tx,ty,toe,kx,ky,ax,ay,sx,sy}=limb
  const [body,shade,light,rim]=col
  const fine=near&&d.s>.43
  const thick=fore?29:36
  const joint=fore?22:25
  const heel=fore?19:20.4
  const ink=near?wash(sy-66,-11,mixInk(light,body,.55),body,body,mixInk(body,shade,.57)):shade
  const leg=new Path2D()
  leg.moveTo(sx-thick,sy-3)
  leg.bezierCurveTo(sx-thick-5,sy-57,sx+thick,sy-49,sx+thick,sy-12)
  leg.bezierCurveTo(sx+thick,sy+19,kx+joint+2,ky-15,kx+joint,ky+7)
  leg.quadraticCurveTo(ax+heel-1,ay-11,tx+heel,ty-9)
  leg.lineTo(tx-heel,ty-7)
  leg.quadraticCurveTo(ax-heel,ay-8,kx-joint,ky)
  leg.bezierCurveTo(kx-joint-1,ky-19,sx-thick-2,sy+22,sx-thick,sy-3)
  leg.closePath()
  shape(ink,leg)
  if(near)clip(leg,()=>{
    line(shade+'5f',13,[sx-thick+2,sy-12,kx-joint+2,ky,tx-heel,ty-4])
    if(fine){
      const hair=[new Path2D(),new Path2D(),new Path2D()]
      for(const {u,v,l,r,q,ink} of woolPattern(d.id,true).legs[fore?1:0]){
        const x=u<.5?lerp(sx,kx,u*2):lerp(kx,ax,u*2-1)
        const y=u<.5?lerp(sy-31,ky,u*2):lerp(ky,ay,u*2-1)
        const w=lerp(thick,heel,u)
        const dx=(u<.5?kx-sx:ax-kx)*l/93
        guardHair(x+w*v,y,l,r,dx,(p.gust-.22)*8,q,hair[ink])
      }
      for(const [i,color] of [light+'50',body+'73',shade+'6b'].entries())shape(color,hair[i])
      const pleats=new Path2D()
      for(let n=-2;n<=2;n++){
        pleats.moveTo(kx-17,ky+n*4)
        pleats.quadraticCurveTo(kx+8,ky+n*5+(fore?-6:6),kx+19,ky+n*3.27)
      }
      line(shade+'83',1.21,pleats)
    }
    line(light+'75',3.1,[sx+thick-3,sy-21,kx+joint-1,ky,tx+heel-1,ty])
  })
  place(tx,ty,1,toe,()=>{
    const w=21+1.61*foot.held
    const pad=near?mixInk(body,shade,.59):shade
    shape(pad,[-w,-18,w-4,-19,w+3,-11,w+5,-3,w,0,2,.4,-w+1,0,-w-2,-7])
    line(shade,3.2,[-w,-1,6,-.31,w+3,-2])
    if(fine){
      for(let j=0;j<3;j++){
        const x=w-1-j*10
        oval(mixInk(pad,light,.49),x,-4,3.77,3.51)
        line(light+'a8',1.13,[x-3,-5,x,-8,x+2,-7])
      }
      const fur=new Path2D()
      field(27,3425+d.id,i=>guardHair(rand(-w,w),-23,rand(8,15),1.91,rand(-5,5),1.4,1,fur))
      shape(body+'ae',fur)
    }
  })
}

// Find the world-space time and place of each footfall. Events are
// derived from the same stance intervals as the legs and don't depend on
// playback direction or frame rate. A track can outlast the animal.
function snowTracks(d){
  if(d.tracks)return d.tracks
  const marks=[]
  const stride=d.s*d.step
  const start=d.path[0],end=d.path.at(-1)
  const date=(center,side)=>{
    let a=start[0],b=end[0]
    for(let k=0;k<20;k++){
      const u=(a+b)/2
      const x=travel(d.path,u)[0]
      if(x<center+side*stride*.5*snowSupport(d,x))a=u
      else b=u
    }
    return (a+b)/2
  }
  const first=floor((start[1]-d.rest)/stride)
  const last=Math.ceil((end[1]-d.rest)/stride)
  for(let i=0;i<4;i++){
    const near=i>1,fore=i%2
    const mount=(fore?76:-94)+(near?-5:5)
    for(let j=first;j<=last;j++){
      const center=d.rest+stride*(j+mammothTurns[i]-d.phase+stanceCenter)
      const x=center+d.s*mount
      if(x<6610||x>9418)continue
      const y=d.y-(near?0:8.4*d.s)
      const land=date(center,-1),lift=date(center,1)
      const body=travel(d.path,land)[0]
      const impact=step(0,.48,(body-travel(d.path,land-.25)[0])/stride)
      marks.push({x,y,near,fore,land,lift,impact,key:12912+d.id*168+i*407+j*79})
    }
  }
  d.tracks=marks.sort((a,b)=>a.land-b.land)
  return d.tracks
}
// The foot compacts snow. A few crystals fly from the leading edge at
// impact and a smaller spray stays with the departing toe for an instant.
function snowCrush(x,y,s,age,energy,id,lifting){
  if(age<0||age>.71||energy<.002)return
  const n=age/.71
  const pearl=mixInk('#fff9ea','#b1cff8',bay.night)
  const dust=energy*step(0,.064,age)*step(.68,.11,age)
  glow(x+21*s+9*age,y-4*s-n*17*s,(24+31*n)*s,(10+15*n)*s,pearl,.53*dust)
  glow(x-19*s-9*age,y-3*s-n*12*s,(18+26*n)*s,(8+21*n)*s,pearl,.29*dust)
  const bits=new Path2D()
  field(s>.7?39:15,id,j=>{
    const dt=age-rand(-.016,.081)
    if(dt<=0)return
    const k=rand(.16,1)
    const v=73+169*k*energy
    const g=940+410*k
    const h=dt*(v-dt*g*.5)
    if(h<0)return
    const q=lifting||j%3?1:-1
    const dx=q*(rand(14,24)+rand(12,107)*dt*energy)
    const dy=rand(-2,2)-h
    const r=rand(.34,1.86)*(.31+.69*energy)*s*step(0,1.7,h)
    const px=x+dx*s,py=y+dy*s
    bits.moveTo(px+r*1.18,py)
    bits.ellipse(px,py,r*1.18,r,.26*k,0,TAU)
  })
  shape(pearl+'eb',bits)
}
function mammothTrace(d,front){
  const {s}=d
  const {night,stone,shadow}=bay
  const shade=mixInk(stone,shadow,.46)
  const rim=mixInk('#fffaf1','#bed2ee',night)
  for(const {x,y,land,lift,near,fore,key,impact} of snowTracks(d)){
    const age=t-land
    if(age<-.034)break
    if(age>13.7||!inLens(x,y,99,90)||(front&&t-lift>1.4)||exposed(x)>y+2)continue
    if(front){
      const force=(near?1:.57)*(.62+.47*impact)
      snowCrush(x,y,s,age+.028,force,key,false)
      snowCrush(x,y,s,t-lift-.017,force*.62,key+824,true)
    }else{
      const k=step(-.03,.04,age)*step(13.7,4.1,age)
      const w=(fore?23.7:21.7)*s
      const h=(fore?5.9:5.1)*s
      oval(shade+alphaHex(.31*k),x,y,w,h)
      oval(shade+alphaHex(.31*k),x,y-.9*s,w*.87,h*.61)
      ring(rim+alphaHex(.87*k),s*2,x,y,w*.98,h,.29,2.92)
      if(s>.4)field(11,key,j=>{
        const a=rand(-.43,3.43)
        const u=rand(.85,1.21)
        const size=s*rand(.8,2.86)
        oval(rim+alphaHex(.91*k),x+cos(a)*w*u,y+sin(a)*h*u,size,size*.62)
      })
    }
  }
}
// Air is released from a moving trunk, then carried away in world
// coordinates. Each puff retains its own position, direction and wind.
function frostBreath(d){
  if(d.s<.28)return
  const period=3.87-.147*d.id
  const first=427.7+period*.41*d.id
  const cycle=floor((t-first)/period)
  const now=t-(first+cycle*period)
  if(now>2.31)return
  // The breath leaves the trunk in a dozen puffs. The release point
  // must be sampled at the instant of emission, even when seeking.
  if(d.breath?.cycle!==cycle)d.breath={cycle,points:[]}
  const col=mixInk('#fff8ec','#b6ddfc',bay.night)
  for(let j=0;j<12;j++){
    const age=now-j*.066
    if(age<=0||age>1.44)continue
    const points=d.breath.points
    if(!points[j]){
      const sec=first+cycle*period+j*.066
      const p=woollyPose(d,sec)
      points[j]={x:p.x,feeding:p.gather+p.nibble>.1,tip:woollySnout(d,p,sec).path.at(-1),
        wind:airAt(p.x,d.y,.06,sec)}
    }
    const {x:root,tip,feeding,wind}=points[j]
    if(feeding)continue
    const v=(1-exp(-4*age))
    const x=root+d.s*(tip.x+v*38*cos(tip.theta)+age*wind*85+8*sin(age*4+j))
    const y=d.y+d.s*(tip.y+v*24*sin(tip.theta)-age*43+7*cos(4*age+j*1.42))
    const radius=(6+29*age)*d.s
    const q=step(0,.23,age)*step(1.4,.24,age)*sin((j+1)*PI/13)
    glow(x,y,radius*1.48,radius,col,.28*q)
    glow(x-.52*radius,y,radius*.49,radius*.67,col,.12*q)
  }
}
function mammothGround(d,p,legs){
  const {s,y}=d
  const {night,sunX}=bay
  const color=mixInk('#5c4567','#151f43',night)
  const stretch=clamp((p.x-bay.left-sunX)/380,-1,1)
  place(p.x,y,s,0,()=>{
    const shade=across(-226,297,color+'17',color+'68',color+'30')
    oval(shade,65*stretch,-2,201,13,.027*stretch)
    oval(color+'45',3,-3,148,8,.01)
    for(const {tx,ty,ground,foot} of legs){
      const cover=step(-24,-1,ty-ground)
      oval(color+alphaHex(.29+.52*cover),tx,ground+1,28+7*(1-cover),6.23)
      oval(color+alphaHex(.62*foot.held),tx+1,ground,21,3.56)
    }
  })
}
function woollyTail(d,p,col){
  const [body,shade,light]=col
  const x=-122+p.lean,y=-194+p.hip
  const incline=9.2*sin(p.angle-1.22)*p.gait+6.1*sin(t*2.3+d.id)+5*p.gust
  const swing=incline+13.3*sin(t*2.1+d.id)*p.gait
  const tipY=y+115-abs(incline)*.36
  const tipX=x-31+swing
  const stem=new Path2D()
  stem.moveTo(x,y)
  stem.bezierCurveTo(x-42,y+26,x-17+incline,y+71,tipX,tipY)
  line(shade,5.7,stem)
  line(body,2.43,stem)
  const brush=new Path2D()
  for(let i=0;i<9;i++)guardHair(tipX+i-4,tipY-4,18+6*sin(i*7.3),2.67,swing*.33,p.gust*7+.91*(4-i),sin(i*2),brush)
  shape(shade,brush)
  line(light+'73',1.6,[tipX-2,tipY-3,tipX+swing*.32-4,tipY+11])
}

// The curve of each tusk turns toward the other at the tip. Only its
// root moves with the head, never the flexible trunk.
function mammothTusk(d,near){
  if(d.young)return
  const night=bay.night
  const bone=mixInk(near?'#fff1ca':'#ebc49e',near?'#94aacd':'#525580',night)
  const shade=mixInk(near?'#d08767':'#996257','#444366',night)
  place(near?34:48,near?12:10,near?1:.86,near?0:-.17,()=>{
    const ivory=shape(wash(-24,82,bone,bone,mixInk(bone,shade,.3),shade),
      'M0 -8 C26 33 70 73 121 56 C154 45 167 9 154 -22 Q184 17 155 54 C122 98 36 91 -16 9 Q-11 -6 0 -8Z')
    clip(ivory,()=>{
      line(bone,2.7,'M-1 1 C37 61 98 79 137 51 Q163 30 160 5')
      line(shade+'75',2.31,'M-10 16 C58 103 142 81 164 30')
      for(let j=0;j<5;j++){
        const u=j*5
        line(shade+'48',1.1,[u-9,22+u,u-8,13+u,u+7,5+u])
      }
      shape(shade+'6a',[-17,-11,11,-4,9,9,-8,23,-14,18])
    })
    line(bone+'ba',1.13,'M1 -8 C33 42 77 68 119 56 Q169 39 155 -17')
  })
}
function woollyTrunk(d,p,trunk,col){
  const [body,shade,light,rim]=col
  const {path}=trunk
  const end=path.at(-1)
  shape(body,spinalBand(path,-1,1))
  shape(shade+'a2',spinalBand(path,.37,1))
  shape(light+'57',spinalBand(path,-.89,-.39))
  line(shade+'91',1.4,spinalLine(path,.95))
  if(d.s>.35){
    const dark=new Path2D(),bright=new Path2D()
    for(let i=3;i<path.length-1;i++){
      const q=path[i],h=sin(i*7.1)*2
      const a=-.89+.31*cos(i*6.82)
      const b=.47+.32*cos(i*.91)
      dark.moveTo(...spinalPoint(q,a))
      dark.quadraticCurveTo(...spinalPoint(q,-.16,1.22+h),...spinalPoint(q,b))
      bright.moveTo(...spinalPoint(q,-.97,1.3))
      bright.lineTo(...spinalPoint(q,-.4,1.99+h))
    }
    line(shade+'8a',1.23,dark)
    line(rim+'81',.92,bright)
  }
  place(end.x,end.y,1,end.theta,()=>{
    oval(body,-.53,0,4.7,end.width+.4)
    const grasp=min(1,p.gather+p.nibble)
    shape(body,[-3,-7,4,-9,10,-7,6+3*grasp,-4,5,-.3,-4,7])
    oval(shade,3.19,1.13,2.62,4.57,.18)
    line(light+'c2',1.79,[0,-6,5,-8,9.3,-6])
    line(light+'a7',1.62,[3,1,5,4,2,7])
  })
}
function woollyHead(d,p,col){
  const [body,shade,light,rim]=col
  const fine=d.s>.4
  const young=d.young
  const chin=(d.id===4?during(440.5,441.19,443.27,445.42)*(3.13+2.76*sin(8.17*t)):0)
  const jaw=wash(3,47,body,shade)
  shape(jaw,[-34,6,21,1,47,19,39+.13*chin,39+chin,19,47+chin,-8,45,-39,32])
  line(shade,3.76,[12,27,23,32,41,30+.41*chin])
  line(light+'9c',1.52,[18,43+chin,28,42+chin,38,38+chin])
  const crown=shape(wash(-89,35,light,mixInk(body,light,.52),body,body,mixInk(body,shade,.4)),
    'M-54 11 Q-75 -32 -48 -65 Q-33 -86 -10 -85 C21 -90 40 -72 46 -53 C53 -39 62 -39 69 -27 L68 -7 Q60 6 44 9 Q34 33 16 32 Q-30 38 -54 11')
  clip(crown,()=>{
    shape(light+'7d','M-69 -45 Q-2 -107 38 -61 L52 -47 L40 -101 L-18 -101Z')
    shape(shade+'69','M-41 -62 Q6 -36 2 11 Q1 30 30 39 L-67 47Z')
    shape(body+'83','M20 -27 Q38 -32 42 -43 Q52 -23 67 -23 L44 -21 L37 -12Z')
    line(light+'58',6,'M22 0 Q56 -20 66 -9')
    if(fine){
      const fur=Array.from({length:3},()=>new Path2D())
      field(146,d.id*995+12,j=>{
        const x=rand(-49,61),y=rand(-86,28)
        const l=rand(6,33)
        const k=rand(-6,3)+(y< -52?.27*x:.09*x)
        guardHair(x,y,l,rand(.5,2.27),k,.19*rand(-5,3)+3.1*p.gust,rand(-1,1),fur[j%3])
      })
      for(const [j,hue] of [light+'50',body+'6e',shade+'50'].entries())shape(hue,fur[j])
    }
  })
  const fringe=new Path2D()
  field(36,157+d.id*39,j=>{
    const x=rand(-34,31)
    const y=-78+.01*(x+3)**2
    guardHair(x,y,-rand(4,14),2.06,5.13*cos(j)+2*p.gust,3.31*sin(t*3.7+j),.21,fringe)
  })
  shape(light+'e6',fringe)
  line(rim+'a1',1.92,'M-44 -69 Q-24 -89 -6 -84 Q18 -86 35 -70')
  // An ear follows the head with a slight lag. Its leading edge
  // catches the sun as it lifts, the lobe folds over the cheek.
  const flap=peak(loop(t+1.51*d.id,4.53),1.13,.21)
  const ear=.13*sin(1.87*t+d.id)+.067*p.gait*sin(p.angle-.82)+.35*flap+.24*p.listen
  const flapWidth=.93+.14*flap+.057*cos(2.66*t+d.id)
  place(3,-44,flapWidth,ear,()=>{
    shape(shade+'d5','M-2 5 C-9 -18 -46 -13 -57 13 Q-63 55 -35 70 Q-7 79 5 42 Q8 24 -2 5')
    shape(wash(-19,69,mixInk(light,body,.39),body,mixInk(body,shade,.43)),
      'M3 9 C-1 -22 -43 -17 -56 8 Q-67 22 -52 45 Q-48 60 -35 61 L-29 66 Q-1 63 3 36 Q5 25 3 9')
    shape(shade+'55','M-5 4 Q-23 -6 -42 11 Q-15 4 -10 37 Q-5 41 -5 4')
    line(light+'83',1.74,'M1 13 Q-2 -8 -23 -9 Q-42 -8 -51 8')
    if(fine)for(let i=0;i<14;i++){
      const x=-42+18*habit(i*83)
      const y=4+5*i%33
      line(i%2?light+'57':shade+'42',1.58,[x,y,x+1,y+12,x-2+flap*3,y+23])
    }
    line(shade+'86',1.66,'M-11 46 Q-21 57 -37 51')
  },1)
  const blink=min(1,peak(loop(t+.43*d.id,4.82),1.87,.077)+.74*peak(loop(t+.43*d.id,4.82),2.17,.059))
  const eye=young?6.7:5.1
  const opening=eye*(1-.96*blink)
  place(27,-16,1,-.12+.09*p.gather,()=>{
    const look=.72*p.gather-.73*p.reach
    oval(shade+'91',0,.53,eye*1.69,eye*1.39)
    line(light+'db',2.41,'M-11 -4 Q-5 -12 5 -9 Q9 -8 10 -4')
    oval('#140f21',1,0,eye*1.21,opening)
    oval('#ae6a39',1+look,.13*opening,eye*.88,.87*opening)
    oval('#160e1c',2+look,.05*opening,eye*.71,.79*opening)
    oval('#fffae5',2.41,.29*opening-2,1.72*(1-blink),1.62*(1-blink))
    if(fine)oval('#fffbd4aa',-1.7,opening*.51,.8*(1-blink))
    line(shade,1.71,[-8,2,-4,-.81*opening,3,-opening,7,-.57*opening,9,0])
    line(light+'96',1.38,[-8,4,0,opening+2,6,5])
  })
  mammothTusk(d,true)
}


// One tuft remains rooted until the tip closes on it. It bends into
// the trunk, reaches the mouth, then disappears blade by blade.
function drawSedge(d,p,trunk){
  const x0=hayBed[0],y0=hayBed[1]
  if(!onScreen(x0,391)||playhead<416||playhead>459)return
  const {night,stone}=bay
  const sun=mixInk('#ffdb87','#ac967d',night)
  const moss=mixInk('#9c6636','#494556',night)
  const straw=mixInk('#d79f47','#696071',night)
  const col=[moss,sun,straw,'#553732']
  const bend=step(437.07,438.61),pluck=step(439.18,439.43)
  const visible=during(419,424,451,458)
  if(!visible)return
  const steps=d===caravan[3]&&playhead>441?snowTracks(d).filter(q=>abs(q.x-x0)<52):[]
  fade(visible,()=>{
    oval(stone+'89',x0,y0,37,5,-.03)
    oval('#41374e97',x0,y0-1,29-8*pluck,3.5,-.07)
    field(41,14831,i=>{
      const u=rand(-1,1)
      const h=rand(4,29)*abs(u)
      const s=u*19+3*airAt(x0,y0)
      const tilt=bend*11*peak(u,-.46,.34)
      const x=x0+u*27
      let pressed=0
      for(const q of steps){
        const weight=step(q.land-.15,q.land+.01)*(1-.43*step(q.lift,q.lift+1.33))
        pressed=max(pressed,weight*step(28,16,abs(q.x-x)))
      }
      const dx=s+pressed*h*.91
      const rise=(h-tilt)*(1-.96*pressed)
      const straw=new Path2D()
      straw.moveTo(x,y0+1)
      straw.quadraticCurveTo(x+dx*.31,y0-rise*.73,x+dx,y0-rise)
      line(col[i%4],rand(.7,1.7),straw)
    })
    oval('#fff2dfb1',x0,y0+4,24,2.1)
  })
  const intake=step(440.84,441.21)
  if(playhead<443)fade(visible,()=>{
    const tip=trunk.path.at(-1)
    const gripX=lerp(x0,p.x+d.s*tip.x,step(438.05,438.63))
    const gripY=lerp(y0-8,d.y+d.s*tip.y,step(438.05,438.63))
    const mealX=p.x+d.s*(p.hx+36*cos(p.nod)-34*sin(p.nod))
    const mealY=d.y+d.s*(p.hy+36*sin(p.nod)+34*cos(p.nod))
    const x=lerp(gripX,mealX,intake)
    const y=lerp(gripY,mealY,intake)
    const twist=lerp(-.16*bend,tip.theta-2.37,pluck)
    place(x,y,1,lerp(twist,2.05,intake),()=>{
      field(31,8637,i=>{
        const side=rand(-1,1)
        const u=rand(0,1)
        const eaten=step(440.91+.98*u,441.73+.98*u)
        if(eaten>.992)return
        const length=rand(19,44)*(1-eaten)
        const dx=side*(19-12*bend)
        const a=lerp(dx*.66,0,bend)
        const flick=sin(i*5.7+t*2.1)*5*pluck+airAt(x,y)*5
        const h=length*(1-.39*abs(side))
        const curve=side*(21-11*bend+3*pluck)+flick+sin(t*7.4)*intake*2
        const y1=8-8*eaten
        const hue=col[i%3]
        const path=new Path2D()
        path.moveTo(a,y1)
        path.quadraticCurveTo(a+dx,-h*.61,a+curve,-h)
        line(hue,1.31,path)
        if(i%4===0)oval(hue,a+curve,-h,1.82,4.1,curve*.047)
      })
    })
    if(playhead>=439.3&&playhead<440.42){
      snowCrush(x0,y0,.99,playhead-439.33,.79,914,true)
      field(43,914,i=>{
        const a=playhead-439.37-rand(0,.24)
        if(a<=0)return
        const x=x0+rand(-13,13)+rand(-68,48)*a
        const y=y0-6-rand(21,126)*a+281*a*a
        if(y<y0)oval(i%3?'#fff9ee':'#693e33',x,y,rand(.51,1.91))
      })
    }
  })
}
function renderMammoth(d,p,trunk,legs,col){
  const head=fn=>place(p.hx,p.hy,1,p.nod,fn)
  woollyTail(d,p,col)
  mammothLeg(d,p,legs[0],col)
  mammothLeg(d,p,legs[1],col)
  winterCoat(d,p,col)
  mammothLeg(d,p,legs[2],col)
  mammothLeg(d,p,legs[3],col)
  head(()=>mammothTusk(d,false))
  woollyTrunk(d,p,trunk,col)
  head(()=>woollyHead(d,p,col))
}
function woollyPass(){
  const {night,shadow,hill}=bay
  for(const d of caravan){
    const p=woollyPose(d)
    const {s,y}=d
    const near=d.id>3
    if(p.x<bay.left-s*360-80&&d.id!==4)continue
    mammothTrace(d,false)
    const body=inLens(p.x,y,s*370+54,s*329+16)
    if(!body&&d.id!==4)continue
    const trunk=woollySnout(d,p)
    if(d.id===4)drawSedge(d,p,trunk)
    if(!body)continue
    const legs=mammothTurns.map((_,i)=>woollyLeg(d,p,i))
    const col=d.coat.map((v,i)=>mixInk(mixInk(v,hill,near?0:.28),shadow,night*(i===3?.43:.72)))
    mammothGround(d,p,legs)
    place(p.x,y,s,0,()=>renderMammoth(d,p,trunk,legs,col))
    frostBreath(d)
    mammothTrace(d,true)
  }
}
