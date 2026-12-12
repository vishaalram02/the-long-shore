// The close herd uses a lateral sequence with diagonal couplets,
// informed by Lallensack & Falkingham's trackway analysis (2022).
// Each track is a path through the same ford, including the stops.
const crossing=[
  {id:1,y:468,s:.49,stride:141,rest:5140,
   path:[[265,3001],[287,4392],[299,4967],[311,5758],[323,7047],[336,8322]],
   coat:['#788e61','#51674b','#364b43','#b5ae6d','#e6c36f']},
  {id:2,y:535,s:1.105,stride:143,rest:5547,
   path:[[269,3236],[279,4079],[285,4524],[291,4971],[297,5361],[299.2,5498],[301.52,5547],
     [306.23,5547],[308.39,5598],[311.65,5798],[317,6247],[322,6637],[338,7858],[348,8596]],
   coat:['#60956e','#2f6460','#193948','#bda464','#ffda85']},
  {id:3,y:568,s:.56,stride:137,rest:5576,young:true,
   path:[[273,3516],[285,4391],[291,4814],[295.74,5114],[301.43,5532],[303.11,5576],[306.8,5576],
     [308.81,5629],[312.68,5988],[317,6347],[323,6869],[336,7774]],
   coat:['#a2a351','#5f804d','#284643','#d8b96b','#ffe28d']},
  {id:4,y:591,s:.78,stride:153,rest:5044,
   path:[[269,2500],[287,3860],[302,4849],[310.78,5478],[318,6077],[329,7076],[343,7921]],
   coat:['#708e68','#3f7160','#213c47','#b7b270','#ffdb88']}
]
const limbPhase=[0,.34,.5,.84]
const landRatio=.724
const cyclePhase=.531
// At stance, dx/dt of a foot in world space is exactly zero, even while
// the pelvis slows and stops. During swing the toe rolls off the heel.
function stridingFoot(x,rest,stride,phase,duty=landRatio){
  const progress=(x-rest)/stride+cyclePhase-phase
  const cycle=floor(progress)
  const u=progress-cycle
  const swing=positive(u-duty)/(1-duty)
  const arc=sin(PI*swing)**2
  const lift=arc*(.94+.2*sin(TAU*swing))
  const station=rest+stride*(cycle+phase-cyclePhase+duty*.5)
  const travel=step(0,1,swing)
  const roll=arc*(.31*cos(PI*swing)-.043)
  const held=1-step(.02,.3,swing)*step(.98,.69,swing)
  return {u,roll,station,x:station+stride*travel,y:-.191*stride*lift,held,swing}
}
function giantWater(d,x,sec=t){
  return d.y-12*d.s+.73*swell(x,d.y,sec)+.71*cos(x*.034+sec*2.87)
}
function footOffset(i){
  return (i%2?79:-75)+(i<2?7:-7)
}
function trunkPose(d,sec){
  const x=travel(d.path,sec)[0]
  const next=travel(d.path,sec+.12)[0],prev=travel(d.path,sec-.12)[0]
  const gait=(x-d.rest)/(d.stride*d.s)
  const speed=step(0,46,(next-prev)/.24)
  const cycle=TAU*(gait+cyclePhase)
  const breathe=sin(1.93*sec+d.id*.73)
  const drink=d.id===2?during(299.29,303.48,305.73,310.18,sec)
    :d.id===3?during(302.81,304.74,306.28,308.92,sec)
    :d.id===4?.54*peak(sec,315.16,2.72):.22+.21*cos(.73*sec+d.id)
  const shift=speed*3.91*sin(cycle-.61)+1.24*breathe+5*drink
  const bob=3.01*speed*cos(2*cycle-.46)+.72*cos(sec*.91+d.id)
  const hip=bob+1.81*speed*sin(cycle+.13)
  const shoulder=2.89*speed*cos(2*cycle+1.31)+1.57*breathe+7.31*drink
  const look=d.id===2?peak(sec,310.9,1.51):d.young?peak(sec,301.1,1.22)+peak(sec,309.25,.68):0
  return {x,cycle,hip,shoulder,bob,shift,look,speed,breathe,drink}
}
function hindFoot(d,p,i){
  const {x,shift,cycle,hip,shoulder}=p
  const back=i%2===0,near=i>=2
  const foot=stridingFoot(x,d.rest,d.s*d.stride,limbPhase[i])
  const dx=(foot.x-x)/d.s+footOffset(i)
  const ground=near?0:-5.41
  const dy=ground+foot.y/d.s
  const sx=(back?-67:74)+shift+(near?-5:5)+(near?1:-1)*4.73*cos(cycle+.2)
  const sy=back?-135+hip:-141+shoulder
  // Two links meet at the knee or elbow. The far side is a little
  // higher in the picture. Rear knees point forwards, elbows back.
  const x0=dx+(back?-4:2),y0=dy-(back?24:20)
  const lx=x0-sx,ly=y0-sy
  const distance=hypot(lx,ly)
  const a=back?68:65,b=back?66:73
  const reach=(a*a-b*b+distance**2)/(2*distance)
  const bend=(back?1:-1)*min(13,.36*sqrt(positive(a*a-reach*reach)))
  const kx=sx+(lx*reach+ly*bend)/distance,ky=sy+(ly*reach-lx*bend)/distance
  return {sx,sy,kx,ky,dx,dy,x0,y0,ground,foot,back,near}
}
// The second curve on the jaw runs from the snout back towards the
// throat. Use that same edge for the meniscus and for each bead of water.
function jawAngle(d,p,sec){
  return (.5+.43*sin(sec*3.81+d.id)+p.drink*.68)*.081+.0192*sin(sec*2.3+d.id)
}
function chin(d,pitch,yaw,angle,u){
  const a=35-2*u-20*u*u,b=1+18*u-9*u*u
  const dx=(1+a*cos(angle)-b*sin(angle))*cos(yaw*.67)*(d.young?1.19:1)
  const dy=(6+a*sin(angle)+b*cos(angle))*(d.young?1.14:1)
  return [dx*cos(pitch)-dy*sin(pitch),dx*sin(pitch)+dy*cos(pitch)]
}
// Solve the length of the neck once per pose. While drinking, its
// angle is constrained by the position of the moving water under the lip.
function neckPath(d,p,sec){
  const {shoulder,speed,shift,cycle,drink,look}=p
  const nod=.031*sin(2.71*sec+d.id)+.027*sin(cycle)*speed
  const approach=d.id===2?step(295.7,282.9,sec):0
  const pitch=lerp(nod-.081*look+.094*approach+.084*peak(sec,285.85,1.21)*approach,.286+.056*cos(3.11*sec),drink)
  const yaw=.19+.15*cos(.69*sec+d.id)+.83*look
  const shorten=cos(yaw*.47)
  const length=(d.young?222:256)*shorten
  const baseX=88+shift,baseY=-147+shoulder
  const tangent=[]
  const n=23
  let sumX=0,sumY=0
  for(let i=0;i<n;i++){
    const u=(i+.5)/n
    const arch=.51*cos(1.82*PI*u)-.36*sin(PI*u)+.51*u
    const dip=.62*sin(PI*(1.34*u-.29))-.28*u
    const q=lerp(arch,dip,drink)+.081*sin(cycle-.91-3*u)*speed+.067*cos(sec*1.12+2*u+d.id)
    tangent.push(q)
    sumX+=cos(q)*length/n;sumY+=sin(q)*length/n
  }
  const direction=atan2(sumY,sumX)
  const reach=hypot(sumX,sumY)
  const angle=jawAngle(d,p,sec)
  const [vx,vy]=chin(d,pitch,yaw,angle,.43)
  const lift=peak(sec,d.young?305.52:304.83,.24)*4.2
  // It comes in with its neck stretched over the ford, glances at
  // the new growth, then rises as the glider sails past the herd.
  const high=-.84+.121*cos(sec*.69+d.id)-.19*look+(d.young?-.08:0)
  const reachOut=-.221+.039*cos(sec*1.12)+.071*peak(sec,281.48,1.52)+.044*peak(sec,285.79,1.07)
  const walk=lerp(high,reachOut,approach)+.041*speed*sin(cycle-.87)
  let phi=walk
  for(let i=0;drink>0&&i<3;i++){
    const lip=p.x+d.s*(baseX+reach*cos(phi)+vx)
    const dy=(giantWater(d,lip,sec)-d.y)/d.s-baseY-vy+3.78+1.84*cos(sec*4.3)-lift
    const limitAngle=Math.asin(clamp(dy/reach,-.99,.99))
    phi=lerp(walk,limitAngle,drink)
  }
  const path=[]
  let x=baseX,y=baseY
  for(let i=0;i<=n;i++){
    const theta=phi-direction+tangent[min(i,n-1)]
    const nx=-sin(theta),ny=cos(theta)
    const u=i/n
    const width=11+30*(1-u)**2.61+1.96*sin(u*PI)
    const swallow=peak(u,.93-(sec-(d.young?305.4:304.6))*.81,.106)*3.41
    path.push({x,y,nx,ny,width,swallow,u,theta})
    if(i<n){x+=ny*length/n;y-=nx*length/n}
  }
  return {path,x,y,pitch,yaw,angle,waterX:p.x+d.s*(x+vx),waterY:d.y+d.s*(y+vy)}
}


