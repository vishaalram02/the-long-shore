// Terns have long primaries and a forked tail. The arm, wrist, twist
// and folding mechanics come directly from the puffin colony. Use the
// same projection to pose the head, bill, feet and each tail feather.
const ternPath=[
  [371,5445,168,-.28,.48,-.61,.33],[373.8,5772,307,-.18,.61,.31,-.24],
  [375.47,5936,302,.23,.77,.58,-.06],[376.55,6045,269,.14,.86,.17,.27],
  [377.87,6188,256,.03,.91,-.41,.31],[378.62,6227,267,.31,.94,-.17,.04],
  [379.05,6246,286,.18,.94,-.064,0],[379.21,6246,286,.12,.94,-.064,0],
  [381.54,6246,286,.12,.94,-.064,0],[381.85,6257,266,.39,.93,-.17,.21],
  [382.79,6374,195,.27,.86,-.36,.41],[383.91,6526,176,.02,.73,-.24,-.13],
  [385.43,6687,185,-.05,.68,.16,-.24],[387.4,6902,208,-.12,.61,.35,-.1],
  [390,7271,213,-.04,.57,-.22,.34],[391.79,7473,253,-.43,.53,-.44,.12],
  [392.81,7598,347,-.58,.49,-.2,-.14],[393.77,7737,427,-.57,.47,-.06,-.06],
  [394.12,7778,448,-.37,.47,-.16,-.11],[394.41,7809,439,.21,.47,-.46,-.15],
  [395.56,7912,293,.47,.45,-.56,-.49],[396.24,7961,239,.31,.4,-.24,-.21],
  [400,8351,101,.04,.33,.39,-.36],[406,9017,90,.31,.27,.27,.12]]
