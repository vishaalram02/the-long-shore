// An open leaf has two differently lit sides and a raised vein. Twist
// travels from the stalk to the tip when a wake crosses the tree.
function leaf(x,y,s,a,light,deep,id=0,growth=1){
  if(growth<.01)return
  const phase=.17*id
  const w=.72+.47*habit(id*3)
  const l=88+38*habit(id*91+67)
  const wave=.12*sin(1.61*t+phase)-.04*sin(3.47*t-id*1.21)
  // The midrib rises from a tight sheath. Laminae unfold on either
  // side from the petiole toward the tip, one edge slightly behind.
  const extension=step(-.04,.81,growth)
  const leafFall=step(.11,.93,growth)
  const width=step(.06,.83,growth)
  place(x,y,s,a+wave*(.24+.25*width)-.72*(1-leafFall),()=>{
    const P=(u,k)=>{
      const curl=sin(PI*u)
      const twist=.23*sin(2.39*t+phase-5.21*u)
      const open=step(.16+.26*u+.043*k,.61+.34*u+.04*k,growth)
      const radius=27*w*positive(curl)**.85*(1+twist*k)*(.13*extension+.87*open)
      const fold=34*u*u*(1-open)
      const xx=extension*(l*u-fold)+k*.41*radius
      const yy=extension*(-46*u-(6+12.9*open)*curl+9*u*sin(u*4.3+phase)+5.49*twist*u-fold)
      return [xx,yy+radius*k-abs(k)*8.6*(1-open)*width*curl]
    }
    const rib=[],p=[],q=[]
    for(let i=0;i<=13;i++){
      const u=i/13
      p.push(...P(u,-1))
      q.push(...P(u,1))
      rib.unshift(...P(u,0))
    }
    const hi=mixInk(light,'#f4e56d',.08+.08*sin(t*.57+phase))
    const shade=mixInk(deep,'#172f38',.23)
    shape(across(0,l,shade,light,hi),p.concat(rib))
    shape(deep,q.concat(rib))
    line(light,1.48*extension,rib)
    line(hi+'93',.97*extension,p)
    if(width<.11)return
    const veins=new Path2D()
    for(let j=0;j<8;j++){
      const u=.06+j*.102
      for(let side of [-1,1]){
        veins.moveTo(...P(u,0))
        veins.quadraticCurveTo(...P(u+.087,.29*side),...P(min(.98,u+.193),.94*side))
      }
    }
    line('#fce27e55',.82*width,veins)
    const flecks=new Path2D()
    for(let j=0;j<13;j++){
      const [x,y]=P(.07+.81*habit(id+49*j),1.44*habit(j*74+id)-.72)
      const r=(.29+habit(j*52+id)*1.47)*width
      flecks.moveTo(x+r,y);flecks.ellipse(x,y,r,r*.57,-.64,0,TAU)
    }
    shape('#ffde864e',flecks)
    line(deep,2.61,[-1,0,...P(.19,.03)])
  })
}

