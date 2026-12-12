// A small bird seen across water only needs two or three brush shapes.
// Resolve the elbow and primaries separately. They trail the humerus into
// each downstroke and draw in on the return. On a glide the wrist extends.
function flockWing(side,beat,effort,spread,bank,angle,tint,tip){
  const sweep=sin(beat-.26)
  const beatUp=cos(beat)
  const fold=effort*.44*positive(sweep)
  const span=(1-fold)*spread
  const moved=span*angle*side
  const lift=(.11+bank*side+effort*beatUp)*spread
  const bend=(.32+.71*effort*cos(beat-.57)+bank*side)*spread
  const primary=spread*(.1+effort*cos(beat-1.12)+bank*side)
  const x1=4+10*moved,y1=-3-9*lift
  const x2=4+22*moved-5*fold,y2=y1-12*bend
  const x3=-7+39*moved-8*fold,y3=y2-16*primary+4*fold
  const w=4.86*(1-.37*abs(lift))
  const x4=x2-5.2,y4=y2+w*.87
  const path=new Path2D()
  path.moveTo(5,-2)
  path.quadraticCurveTo(x1+4,y1,x2,y2)
  path.quadraticCurveTo(x2*.44+x3*.56+2,y2*.55+y3*.45,x3,y3)
  path.lineTo(x4,y4)
  path.quadraticCurveTo(x1-6,y1+w,-6,2)
  path.closePath()
  shape(tint,path)
  if(tip)shape(tip,[x3,y3,x2*.67+x3*.33+1.18,y2*.69+y3*.31,x4*.61+x3*.39,y4*.61+y3*.39])
}
function gull(x,y,s,ink,seed=0,migrating=false){
  const beat=t*(migrating?12.31:15.77)+seed*7.1+1.17*sin(1.29*t+seed)
  const push=step(-.73,.42,cos(1.39*t+seed*.53))
  const effort=.051+.59*push
  const bank=.11+.16*sin(.77*t+seed)
  const angle=(migrating?.64:.72)+.18*sin(.83*t+seed*.43)
  place(x,y+s*effort*2.19*cos(beat-.3),s,-.091+.081*sin(.76*t+seed*.37),()=>{
    flockWing(-1,beat,effort,1,bank,angle,ink)
    shape(ink,[-14,-2,-8,-1,-1,-3.8,5,-1.72,13,-3.1,migrating?21:16,-2.2,9,.2,4,2.4,-4,2.1,-13,1])
    flockWing(1,beat,effort,1,bank,angle,ink)
  })
}

