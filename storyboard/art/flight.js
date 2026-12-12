// The same coordinate frame and slightly elevated viewpoint as the
// puffin colony. Span points away from us. Wings turn edge on in profile.
const project3=([x,y,z])=>[x,-y*birds.VIEW[2]+z*birds.VIEW[1]]
const space=({F,U,S})=>(a,b,d)=>birds.combo(F,a,U,b,S,d)
const projectFrame=frame=>{
  // Orthographic projection is linear. Project the axes once for all
  // joints in this pose, including all the samples within a wing stroke.
  const [fx,fy]=project3(frame.F),[ux,uy]=project3(frame.U),[sx,sy]=project3(frame.S)
  return (a,b,d)=>[a*fx+b*ux+d*sx,a*fy+b*uy+d*sy]
}
const sideOrder=frame=>birds.dot(frame.S,birds.VIEW)>=0?[1,-1]:[-1,1]
function drawRounded(ink,points){
  c.beginPath()
  birds.outline(c,points)
  c.fillStyle=ink
  c.fill()
}
// A griffinfly. Each blade swings through its own swept plane. Torsion lags
// at the tip and the leading spar flexes under load, so the membrane
// changes both its projected area and its sheen during a single stroke.
const wingChord=u=>pow(max(0,sin(u*PI)),.65)*(28-7*u)+.2
const wingEdge=(u,sign)=>wingChord(u)*(sign>0?.55:-1)+6.5*sin(u*PI)
function wingSamples(n){
  const points=[]
  for(let j=0;j<=n;j++)points.push([j/n,wingEdge(j/n,1)])
  for(let j=n-1;j>=0;j--)points.push([j/n,wingEdge(j/n,-1)])
  return points
}
const wingOutline=wingSamples(19),wingExposure=wingSamples(9)
function griffin(frame,phase,work,reach=0,alert=0,grip=0){
  const tr=projectFrame(frame)
  const [far,near]=sideOrder(frame)
  const {dot,VIEW,unit,cross,combo}=birds
  const {S,U,F}=frame
  const perspective=dot(F,VIEW)
  const tailPitch=.34*sin(.98*t)+1.54*frame.F[1]
  const wing=(hind,side,beat,traceOnly=0,smear=0)=>{
    const q=beat-(hind?1.43:0)+side*.064
    const swing=q+.19*sin(q)
    const stroke=work*sin(swing)
    const safe=step(.02,.74,reach)
    const a=.12+stroke*(.77-.29*safe)+.53*safe+side*.069*alert
    const fore=hind?-28:7
    const back=hind?-.443:.117
    const span=hind?204:216
    const lead=back+.177*work*cos(swing)+.02*side-.18*(1-work)
    const blade=unit(combo(S,side*cos(a),U,sin(a),F,lead))
    const normal=unit(cross(F,blade))
    const sheen=abs(dot(normal,VIEW))
    const twist=work*(.56*cos(swing)+.14*sin(swing))
    const curve=(.105*cos(swing)-.037)*work
    const height=sin(a),spread=cos(a)
    const axis=(v,j)=>{
      const bend=curve*v*v
      const amount=span*v
      const dx=(hind?1.23:.92)*j
      const spin=twist*(.41+.77*v)
      return tr(fore+amount*lead+dx*cos(spin),
        4+amount*(height-bend)+dx*sin(spin)-5.1*v*v,
        side*(9+amount*(spread+.34*bend)))
    }
    const bound=(u,sign)=>axis(u,wingEdge(u,sign))
    const path=[]
    for(const sample of traceOnly?wingExposure:wingOutline)path.push(...axis(sample[0],sample[1]))
    const ink=mixInk('#bee6d6','#fffad0',.15+.85*sheen)
    const alpha=.26+.28*sheen
    if(traceOnly){
      shape(ink+alphaHex(traceOnly*alpha),path)
      return
    }
    const opacity=c.globalAlpha
    c.globalAlpha=opacity*(1-.64*smear)
    shape(ink+alphaHex(alpha),path)
    line('#fff5bfca',1.77,path.slice(0,40))
    line('#393e388a',.86,path.slice(38))
    const veins=new Path2D()
    for(let j=1;j<19;j++){
      const v=j/20
      veins.moveTo(...bound(v,1))
      veins.lineTo(...axis(v+.024,2))
      veins.lineTo(...axis(v+.014,-5))
      veins.lineTo(...bound(v+.042,-1))
    }
    for(let j=0;j<5;j++){
      veins.moveTo(...axis(0,0))
      for(let k=1;k<=17;k++){
        const v=k/17
        veins.lineTo(...axis(v,(.32-j*.205)*wingChord(v)+5*sin(PI*v)))
      }
    }
    line('#41544798',.92,veins)
    const tip=[...bound(.83,1),...bound(.943,1),...axis(.93,2),...axis(.83,5)]
    shape('#b3492e',tip)
    if(sheen>.48){
      const luster=step(.48,.98,sheen)
      line('#fff9df'+alphaHex(luster),3,[...bound(.39,1),...bound(.65,1),...bound(.76,1)])
    }
    c.globalAlpha=opacity
  }
  const wingSet=side=>{
    for(const hind of [true,false]){
      // Short, symmetric exposure. The hindwing is still moving when
      // the forewing pauses, so each needs its own angular velocity.
      const q=phase-(hind?1.43:0)+side*.064
      const speed=abs(cos(q+.19*sin(q)))*(1+.19*cos(q))
      const smear=step(.069,1,speed*work)
      if(smear>.019){
        for(const v of [-1,1]){
          wing(hind,side,phase+.31*v,.073*smear)
          wing(hind,side,phase+.21*v,.119*smear)
          wing(hind,side,phase+.105*v,.185*smear)
        }
      }
      wing(hind,side,phase,0,smear)
    }
  }
  function feet(side){
    for(let j=0;j<3;j++){
      const {base,elbow,claw,toe,spur}=griffinLeg(tr,side,j,work,reach,t,grip)
      line('#162225',3.5,[...base,...elbow,...claw])
      line('#1b2220',1.94,[...claw,...toe,...spur])
      line('#e7ad60',.96,[...elbow,...claw])
      oval('#f59845',elbow[0],elbow[1],2.37,2.23)
      for(let k=0;k<5;k++){
        const [x,y]=between(...elbow,...claw,.29+.12*k)
        line('#263431',.73,[x,y,x-1.83,y+2.69-k*.11])
      }
    }
  }
  wingSet(far)
  feet(far)
  const spine=u=>tr(-18-185*u,-2-9*u+15*u*u*tailPitch+6*sin(t*2.61-5.72*u)*u*u,18*u*u*sin(t*1.13-3*u))
  for(let i=10;i>=0;i--){
    const u=i/11
    const [a,b]=spine(u),[aa,bb]=spine(u+.091)
    const width=15-7*u+5*peak(u,.87,.17)
    line('#17272a',width,[a,b,aa,bb])
    line(i%3?'#ec803d':'#f6ba52',width*.53,[a,b-1.3,lerp(a,aa,.71),lerp(b,bb,.71)-1.6])
    line('#ffc870',width*.14,[a,b-width*.32,lerp(a,aa,.71),lerp(b,bb,.71)-width*.32])
    if(i===10)for(let k of [-1,1])line('#14292b',3,[aa,bb,aa-9,bb+k*5])
  }
  const [a,b]=tr(-3,3,0),[hx,hy]=tr(35,4+4*alert,0)
  const angle=atan2(hy-b,hx-a)
  oval('#142e30',a,b,32-12*abs(perspective),18,angle)
  oval('#556536',a-2,b-3,26-10*abs(perspective),11,angle)
  line('#9eb549',3.6,[...tr(-20,12,9*near),...tr(-7,9,13*near),...tr(11,8,9*near)])
  feet(near)
  wingSet(near)
  line('#203533',18,[a,b,hx,hy])
  const head=(side)=>{
    const [x,y]=tr(40+alert*4,5+alert*5,10*side)
    oval('#182e2e',x,y,17,17)
    oval('#c94820',x+1,y-1,14,14)
    oval('#f88839',x+2,y-4,11,10)
    oval('#ffe7a8',x+5,y-8,4.1,3.1,.26)
    for(let j=-2;j<=2;j++)oval('#8c2c265a',x+4*j,y+8-.64*j*j,1.03,.9)
  }
  head(far)
  oval('#2a3c31',hx+3,hy+4,15,15)
  head(near)
  line('#f9d28d',1.34,[hx+8,hy+13,hx+14,hy+14,hx+16,hy+11])
}
const insectPath=[
 // x, y, scale, heading, elevation, bank
 [211.1,3206,268,.106,-.22,-.11,-.14],[212.79,3627,348,.156,-.52,-.06,.11],
 [213.74,3895,331,.182,-.58,.07,.27],[214.71,4059,385,.224,-.4,-.28,.11],
 [215.37,4102,412,.237,-.46,.076,.36],[217.53,4103,413,.237,-.44,.07,.44],
 [218.21,4141,343,.27,-.81,.37,-.26],[219.2,4236,250,.36,-.51,.16,.19],
 [220.31,4357,201,.51,-.39,.03,.47],[221.37,4426,225,.55,-.67,-.11,.41],
 [223.41,4445,286,.69,-1.02,-.19,.13],[225.81,4507,247,.76,-.47,.16,.44],
 [228.6,4617,193,.79,-.09,.03,.5],[230.14,4685,241,.87,.16,-.26,.63],
 [232.6,4741,402,.87,-.4,-.32,.39],[233.86,4779,454,.87,-.51,-.13,.05],
 [234.38,4814,455,.88,-.38,.013,.04],[235.35,4896,395,.93,-.44,.32,.26],
 [237.37,4922,252,1.02,-.85,.15,.21],[238.44,4903,209,1.14,-1.18,.066,-.17],
 [240.52,4954,202,1.17,-.47,-.01,.26],[242.7,5047,273,1.13,-.12,-.07,.4],
 [244.72,5094,231,.97,.44,.27,.21],[246.1,5177,181,.81,.64,.1,.39],
 [249,5698,112,.49,.78,.11,.23],[253,6400,153,.31,.51,-.08,.27]
]
const perchedAt=215.37,castOff=217.53
function reedTip(sec=t){
  const wind=airAt(4102,423,.28,sec)
  const weight=during(perchedAt-.18,perchedAt+.14,castOff-.13,castOff+.046,sec)
  const rebound=(when,rate)=>{
    const age=positive(sec-when)
    return sin(age*rate)*exp(-age*3.1)
  }
  const spring=3.48*rebound(perchedAt-.08,12.7)-5.31*rebound(castOff-.045,13.41)
  return [4098+38*wind+3*sin(sec*2.43)+2.31*weight+.69*spring,
    415+12*wind+3.2*sin(sec*1.89)+3.31*weight+spring]
}
function griffinLeg(tr,side,j,work,reach,sec,grip=0){
  const v=j/2
  const tuck=work*(1-reach)
  const bend=2.61*sin(4.1*sec+side*1.58+.51*j)*tuck
  const base=tr(-14+j*12,-6,4*side)
  const elbow=tr(-21+31*v+14*reach,-14+3*reach+bend,side*(12+j*3))
  const dx=-11+49*v-12*work+13*reach
  const dy=-27-4*v-23*reach+4*tuck-1.34*bend+13*peak(sec,235.29,.27)+2.41*sin(sec*2.31+j*3.54)*reach
  const claw=tr(dx,dy,side*(15+4*reach))
  const toe=tr(dx+7,dy-2-2.71*reach,side*14)
  const spur=tr(dx+9,dy+1-3.31*reach,side*13)
  if(grip>0){
    const x=9*(j-1)+side*3.6
    const y=27.31-1.94*(1-abs(x)/12.6)
    // Anchor each pair of claws around the same narrow seed head.
    for(const [p,a,b] of [[claw,x-3.6,y-2.1],[toe,x,y],[spur,x+3,y-1.6]]){
      p[0]=lerp(p[0],a,grip)
      p[1]=lerp(p[1],b,grip)
    }
    elbow[0]=lerp(elbow[0],(x+base[0])*.5-6,grip)
    elbow[1]=lerp(elbow[1],(y+base[1])*.5-5.1,grip)
  }
  return {base,elbow,claw,toe,spur}
}
function griffinPose(sec){
  const [ox,oy,s,yaw,pitch,roll]=travel(insectPath,sec)
  const wind=airAt(ox,oy,.12,sec)-.2+.059*sin((sec-.12)*1.56-ox*.023-oy*.005)+.031*cos((sec-.12)*2.84+ox*.019)
  const grip=during(perchedAt-.25,perchedAt,castOff,castOff+.17,sec)
  const flying=1-during(214.84,perchedAt,castOff,218.23,sec)
  const beating=1-during(215.15,215.83,216.81,217.71,sec)
  const work=.031+.969*beating*(.94-.73*peak(sec,223.93,.51)-.62*peak(sec,232.28,.52)-
    .63*peak(sec,236.51,.37)-.78*peak(sec,246.97,.75))
  const reach=during(231.71,233.78,234.42,235.79,sec)
  const [rx,ry]=reedTip(sec)
  const alert=peak(sec,217.11,.34)+peak(sec,238.17,.42)
  const phase=TAU*(sec*5.36+.31*sin(sec*2.53))+.43*sin(sec*4.6)+1.86*step(234.97,235.7,sec)
  const steering=wind*(1-reach)
  const x=lerp(rx,ox+19*steering+4*sin(2.81*sec),flying)
  const y=lerp(ry-6.2,oy-11.67*peak(sec,235.54,.42)+4*sin(1.83*sec)*(1-reach)-8*steering+1.21*sin(phase-.56),flying)
  const frame=birds.axes(yaw+.08*sin(1.49*sec)*work,pitch+.056*work*cos(3.61*sec)+.021*sin(phase-.37),roll+.22*steering)
  return {x,y,s,frame,reach,work,phase,alert,grip}
}
function griffinFlight(){
  if(t<211||t>254)return
  const pose=griffinPose(t)
  const {x,y,s,frame,phase,work,reach,alert,grip}=pose
  if(!onScreen(x,274))return
  const insect=()=>place(x,y,s,0,()=>griffin(frame,phase,work,reach,alert,grip))
  if(t>230&&t<238){
    const shore=skimLine(x)
    const close=step(279,456,y)
    fade(close*.38,()=>oval('#1a3a30',x-37*s,shore,116*s,9.42*s,-.019))
    atSurface(x-282,shore,527,556,181,skimLine,.31,.94*close,.77*reach,insect)
    griffinRipples(pose)
  }else insect()
}
const skimLine=(x,sec=t)=>497+swell(x,501,sec)
function footprint(pose,side,j,sec){
  const {frame,s,reach,work,x,y}=pose
  const {toe}=griffinLeg(projectFrame(frame),side,j,work,reach,sec,pose.grip)
  return [x+toe[0]*s,y+toe[1]*s]
}
let skimEvents=null
function firstSkim(){
  const events=[]
  // Look up the first entry and last exit of each tarsus. A light stroke
  // can just touch the film, while the rear legs trail it for longer.
  for(const side of [1,-1])for(let j=0;j<3;j++){
    let first=null,last=null
    for(let i=0;i<=228;i++){
      const sec=233+i/120
      const [x,y]=footprint(griffinPose(sec),side,j,sec)
      if(y>=skimLine(x,sec)-.14){
        if(!first)first={x,y,sec}
        last={x,y,sec}
      }
    }
    if(first)events.push({first,last,side,j})
  }
  return events
}
function griffinRipples(pose){
  if(!skimEvents)skimEvents=firstSkim()
  for(let i=0;i<skimEvents.length;i++){
    const {first,last,side,j}=skimEvents[i]
    const age=t-first.sec,leaving=t-last.sec
    if(age<0||age>3.61)continue
    const [tx,ty]=footprint(pose,side,j,t)
    const k=during(first.sec,first.sec+.16,last.sec,last.sec+.13)
    const y=skimLine(first.x)
    if(k>.004){
      const hit=skimLine(tx)
      oval('#fff7b9'+alphaHex(k),tx,hit,6.17*k,1.41)
      line('#ffe6a6'+alphaHex(.94*k),1.12,[tx-9,hit-1,tx+8,hit+.91])
    }
    const strength=side<0?.9:.4
    thinSpray(first.x,y,age,24,5,8.41+4*j,strength,4449+i)
    fade(strength,()=>{
      bowWave(first.x,y,87+j*11,.125,age/3.51,.19,TAU-.71,'#fff8c5','#2d5740')
      bowWave(last.x,skimLine(last.x),69,.131,leaving/2.43,.49,PI*1.21,'#fff9bb','#305842')
    })
    if(leaving>0&&leaving<.72){
      const hang=.081+.027*j
      const release=last.sec+hang
      const [ox,oy]=footprint(griffinPose(release),side,j,release)
      const flight=positive(t-release)
      const x=t<release?tx:ox+22*flight
      const dy=t<release?ty:oy-23*flight+231*flight*flight
      if(dy<=skimLine(x)){
        oval('#ffe19e',x,dy+1.6,1.51,1.91+flight*2.73,.137)
        oval('#fffae4',x+.74,dy+.79,.87)
      }
    }
  }
}
function smallFlier(x,y,s,yaw,pitch,roll,id){
  if(!onScreen(x,94))return
  const frame=birds.axes(yaw,pitch,roll)
  place(x,y,s,0,()=>griffin(frame,t*33.34+id,.75))
}