// A smooth strip whose cross-sections are normal to the spine. Shared
// points let a stripe, a highlight and the silhouette all flex together.
function spinalPoint(q,v,dx=0){
  const width=v*q.width+(q.swallow||0)*positive(v)
  return [q.x+q.nx*width+q.ny*dx,q.y+q.ny*width-q.nx*dx]
}
function spinalLine(points,f){
  const edge=[]
  for(const q of points)edge.push(...spinalPoint(q,typeof f==='function'?f(q):f))
  return edge
}
function spinalBand(points,left,right){
  return spinalLine(points,left).concat(reversePoints(spinalLine(points,right)))
}
function tailPath(d,p,sec){
  const {shift,cycle,hip,speed}=p
  const n=29,tail=[]
  let x=-56+shift,y=-143+hip
  const flick=peak(sec,d.id===2?297.63:311.48,.66)+.7*peak(sec,306.36,.77)
  const stepLength=(d.young?309:407)/n
  for(let k=0;k<=n;k++){
    const u=k/n
    const wave=sin(1.47*sec+d.id-6.45*u)
    const sweep=cos(cycle*.47-4.9*u)*speed*.16+.29*wave+.32*flick*u*sin(u*6)
    const a=.51*sin(PI*(u*1.62+.14))+.21*wave*u+.11+flick*.39*u*sin(u*6.1)
    const nx=sin(a),ny=cos(a)
    const width=2+43*(1-u)**2.41
    tail.unshift({x,y,nx,ny,width,u})
    x-=stepLength*ny*cos(sweep)
    y+=stepLength*nx
  }
  return tail
}
function sauropodTail(d,p,distant){
  const [back,body,shade,belly,lit]=d.coat
  const tail=tailPath(d,p,t)
  shape(body,spinalBand(tail,-1,1))
  shape(shade,spinalBand(tail,q=>.46-.27*q.u,1))
  line(back,2.8,spinalLine(tail,-.94))
  if(distant)return
  for(let i=1;i<tail.length-1;i++){
    const v=tail[i],prev=tail[i-1]
    if(i%2)shape(shade+'8a',[...spinalPoint(prev,-1),...spinalPoint(v,-1),...spinalPoint(v,.12,-.61)])
    line(lit+'46',.94,[...spinalPoint(v,-.91),...spinalPoint(prev,-.67)])
  }
  const detail=new Path2D()
  for(let i=9;i<tail.length-3;i++){
    const a=tail[i]
    detail.moveTo(...spinalPoint(a,-1))
    detail.lineTo(...spinalPoint(a,-1-2.89/a.width,2))
    detail.lineTo(...spinalPoint(a,-.94,5))
  }
  shape(back,detail)
}
// Scales shift with the rib cage. Sample the breathing envelope in
// the skin's own space and keep the stipple drawn in matching bands.
const herdMarks=[]
function flankSpots(id){
  const skin=Array.from({length:16},()=>[new Path2D(),new Path2D()])
  field(241,6128+id*127,i=>{
    const x=rand(-119,116),y=rand(-74,61)
    const r=rand(.59,3.14),band=Math.round(15*peak(x,24,54))
    spot(skin[band][i%4?0:1],x,y,r,r*.68)
  })
  return skin
}
function sauropodBody(d,p,distant){
  const [back,body,shade,belly,lit]=d.coat
  const base=p.bob*.47
  const tilt=(p.shoulder-p.hip)/198
  place(p.shift,-129+base,1,tilt,()=>{
    const trunk=shape(distant?body:wash(-97,71,back,body,body,shade),
      'M-112 -3 C-124 -47 -91 -65 -61 -66 Q-8 -82 45 -77 C112 -75 137 -45 131 -4 C128 47 69 65 21 68 Q-37 74 -80 57 Q-111 38 -112 -3')
    clip(trunk,()=>{
      shape(belly,'M-91 28 Q-16 59 71 39 L129 11 L95 79 L-97 94')
      shape(shade+'84','M-113 -37 Q-85 -65 -34 -53 Q0 -53 33 -60 L42 -89 L-99 -86')
      const markings=new Path2D()
      for(let j=0;j<13;j++){
        const x=-103+j*17
        const y=-24+16*cos(2.71*j+d.id)
        markings.moveTo(x-13,-81)
        markings.quadraticCurveTo(x+9,-61,x,y)
        markings.lineTo(x-8,y-5)
        markings.quadraticCurveTo(x-2,-58,x-27,-74)
      }
      shape(shade+'86',markings)
      line(lit+'79',3.26,'M-101 -59 Q26 -90 103 -66')
      if(distant)return
      // The flanks expand under the markings as the chest takes air.
      const ribs=new Path2D(),seams=new Path2D()
      const breath=p.breathe*1.94
      for(let n=0;n<16;n++){
        const x=-49+n*7
        const dx=9.7*sin(n*.17)+breath
        ribs.moveTo(x,-34)
        ribs.quadraticCurveTo(x+dx,3,x-5,37+4.1*cos(n*1.54))
        seams.moveTo(x+2,-21)
        seams.quadraticCurveTo(x+dx+1,3,x-3.1,35)
      }
      line(shade+'4f',1.92,ribs)
      line(lit+'32',.87,seams)
      const skin=herdMarks[d.id]??=flankSpots(d.id)
      c.save()
      for(let i=0;i<skin.length;i++){
        if(i)c.translate(0,breath/15)
        shape(shade+'61',skin[i][0])
        shape(lit+'72',skin[i][1])
      }
      c.restore()
      const dots=new Path2D(),lights=new Path2D()
      for(let j=0;j<14;j++){
        const x=-99+14*j,y=-26+4.6*sin(j*.79)+2.13*cos(j*4)
        const w=d.young?5:3.26
        spot(dots,x,y,w,w*.71)
        spot(lights,x+.37,y-.8,w*.53,w*.29)
      }
      shape(belly+'ba',dots)
      shape(lit+'74',lights)
    })
    if(!distant){
      const spine=new Path2D()
      for(let j=0;j<19;j++){
        const x=-84+j*9
        const y=-74+(x-36)**2*.00094
        const n=(d.young?5:9)*(.43+.56*habit(37*j+d.id))
        spine.moveTo(x-3.77,y+2);spine.lineTo(x-1.38,y-n)
        spine.lineTo(x+3,y-n*.56);spine.lineTo(x+5,y+1.41)
      }
      shape(back,spine)
      line(lit+'ad',1.29,'M-86 -62 Q-24 -78 44 -77 Q88 -75 104 -57')
    }
  },1+.019*p.breathe)
}
function giantLeg(d,q,distant){
  const {sx,sy,kx,ky,dx,dy,x0,y0,back,near,foot}=q
  const [backInk,body,shade,belly,lit]=d.coat
  const thick=back?34:25
  const w=back?18.81:15.42
  const joint=back?21.69:19.41
  const coat=near?body:shade
  const dark=mixInk(shade,'#122936',.3)
  const surface=near&&!distant?wash(sy-33,dy,body,body,body,shade):coat
  const leg=new Path2D()
  leg.moveTo(sx-thick,sy-4)
  leg.quadraticCurveTo(sx-thick*.91,sy-42,sx+thick*.54,sy-34)
  leg.bezierCurveTo(sx+thick*1.42,sy-18,sx+thick,sy+17,kx+joint,ky-3)
  leg.quadraticCurveTo(kx+joint+2,ky+6,x0+w,y0+2)
  leg.lineTo(dx+w,dy-11)
  leg.lineTo(dx-w,dy-8)
  leg.lineTo(x0-w,y0)
  leg.quadraticCurveTo(kx-joint,ky+12,kx-joint,ky-4)
  leg.bezierCurveTo(kx-joint,ky-18,sx-thick*1.21,sy+32,sx-thick,sy-4)
  leg.closePath()
  shape(surface,leg)
  if(!distant)clip(leg,()=>{
    const shadeEdge=new Path2D()
    shadeEdge.moveTo(sx-thick+2,sy-15)
    shadeEdge.quadraticCurveTo(sx-thick*.79,sy+23,kx-joint+2,ky)
    shadeEdge.quadraticCurveTo(kx-joint+6,ky+23,dx-w+2,dy-11)
    line(dark+'88',12.6,shadeEdge)
    line(dark+'bd',2.33,shadeEdge)
    const rim=new Path2D()
    rim.moveTo(sx+thick,sy+7)
    rim.quadraticCurveTo(sx+thick-6,sy+38,kx+joint-2,ky)
    rim.lineTo(dx+w-1,dy-9)
    line((near?lit:backInk)+'c7',2.21,rim)
    if(near){
      const mark=new Path2D()
      for(let i=-2;i<=2;i++){
        mark.moveTo(kx-joint+3,ky+i*4)
        mark.quadraticCurveTo(kx,ky+i*4+(back?7:-7),kx+joint-1,ky+i*4+3)
      }
      for(let j=0;j<4;j++){
        mark.moveTo(x0-w+j,y0+j*3)
        mark.quadraticCurveTo(x0,y0+j*3+7,x0+w,y0+j*3)
      }
      line(dark+'c6',1.07,mark)
      const freckles=new Path2D(),sun=new Path2D()
      for(let j=0;j<41;j++){
        const v=habit(71*j+33),r=habit(j+13)
        const x=lerp(sx,kx,v)+(habit(918+j)-.5)*52
        const y=lerp(sy,ky,v)-14
        spot(j%3?freckles:sun,x,y,.63+2.36*r,1.63*r)
      }
      shape(shade+'82',freckles)
      shape(lit+'57',sun)
    }
  })
  // Padded heel and the toe pivots share a single pressure point.
  place(dx+6,dy,1,foot.roll,()=>{
    const compression=1+foot.held*.054
    place(-6,0,compression,0,()=>{
      shape(near?mixInk(body,shade,.73):dark,
        [-w+2,-21,w-4,-21,w+5,-14,w+9,-6,w+7,0,2,1.56,-w,0,-w-1,-8])
      if(!distant&&near){
        line(shade,2.63,[-w,-2,1,.41,w+6,-2])
        line(belly+'a4',1.16,[-w+4,-9,w-3,-7,w+5,-9])
        const n=back?3:1
        for(let j=0;j<n;j++){
          const x=w+3-j*8
          shape(belly,[x-3.7,-1,x-2,-6,x+.6,-8,x+3,-6,x+4,0])
          line(lit,1.31,[x-.4,-6,x+1.9,-6,x+3,-2])
        }
      }
    },1)
  })
}