function ternGrip(side,sec=t){
  const limb=boughs[1],at=limb.nodes.at(-2)+.017*side
  const [x,y]=bendingTwig(1,sec)(at)
  return [5480+x,y-2.34]
}
function ternPose(sec){
  let [x,y,pitch,s,yaw,roll]=travel(ternPath,sec)
  const stance=during(378.95,379.09,381.54,381.87,sec)
  const brace=during(378.24,378.97,381.61,381.96,sec)
  const perch=during(379.19,379.93,381.07,381.59,sec)
  const approach=peak(sec,378.91,.61)
  const launch=peak(sec,381.76,.46)
  const dive=peak(sec,394.07,.46)
  const work=1-.87*during(372.41,372.88,374.69,375.21,sec)-.91*during(376.29,376.77,377.96,378.31,sec)
    -.91*during(383.04,383.77,385.31,385.95,sec)-.89*during(386.7,387.6,389.56,390.2,sec)
    -.92*during(391.33,391.94,393.99,394.47,sec)
  const spread=(1-perch)*(1-.36*dive)
  const mean=.13+.49*approach+.41*launch+.27*dive
  const phase=(sec-379.05)*18.7+1.31*sin((sec-379.05)*1.6)+.53
  const amp=(.63+.096*approach+.16*launch)*work*spread*(1-.66*stance)
  const give=5.21*peak(sec,379.21,.091)+3.87*peak(sec,381.42,.11)-5.36*peak(sec,381.69,.13)
  const follow=during(378.47,379.09,381.59,382.24,sec)
  if(follow){
    const [fx,fy]=ternGrip(0,sec)
    x+=follow*(fx-6246)+stance*(.7*sin(sec*6.7)-.46*give)
    y+=follow*(fy-286-s*27.5+give)
  }
  y+=3.39*s*amp*cos(phase)+5.27*peak(sec,394.11,.31)
  pitch+=.013*sin(4.71*sec)+.22*launch-.009*give
  const atRest=.183*peak(sec,379.67,.41)-.67*peak(sec,380.44,.32)-.42*peak(sec,380.97,.11)
  return {x,y,s,yaw,pitch,roll,beat:phase,amp,mean,spread,brace,stance,
    watch:atRest-.11-.19*peak(sec,391.47,.92)-.29*dive,open:.46*peak(sec,380.83,.14)+.64*dive*step(394.21,394.09,sec)+.18*step(394.06,394.16,sec),
    fish:step(394.07,394.14,sec)}
}
// Share the projection with the contact solver. Looking down into a wave
// moves the very end of the bill several pixels even on a distant bird.
function ternHead(p,tr,sec){
  const {yaw,pitch,roll,beat,watch=0,brace=0,stance=0}=p
  const neck=tr(24,7+brace*4.1,0)
  const gaze=.048*sin(4.22*sec+beat*.061)+watch
  const head=birds.axes(yaw-.79*stance*peak(sec,380.65,.55),pitch*.41+gaze,roll*.38)
  return {neck,head,eye:projectFrame(head)}
}
function billPoint(p,sec,u=38,v=-2){
  const tr=projectFrame(birds.axes(p.yaw,p.pitch,p.roll))
  const {neck,eye}=ternHead(p,tr,sec)
  const [x,y]=eye(u,v,0)
  return [p.x+p.s*(x+neck[0]),p.y+p.s*(y+neck[1])]
}
function tern(p,hero=false){
  const {x,y,s,yaw,pitch,roll,beat,amp,spread,brace=0,stance=0,watch=0,open=0,fish=0}=p
  const frame=birds.axes(yaw,pitch,roll)
  const tr=projectFrame(frame)
  const [far,near]=sideOrder(frame)
  const pale=mixInk('#fff9e3','#e6edeb',bay.winter)
  const bill=mixInk('#ed6632','#ea895d',bay.black*.73)
  const dark=mixInk('#122741','#202340',bay.black)
  const shadow=mixInk('#8aa6bf','#626485',bay.black)
  const long=hero||s>.38
  place(x,y,s,0,()=>{
    function blade(side){
      const {front,blade,coverts,upper}=birds.wingShape(p,frame,side)
      const project=([x,y,z])=>project3([x*94,y*(104+15*spread),z*128])
      const facing=birds.dot(upper,birds.VIEW)*side
      const under=step(-.41,.33,facing)*spread
      const color=mixInk(side===far?shadow:'#afc6cf',pale,under*.88)
      const bladePts=blade.map(project)
      drawRounded(color,bladePts)
      c.strokeStyle=mixInk(shadow,'#395069',.38);c.lineWidth=long?1.43:2.28;c.stroke()
      const [a,b,d,e,tip,,g,h]=bladePts
      if(long){
        c.save()
        c.clip()
        for(let j=0;j<11;j++){
          const u=j/11
          const [x,y]=between(...h,...tip,u)
          const root=between(...d,...e,.27*u)
          const end=between(...h,...tip,min(1,u+.09))
          const ink=j%2===0?'#1728423b':'#fffcdf77'
          shape(ink,[...root,x,y,...end])
        }
        line('#314159',6.3,[...tip,...g])
        line('#2c3a5653',1.31,[...g,...h,...a])
        c.restore()
      }
      drawRounded(mixInk('#dde4e0','#fffbe4',under),coverts.map(project))
      const edge=new Path2D()
      edge.moveTo(...b);edge.quadraticCurveTo(...d,...e);edge.lineTo(...tip)
      line('#fffbe6',long?1.37:2.1,edge)
      if(!long)line(dark,2.11,[...tip,...g])
    }
    function tail(){
      const rake=-.07+.11*amp*sin(beat-1.17)-.26*brace
      const pt=(u,k)=>{
        const length=u*(63+27*abs(k)**2.31)
        const f=6+length*(.118+.19*brace)
        return tr(-19-length,rake*length+u*.9*amp*cos(beat),f*k)
      }
      for(let j=0;j<6;j++){
        const k=j/3-1
        const shade=j===0||j===5?'#edf3ec':j%2?'#abc2cf':'#ced9d9'
        shape(shade,[...pt(0,k),...pt(.47,k),...pt(1,k),...pt(1,k+.33),...pt(0,k+.33)])
      }
    }
    function leg(side){
      const hip=tr(-4,-9,side*6)
      const back=tr(-27,-7,side*4)
      const extended=tr(9-side*5,-27,side*6)
      let [fx,fy]=between(...back,...extended,brace)
      if(hero&&stance>.001){
        const [ax,ay]=ternGrip(side)
        fx=lerp(fx,(ax-x)/s,stance)
        fy=lerp(fy,(ay-y)/s,stance)
      }
      const knee=[lerp(hip[0],fx,.57)-7,lerp(hip[1],fy,.51)+5-3*brace]
      const col=side===near?bill:'#994042'
      line(col,2.67,[...hip,...knee,fx,fy])
      line('#ffc682',.71,[...knee,fx-.61,fy-1])
      for(let i=-1;i<=1;i++){
        const toeX=fx+lerp(-4,7+i*1.13,brace)
        line(col,1.53,[fx,fy,toeX,fy+i*1.51,toeX-1,fy+i*1.51+4.2*stance])
      }
      line(col,1.88,[fx,fy,fx-4.16,fy+.37,fx-4.28,fy+3.72*stance])
    }
    tail()
    if(long){leg(far);leg(near)}
    blade(far)
    const {neck,head,eye}=ternHead(p,tr,t)
    const warm=mixInk('#f0c5a4','#e3cdc6',bay.winter)
    const belly=wash(-15,15,pale,'#fffced',warm)
    const form=[tr(-48,3,0),tr(-31,10,0),tr(-13,15,0),tr(20,15,0),
      tr(38,8+3*brace,0),tr(26,-6,0),tr(4,-15,0),tr(-19,-12,0),tr(-55,2,0)]
    drawRounded(belly,form)
    drawRounded('#e2e7e4',[tr(-46,4,0),tr(-18,15,0),tr(15,16,0),tr(2,5,0),tr(-23,4,0)])
    const sk=sideOrder(head)[1]
    place(neck[0],neck[1],1,0,()=>{
      const gap=1.4+open*6
      const tip=eye(38,-2,0)
      if(fish>.01)fade(fish,()=>place(...eye(26,-3,0),.94,.33*cos(17*t)*step(395.55,394.15)+.17*cos(6*t)-.31,()=>{
        oval('#4e8790',2,1,13,3,.22)
        const kick=sin(29*t)*(1.4+2.8*step(395.6,394.1))
        shape('#46546e',[-8,-1,-17,-6+kick,-14,-2+kick,-18,2+kick])
        oval('#153146',11,2,.91)
        line('#ede3c3',1.63,[-9,-.67,-1,2,10,3])
      }))
      shape(bill,[...eye(6,3,0),...tip,...eye(12,-3,0)])
      shape('#c0412a',[...eye(7,-3,0),...eye(33,-1-gap,0),...eye(11,-6,0)])
      oval(pale,0,0,15.5,13.41,-pitch*.18)
      drawRounded(dark,[eye(-16,-4,0),eye(-17,7,0),eye(-9,14,0),eye(4,15,0),eye(15,8,0),eye(15,3,0),
        eye(11,2,sk*6),eye(5,-1,sk*10),eye(-4,0,sk*10),eye(-11,-3,sk*6),eye(-18,-7,0)])
      const [ex,ey]=eye(5.8,1.65,11*sk)
      const blink=hero?peak(t,379.37,.087)+peak(t,380.91,.096):0
      const height=1-.91*blink
      oval('#020d1c',ex,ey,3.19,3.08*height)
      oval('#fff8d6',ex+.72,ey-height,1.02,.96*height)
      if(long){
        line('#fffadd9e',.89,[...eye(-6,12,0),...eye(5,13,0),...eye(11,9,0)])
        line('#e8caaa',1.19,[...eye(-10,-9,0),...eye(3,-13,0),...eye(9,-10,0)])
      }
    })
    blade(near)
  })
}
const saltwater={dark:'#16284f',bed:'#2a5474',mid:'#5e919f',light:'#a8cfd0',white:'#ecf5e5',spec:'#fffacc'}
function overBait(){
  field(33,18039,i=>{
    const angle=rand(0,TAU)
    const start=rand(379,406)
    const q=(playhead-start)/rand(12,25)
    if(q<0||q>1)return
    const x=6088+q*2411+rand(-385,462)
    if(!onScreen(x,118))return
    const size=rand(.18,.57)
    const cycle=sin(11*q+angle)
    const y=rand(84,328)+41*cycle+28*sin(16*q+angle)+62*peak(x,7464,146)
    const v=during(0,.11,.87,1,q)
    fade(v,()=>gull(x,y,size,bay.shadow,angle))
  })
  // The last three dives chase the shoal past the last surfacing whale.
  for(const d of feedingRuns()){
    const dt=t-d.strike
    const q=d.close+dt/d.span
    if(q<=0||q>=1||!onScreen(d.origin+2136*q,140))continue
    const p=dippingBird(d,t)
    fade(during(0,.081,.88,1,q),()=>{
      if(d.y-p.y<139){
        const wet=step(129,22,d.y-p.y)
        const w=d.s*306
        atSurface(p.x-w*.5,d.y,w,204,85,x=>seaLine(d,x),.41,.49*wet,wet,()=>tern(p))
      }else tern(p)
      if(dt>0&&dt<2.51){
        const [x,y]=d.hit
        const k=d.s/.29
        thinSpray(x,y,dt,27,13*k,16*k,.67*k,d.id*412,saltwater)
        bowWave(x,y,49*k,.18,dt/2.5,.36,5.18,'#fffbd6',bay.deep)
      }
    })
  }
}
const fishingBirds=[]
function feedingRuns(){
  if(!fishingBirds.length)field(19,2126,i=>{
    const span=rand(11,15),s=rand(.14,.29),close=rand(.39,.67)
    const height=rand(151,266),y=rand(421,463)
    const d={id:i,span,s,close,height,y,origin:6358,strike:383+i*1.13+close*span}
    if(i>=16){
      const [strike,x,y,size,altitude]=[[410.69,7702,456,.32,181],[411.81,7828,468,.365,237],[412.63,8027,453,.255,167]][i-16]
      Object.assign(d,{strike,origin:x-close*2136,y,s:size,height:altitude})
    }
    d.hit=billPoint(dippingBird(d,d.strike),d.strike)
    fishingBirds.push(d)
  })
  return fishingBirds
}
function dippingBird(d,sec){
  const {id:i,span,s,close,height}=d
  const dt=sec-d.strike
  const q=close+dt/span
  const fall=peak(q,close,.073)
  const turn=Math.atan(2*(q-close)/.073**2*fall*(height-d.y)/2136)
  const spread=1-.77*peak(dt,-.21,.43)
  const brace=step(1.1,0,abs(dt))
  const x=d.origin+q*2136
  const p={x,y:0,s,pitch:-turn-.29*brace,yaw:.43*cos(q*13+i),roll:.45*cos(q*21+i),
    beat:17.1*sec+i*.79,spread,mean:.17+.46*brace,amp:spread*(.42+.19*sin(q*16+i)),
    watch:-.21,open:.54*brace}
  let below=0
  if(fall>.0001){
    const [beak,reach]=billPoint(p,sec)
    below=seaLine(d,beak,sec)-d.y-reach
  }
  p.y=lerp(height+21*sin(14*q+i),d.y+below,fall)+2.86*s*peak(dt,.084,.103)*step(0,.057,dt)
  return p
}

