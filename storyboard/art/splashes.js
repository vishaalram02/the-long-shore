// A tongue of fluid deflected from the impact zone. The oldest material
// leaves first and travels furthest. The trailing edge moves more slowly,
// pulls into a neck, then tears. The tip has the same velocity on either
// side of the tear. Coordinates are in the drawing plane.
function waterFinger(x,y,age,vx,vy,g,r,col,viscous=false){
  if(age<=0||r<.04||vy<=0)return
  const flight=2*vy/g
  const u=age/flight
  if(u>1.37)return
  const {mid,light,white,spec}=col
  const soft=viscous?.62:.45
  const tear=step(soft*.66,soft,u)
  const dx=age*vx
  const dy=age*(vy-.5*g*age)
  const ex=x+dx,ey=y-dy
  const size=r*step(0,.11,u)
  if(u<soft+.24){
    const lift=positive(dy)*(1-.94*tear)
    const bow=x+dx*(1-.46*tear)
    const a=r*(2.68-1.84*u)
    const root=x+.14*dx
    const w=size*(.29+.71*step(soft+.23,soft,u))
    const neck=w*(1-.94*step(.17,soft*.92,u))
    const body=new Path2D()
    const h=lerp(y,ey,.4*(1-.94*tear))
    const k=lerp(root,bow,.44)-dx*.097
    body.moveTo(root-a,y+r*.41)
    body.bezierCurveTo(k-a*.61,y-lift*.03,k-neck*2.41,h,bow-w,y-lift)
    body.quadraticCurveTo(bow,y-lift-w*1.44,bow+w,y-lift+.21*w)
    body.bezierCurveTo(k+neck*2.31,h,k+a*.96,y-.19*lift,root+a,y+.33*r)
    body.closePath()
    const base=viscous?mid:light
    const alpha=step(soft+.23,soft,u)*step(0,.091,u)
    shape(base+alphaHex((viscous?.94:.73)*alpha),body)
    const lip=new Path2D()
    lip.moveTo(root-a,y+r*.41)
    lip.bezierCurveTo(k-a*.61,y-lift*.03,k-neck*2.41,h,bow-w,y-lift)
    lip.quadraticCurveTo(bow,y-lift-w*1.44,bow+w,y-lift+.21*w)
    line(white+alphaHex(alpha*.9),.21+.39*size,lip)
  }
  if(u<1){
    const fall=g*age-vy
    const stretch=1+min(1.37,abs(fall)*.0064)
    const roll=-atan2(vx,fall)
    const opacity=step(0,.13,u)
    oval((viscous?light:white)+alphaHex(.91*opacity),ex,ey,size,size*stretch,roll)
    if(r>1.3)oval(spec+alphaHex(.93*opacity),ex-.22*size,ey-.32*size,.43*size,.79*size,roll)
    if(tear>.01&&!viscous){
      // The end of the ligament leaves two smaller, slower beads.
      for(let j=1;j<=2;j++){
        const next=age-j*.046*flight
        const ax=x+next*vx*(1-j*.052)
        const ay=y-next*(vy*(1-j*.05)-.5*g*next)
        if(ay>y)continue
        oval(light+alphaHex(.91*tear),ax,ay,size*(.64-.15*j),size*(.98-.21*j)*stretch,roll)
      }
    }
  }else{
    const v=(u-1)/.37
    const xx=x+flight*vx
    const rad=size*(1+3.77*v)
    const a=step(1,0,v)
    if(viscous)oval(mid+alphaHex(a),xx,y,rad,size*.72)
    else{
      ring(white+alphaHex(.64*a),.28+.49*size,xx,y,rad,rad*.24,.22,4.84)
      oval(spec+alphaHex(.78*a),xx,y-sin(v*PI)*1.93*size,size*.48,size*.68)
    }
  }
}
// Convert a continuous incoming sheet into a row of intermittent boils.
// Each one reads the flux when it formed. A reduction in the incoming
// flow leaves all the previously launched water in flight.
function impactBoils(b,y,width,drop,drift,qAt,col,hot,id,detail=1){
  const {mid,white,light,spec,dark,bed}=col
  const v=hot?1.14:1.84
  const support=min(1.29,sqrt(qAt(0)))
  if(support<.01&&qAt(.55)<.003)return
  const reach=width*support
  const gravity=hot?381:573
  const speed=sqrt(2*278*drop)
  const space=hot?.62:1
  const radius=(1+min(2,width/15))*space*.87
  if(support>.019){
    // A flared sheet runs out to a broken rim. Opposing curls leave
    // darker patches of recirculating water underneath.
    const rim=[],bot=[],foam=[]
    for(let i=0;i<=34;i++){
      const a=i/17-1
      const x=b+reach*1.69*a
      const bulge=sqrt(positive(1-a*a))
      const q=.71+.31*noise(a*9,id+t*3.7)+.14*cos(t*5.6+a*21.2)
      const spread=positive(.67+.33*sin(a*11+t*4.3))
      const z=radius*q*bulge*(1.67+2.41*spread)*support
      const h=y+z*.59
      const d=sin(14*a+t*2.31)*bulge*support
      bot.unshift(x,h+d*.71)
      rim.push(x,y-z+2*d)
      foam.unshift(x,y+min(1.87,z*.59)+d*.43)
    }
    const sh=wash(y-14,y+9,light,mid,dark)
    shape(sh,[...rim,...bot])
    const washOut=shape((hot?light:white)+'b9',[...rim,...foam])
    clip(washOut,()=>{
      field(detail>1?61:23,id+61413,i=>{
        const q=loop(rand()+t*rand(.41,1.16))
        const xx=b+reach*rand(-1,1)*(1+q*.59)+sin(q*PI)*2
        const yy=y-support*rand(1,12)+4*q
        const col=i%3?(hot?dark:mid):spec
        const rad=rand(.41,2.96)*support
        oval(col+alphaHex(.64*sin(q*PI)),xx,yy,rad*1.35,rad*.61,rand(-.63,.53))
      })
    })
    line((hot?white:spec)+'c5',radius*.47,rim)
    const glowColor=hot?'#ff7320':'#e6fbf2'
    glow(b,y-1,reach*2.26+1,radius*9,glowColor,.29*support)
  }
  // Advance the clock of a given emitter through some overlapping cycles.
  // Assign independent trajectories at each successive launch.
  const n=detail>1?37:detail<1?8:17
  for(let i=0;i<n;i++){
    const key=habit(i*96+id)
    const rate=v*(.42+.67*habit(i*147+id*73))
    const now=t*rate+key
    const repeats=detail>1?3:2
    for(let k=0;k<repeats;k++){
      const index=floor(now)-k,age=(now-index)/rate
      const m=id*359+i*923+index*363
      const f=habit(m+2)*2-1
      const side=Math.sign(f)
      const vy=speed*(hot?.46:.81)*(.33+habit(m+8)*.79)
      if(age>vy*3.4/gravity+.03)continue
      const strength=min(1.32,sqrt(max(0,qAt(age))))
      if(strength<.036)continue
      const vx=(drift*.68+side*(.46+.71*habit(m+4))*min(speed*.33,91))*space
      const inclination=.35+.65*strength
      const xx=b+f*width*strength
      const yy=y+(.5-habit(m+7))*4.93
      const size=strength*(.49+2.68*habit(m+12)**2)*(.71+.26*detail)
      waterFinger(xx,yy,age,vx*inclination,vy*inclination,gravity,size,col,hot)
    }
  }
  if(!hot&&detail>=1){
    field(detail>1?91:37,id+6929,j=>{
      const u=loop(rand()+t*rand(.91,1.94))
      const from=rand(-1,1)
      const vx=rand(-57,81)+drift
      const v=speed*rand(.17,.99)
      const sec=u*v*.00337
      const force=step(0,.81,qAt(sec))
      const x=b+from*width+sec*vx+sec*sec*38
      const h=y-sec*(v-.5*sec*594)
      const w=rand(.21,1.42)*force*sin(PI*u)**.44
      if(w<.08)return
      const shadow=v-594*sec
      const dir=atan2(vx,shadow)
      if(j%9===3)glow(x,h,17,14,'#ebfcf4',.148*force*sin(PI*u))
      else oval(white+alphaHex(.85*force),x,h,w,w*(1+abs(shadow)*.0093),dir)
    })
  }
}