// The flower axis tips toward the eye as the bud unfolds. Each tepal
// is a cupped surface in that rotating frame. Its edges roll out later
// than the midline. No interpolation of angles across an edge-on petal.
function tepal(id,j,opened,tipAngle,q,light,inner,spin=0){
  const key=174*id+14*j
  const age=habit(key+14)
  const height=95+21*age
  const a=j*TAU/9+.14*id+.044*cos(1.57*t+age*4.61)+.063*habit(key+8)
  const ca=cos(a),sa=sin(a)
  const b=tipAngle,low=cos(b),tilt=sin(b)
  const unfold=opened
  const side=step(.61,-.41,ca)
  const wide=(26+10*habit(key+31))*(.61+.47*opened)
  const flutter=.063*sin(2.19*t+age*7)+.054*sin(t*1.12+a*4)
  const full=id===1
  const n=full?21:11
  const radius=height*(.61+.39*opened)
  const point=(u,k)=>{
    const r=positive(sin(PI*(u**1.59)))**.56
    const w=wide*(.11*(1-u)+.91*r)*(1+.036*cos(21*u+age))
    const h=radius*u
    const twist=k*.053*sin(4.41*t+age*8-3*u)*u
    const opening=opened*(1-.098*k*k*(1-q))
    const d=h*(.26+.74*opening-.096*u**2+.11*flutter)+height*.073*sin(PI*u)
    const axial=h*(.98-.84*opening)+w*k*k*.44*(1-.59*opening)+
      u*u*11.1*opened*(flutter+.47*sin(4*u+age))+.086*u*h*side
    const centerX=sa*d
    const centerY=-ca*d*tilt-axial*low
    const roll=cos(spin)*k*w
    const x=centerX+ca*roll+sa*twist*w+sin(spin)*u*u*11
    const y=centerY+sa*tilt*roll-low*abs(k)*.087*w+u*height*twist*.28
    return [x,y]
  }
  const perimeter=[],interior=[],midline=[]
  for(let i=0;i<=n;i++){
    const u=i/n
    perimeter.push(...point(u,1))
    interior.unshift(...point(u,-1))
    midline.push(...point(u,0))
  }
  const end=point(1,0)
  const hue=mixInk(light,inner,.26*(1-unfold)+.069*(j%3)+.12*side+.082*sa)
  const root=mixInk(inner,'#af3d36',.21)
  const glint=mixInk(light,'#fffcd6',.52)
  const grad=stops(c.createLinearGradient(0,0,end[0],end[1]),[root,mixInk(hue,inner,.39),hue,hue,glint])
  const outlinePts=perimeter.concat(interior)
  if(full){
    const shadow=inner+alphaHex(.24*q)
    place(2.53,2.79,1,0,()=>shape(shadow,outlinePts))
  }
  const path=shape(grad,outlinePts)
  clip(path,()=>{
    shape(inner+'23',midline.concat(interior))
    const veins=new Path2D()
    for(let i=-3;i<=3;i++){
      const k=i*.27
      veins.moveTo(...point(.05,k*.24))
      veins.quadraticCurveTo(...point(.51,k*.86),...point(.958,k*.83))
      if(full)for(let b=0;b<4;b++){
        const u=.26+b*.13
        const dir=k>0?1:-1
        veins.moveTo(...point(u,k*.84))
        veins.quadraticCurveTo(...point(u+.11,k*.84+dir*.061),...point(u+.22,k*.89+dir*.14))
      }
    }
    line(inner+alphaHex(full?.44:.31),full?.46:.66,veins)
    if(full){
      const freckle=new Path2D()
      for(let i=0;i<28;i++){
        const f=habit(i*71+key)
        const [x,y]=point(.07+f*.63,habit(i*57+key+6)*1.73-.84)
        const r=.26+(1-f)*.72
        freckle.moveTo(x+r,y);freckle.arc(x,y,r,0,TAU)
      }
      shape(root+'67',freckle)
    }
    line('#fff9d997',3.17,perimeter)
    line(inner+'34',2.39,interior)
  })
  line('#fff7d8ba',1.04,path)
}
function fertileDisk(id,q,die,mid,forager){
  const key=id*116
  const center=mixInk('#c2402c','#302135',die)
  const accent=mixInk(mid,'#422736',die)
  const rim=mixInk('#fff2a1','#602e31',die)
  const small=id!==1
  const n=small?37:103
  const size=q*(1-.42*step(359.1,364.3))
  if(size<.003)return
  place(0,-5,size,0,()=>{
    glow(4.3,6.8,41,29,center,.52)
    oval(center,0,0,21,18)
    const stems=new Path2D(),gold=new Path2D(),tips=new Path2D()
    const dark=new Path2D()
    for(let j=n-1;j>=0;j--){
      const angle=2.39996*j+id
      const r=sqrt(j/n)
      const dx=cos(angle),dy=sin(angle)
      const xx=r*dx*30,yy=r*dy*22
      const stretch=1.3+.11*habit(key+j*61)
      const dist=forager?hypot(xx-forager.x,yy-forager.y):91
      const press=forager?forager.touch*step(31,4,dist):0
      const vx=press?press*(xx-forager.x)*.49:0
      const vy=press?press*((yy-forager.y)*.39+5.61):0
      const tilt=1.62*sin(t*2.63+angle)+.67*cos(t*4.51+j*.21)
      const x=xx+vx+.67*tilt
      const y=yy+vy-1.37-.61*tilt
      const z=(small?2.86:1.61)+habit(j+key*31)*1.26
      stems.moveTo(xx*.45,yy*.41)
      stems.quadraticCurveTo(xx*.78+.41*vx,yy*.64+vy+.71,x,y)
      const path=j%3?gold:dark
      path.moveTo(x+z,y);path.ellipse(x,y,z*.86,z*stretch,angle-.57,0,TAU)
      tips.moveTo(x+.6*z,y-z*.58);tips.ellipse(x,y-.56*z,z*.61,z*.39,angle,0,TAU)
    }
    line(accent,small?1.34:1.13,stems)
    shape(mixInk('#e67628','#221731',die),dark)
    shape(accent,gold)
    shape(rim,tips)
    oval(mixInk('#ffa742','#341b27',die),-.4,-3,9,9)
    oval(mixInk('#ffe49b','#443043',die),-.41,-5.41,7.33,6.73)
    if(!small)for(let i=0;i<21;i++){
      const a=2.39*i
      oval(i%3?accent:center,cos(a)*sqrt(i)*1.61,sin(a)*sqrt(i)*1.41-4,.93,.69,a)
    }
  })
}