// Entry, skim and lift are three parts of one pass. Keep the tiny wake
// where it formed as the tern flies on. The droplets that leave its bill
// retain the bird's velocity before falling back into the same swell.
const divingTern={y:458}
let fishingPass
function fishStrike(){
  const tip=sec=>billPoint(ternPose(sec),sec)
  function crossing(start,end,under){
    for(let i=0;i<16;i++){
      const mid=(start+end)*.5
      const [x,y]=tip(mid)
      if((y>seaLine(divingTern,x,mid))===under)start=mid
      else end=mid
    }
    return (start+end)*.5
  }
  const begin=crossing(393.53,394.11,false),end=crossing(394.11,394.66,true)
  const spray=[],drops=[]
  for(let j=0;j<=20;j++){
    const sec=lerp(begin,end,j/20)
    const [x]=tip(sec)
    const side=j%2?-1:1
    const strength=.74+.38*cos(PI*j/20)
    const speed=41+side*61*habit(712+j)
    const up=(64+86*habit(861+j))*strength
    spray.push({x,y:seaLine(divingTern,x,sec),sec,speed,up,r:.57+habit(133+j)*.86})
  }
  for(let j=0;j<10;j++){
    const sec=end+.044*j
    const u=19+habit(3563+j)*14
    const [x,y]=billPoint(ternPose(sec),sec,u,-5)
    const [x1,y1]=billPoint(ternPose(sec+.002),sec+.002,u,-5)
    const vx=(x1-x)*500,vy=(y1-y)*500
    const path=a=>[x+a*(vx-26*a),y+a*(vy+244*a)]
    let lo=0,hi=1.3
    for(let k=0;k<18;k++){
      const a=.5*(lo+hi),[x2,y2]=path(a)
      if(y2<seaLine(divingTern,x2,sec+a))lo=a
      else hi=a
    }
    drops.push({sec,path,duration:hi,r:1.27-.061*j})
  }
  return {spray,drops}
}
function ternSpray(){
  const {spray,drops}=fishingPass??=fishStrike()
  for(let j=0;j<spray.length;j++){
    const {x,y,sec,speed,up,r}=spray[j]
    const a=t-sec
    if(a<=0)continue
    waterFinger(x,y,a,speed,up,508,r,saltwater)
    if(j===0||j===20)bowWave(x,y,j===0?76:47,.128,a/(j===0?2.91:2.12),j===0?.61:-1.34,4.97,'#fff1d0',bay.deep)
  }
  for(const {sec,path,duration,r} of drops){
    const a=t-sec
    if(a<0||a>duration+.6)continue
    const [x,y]=path(min(a,duration))
    if(a<duration){
      const [x0,y0]=path(max(0,a-.023))
      line('#fffcd5e6',r,[x0,y0,x,y])
    }else if(r>1)bowWave(x,y,10,.18,(a-duration)/.6,-.41,4.19,'#fff8dd',bay.deep)
  }
}
function foragers(){
  if(t>371&&t<406){
    const p=ternPose(t)
    if(!onScreen(p.x,165))return
    // Release a few loose flecks of ash on landing, then again on takeoff.
    if(t>379.06&&t<384.41){
      for(const branchTime of [379.07,381.58]){
        const [ax,ay]=ternGrip(0,branchTime)
        field(16,2112,i=>{
          const u=t-branchTime-rand(0,.36)
          if(u<=0||u>1.87)return
          const x=ax+rand(-18,18)+u*rand(-28,57)
          const y=ay+u*(rand(-54,2)+77*u)
          oval('#f6cf97'+alphaHex(.92*step(1.85,.39,u)),x,y,rand(.82,2.81),rand(.43,.97),sin(11*u+i))
        })
      }
    }
    if(t>392.42&&t<395.93){
      const energy=peak(t,394.24,.52)
      atSurface(p.x-96,divingTern.y,192,346,126,x=>seaLine(divingTern,x),.44,.63,energy,()=>tern(p,true))
    }else tern(p,true)
    if(t>393.91&&t<397.23)ternSpray()
  }
}
