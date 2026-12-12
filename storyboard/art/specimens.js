// The early landscapes need their surroundings. The other studies
// bring the very same individuals out onto the paper at reading scale.
const studyW=637,studyH=520
function roundWindow(x,y,size,draw){
  const p=new Path2D()
  p.ellipse(318,258,231,231,0,0,TAU)
  clip(p,()=>place(318,258,size,0,()=>{
    c.translate(-x,-y)
    draw()
  }))
  line('#12345821',1.1,p)
}
function rockStudy(age){
  t=14+age
  roundWindow(356,bay.horizon+95,2.53,()=>{
    crust(true)
  })
}
function rainStudy(age){
  t=40+age
  roundWindow(788,402,2.29,()=>{
    box('#2f3848',625,251,364,300)
    const color=flowColors(false)
    sustainedRain=true
    try{
      talus()
      for(let i=0;i<4;i++)ravineBench(i)
      for(let j=0;j<4;j++){
        collectionPool(j,false,color)
        if(j)for(const gate of spillways[j-1]){
          chuteSkin(gate,false,color)
          poolImpact(gate,false,color)
        }
        foregroundLip(j)
      }
      ravineEdges()
    }finally{sustainedRain=false}
    field(69,7193,i=>{
      const k=loop(rand()+t*rand(1.1,1.74))
      const x=rand(614,936)+k*62,y=251+k*301
      line('#c9edf43b',rand(.42,1.1),[x,y,x+2.2,y+10])
    })
  })
}
function oxygenStudy(age){
  t=70.5+age
  bay.zoom=13
  roundWindow(13,-49,.51,()=>{
    box(wash(-570,472,'#a0dbba','#197781','#144965'),-662,-604,1339,1193)
    poolWindow()
    waterDust(false)
    suspendedColony(0)
    submergedLedge()
    trappedGas(true)
    suspendedColony(1)
    waterDust(true)
  })
}
function fallsStudy(age){
  t=112.2+age
  playhead=112.2+1.36*sin(.41*age)
  Object.assign(bay,{left:855,down:196,zoom:2.1})
  roundWindow(1460,538,1.47,()=>{
    box(wash(347,743,'#ffc992','#b0ddd1','#568da0','#154865'),1218,328,492,511)
    box(wash(610,747,'#429295','#166383','#134468'),1216,612,494,176)
    shimmer(1505,613,64,34,'#fff4c5',.41,7491,28)
    cliff()
    cataract()
  })
}
function frondStudy(age){
  t=138.75+age
  const sand='#b699704a'
  glow(301,438,281,42,'#786347',.14)
  field(135,29381,()=>{
    const u=rand(-1,1),y=444+rand(-22,32)*(1-u*u)
    oval(sand,296+u*261,y,rand(.3,3.5),rand(.43,1.4))
  })
  place(332,428,.94,0,()=>{
    c.translate(-2051,-1118)
    const colony=[
      [1926,1123,243,42,-.41,0],[2103,1102,317,42,.34,2],
      [2206,1124,194,47,.37,3],[2012,1126,410,66,-.14,1],
      [1899,1142,133,23,-.39,2],[2079,1144,119,27,.14,0]
    ]
    for(const [x,y,h,w,tilt,ink] of colony)frond(x,y,h,w,tilt,...featherColors[ink],20)
  })
}
function swimmerStudy(age){
  t=167.89+age
  const bend=t*.65,sec=170.55+1.19*sin(bend)
  const p=swimmingPose(sec)
  p.beat=3.76*t+.41*sin(t*1.17)
  const spine=swimRig(p,sec)
  const x=412+13*sin(bend), y=234+31*sin(t*.69)+4*sin(p.beat-.78)
  place(x,y,1.04,.05*sin(.85*t),()=>anomalocaris(p,spine))
}
function finStudy(age){
  // Both fins stay braced as the fish takes another breath.
  t=203.2+age
  const p=tidalFish(207.81+3.26*sin(.66*age-1.11))
  p.push=1
  p.x=3897+10*sin(.76*t)
  p.sec=t
  const scale=.727
  place(318,269,scale,0,()=>{
    c.translate(-3638,-553)
    glow(3597,593,318,35,'#514727',.23)
    oval('#784a3349',3726,622,47,3.7)
    oval('#784a3338',3776,591,45,4.3)
    seed(771,()=>place(p.x,p.y,-p.k,p.a,()=>tiktaalik(p),p.k))
  })
}
function wingStudy(age){
  t=231.83+age
  const beat=t*.73
  const pose=griffinPose(t)
  const coast=peak(loop(age,6.81),3,.73)
  const a=-.27+.21*sin(.91*t),b=.15+.09*cos(.81*t)
  const frame=birds.axes(a,b,.32*cos(.73*t)-.46+.2*coast)
  place(357+17*cos(beat),263+14*sin(.71*t)+2*sin(pose.phase),.91,0,
    ()=>griffin(frame,pose.phase*.73,.94-.62*coast,.11*coast,.12))
}
function trilobiteStudy(age){
  t=170+age
  const speed=66
  field(144,58239,i=>{
    const u=loop(rand()-age*speed/535)
    const y=rand(288,403)
    const a=sin(u*PI)**1.3*peak(y,345,48)
    oval((i%3?'#b17e46':'#6c5c4b')+alphaHex(.4*a),49+u*535,y,rand(.88,4.21),rand(.44,1.79))
  })
  glow(308,329,241,32,'#8b6741',.23)
  const tuck=peak(loop(age,8.38),5.1,.72)
  place(319,301,-2.5,0,()=>trilobite(31,0,1,0,speed/2.5,.53*tuck,16),2.5)
}
function sauropodStudy(age){
  // An endless level track gives the stance solver a linear position
  // history. Measure the ground in its frame, then follow the animal.
  t=284+age
  const d={...crossing[1],id:1,path:[[0,-12900],[30000,1907100]],rest:5500}
  const p=trunkPose(d,t)
  const neck=neckPath(d,p,t)
  const legs=limbPhase.map((_,i)=>hindFoot(d,p,i))
  place(325,389,.635,0,()=>{
    glow(0,-3,344,32,'#5b5134',.29)
    field(93,1301,i=>{
      const u=loop(rand()-p.x/(d.s*832))
      oval('#917450'+alphaHex(sin(PI*u)**2*.47),u*832-416,rand(-14,27),rand(1.3,7.3),rand(.41,2.61))
    })
    for(const f of legs)if(f.foot.held)oval('#59432b55',f.dx,f.dy,24*f.foot.held,3.1)
    giantInk(d,p,neck,legs)
  })
}