// The fall of each leaf is evaluated from a fixed attachment at the
// instant of separation. Push from the gust decays faster than lift.
// The slower turn of the whole leaf and the flutter are independent.
const arrival=(x,y)=>355.47+abs(x+5480-5701)/448+y*.00172
function budWind(x,y,sec){
  const world=x+5480
  return 1.53*(airAt(world,y,0,sec)-.2+.059*sin(sec*1.56-world*.023-y*.005)+.031*cos(sec*2.84+world*.019))
}
function boughPoint(x,y,sec=t){
  const touch= during(334.88,335.63,342.44,343.14,sec)
  const perch=during(378.67,379.19,381.44,381.94,sec)
  const load=peak(x,697,146)*peak(y,267,107)
  const sag=load*(3.7*touch+1.47*peak(sec,335.71,.19)-1.21*peak(sec,343.16,.16))
  const bounce=peak(x,767,187)*peak(y,310,152)*
    (6.4*perch+3.27*peak(sec,379.27,.13)-3.19*peak(sec,381.9,.15)+1.6*peak(sec,382.16,.14))
  const v=budWind(x,y,sec)
  const dt=sec-arrival(x,y)
  const rebound=dt>0?sin(dt*6.73)*step(.16,.79,dt)*exp(-dt*1.57):0
  const lean=(632-y)*(.026*v+.015*airAt(x+5480,y,.21,sec)+.0067*cos(sec*.86-y*.0051)-.09*rebound)
  return [x+lean+.27*(sag+bounce),y+3.4*v+sag+bounce-.18*lean,.038*sin(sec*1.42+x)+.083*v-.102*rebound-.022*sag]
}
function bloomWind(x,y){
  return boughPoint(x,y)[0]-x
}
// Retain both position and velocity at the break. A shock front
// reaches the outboard stems first. The early petals catch the full
// gust, while late ones leave a twig already springing back.
const blownPetals=[],blownLeaves=[]
function windfall(seed,release,source,petal=false){
  const sample=source(release)
  const prior=source(release-.003),next=source(release+.003)
  const [x,y,tilt]=sample
  const vx=(next[0]-prior[0])/.006,vy=(next[1]-prior[1])/.006
  const turn=(next[2]-prior[2])/.006
  const key=seed*17+145
  const push=habit(key+2)
  const wind=peak(release,arrival(x,y)+.19,.73)
  const impulse=(petal?517:401)*(.39+.89*push)*(.14+.86*wind)
  const lag=.26+.22*habit(key+1)
  const speed=28+54*habit(key+91)
  const lift=(petal?139:201)*(.63+.78*habit(key+3))*wind
  const sink=(petal?102:127)+habit(key+4)*68
  const tumble=(seed%2?-1:1)*(1.64+3.29*habit(key))*(.54+.46*wind)
  const spin=2.37+habit(key+71)*2.41
  return {x,y,tilt,vx,vy,turn,impulse,speed,lift,sink,tumble,spin,lag,seed,release}
}
function looseLeaf(piece,dt){
  const {x,y,tilt,vx,vy,turn,impulse,speed,lift,sink,tumble,spin,lag,seed}=piece
  // Integrated drag leaves the first derivative unchanged. The gust
  // runs out of strength and the piece rocks as it settles broadside.
  const memory=lag*(1-exp(-dt/lag))
  const q=dt/(lag*1.43)
  const caught=1-(1+q)*exp(-q)
  const sway=sin(spin*dt+seed)
  const xx=x+vx*memory+speed*(dt-memory)+caught*(impulse+32*sway)
  const yy=y+vy*memory+sink*(dt-memory)+caught*(18*cos(1.31*spin*dt+seed)-lift)
  const angle=tilt+turn*memory+caught*(tumble+.57*sway)
  const fold=caught*(.81*tumble+1.22*sin(1.32*spin*dt-seed))
  return [xx,yy,angle,fold]
}
const beetleFlight=[[312,-775,629,3.14,.27],[317,-119,553,2.97,.41],[321,264,521,2.82,.53],
  [324,347,353,1.91,.81],[326,296,266,.32,.82],[328,241,215,1.67,.85],[331,461,185,3.14,.97],
  [333,552,247,3.72,1.08],[334.5,585,253,3.29,1.13],[335.44,608,260,3.06,1.12],
  [336.35,625,256,3.22,1.07],[337.26,660,266,3.38,1.02],
  [337.97,677,268,3.06,1],[338.58,684,265,2.72,1],
  [339.32,696,255,3.04,1],[340.31,708,258,3.9,1],
  [341.05,713,267,4.82,1],[341.83,706,271,5.78,1],[342.41,697,258,6.88,1.02],
  [342.9,692,240,7.25,1.04],[344,648,166,7.61,.94],[345.45,706,87,8.99,.78],
  [347,842,34,8.62,.58],[351,929,-219,8.76,.37]]