// Three rafts settle on newly opened water. Each startle response is
// timed against the approaching bow. A few outliers lift a beat later.
const riverFlock=[]
function roosts(){
  if(riverFlock.length)return riverFlock
  for(const [group,[cx,cy,n]] of [[-164,439,5],[69,473,7],[294,483,7],[503,497,6]].entries()){
    field(n,11641+group*341,i=>{
      const id=riverFlock.length
      const target=cx+39*(i-.5*(n-1))+rand(-13,15)
      const y=cy+(rand(-11,11)+(i%2===0?-8:8))*(group===1?.68:1)
      const depth=step(429,535,y)
      const size=rand(.235,.32)+depth*.136
      const boat=group?1:0
      const [at,origin,vesselSpeed,,scale]=crossings[boat]
      const bow=scale*(soloCrossing(boat)?129:175)
      const clearance=rand(51,95)+3*group
      const pass=at+(target-origin-bow-clearance)/vesselSpeed
      const lift=pass-canoeMotion(vesselSpeed,boat,pass)/vesselSpeed
      const land=461.3+group*2.76+rand(-1.91,2.72)
      const drift=rand(3.1,8.7)
      const v=rand(92,157)
      riverFlock.push({id,group,target,y,size,land,lift,drift,v,seed:rand(0,TAU)})
    })
  }
  return riverFlock
}
// Integral of a smooth ramp in speed, continuous into both cruises.
function coasting(time,interval){
  if(time<=0)return 0
  if(time>=interval)return time-interval*.5
  const r=time/interval
  return time*r*r*(1-.5*r)
}
function raftPose(d,sec){
  const {id,target,y,size,land,lift,drift,v,seed}=d
  const arrive=land-sec,leave=sec-lift
  const x=target+leave*drift-v*coasting(arrive,1.08)*.79+v*coasting(leave+.19,.87)
    +2.74*(sin(sec*.79+seed)-sin(lift*.79+seed))
  const beat=sec*(16.83+.73*cos(id))+seed+1.32*sin(1.67*sec+seed)
  const glide=sin(.81*sec+seed)
  const angle=.27+.2*sin(sec*.72+seed)
  const depth=y+.42*id*sin(.23*sec+.68*id)
  const open=step(-.51,.12,arrive)+step(-.41,.16,leave)
  const rest=1-open
  const push=step(.06,1,arrive)+step(.08,1.68,leave)
  const sprint=during(-.07,.19,1.17,2.11,leave)
  const flare=during(-.23,.11,.72,2.41,arrive)
  const power=(.19+.47*step(-.56,.49,glide))*push
  const effort=min(1,power+.75*flare+.93*sprint+.31*(open-push))
  const sea=depth+.72*swell(x+port,depth,sec)
  const high=coasting(arrive,.84)*(28.6+9.1*cos(seed))+coasting(leave-.17,.89)*(31.51+8.11*sin(seed))
  const climb=high+push*(11.29*sin(.92*sec+seed)+.61*id*glide)*step(6,77,high)
  const bob=2.17*size*effort*cos(beat-.36)*step(0,13,high)
  const pt=sea-3.11*size-climb+bob+size*(1.81*peak(arrive,-.09,.13)+1.93*peak(leave,-.1,.13))
  const pitch=.113*step(0,1.6,arrive)-.23*flare-.29*sprint-.19*step(.04,1.61,leave)+.063*sin(2.21*sec+seed)
  return {x,y:pt,angle,sea,high,open,effort,pitch,beat,rest}
}
function gullRipples(d,p){
  const {land,lift,id,size}=d
  const shimmer=bay.haze
  // Marks are left at the site of each footfall, not carried along by
  // a bird after takeoff. The last ring lingers when the bird climbs.
  for(let i=0;i<4;i++){
    const at=i===0?land:lift+.148*(i-1)
    const age=t-at
    if(age<0||age>1.79)continue
    const hit=raftPose(d,at)
    const k=step(0,.089,age)*step(1.79,.57,age)
    const w=(4+39*age)*size
    const x=hit.x+1.2*age
    ring(shimmer+alphaHex(.79*k),.84,x,hit.sea,w,w*.181,.23,2.92)
    ring('#f9efdb'+alphaHex(.54*k),.71,x,hit.sea,w*1.14,w*.17,3.27,6.01)
    if(age<.38)for(let j=0;j<3;j++){
      const u=age/(.3+.04*cos(j+id))
      if(u>1)continue
      const x0=hit.x-(4+5.39*j)*u
      oval('#fff7dd'+alphaHex(.83*(1-u)),x0,hit.sea-4*u*(1-u)*(2+3*habit(7*id+j)),.52,.86)
    }
  }
  const q=step(39,0,p.high)
  if(q<=.002)return
  const {x,sea,high,open}=p
  const width=size*(17+open*9)
  const y=sea+size*2.9+.41*high
  oval(bay.deep+alphaHex(.42*q),x,y,width,size*4)
  oval('#ffebc1'+alphaHex(.38*q),x-1,y+1.6,width*.65,size*3.61)
  line(shimmer+alphaHex(.62*q),.76,[x-width*1.67,y+1.5,x-width*.61,sea+.83,x+width*.87,sea+.33])
}
function riverBird(d,p){
  const {size,seed,id}=d
  const {x,y,open,effort,beat,rest,pitch,angle}=p
  const bank=.11*sin(t*1.79+seed)+.08
  const mantle=id%4===1?'#6e7d8a':'#9aabb2'
  const snowy=mixInk('#fff5df',bay.haze,.08+.13*step(508,426,d.y))
  const head=rest*.94*step(.72,.99,sin(t*1.76+seed))
  place(x,y,size,pitch,()=>{
    if(open>.003)flockWing(1,beat,effort,open,bank,angle,mantle,'#455569')
    shape(snowy,[-20,-5,-10,-4.4,-6,-7,4,-6,11,-9+5*head,14,-3,11,1,6,4,-5,4,-13,.8])
    oval('#c2c1b9',-1,2,8.73,1.74)
    place(9,-7+6*head,1,head*.79,()=>{
      shape('#dd833a',[3,-1,12,2.3,3,2.2])
      oval(snowy,0,0,5.93,5.46)
      oval('#302839',1.56,-.92,1.13)
    })
    oval(mantle,-6,-2.6,8.4+3.5*rest,3.71,-.09)
    if(open>.003)flockWing(-1,beat,effort,open,bank,angle,mixInk(snowy,mantle,.26+.45*cos(beat)**2),'#34435b')
    if(rest>.003)line('#444c5e'+alphaHex(rest),2.71,[-16,-4,-12,-1.1,-8,-.71])
  })
}
function estuaryFlock(boats){
  const origin=.82*(bay.left-port)
  for(const d of roosts()){
    if(t<d.land-20||t>d.lift+20)continue
    const p=raftPose(d,t)
    if(p.x<origin-41||p.x>origin+1466||p.y<bay.down-64)continue
    if(t>d.land-1.81&&t<d.lift+2.31)boats.push([d.y,()=>gullRipples(d,p)])
    if(p.x<origin+1241)boats.push([d.y+.65*p.high,()=>riverBird(d,p)])
  }
}
