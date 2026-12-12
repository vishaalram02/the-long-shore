// Leg stroke has a long stance and a short return. The speed comes from
// the distance covered by the animal, so a pause also settles its feet.
function trilobite(x,y,s,angle,pace=16,hide=0,id=0){
  place(x,y,s,angle,()=>{
    const stride=17
    const ph=pace*t/(stride*s)+id
    const head=sin(t*1.82+id)+hide*3
    oval('#10243cc7',-5,11,74,13)
    oval('#061729aa',-22,10,49,7)
    for(let side of [1,-1]){
      const near=side<0
      for(let i=0;i<15;i++){
        const u=i/15
        const phase=loop(ph-i*.24+side*.25)
        const k=step(.63,1,phase)
        const lift=phase>.63?sin((phase-.63)/.37*PI)**2:0
        const a=-58+7.54*i
        const x1=a+5-u*7
        const dx=stride*(phase-.32-k)
        const x2=x1+dx+u*12
        const y2=11-5*side-6.7*lift-5*hide
        const foot=[a,-8,x1+dx*.65,1-3.7*lift,x2,y2,x2-4,y2+1]
        line(near?'#9b645c':'#483652',near?3.4:2.39,foot)
        if(near)line('#ffc883',1.21,foot.slice(2))
      }
    }
    const shell=shape(wash(-35,11,'#df915e','#945666','#4b3c55'),
      'M-71 4Q-62 -43 -32 -43Q34 -43 64 13L43 9Q26 15 -3 9L-37 14L-57 6Z')
    clip(shell,()=>{
      line('#ffbd7c9b',9,'M-75 -26Q-9 -46 59 4')
      for(let i=0;i<12;i++){
        let q=i*7-42
        const rib=[q-11,-38,q+3,-17,q+4,-7,q+17,12]
        line('#593452',3.41,rib)
        line('#ffc37a',1.21,[q-13,-38,q+1,-17,q+2,-7,q+14,12])
        oval('#ffb362',q+5,-5.91+.15*i,1.54)
      }
    })
    shape(wash(-45,-5,'#ffce83','#d88a50','#9a4a46'),
      'M-8 9Q-38 -19 -80 5Q-81 -38 -37 -45L-5 -8L-23 -14Z')
    line('#ffe59e',1.5,'M-78 -6Q-76 -36 -39 -43L-17 -20')
    line('#a4564c',3.31,'M-64 -2Q-46 -17 -23 -14L-41 -40')
    oval('#a14f4b',-51,-29+head,10,11)
    oval('#12273c',-53,-28+head,6.8,8)
    oval('#ffe9af',-55,-31+head,2.81)
    for(let k of [1,-1]){
      const a=new Path2D()
      a.moveTo(-66,1)
      for(let j=1;j<=16;j++){
        const u=j/16
        a.lineTo(-66-(68-28*hide)*u+9*u*u*sin(t*2.48-3*u+k),-16*sin(PI*u)-11*hide*u+8*k*u+11*u*sin(3.61*t+2*k-4*u))
      }
      line('#592945',3,a)
      line(k===1?'#ffe59e':'#df9568',1.54,a)
    }
  })
}