function onTepal(sec){
  const [x,y,a,s]=travel(beetleFlight,sec)
  const grip=during(334.65,335.38,342.5,343.14,sec)
  const wag=.044*sin(8.42*sec)+.028*sin(sec*5.1)
  const walk=during(334.94,335.28,342.32,342.71,sec)
  const flutter=1-grip
  return [x+1.14*walk*cos(sec*13.15)+flutter*7*sin(sec*4.9),
    y+1.31*walk*sin(sec*12.55)+flutter*6*cos(sec*3.8),a+wag,s,grip]
}
function onFlower(sec=t,anchor=boughPoint(697,267,sec)){
  const [x,y,angle,s,touch]=onTepal(sec)
  const [cx,cy,rot]=anchor
  const follow=during(333.19,335.28,342.76,343.96,sec)
  const a=rot*follow,dx=x-697,dy=y-267
  return {x:x+(cx-697)*follow+dx*(cos(a)-1)-dy*sin(a),
    y:y+(cy-267)*follow+dy*(cos(a)-1)+dx*sin(a),
    a:angle+a,s,touch,fly:1-during(335.16,335.92,342.06,342.83,sec)}
}
// The alternating tripods have overlapping support. Stance positions
// are sampled in the moving flower's own frame so a foot can stay put.
function insectStep(index,side,sec){
  const offset=(index+(side<0?1:0))%2===0?0:.5
  const speed=2.86
  const steps=(sec-335)*speed+offset,n=floor(steps)
  const swing=step(.62,1,steps-n)
  function anchor(k){
    const [x,y,a,s]=onTepal(335+(k+.31-offset)/speed)
    const fx=[-21,0,21][index],fy=[14,20,14][index]*side
    return [x+s*(fx*cos(a)-fy*sin(a)),y+s*(fy*cos(a)+fx*sin(a))]
  }
  const [x,y,a,s]=onTepal(sec)
  const [px,py]=between(...anchor(n),...anchor(n+1),swing)
  return [((px-x)*cos(a)+(py-y)*sin(a))/s,((py-y)*cos(a)-(px-x)*sin(a))/s,sin(PI*swing)]
}
// A thin wing twists at the stroke reversal. Sample equal instants
// within one exposure, so the tip blurs on a fast pass and naturally
// sharpens at the ends without pulsing brighter on every wingbeat.
const flightShutter=[2,4,5,6,6,6,5,4,2]
function veinedWing(phase,side,fly,hero){
  const q=step(.05,.86,fly)
  const width=side*(.72+.28*cos(phase-.21))*(.48+.52*q)
  const angle=side*fly*(1.19+.61*sin(phase))
  const root=-7,offset=4*side
  const bend=-cos(phase)*fly*9.14
  const reach=.38+.62*q
  c.save()
  c.translate(root,offset)
  c.rotate(angle)
  c.scale(reach,width)
  c.beginPath()
  c.moveTo(0,0)
  c.bezierCurveTo(14,-6,33,-12+.41*bend,55,-5+bend)
  c.bezierCurveTo(61,bend,49,12+.86*bend,36,12+.63*bend)
  c.quadraticCurveTo(18,10,0,0)
  c.fill()
  c.stroke()
  if(hero){
    const veins=new Path2D()
    veins.moveTo(1,0)
    veins.quadraticCurveTo(31,-3+.32*bend,52,-4+bend)
    veins.moveTo(9,-.5)
    veins.quadraticCurveTo(29,12+.36*bend,45,6+.85*bend)
    veins.moveTo(21,-2+.21*bend)
    veins.lineTo(35,3+.55*bend)
    veins.lineTo(52,.95*bend)
    veins.moveTo(34,3+.55*bend)
    veins.lineTo(39,8+.63*bend)
    line('#407576a3',.67,veins)
  }
  c.restore()
}
function beetleWing(phase,side,fly,hero){
  if(fly<.009)return
  const a=c.globalAlpha
  c.lineWidth=1.18
  c.fillStyle='#e7fbee'
  c.strokeStyle='#fff9d6'
  const opacity=.48*step(.02,.57,fly)
  const exposure=hero?.187+.021*cos(t*3.1):.35
  for(let j=hero?-4:-1;j<=(hero?4:1);j++){
    const weight=hero?flightShutter[4+j]/40:j===0?.5:.25
    c.globalAlpha=a*(1-(1-opacity)**weight)
    veinedWing(phase+exposure*j,side,fly,hero&&!j)
  }
  c.globalAlpha=a
}
function beetleAngle(side,fly,sec,id=0){
  const beat=sin(sec*47.16+1.77*sin(sec*3.1)+id*.19)
  return side*(step(.015,.64,fly)*(.86+.082*beat)+.017*cos(2.42*sec+id))
}
// A few grains remain on the wing cases as the insect leaves.
// Others come loose in the first few strokes, still moving with it.
const pollenDust=[]
function pollenOn(side){
  return pollenDust[side>0?1:0]??=Array.from({length:12},(_,i)=>{
  const seed=231*i+side
  const x=2+19*habit(seed),y=10*habit(i*69)+.84
  const r=.26+habit(11*i)*.59
  const ink=i%2?'#eb9e28':'#ffce52'
  const time=i%4===1?Infinity:342.32+1.57*habit(seed+146)
  const picked=337.16+.14*i+2.19*habit(seed+95)
  return {x,y,r,ink,side,time,picked,life:.89+1.48*habit(seed+73)}
  })
}
function grainPosition(dust,sec){
  const {x,y,s,a,fly}=onFlower(sec)
  const turn=beetleAngle(dust.side,fly,sec)
  const u=-8+dust.x*cos(turn)-dust.side*dust.y*sin(turn)
  const v=dust.x*sin(turn)+dust.side*dust.y*cos(turn)
  return [x+s*(cos(a)*u-sin(a)*v),y+s*(sin(a)*u+cos(a)*v)]
}
function shakenPollen(){
  if(t<342.32||t>346.4)return
  for(const side of [-1,1])for(const dust of pollenOn(side)){
    const {time,life,r,ink}=dust
    const dt=t-time
    if(dt<0||dt>=life)continue
    if(!dust.start){
      const [x,y]=grainPosition(dust,time)
      const [px,py]=grainPosition(dust,time-.003)
      dust.start={x,y,vx:(x-px)/.003,vy:(y-py)/.003}
    }
    const {x,y,vx,vy}=dust.start
    const coast=.11*(1-exp(-dt/.11))
    const flutter=dt-coast
    const xx=x+vx*coast+flutter*(24+13*sin(dt*3+time*73))
    const yy=y+vy*coast+flutter*(41+21*r+6*cos(dt*3.1+time*71))
    oval(ink+alphaHex(step(life,.27*life,dt)),xx,yy,r*(1+.48*step(0,.15,dt)))
  }
}
function beetle(x,y,s,a,fly=1,touch=0,id=0){
  const hero=id===0
  const harvest=hero?step(337.35,341.8):0
  const obsidian='#161b29',joint='#252232',lit='#aae4b6'
  const phase=t*47.16+1.77*sin(t*3.1)+id*.19
  const turn=cos(2.42*t+id)
  place(x,y,s,a,()=>{
    for(const side of [-1,1]){
      for(let j=0;j<3;j++){
        const [fx,fy,rise]=hero&&touch>0?insectStep(j,side,t):[0,0,0]
        const reach=5.3*(j-1)+5.36*j
        const xx=lerp(reach+9*j-4+sin(14*t+j*3)*1.92,fx,touch)
        const yy=lerp((11.7-1.84*j)*side,fy,touch)
        const kx=lerp(-11+9*j,xx,.56)+side*rise*touch
        const ky=side*(13+rise*touch*2.92-(j===2?5:0))
        const leg=[-10+8*j,2*side,kx,ky,xx-2,yy-1*side,xx+1.28*j-1,yy]
        line(joint,2.05,leg)
        if(hero){
          line('#65836e',.66,[kx-.57,ky,xx-2.57,yy-side])
          oval(obsidian,kx,ky,1.67,1.38)
          line(obsidian,.61,[xx,yy,xx+1.93,yy+side])
          if(harvest)fade(harvest,()=>oval('#ffb230',xx-2.8,yy-side,1.54,1.33))
        }
      }
    }
    oval(obsidian,3,0,16.88,10.34)
    for(let j=0;j<7;j++)line('#846439',.64,[j*3-4,-8,j*3-3,0,j*3-4,8])
    for(const side of [-1,1]){
      beetleWing(phase,side,fly,hero)
      place(-8,0,1,beetleAngle(side,fly,t,id),()=>{
        const hi=side>0?'#659a6c':'#479684'
        const armor=shape(wash(0,12,'#122c39',hi,'#247564','#123c43'),
          'M0 0 L1 9 Q6 13 15 11.6 C26 10.6 31 5 26 .39 Q23 -.31 0 0')
        clip(armor,()=>{
          for(let j=1;j<=6;j++){
            const h=1.92*j
            line('#082d3c73',.53,[0,h-1,10,h,17,h-.47,28,h-2.11])
          }
          oval('#9bebbe7d',10+3.27*turn,7.32,8,1.83,-.14)
          oval('#faf38c',5,6.3,1.15,.71)
          line(lit,.92,'M2 9 Q14 13 26 6')
          if(hero)for(const grain of pollenOn(side)){
            const {x,y,r,ink,picked,time}=grain
            if(t<=picked||t>=time)continue
            oval(ink+alphaHex(step(picked,picked+.19)),x,y,r)
          }
        })
        line(obsidian,1.03,armor)
      },side)
    }
    oval(wash(-9,10,'#345345','#1a1f30','#0d232d'),-10,0,6.3,10)
    line('#678d70',1,'M-13 -8 Q-18 0 -13 8')
    const probe=.26*sin(t*5.17+id)*touch+.071*turn
    place(-17,0,1,probe,()=>{
      oval('#14212b',0,0,6.3,7.53)
      for(let k of [-1,1]){
        const f=sin(t*(6.2+k*.67)+id)
        const tipX=-13-1.8*f,tipY=k*(13.65+4.07*f)
        line(obsidian,.86,[-2,k*4,-11,k*6,tipX,tipY])
        oval('#263643',tipX,tipY,1.82,1.13,-k*1.12)
        oval('#060f1c',-.46,5.66*k,3.37,2.52)
        oval('#fffbdc',-1.3,6.13*k,.84,.66)
        line('#401c2a',1.27,[-3,3.75*k,-7,2.91*k,-8,.98*k+1.1*cos(15.1*t)])
      }
    })
  })
}