function giantHead(d,p,neck,distant){
  const {x,y,pitch,yaw}=neck
  const path=neck.path
  const [back,body,shade,belly,lit]=d.coat
  const S=p.shift
  const under=spinalLine(path.slice(3),1)
  const chest=[19+S,-66+p.bob,51+S,-72+p.bob,80+S,-81+p.bob,103+S,-94+p.shoulder]
  const throat=[16+S,-90+p.bob,51+S,-98+p.bob,83+S,-108+p.shoulder,99+S,-119+p.shoulder]
  const top=spinalLine(path,-1)
  const lower=throat.concat(spinalLine(path.slice(3),q=>.41+.17*q.u))
  const edge=chest.concat(under)
  shape(distant?body:across(75+S,198+S,body,mixInk(body,back,.52+.23*p.drink),back),[37+S,-194+p.shoulder,...top,...reversePoints(edge)])
  shape(belly,edge.concat(reversePoints(lower)))
  line(lit+'df',2.43,[80+S,-81+p.bob,103+S,-94+p.shoulder,...under])
  line(back,2.41,top)
  if(!distant){
    const folds=new Path2D()
    for(let j=0;j<path.length-1;j++){
      const a=path[j],b=path[j+1]
      if(j%2===0)shape(shade+'9a',[...spinalPoint(a,-1),...spinalPoint(b,-1),
        ...spinalPoint(b,-.41-.21*sin(j),-1),...spinalPoint(a,-.07,3)])
      const [xx,yy]=spinalPoint(a,.03)
      oval((j%3?belly:lit)+'c9',xx,yy,2.27-1.12*a.u,1.78-a.u,a.theta)
      folds.moveTo(...spinalPoint(a,.47))
      folds.quadraticCurveTo(...spinalPoint(a,.76,-1.97),...spinalPoint(a,1))
      line(lit+'84',.89,[...spinalPoint(a,-.96),...spinalPoint(b,-1)])
    }
    line('#984a355d',1.06,folds)
  }
  place(x,y,cos(yaw*.67)*(d.young?1.19:1),pitch,()=>{
    const cheek=shape(distant?back:wash(-21,19,back,back,body,shade),
        'M-17 -1 Q-14 -22 8 -21 Q20 -20 24 -10 Q38 -8 38 2 Q38 9 31 10 L9 14 Q-17 12 -17 -1')
    clip(cheek,()=>{
      shape(shade+'62','M-21 2 Q-4 12 5 3 Q13 0 41 -2 L41 9 L9 16 L-21 9')
      if(distant)return
      field(36,173+d.id,j=>{
        const r=rand(.39,1.94)
        oval(j%3?shade+'b3':lit+'a7',rand(-17,28),rand(-19,7),r,r*.81)
      })
    })
    shape('#482d32','M0 5 Q17 10 36 6 Q36 15 4 13')
    place(1,6,1,neck.angle,()=>{
      shape(belly,'M-9 1 Q9 7 35 1 Q34 10 13 10 Q-6 11 -9 1')
      line(lit,1.5,'M6 8 Q27 12 33 5')
    })
    line(lit,1.87,'M-11 -14 Q6 -29 21 -13 Q24 -8 29 -8 Q36 -7 37 0')
    oval(shade,29,-4,3.11,1.63+.21*cos(t*2.77),-.14)
    const close=peak(t,301.22+d.id*.41,.079)+peak(t,296.64+d.id,.087)+
      peak(t,308.13+d.id*.21,.091)+peak(t,313.34+d.id*.32,.11)+positive(cos(.63*t+d.id))**145
    const lift=1-.89*limit(close)
    const gaze=-1.8*p.look+1.11*cos(t*1.29+d.id)*(.41-.31*p.drink)
    const follow=d.id===2?.81*peak(t,285.64,1.52)-.83*peak(t,293.97,1.22):0
    const eye=d.young?1.18:1
    place(10,-9,eye,0,()=>{
      oval(shade,0,.71,6.86,6.39)
      oval(lit,0,0,5.82,5.41*lift)
      oval('#152433',gaze,(.39+follow)*lift,4.41,4.73*lift)
      oval('#fff5c9',gaze+1.4,(-1.49+follow)*lift,1.84,1.76*lift)
    })
    if(!distant){
      line(shade+'c7',1.32,'M-3 -12 Q-5 -6 -2 -1')
      line(lit,1.52,'M4 -15 Q9 -19 17 -13')
    }
  },d.young?1.14:1)
}
function giantInk(d,p,neck,legs,distant=false){
  giantLeg(d,legs[0],distant)
  giantLeg(d,legs[1],distant)
  sauropodTail(d,p,distant)
  sauropodBody(d,p,distant)
  giantHead(d,p,neck,distant)
  giantLeg(d,legs[2],distant)
  giantLeg(d,legs[3],distant)
}
function giantWalk(d){
  const p=trunkPose(d,t)
  const {x}=p
  const {s,y}=d
  if(!onScreen(x,s*523+231))return
  const neck=neckPath(d,p,t)
  const legs=limbPhase.map((v,i)=>hindFoot(d,p,i))
  const surface=x=>giantWater(d,x)
  glow(x-6*s,y-11*s,227*s,24*s,'#132539',.53)
  oval('#17283938',x-11*s,y-9*s,151*s,11*s)
  const animal=()=>place(x,y,s,0,()=>giantInk(d,p,neck,legs))
  atSurface(x-523*s,y-12*s,983*s,462*s+41,192*s+36,surface,.54,.69,.57,animal)
  fordWater(d,p,legs,neck)
}
function giants(){for(const d of crossing)giantWalk(d)}