// Motion down the segmented swimmer is a travelling wave. A line fitted
// through the previous headings prevents the tail from rotating around
// the head whenever the animal turns. Coordinates remain in body lengths
// until the last projection, also used by the bird and insect rigs.
const steering=[
 [146,-.12,-.18],[159.3,-.41,-.31],[163.62,-.74,-.54],
 [166.3,-.34,-.17],[168.35,-.19,-.31],[169.71,-.47,-.59],
 [171.9,-.63,-.12],[173.25,-.18,-.43],[174.31,.06,-.65],
 [176.54,.46,-.16],[178.89,.21,-.43],[181.18,.62,-.19],[185,.74,-.51],[190,.39,-.25]
]
function swimmingPose(sec){
  const [x,y,s]=swimmerAt(sec)
  const reach=peak(sec,168.49,.57)+.89*peak(sec,173.39,.68)
  const grab=peak(sec,169.17,.31)+peak(sec,174.14,.44)
  const braking=peak(sec,166.49,.91)+peak(sec,171.59,.87)+.57*peak(sec,174.19,.63)
  const dash=peak(sec,168.41,.78)+peak(sec,173.88,.87)+.51*peak(sec,179.51,.86)
  const beat=3.69*sec+.37*sin(sec*1.17)+1.97*step(167.21,169.12,sec)+
    2.12*step(172.26,174.03,sec)+1.21*step(178.52,180.61,sec)
  return {x,y:y+5.91*sin(sec*1.47)+3.67*sin(sec*.75)-1.73*sin(beat-1.5),s,reach,grab,braking,dash,beat}
}
function swimRig(p,sec=t){
  const {beat,reach,grab,braking,dash,x,y,s}=p
  let ox=0,oy=0
  const segments=[]
  const last=16
  for(let j=0;j<=last;j++){
    const u=j/last
    const delay=u*(1.92+.34*braking-.32*dash)
    const [xa,ya]=swimmerAt(sec-delay-.47),[xb,yb]=swimmerAt(sec-delay+.47)
    const [bearing,tilt]=travel(steering,sec-delay)
    const bend=beat-6.46*u
    const pitch=atan2(ya-yb,xb-xa)*.72+.083+.046*sin(bend)-.16*reach*(1-u)+
      .12*grab*(1-u)+.081*u*sin(1.81*sec-u*5.6)
    const yaw=bearing+.11*sin(.91*sec-3*u)+.21*sin(bend*.74)*u
    const roll=tilt+.13*cos(sec*1.29-u*3.63)+.093*sin(bend)
    const frame=birds.axes(yaw,pitch,roll)
    const tr=projectFrame(frame)
    const [dx,dy]=tr(-18.19,0,0)
    if(j>0){
      const prev=segments[j-1]
      ox+=.5*(prev.dx+dx)
      oy+=.5*(prev.dy+dy)
    }
    const cx=ox,cy=oy
    const pt=(a,b,z)=>{
      const [px,py]=tr(a,b,z)
      return [cx+px,cy+py]
    }
    const height=34*(1-.76*u)+4*cos(u*PI*.61)+3.91*sin(u*PI)
    const beam=1.23*height
    const light=rayLight(x+cx*s,y+(cy-height)*s,sec)
    segments.push({cx,cy,dx,dy,frame,pt,height,beam,light,pitch,yaw,roll,u})
  }
  return segments
}
function swimFlap(seg,j,side,p){
  const {pt,u,beam,light}=seg
  const {beat,braking,dash}=p
  const near=side<0
  const phase=beat-TAU*1.12*u+.085*side
  const push=sin(phase+.14*sin(phase))
  const span=(.74+.37*sin(PI*(u+.02)))*(1-.54*u)*(j===0?.73:1)
  const length=(87+11*braking)*span
  const sweep=(56+11*cos(phase)+13*dash)*span
  const load=(.47+.16*dash-.17*braking)
  // Deflection lags farther behind the stroke in the distal half. A
  // narrower trailing edge folds around the blade behind it.
  const lobe=(v,chord)=>{
    const lag=phase-.94*v-.31*chord
    const angle=-.18+load*(.41*push+.59*sin(lag))
    const rake=v*sweep*(.46+.89*v)
    const tail=(43-12*u)*(1+.32*sin(PI*v))*(1-v**3.2)
    const z=side*(beam*(.62+.22*step(0,.23,v))+v*length*cos(angle))
    const b=-seg.height*.23+length*v*sin(angle)-chord*tail*(.12+.21*cos(lag))
    return pt(11-rake-chord*tail,b,z)
  }
  const ink=near?mixInk('#a53b32','#ffba5b',.41+.21*push+.27*light):mixInk('#553349','#c14d39',.43+.32*light)
  const edge=near?'#ffe79f':'#f6a056'
  const points=[],back=[]
  for(let k=0;k<=9;k++){
    const v=k/9
    points.push(...lobe(v,0))
    back.unshift(...lobe(v,1))
  }
  const contour=points.concat(back)
  shape(ink,contour)
  line(near?'#742539b4':'#523348b3',1.62,back)
  line(edge+alphaHex(.41+.29*light),1.36,points)
  if(!near)return
  shape('#76233b59',[...lobe(0,0),...lobe(.36,0),...lobe(.83,.28),...lobe(.41,.79),...lobe(.19,1),...lobe(0,1)])
  const fringe=new Path2D()
  for(let i=0;i<7;i++){
    const f=(i+.9)/9
    fringe.moveTo(...lobe(.17+f*.17,f))
    fringe.quadraticCurveTo(...lobe(.51,f*.63),...lobe(.82+.078*cos(f*14),f))
  }
  line('#ffd58d7b',.85,fringe)
  // A dark spot flashes as the blade turns broadside to the eye.
  const [gx,gy]=lobe(.69,.47)
  oval('#a434375c',gx,gy,3.41*span,1.83*span,-.41)
}
function tailFan(seg,p,side){
  const {pt,light}=seg
  const {beat,braking,dash}=p
  const pitch=.31*sin(beat-7.42)+.23*braking
  for(let j=2;j>=0;j--){
    const sweep=.46+braking*.48-.12*dash
    const angle=pitch+.55-j*.22+side*.027
    const len=90-18*j
    const tip=pt(-len*cos(angle),len*sin(angle),side*len*sweep*(.69+j*.41))
    const base=pt(14-3*j,4-j*3,side*3)
    const outer=pt(-39+5*j,len*.56*sin(angle)+12,side*len*sweep*(.76+j*.24))
    const inner=pt(-47+4*j,len*.49*sin(angle)-11,side*len*sweep*(.07+j*.22))
    drawRounded(side>0?'#943847':mixInk('#b64337','#ff9952',light*.78+.12*j),[base,base,outer,tip,tip,inner])
    const edge=new Path2D()
    edge.moveTo(...base)
    edge.quadraticCurveTo(...outer,...tip)
    line('#ffce7dba',1.75,edge)
    line('#ffbb7966',.96,[...base,...tip])
  }
}
function swimPlate(seg,i){
  const {pt,cx,cy,height:h,beam:b,light}=seg
  const cap=mixInk('#e7733c','#ffda85',.21+.63*light)
  const mid=mixInk('#b43b31','#ff8c38',.46+.51*light)
  const w=clamp(1.03-i*.019,.65,1)
  const arc=(a,z,k=1)=>pt(a,h*k*cos(z),-b*k*sin(z))
  const rim=[],rear=[],front=[]
  // Wrap both shell margins around the same rolling cross-section.
  for(let k=0;k<=14;k++){
    const z=-.91+3.21*k/14
    const a=5.39*sin(z)-3.6*cos(z)
    rim.push(...arc(a-11,z,1.06))
    rear.push(...arc(a-6.2,z,1))
    front.unshift(...arc(a+18.5,z,.97))
  }
  const skin=shape(wash(cy-h,cy+h,cap,mid,'#8a2936'),rim.concat(front))
  clip(skin,()=>{
    line('#71253b',6.91*w,rim)
    line('#ffbd63',2.04*w,rear)
    const shadow=[]
    for(let j=0;j<11;j++)shadow.push(...arc(-15+4*j,1.51+.31*j/10))
    line('#85263981',h*.22,shadow)
    line('#ffefb6b9',h*.083,[...arc(-9,.15),...arc(1,.21),...arc(12,.14)])
    const [x,y]=arc(1,.96)
    oval('#923039b5',x,y,h*.139,h*.098,-.46)
    oval('#ffdb96',x+1.6,y-.4,h*.056)
    for(let j=0;j<5;j++){
      const a=-11+3.6*j
      line('#782d419c',1.07,[...arc(a,1.33),...arc(a+3,1.94)])
    }
  })
}