// The anthers are pushed aside by the beetle. Grains that stick to
// its shell travel with it until the first few wing beats shake them off.
function flower(bx,by,s,a,birth,id,light,inner,mid,bug,anchor){
  const K=step(birth-2,birth+1.5)
  if(K<.003)return
  const q=step(birth,birth+6.46),die=step(356.86,360.77)
  const [x,y,rot]=anchor??boughPoint(bx,by)
  if(t<strikeTime&&!inLens(x+5480,y,142*s))return
  const theta=rot+a
  const size=s*K
  const release=360.1+4.2*habit(id*97+375)
  const loose=max(0,playhead-release)
  const close=step(358.74,release)
  const [px,py,spin]=loose?boughPoint(bx,by,release):[x,y,rot]
  const weight=loose*(1-exp(-loose*4))
  const ox=px+weight*(63+88*habit(id*31))
  const oy=py+loose*(loose*278-32)
  const tipAngle=spin+a+weight*(2.4+2.1*habit(id*63))
  const floorY=max(py+64,566+23*habit(id*33))
  const visible=step(floorY,floorY-46,oy)
  const hue=mixInk(light,'#983843',die*.34)
  const low=mixInk(inner,'#6d2e33',die*.61)
  const tip=lerp(.29,1.168,q)+.057*sin(.92*t+id)
  const probe=id===1&&bug&&bug.touch>0?{
    x:((bug.x-x)*cos(theta)+(bug.y-y)*sin(theta))/size,
    y:((bug.y-y)*cos(theta)-(bug.x-x)*sin(theta))/size+5,touch:bug.touch}:null
  const center=()=>fertileDisk(id,(.26+.74*q),die,mid,probe)
  if(visible)fade(visible,()=>place(ox,oy,size,tipAngle,()=>{
    for(let i=-1;i<=1;i++)place(0,0,.49*(1-.46*close),i*(.36+1.76*q)+rot*.38,()=>{
      shape(mixInk('#607d35',bay.shadow,die),'M0 4 Q-28 -35 1 -74 Q29 -41 0 4')
      line(mixInk('#c9cb6b','#533042',die),1.69,[0,2,1,-71])
    })
  }))
  for(let pass=0;pass<2;pass++){
    if(pass===1&&q<.82)fade(step(.82,.38,q),()=>place(x,y,size,theta,center))
    for(let j=0;j<9;j++){
      const hemi=cos(j*TAU/9+.14*id)
      if(pass!==(hemi<0?1:0))continue
      const n=id*41+j
      const u=step(birth+.23*j,birth+4.16+.36*j)
      const release=arrival(bx,by)-.16+.98*habit(n*283+66)**1.41
      const dt=max(0,playhead-release)
      if(dt>6.35)continue
      const piece=dt&&(blownPetals[n]??=windfall(n,release,sec=>boughPoint(bx,by,sec),true))
      const [xx,yy,angle,spin]=dt?looseLeaf(piece,dt):[x,y,rot,0]
      if(!inLens(xx+5480,yy,142*s))continue
      const shade=dt?step(0,3.78,dt):0
      const under=mixInk(low,bay.shadow,.58*shade)
      const lit=mixInk(hue,bay.hill,.6*shade)
      const draw=()=>place(xx,yy,size,a+angle,()=>tepal(id,j,u,tip,q,lit,under,spin))
      if(dt)fade(step(6.34,4.83,dt),draw)
      else draw()
    }
  }
  if(q>.38&&visible)place(ox,oy,size,tipAngle,()=>fade(visible*step(.38,.82,q),center))
  if(loose>0&&loose<1.77)field(11,8312+id,j=>{
    const age=loose-rand(0,.53)
    if(age<0)return
    const u=px+age*rand(38,175)
    const v=py+age*(age*rand(117,248)+rand(-49,16))
    if(v<581)oval('#472430'+alphaHex(step(577,531,v)),u,v,rand(.7,2.3),1.05,age*5+j)
  })
}