// A contact belongs to a location in the ford. Its rings keep expanding
// after the foot has lifted. Locate the surface crossings once, at the
// same subframe times when playing, rewinding or jumping between chapters.
function stepRecord(d){
  const steps=[]
  const duration=d.path.at(-1)[0]
  const S=d.s*d.stride
  const first=floor((d.path[0][1]-d.rest)/S)-2
  const last=Math.ceil((d.path.at(-1)[1]-d.rest)/S)+2
  const timeAt=x=>{
    let a=d.path[0][0],b=duration
    for(let j=0;j<19;j++){
      const q=(a+b)/2
      if(travel(d.path,q)[0]<x)a=q
      else b=q
    }
    return (a+b)*.5
  }
  for(let i=0;i<4;i++)for(let k=first;k<=last;k++){
    const phase=limbPhase[i]
    const root=d.rest+S*(k+phase-cyclePhase+landRatio)
    const left=timeAt(root),right=timeAt(root+S*(1-landRatio))
    if(right-left<.03)continue
    const qAt=sec=>{
      const x=travel(d.path,sec)[0]
      const q=stridingFoot(x,d.rest,S,phase)
      const px=q.x+footOffset(i)*d.s
      const py=d.y+q.y-(i<2?5.41*d.s:0)
      return {px,submerged:py-giantWater(d,px,sec),py}
    }
    const middle=timeAt(root+.48*S*(1-landRatio))
    if(qAt(middle).submerged>0)continue
    for(let lift of [true,false]){
      let a=lift?left:middle,b=lift?middle:right
      for(let j=0;j<12;j++){
        const q=(a+b)/2
        if((qAt(q).submerged>0)===lift)a=q
        else b=q
      }
      const sec=(a+b)*.5
      const {px}=qAt(sec)
      const speed=(qAt(sec+.016).py-qAt(sec-.016).py)/.032
      steps.push({sec,x:px,i,lift,key:1393+i*399+d.id*777+k*23,power:clamp(abs(speed)/146,.41,1.23)})
    }
  }
  return steps.sort((a,b)=>a.sec-b.sec)
}
const fordInk={dark:'#263940',bed:'#41564e',mid:'#7b8c71',light:'#e7c681',white:'#fdedb8',spec:'#fff8e6'}
function lipPosition(d,p,neck,u){
  const [dx,dy]=chin(d,neck.pitch,neck.yaw,neck.angle,u)
  return [p.x+d.s*(neck.x+dx),d.y+d.s*(neck.y+dy)]
}
// Solve the free fall in world space. A bead starts with the jaw's
// velocity and strikes the moving surface at its own future position.
// Keep one short event list per animal for both playback directions.
const fordDrinks=[]
function drinkingEvents(d){
  const beats=d.young?[304.55,305.37,305.83,306.29]:[303.27,303.63,304.26,304.92,305.48,306.02]
  const drinks=beats.map(when=>{
    const {waterX:x,waterY:y}=neckPath(d,trunkPose(d,when),when)
    return {when,x,power:step(-6,4,y-giantWater(d,x,when))}
  })
  const start=d.young?306.63:306.19
  const drops=[]
  field(d.young?18:29,491+d.id,j=>{
    const when=start+rand(.06,1.88)
    const u=rand(.29,.92)
    const at=q=>{
      const p=trunkPose(d,q)
      return lipPosition(d,p,neckPath(d,p,q),u)
    }
    const [x,y]=at(when)
    if(y>=giantWater(d,x,when)-.4)return
    const [xa,ya]=at(when-.002),[xb,yb]=at(when+.002)
    const vx=(xb-xa)/.004,vy=(yb-ya)/.004
    const g=526*d.s**.69
    let lo=0,hi=2.8
    for(let k=0;k<21;k++){
      const q=(lo+hi)*.5
      if(y+q*(vy+.5*g*q)<giantWater(d,x+vx*q,when+q))lo=q
      else hi=q
    }
    const landing=(lo+hi)*.5
    const radius=d.s*rand(.81,2.57)*(.28+.72*step(2,0,when-start))
    const build=rand(.071,.212)
    drops.push({when,u,x,y,vx,vy,g,build,radius,landing,hit:x+vx*landing})
  })
  return {drinks,drops}
}
function fordWater(d,p,legs,neck){
  const {x}=p,{s,y}=d
  if(!d.steps)d.steps=stepRecord(d)
  const wake=(x,y,age,force,far,exit,key)=>{
    const strength=force*(far?.52:.87)
    const radius=s*(exit?87:126)
    fade(strength,()=>{
      bowWave(x,y,radius,.124,age/2.76,.08,PI*.93,'#ffefb3','#273d3a')
      if(!exit)bowWave(x,y,radius*.92,.109,(age-.19)/2.39,.49,PI*.56,'#f6de97','#465143',1.41)
    })
    if(age>1.67)return
    const pulse=peak(age,.19,.21)
    const span=26*s
    const push=exit?1:1.51
    const e=step(0,.081,age)*step(1.02,.54,age)
    const energy=force*s
    fade(strength*e,()=>{
      oval('#425347b9',x,y+1,span*(1+age),3*s)
      const crest=[]
      for(let j=0;j<=14;j++){
        const f=j/7-1
        const h=pulse*energy*positive(1-f*f)*(6+5.1*sin(f*11+key-t*7.11))
        crest.push(x+span*f*(1+age),y-h+3*s)
      }
      line('#e9d399',3.91*energy,crest)
      line('#fff6cb',1.38*energy,crest)
    })
    if(!far){
      thinSpray(x-11*s,y,age,exit?-27:33,33*s,11*push*energy,strength*s,key,fordInk)
      if(!exit)thinSpray(x+16*s,y,age-.036,68*s,17*s,23*energy,.94*strength*s,key+974,fordInk)
    }
    field(far?5:11,key+450,j=>{
      const f=age/rand(.53,1.67)
      if(f>=1)return
      const px=x+rand(-87,97)*s*f,py=y+rand(2,16)*s*f
      const ink=j%4?'#ffdfa1':'#515c44'
      oval(ink+alphaHex(.83*sin(PI*f)*strength),px,py,s*(2+7*f),s*rand(.68,2.11))
    })
  }
  for(const contact of d.steps){
    const age=t-contact.sec
    if(age<0)break
    if(age>2.79||!onScreen(contact.x,193))continue
    wake(contact.x,giantWater(d,contact.x),age,contact.power,contact.i<2,contact.lift,contact.key)
  }
  for(const q of legs){
    const xx=x+q.dx*s
    const level=giantWater(d,xx)
    const a=step(-5,6,(y+q.dy*s-level)/s)
    if(!a)continue
    const w=(q.back?23:19)*s
    fade(a*(q.near?1:.47),()=>{
      oval('#35423fc7',xx,level+1.73,w*1.36,3.11*s)
      ring('#ecc784df',2*s,xx,level-1.23,w*1.12,3.32*s,.067,3.04)
      ring('#ffeab9e9',1.38*s,xx+3*s,level,w,2.87*s,.14,2.33)
    })
  }
  if(d.id!==2&&d.id!==3)return
  const mx=neck.waterX,my=giantWater(d,mx)
  const height=(neck.waterY-my)/s
  const touch=step(-4,3,height)
  if(touch>0)fade(touch,()=>{
    oval('#35473e9d',mx-11*s,my+1,31*s,5*s,-.01)
    ring('#ffecac',1.97*s,mx-8*s,my,24*s,3*s,.21,2.89)
    glow(mx,my,48*s,22*s,'#ffd58a',.46*touch)
  })
  if(t<303||t>312)return
  const {drinks,drops}=fordDrinks[d.id]??=drinkingEvents(d)
  for(const {when,x:xx,power} of drinks){
    const age=t-when
    if(age<0||age>4.65)continue
    const y=giantWater(d,xx)
    fade(.83*power,()=>{
      bowWave(xx-6*s,y,142*s,.14,age/4.47,-.39,4.1,'#fff3bf','#375044')
      bowWave(xx-6*s,y,94*s,.119,(age-.12)/3.91,PI*.11,PI*.89,'#ffe09b','#3a4b42')
      if(age<.96)thinSpray(xx,y,age,8,16*s,4.76*s,.83*s,3726+floor(when*7),fordInk)
    })
  }
  for(const {when,u,x,y,vx,vy,g,build,radius,landing,hit} of drops){
    const age=t-when
    if(age< -build||age>=landing+1.23)continue
    if(age<landing){
      const [px,py]=age<0?lipPosition(d,p,neck,u):[x+vx*age,y+age*(vy+.5*g*age)]
      const growth=step(-build,0,age)
      const speed=vy+g*positive(age)
      const angle=-atan2(vx,speed)*growth
      const r=radius*growth
      oval('#ffe9a9',px,py,r,r*(1.11+.0032*abs(speed)),angle)
      oval('#fffbe5',px+.27,py-.71*r,r*.56)
    }else{
      const life=(age-landing)/1.23
      const ripple=1-(1-life)**1.61
      const surface=giantWater(d,hit)
      ring('#ffedac'+alphaHex(.71*(1-life)),.83*s,hit,surface,s*(1+27*ripple),s*(.17+4.17*ripple))
      if(life<.18){
        const h=sin(PI*life/.18)
        oval('#fff6c8',hit,surface-2.3*s*h,radius*.72,radius*h*1.62)
      }
    }
  }
}