function graspingArm(seg,p,side){
  const {pt,light}=seg
  const {reach,grab}=p
  const near=side<0
  const straight=reach*(near?1:.88)
  let a=51,b=-12,z=side*24
  for(let i=0;i<14;i++){
    const u=i/13
    const bend=.22+.064*side+.13*grab-.15*straight+sin(t*2.61-3*u+side)*.077+
      i*(.155-.124*straight+.094*grab)+.24*u**3
    const len=16.41-.53*i
    const width=20.1-1.28*i
    const start=pt(a,b,z)
    a+=len*cos(bend);b-=len*sin(bend);z+=side*(2.9+2.13*straight-4*grab-3*u)
    const end=pt(a,b,z)
    const col=near?mixInk('#db4c2c','#ffae56',.46+.34*light-.27*u):'#ae4a39'
    const cream=near?'#ffe399':'#f9a455'
    if(i>0){
      // The two endites at each joint are offset in depth. The teeth
      // sweep toward the mouth when the distal joints rotate inward.
      const size=(12+23*sin(.17+u*PI)**2)*(1-u*.61)
      for(let k of [1,-1]){
        const d=z+k*width*.31
        const spike=(l,f)=>pt(a-sin(bend+.21)*size*l+cos(bend)*f,b-cos(bend+.21)*size*l-sin(bend)*f,d+.13*k*size*l)
        const tip=spike(1,0)
        shape(k===1?'#91323d':col,[...spike(.01,-6),...tip,...spike(0,1)])
        if(k<0&&near){
          line(cream,1.16,[...spike(.31,0),...tip])
          shape(cream,[...spike(.43,-1),...spike(.87,-4),...spike(.66,1),...spike(.85,3),...spike(.48,0)])
        }
      }
    }
    line('#65273a',width+1.41,[...start,...end])
    line(col,width-1,[...start,...end])
    const [x0,y0]=start,[x1,y1]=end
    const angle=atan2(y1-y0,x1-x0)
    const nx=sin(angle)*width,ny=-cos(angle)*width
    line(cream,1.19,[x0+.22*nx,y0+.22*ny,x1+.32*nx,y1+.32*ny])
    line('#863342',1.7,[x1+.33*nx,y1+.33*ny,x1-.39*nx,y1-.39*ny])
  }
}
function swimEye(seg,p,side){
  const {pt,light}=seg
  const {reach,grab,beat}=p
  const near=side<0
  const base=pt(25,11,19*side)
  const mid=pt(35,30,34*side)
  const lift=.83*sin(beat*.57+side*.66)+3.7*reach-3*grab
  const [x,y]=pt(43+6*reach,49+lift,side*(49-7*grab))
  line('#912639',16,[...base,...mid,x,y])
  line(near?'#ec6731':'#b64a36',13,[...base,...mid,x,y-2])
  line('#ffb558',2,[...mid,x,y-4])
  const glint=2*reach-2*grab
  place(x,y,near?1:.91,-.29,()=>{
    oval(near?'#ffaf56':'#c16442',0,2,20.69,16.32)
    oval('#251c32',0,0,18.74,15.73)
    oval('#132136',1,-2,17.63,13)
    oval('#2a3646',-1,-5,14,9)
    oval('#0c192c',4+glint,-1,10,10)
    for(let j=0;j<4;j++)for(let k=0;k<5;k++){
      const a=-13+4.71*k+(j%2)*2.14
      const b=8-4.51*j
      if(a*a+b*b<189)oval('#7389845f',a,b,1.49,1.41)
    }
    oval('#e2f4d7',6.3+glint,-7.34,4.5+light,3.8)
    oval('#fffeda',12.4+glint,-3.39,1.66)
    ring('#838882d9',1.1,-.6,-1.3,16.4,13,.88,2.83)
  })
}
function anomalocaris(p,spine){
  const head=spine[0],tail=spine[16]
  const {pt,light}=head
  tailFan(tail,p,1)
  for(let i=15;i>=0;i--)swimFlap(spine[i],i,1,p)
  tailFan(tail,p,-1)
  // The underside stays continuous through a steep bank when the
  // curved shell plates turn nearly edge-on.
  const back=[],belly=[]
  for(let i=0;i<=16;i++){
    const {cx,cy,pt,height:h,beam:b,pitch}=spine[i]
    const r=h*1.04
    back.push(cx-r*.76*sin(pitch),cy-r*.76*cos(pitch))
    belly.unshift(cx+r*sin(pitch),cy+r*cos(pitch))
  }
  shape('#9c3a36',back.concat(belly))
  for(let i=16;i>=0;i--)swimPlate(spine[i],i)
  swimEye(head,p,1)
  graspingArm(head,p,1)
  const P=(a,b,d=0)=>pt(a,b,d)
  const [mx,my]=pt(36,-31,0)
  oval('#702438',mx,my,26,12,-head.pitch)
  for(let k=0;k<15;k++){
    const a=TAU*k/15
    line('#ffbc69',2.31,[...P(36+21*cos(a),-35,16*sin(a)),...P(36+12*cos(a),-32-2*p.grab,11*sin(a))])
  }
  const pad=[P(-27,1,-33),P(-31,33),P(16,48),P(63,38),P(92,11),P(85,-14),P(44,-29),P(0,-47),P(-34,-25)]
  const cap=mixInk('#fb8e40','#ffe697',.39+.46*light)
  drawRounded(wash(-43,44,cap,'#fa712c','#a02f30','#69293b'),pad)
  const rim=new Path2D()
  rim.moveTo(...P(-19,35));rim.bezierCurveTo(...P(4,48),...P(61,53),...P(79,20))
  line('#ffdb84',3.83,rim)
  line('#fff0af',1.38,rim)
  const cheek=[P(-28,15,-32),P(11,32,-39),P(60,17,-36),P(82,-1,-23),P(35,-21,-35),P(-31,-8,-27)]
  drawRounded('#d3412d5b',cheek)
  for(let j=0;j<9;j++){
    const a=j*.48
    const [x,y]=P(6+21*cos(a),8+16*sin(a),-35)
    const r=1.66+1.01*sin(a+.41)
    oval('#982d36b9',x,y,r,r*.75)
    oval('#ffcc75',x+.17,y-r*.49,.54*r,.32*r)
  }
  for(let i=15;i>=0;i--)swimFlap(spine[i],i,-1,p)
  graspingArm(head,p,-1)
  swimEye(head,p,-1)
}