function flowerStudy(age){
  // Give the flower a continuous breeze, even between visits. The feet
  // and the stamens share the same moving frame through the landing.
  const visit=330+loop(age+7.57,16.57)
  t=337.57+age
  playhead=max(333,visit)
  const contact=during(334.88,335.63,342.44,343.14,visit)
  const sag=3.7*contact+1.47*peak(visit,335.71,.19)-1.21*peak(visit,343.16,.16)
  const wind=4.12*sin(t*1.62)+2.47*sin(t*2.41)
  const anchor=[697+wind,267+2.1*sin(t*1.25)+sag,.022*wind-.022*sag]
  const bug=onFlower(visit,anchor)
  const [x,y,tilt]=anchor
  place(350,213,1.73,0,()=>{
    c.translate(-697,-267)
    glow(690,281,139,117,'#ffb459',.31)
    const stem=new Path2D()
    stem.moveTo(568,399)
    stem.bezierCurveTo(631,376,688+wind*.51,359,x,y)
    line('#422c2a',7.61,stem)
    line('#70843c',4.41,stem)
    line('#c8ab5e',1.23,stem)
    for(const [dx,dy,s,a,i] of [[-23,68,1.24,.22,4],[-6,42,1.18,-.39,1],[-17,60,1.19,3.72,6],[-33,78,.74,.71,21]]){
      leaf(x+dx-.41*wind,y+dy-sag*.36,s,a+tilt*.41,'#92ac44','#23614a',i)
    }
    flower(697,267,1.17,-.22,326,1,'#fffaed','#f6835a','#ffd051',bug,anchor)
    t=visit
    fade(step(529,570,bug.x)*step(182,219,bug.y),()=>beetle(bug.x,bug.y,bug.s,bug.a,bug.fly,bug.touch))
  })
}
function shrewStudy(age){
  t=376+age
  const wash=loop(age+1.43,7.13)
  const p=shrewPose(377.04+1.45*sin(.89*age-.96))
  p.wash=during(.83,1.78,2.99,3.53,wash)
  p.look=peak(wash,4.14,.53)
  p.headAngle=lerp(-.26+.086*sin(3.18*t)-.14*p.look,.47+.14*sin(15.1*t),p.wash)
  place(373,356,2.29,0,()=>{
    c.translate(-p.x,-denFloor(p.x))
    const y=denFloor(p.x)
    const top=[]
    for(let i=-140;i<84;i+=2)top.push(p.x+i,denFloor(p.x+i))
    const base=washEdge=>shape(washEdge,[...top,p.x+71,y+4,p.x+24,y+21,p.x-86,y+29,p.x-143,y+31])
    const ridge=base(stops(c.createLinearGradient(0,y,0,y+31),['#96776a','#bb977879','#96796a00']))
    clip(ridge,()=>stoneCover(top,294,.48))
    littleMammal(p)
  })
}
function whaleStudy(age){
  t=393.71+age
  const d=pod[3]
  const p=whalePose(d,t)
  Object.assign(p,{x:391,y:252,roll:.17+.19*sin(.56*t),
    yaw:.06+.22*cos(.63*t),pitch:.09*cos(t*.81),dive:0,arch:0,strength:.53,s:.79})
  const rig=whaleRig(d,t,p)
  whaleInSea(rig)
}
function mammothStudy(age){
  const d={...caravan[3],path:[[0,8071],[30000,8071]]}
  t=437.35+age
  playhead=435+loop(age+2.35,11.8)
  const p=woollyPose(d,t,playhead)
  const trunk=woollySnout(d,p)
  const legs=mammothTurns.map((_,i)=>woollyLeg(d,p,i))
  place(238,415,1.29,0,()=>{
    c.translate(-p.x,-d.y)
    glow(p.x+7,d.y,196,25,'#603d31',.27)
    for(const q of legs)oval('#6e462831',p.x+q.tx*d.s,d.y+q.ty*d.s,26,4)
    drawSedge(d,p,trunk)
    place(p.x,d.y,d.s,0,()=>renderMammoth(d,p,trunk,legs,d.coat))
  })
}
// A moving frame keeps each vessel within the page. Its hull still
// samples two ends of a wave and leaves a trail at past positions.
function launchStudy(age,id,draw,s,y,velocity,width,offset){
  t=playhead+age
  const speed=velocity
  const surge=clock=>draw===canoe?canoeMotion(speed,id,clock):0
  const position=clock=>520+speed*(clock-t)+surge(clock)-surge(t)
  const [lift,roll]=hullMotion(520+port,544,width,s)
  passage={position,velocity:speed,label:31*id+544,lift,roll}
  const marine=id===18
  place(offset,y,1,0,()=>{
    c.translate(-520,-544)
    glow(520,550,296,marine?85:51,marine?'#487194':'#6da5b1',marine?.71:.49)
    field(145,21438,i=>{
      const u=loop(rand()-t*speed/633)
      const x=520+u*633-325
      const k=sin(PI*u)
      const d=rand(-19,74)
      const y=544+d+1.51*swell(x,d+519)
      const ink=i%3?'#448a9d':marine?'#ffbe50':'#ffffdc'
      oval(ink+alphaHex(.5*k*peak(d,21,46)),x,y,rand(3,24)*k,rand(.45,1.83),.023*sin(t+i))
    })
    draw(520,544+lift,s,id)
  })
  // Fade only the furthest ripples into the paper.
  c.save()
  c.globalCompositeOperation='destination-in'
  box(across(0,637,'#0000','#000','#000','#000','#000','#000','#000','#000','#000','#000','#0000'),0,0,637,520)
  c.restore()
}
function bridgeStudy(age){
  t=547+age
  roundWindow(745,279,.637,()=>{
    box(wash(-122,474,'#6c98af','#f9dbac','#f58262'),202,-137,1116,618)
    box(wash(406,681,'#a3a899','#4c7788','#23456b'),202,406,1015,292)
    shimmer(691,406,246,279,'#ffcc8b',.47,124,92)
    brooklyn()
  })
}
const studies=[
  rockStudy,rainStudy,oxygenStudy,fallsStudy,frondStudy,swimmerStudy,
  finStudy,wingStudy,trilobiteStudy,sauropodStudy,flowerStudy,
  shrewStudy,whaleStudy,mammothStudy,
  age=>launchStudy(age,15,canoe,1.45,312,109,331,336),
  age=>launchStudy(age,16,sailingShip,1.06,409,47,352,299),
  bridgeStudy,age=>launchStudy(age,18,passengerFerry,1.38,315,113,376,344)
]
function paintStudy(canvas,index,age){
  const old={c,t,r,playhead,bay,passage}
  const ctx=canvas.getContext('2d')
  ctx.save()
  try{
    c=ctx
    t=playhead=scenes[index].focus
    if(index===0)playhead=14.1
    if(index===3)playhead=112.2
    if(index===11)playhead=377.1
    bay=environment()
    r=mulberry32(340)
    c.setTransform(canvas.width/studyW,0,0,canvas.height/studyH,0,0)
    c.clearRect(0,0,studyW,studyH)
    c.lineJoin=c.lineCap='round'
    studies[index](age)
    c.setTransform(1,0,0,1,0,0)
    c.globalCompositeOperation='source-atop'
    c.fillStyle=c.createPattern(grain,'repeat')
    c.fillRect(0,0,canvas.width,canvas.height)
  }finally{
    ctx.restore()
    ;({c,t,r,playhead,bay,passage}=old)
  }
}
