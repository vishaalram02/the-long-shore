
// Perspective accelerates the apparent motion of the bolide as it crosses
// the canopy. The tail is sampled from earlier positions along the path.
function bolide(sec){
  const u=limit((sec-348.44)/(strikeTime-348.44))
  return [794-573*u**1.31,-142+513*u**2.29,2.29+2.41*u+36*u**6.05]
}
function heatTrail(){
  const dt=t-strikeTime
  if(dt>6.27||dt< -6.7)return
  // Air at different ages is advected away from the hot channel. Filaments
  // detach and spread. The illuminated edge cools back through deep orange.
  const end=min(strikeTime,t)
  const power=step(349.39,351.64)*step(6.14,0,dt)
  const [x,y,radius]=bolide(end)
  if(power<.003)return
  const spine=[]
  for(let j=0;j<=89;j++){
    const sec=end-j*.051
    const elapsed=t-sec
    const [px,py,rad]=bolide(sec)
    const age=min(6,elapsed)
    const drift=age*(10.7+8.7*sin(sec*2))
    const swell=(1-exp(-1.47*age))**2
    const broad=age*16*swell
    const kink=noise(sec*7,elapsed*.34)-.49
    const prop=.57+noise(sec*4,t*.37)*.75
    const cx=px+drift+(8+4*age)*swell*kink
    const cy=py-age*7+(.9+broad)*kink
    const w=(.81*rad+age*8+broad*.23)*prop
    spine.push({cx,cy,w,age})
    if(py< -94)break
  }
  for(let pass=0;pass<4;pass++){
    const g=c.createLinearGradient(x,y,x+361,y-260)
    const colors=pass===0?['#ffc26760','#f764443c','#b3937900']:
      pass===1?['#f95222','#fd793d9d','#fb854e00']:
      pass===2?['#ffbc53','#ffab6369','#fe986800']:['#fffedf','#fff2af84','#fff7cc00']
    stops(g,colors)
    const sideA=[],sideB=[]
    const size=[2.71,1.18,.62,.33][pass]
    for(const [j,{cx,cy,w,age}] of spine.entries()){
      const sig=.37*positive(sin(j*.46-t*6.4))*step(0,.59,age)
      const width=size*w*(1+sig)*step(4.4,1.6,age)
      sideA.push(cx-.59*width,cy-.81*width)
      sideB.unshift(cx+.59*width,cy+.81*width)
    }
    fade(power*step(5.3,.33,dt*(1+pass)),()=>shape(g,sideA.concat(sideB)))
  }
  // Streamers curl off each side of the trail. A fragment starts with
  // the velocity of the parent and then decelerates more and more.
  fade(power,()=>field(206,13311,i=>{
    const sec=rand(350.19,strikeTime)
    const age=t-sec
    const span=rand(.72,3.9)
    if(age<0||age>=span)return
    const [x0,y0,r0]=bolide(sec)
    const [px,py]=bolide(sec-.061)
    const v=rand(.85,2.43)
    const q=age/span
    const drag=a=>(1-exp(-v*a))/v
    const s=pick([-1,1])
    const heat=rand(.22,1.32)
    const vx=(x0-px)/.061*s+rand(-36,48),vy=(y0-py)/.061*s+rand(-52,34)
    const fork=i%7===0
    const pos=a=>fork?[x0+vx*drag(a)*s+17*a*a,y0+vy*drag(a)*s+21*a*a]:[
      x0+(.57*r0+12*a)*s+sin(sec*18+a*4)*age*5+a*(13+5*s),
      y0+(.77*r0+13*a)*s+7*age*sin(sec*9+a*7)-age*11]
    const [x,y]=pos(age)
    const energy=step(0,.08,q)*step(1,.11,q)
    if(energy<.003)return
    const ink=mixInk('#ffea94','#a84432',q)
    if(fork){
      const [xt,yt]=pos(max(0,age-.14))
      const g=stops(c.createLinearGradient(x,y,xt,yt),['#ffe8b5','#ff663200'])
      line(g,energy*heat*1.5,[x,y,xt,yt])
      glow(x,y,heat*13,heat*11,ink,.7*energy)
    }
    const w=(.79+.161*r0+6*q)*heat
    oval(ink+alphaHex(.23*energy),x,y,w*2.27,w,-.59)
    oval((fork?'#fff5cb':'#ffbd71')+alphaHex(energy),x,y,.58*w,.21*w,-.74)
  }))
  const spark=peak(t,352.66,.46)+.68*peak(t,353.81,.16)
  const core=power*step(.8,0,dt)
  if(core<=.003)return
  const r=radius*(1+.049*sin(t*19)+.26*spark+.64*step(0,.3,dt))
  glow(x,y,38+r*9,38+r*9,'#ff8133',core*.69)
  glow(x,y,19+r*4.1,19+r*4.1,'#ffce57',core*.84)
  fade(core,()=>{
    place(x,y,r,-.618,()=>{
      shape(wash(-1.1,1.1,'#fe8b39','#ffe993','#fff9c7','#ffce47','#f9652a'),
        'M-.13 -1.14 Q1.84 -1.33 4.8 -.31 Q3 -.41 1.7 -.19 L4.18 .32 L1.6 .42 L3.82 1 Q1.51 .97 .51 1.08 C-1.54 1.34 -1.86 -.87 -.13 -1.14')
      oval('#fffedb',-.08,0,1.04,.94)
      oval('#ffffff',-.18,.06,.78,.76)
      line('#fff6bf',.048,'M-1 1.52 Q-2 -1.09 .63 -1.45')
    })
    if(spark>.01)fade(spark,()=>{
      glow(x,y,137,3.8,'#ffe9a8',.91)
      glow(x,y,5.1,48,'#fff3bd',.7)
    })
  })
}
function strike(){
  const elapsed=playhead-strikeTime
  if(elapsed< -6.8)return
  heatTrail()
  if(elapsed<=0||elapsed>16)return
  const [x,y]=bolide(playhead)
  const rise=step(0,5.41,elapsed)
  const light=during(0,.16,1.7,11.95,elapsed)
  glow(x,y,746,604,'#ff9544',light*.97)
  glow(x,y,198+rise*194,238+rise*91,'#fffbab',light*.93)
  // Ejecta darken from the outside in and trace individual arcs.
  fade(during(0,.25,4.41,12.9,elapsed),()=>field(158,147,i=>{
    const age=elapsed-rand(0,1.01)
    const flight=rand(2.48,10.91)
    const q=age/flight
    if(q<=0||q>=1)return
    const dx=rand(-801,1291)
    const h=rand(113,629)
    const rad=rand(1,4.44)
    const arcs=v=>[x+dx*v,390-4*v*(1-v)*h]
    const [xx,yy]=arcs(q)
    const [tx,ty]=arcs(positive(q-.029))
    const fade=mixInk('#ffde84','#c34a35',limit(q+.24*habit(i)))
    const streak=stops(c.createLinearGradient(xx,yy,tx,ty),[fade,fade+'00'])
    line(streak,rad*.77,[xx,yy,tx,ty])
    if(rad>3.41)glow(xx,yy,rad*4,rad*4,fade,.48)
    oval(mixInk('#fff8b8','#692d3a',q*q),xx,yy,rad*.83,rad*.57,atan2(yy-ty,xx-tx))
  }))
  // An expanding, rolling front rises along the horizon.
  fade(during(0,.96,7.14,16,elapsed),()=>{
    field(127,4429,i=>{
      const age=elapsed-rand(0,4.6)
      if(age<0)return
      const u=step(0,rand(2.96,7.11),age)
      const wander=rand(-313,443)
      const a=age*.68+i
      const size=rand(29,157)*(.23+.79*u)
      const cy=y-u*rand(56,448)-age*6+size*.23*cos(a)
      const cx=x+wander*sqrt(u)+age*28+size*.42*sin(a)
      const occlusion=step(2,13,age)
      const ink=mixInk(i%4?'#be4433':'#fa6b22','#1a172a',occlusion)
      glow(cx,cy,size,size*.81,ink,step(0,.87,age)*.81)
    })
  })
  glow(x,y-16,283,234,'#ff5d17',light*.81)
  glow(x,y-29,148,112,'#ffe676',light*.89)
}
function shockLight(){
  const u=playhead-strikeTime
  if(u<-.77)return
  const flare=peak(u,.16,.26)
  const fireball=during(-.2,.34,.83,5.7,u)
  fade(flare*.507,()=>box('#fff4bd'))
  glow(226,343,1102,1148,'#ffffcd',min(.89,.84*flare+.41*fireball))
  glow(186,396,807,421,'#ff5b20',fireball*.21)
}
// As the disturbance passes the river the roughened facets briefly
// catch light, with blown spindrift, then an eddying band in its wake.
function blastRiver(){
  const u=t-strikeTime
  if(u< -4.91||u>30)return
  const [cx,cy,size]=bolide(t)
  const fall=during(-4.8,-1.21,1.42,9.86,u)
  const h=428
  if(fall>.01){
    glow(cx,h,167+size*3,248,'#ff8a34',.53*fall)
    shimmer(cx,h,17+size,313,'#fff3a7',.74*fall,781,112)
  }
  if(u>0&&u<6.71){
    for(let side of [-1,1])field(328,5484+side,i=>{
      const y=rand(418,717)
      const time=355.47+y*.00172+rand(-.14,.25)
      const x=221+side*(t-time)*448
      if(x< -118||x>1359||t-time<0)return
      const value=step(0,.19,t-time)*step(5.17,1.76,t-time)
      const w=rand(4,32)
      const f=rand(-.5,.5)
      const p=x+15*sin(2.8*t-1.4*i)
      const ink=i%3?'#ffe9a7':'#873027'
      oval(ink+alphaHex(value*rand(.31,.86)),p,y,w*(1+.4*f),rand(.78,2.19),-.014*f)
      if(i%7===0)glow(p,y,w*3,9,ink,.4*value)
    })
    field(264,715,i=>{
      const x=rand(-88,1251),y=rand(413,712)
      const dt=t-arrival(x,y)-rand(-.09,.41)
      const a=dt/rand(.23,1.24)
      if(a<0||a>1)return
      const xx=x+dt*rand(33,116)*(x<221?-1:1)
      const yy=y-a*(1-a)*rand(17,129)
      oval('#ffedbd'+alphaHex(.86*sin(a*PI)),xx,yy,rand(.61,3.81),rand(.44,1.42),a-.5)
    })
  }
  // Rain and debris return to the surface, each leaving a tiny ring.
  fade(during(358,362.23,379,386),()=>field(193,76212,i=>{
    const x=rand(-93,1395),y=rand(421,692)
    const u=loop(t*rand(.27,.66)+rand())
    if(u<.29){
      const k=1-u/.29
      const dy=k*93
      line('#ffedcc'+alphaHex(.62*(1-k)),.88,[x-37*k,y-dy,x-37*k-1.58,y-dy-3.65])
    }else{
      const a=(u-.29)/.71,w=rand(14,52)*a**.6
      const col=mixInk(bay.haze,'#fff3d4',.65)+alphaHex(.6*(1-a))
      ring(col,1.02,x+windAsh(t)*a*3.7,y,w,.16+.148*w,.12,PI*1.62)
    }
  }))
}
const windAsh=sec=>1+.37*sin(sec*1.42)
